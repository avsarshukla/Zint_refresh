import type { ReleaseConfig } from '../types/release';

export function sanitizeSlug(input: string): string {
  const cleaned = input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return cleaned || 'app';
}

export function computeVersionCode(versionName: string, fallback: number): number {
  const match = versionName.trim().match(/^(\d+)\.(\d+)\.(\d+)$/);
  if (!match) return fallback;
  const major = Number(match[1]);
  const minor = Number(match[2]);
  const patch = Number(match[3]);
  return major * 10000 + minor * 100 + patch;
}

export function getTag(versionName: string): string {
  const trimmed = versionName.trim().replace(/^v/, '');
  return `v${trimmed || '1.0.0'}`;
}

export function getApkFilename(config: ReleaseConfig, variantOverride?: 'debug' | 'release'): string {
  const slug = sanitizeSlug(config.packageSlug || config.appName);
  const tag = getTag(config.versionName);
  const variant = variantOverride ?? config.defaultVariant;
  return `${slug}-${tag}-${variant}.apk`;
}

export function validateConfig(config: ReleaseConfig): Record<string, string> {
  const errors: Record<string, string> = {};
  if (!config.appName.trim()) {
    errors.appName = 'App name is required.';
  }
  if (!/^[a-zA-Z][a-zA-Z0-9_]*(\.[a-zA-Z][a-zA-Z0-9_]*)+$/.test(config.appId.trim())) {
    errors.appId = 'Use reverse-domain format, e.g. com.company.app.';
  }
  if (!/^\d+\.\d+\.\d+(-[a-zA-Z0-9.]+)?$/.test(config.versionName.trim())) {
    errors.versionName = 'Use semantic version format, e.g. 1.0.0.';
  }
  if (!config.webDir.trim()) {
    errors.webDir = 'Web output directory is required (typically dist).';
  }
  if (!/^#[0-9a-fA-F]{6}$/.test(config.backgroundColor.trim())) {
    errors.backgroundColor = 'Use a 6-digit hex color, e.g. #0f172a.';
  }
  return errors;
}

export function generateCapacitorConfig(config: ReleaseConfig): string {
  return `import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: '${config.appId.trim()}',
  appName: '${config.appName.trim().replace(/'/g, "\\'")}',
  webDir: '${config.webDir.trim()}',
  server: {
    androidScheme: '${config.androidScheme}',
  },
  android: {
    allowMixedContent: ${config.allowMixedContent},
    backgroundColor: '${config.backgroundColor.trim()}',
    buildOptions: {
      releaseType: 'APK',
    },
  },
  plugins: {
    SplashScreen: {
      launchShowDuration: ${config.launchShowDuration},
      backgroundColor: '${config.backgroundColor.trim()}',
      showSpinner: false,
    },
  },
};

export default config;
`;
}

export function generateWorkflowYaml(config: ReleaseConfig): string {
  const branch = config.releaseBranch.trim() || 'main';
  const slug = sanitizeSlug(config.packageSlug || config.appName);

  return `name: Build Android APK & Release

on:
  push:
    branches:
      - ${branch}
    tags:
      - 'v*'
  workflow_dispatch:
    inputs:
      build_type:
        description: 'APK build variant (release uses signing secrets if configured)'
        required: true
        type: choice
        default: '${config.defaultVariant}'
        options:
          - debug
          - release
      create_release:
        description: 'Publish APK as a GitHub Release'
        required: true
        type: boolean
        default: true
      release_tag:
        description: 'Release tag (e.g. ${getTag(config.versionName)}). Used when manually triggering a release.'
        required: false
        type: string
        default: ''

permissions:
  contents: write

concurrency:
  group: android-apk-\${{ github.ref }}
  cancel-in-progress: true

env:
  CI: 'true'

jobs:
  build-apk:
    name: Build & Package Android APK
    runs-on: ubuntu-latest
    timeout-minutes: 20

    steps:
      - name: Check out repository
        uses: actions/checkout@v4

      - name: Set up Node.js 24
        uses: actions/setup-node@v4
        with:
          node-version: '24'

      - name: Install dependencies
        timeout-minutes: 5
        run: |
          if [ -f package-lock.json ]; then
            npm ci --legacy-peer-deps --no-audit --no-fund
          else
            npm install --legacy-peer-deps --no-audit --no-fund
          fi

      - name: Build web bundle
        timeout-minutes: 3
        run: npm run build

      - name: Set up Java 21 (Temurin)
        uses: actions/setup-java@v4
        with:
          distribution: 'temurin'
          java-version: '21'

      - name: Configure pre-installed Android SDK & licenses
        shell: bash
        timeout-minutes: 3
        run: |
          SDK_ROOT="\${ANDROID_HOME:-\${ANDROID_SDK_ROOT:-/usr/local/lib/android/sdk}}"
          echo "ANDROID_HOME=\${SDK_ROOT}" >> "\$GITHUB_ENV"
          echo "ANDROID_SDK_ROOT=\${SDK_ROOT}" >> "\$GITHUB_ENV"
          mkdir -p "\${SDK_ROOT}/licenses"
          printf "\\n24333f8a63b6825ea9c5514f83c2829b004d1fee\\nd56f5187479451eabf01fb78af6dfcb131a6481e\\n8933bad161af4178b1185d1a37fbf41ea5269c55\\n" > "\${SDK_ROOT}/licenses/android-sdk-license"
          printf "\\n84831b9409646a918e30573bab4c9c91346d8abd\\n" > "\${SDK_ROOT}/licenses/android-sdk-preview-license"
          if [ -d "\${SDK_ROOT}/cmdline-tools/latest/bin" ]; then
            echo "\${SDK_ROOT}/cmdline-tools/latest/bin" >> "\$GITHUB_PATH"
          fi
          if [ -d "\${SDK_ROOT}/platform-tools" ]; then
            echo "\${SDK_ROOT}/platform-tools" >> "\$GITHUB_PATH"
          fi

      - name: Initialize & sync Capacitor Android project
        timeout-minutes: 3
        run: |
          if [ ! -d "android" ]; then
            ./node_modules/.bin/cap add android
          fi
          ./node_modules/.bin/cap sync android

      - name: Resolve version, Gradle memory & build variant
        id: meta
        env:
          INPUT_TAG: \${{ inputs.release_tag }}
          INPUT_BUILD_TYPE: \${{ inputs.build_type }}
          HAS_KEYSTORE: \${{ secrets.ANDROID_KEYSTORE_BASE64 != '' }}
          HAS_STORE_PASS: \${{ secrets.ANDROID_KEYSTORE_PASSWORD != '' }}
          HAS_KEY_ALIAS: \${{ secrets.ANDROID_KEY_ALIAS != '' }}
          HAS_KEY_PASS: \${{ secrets.ANDROID_KEY_PASSWORD != '' }}
        run: |
          if [[ "\${GITHUB_REF}" == refs/tags/v* ]]; then
            TAG="\${GITHUB_REF_NAME}"
            SHOULD_RELEASE="true"
          elif [ -n "\${INPUT_TAG}" ]; then
            TAG="\${INPUT_TAG}"
            SHOULD_RELEASE="\${{ inputs.create_release || 'false' }}"
          else
            TAG="v0.0.\${GITHUB_RUN_NUMBER}"
            SHOULD_RELEASE="false"
          fi

          VERSION_NAME="\${TAG#v}"
          if [[ "\${VERSION_NAME}" =~ ^([0-9]+)\\.([0-9]+)\\.([0-9]+)$ ]]; then
            VERSION_CODE=\$(( \${BASH_REMATCH[1]} * 10000 + \${BASH_REMATCH[2]} * 100 + \${BASH_REMATCH[3]} ))
          else
            VERSION_CODE="\${GITHUB_RUN_NUMBER}"
          fi

          if [ "\${HAS_KEYSTORE}" = "true" ] && [ "\${HAS_STORE_PASS}" = "true" ] && [ "\${HAS_KEY_ALIAS}" = "true" ] && [ "\${HAS_KEY_PASS}" = "true" ]; then
            CAN_SIGN="true"
          else
            CAN_SIGN="false"
          fi

          if [ "\${INPUT_BUILD_TYPE}" = "release" ] && [ "\${CAN_SIGN}" = "true" ]; then
            BUILD_VARIANT="release"
          elif [[ "\${GITHUB_REF}" == refs/tags/v* ]] && [ "\${CAN_SIGN}" = "true" ]; then
            BUILD_VARIANT="release"
          else
            BUILD_VARIANT="debug"
          fi

          if [ -f android/app/build.gradle ]; then
            sed -i -E "s/versionCode[[:space:]]+[0-9]+/versionCode \${VERSION_CODE}/" android/app/build.gradle
            sed -i -E "s/versionName[[:space:]]+\\"[^\\"]*\\"/versionName \\"\${VERSION_NAME}\\"/" android/app/build.gradle
          fi

          if [ -f android/gradle.properties ]; then
            sed -i -E '/^org\\.gradle\\.(jvmargs|daemon)=/d' android/gradle.properties
          fi
          {
            echo "org.gradle.jvmargs=-Xmx3072m -Dfile.encoding=UTF-8"
            echo "org.gradle.daemon=false"
          } >> android/gradle.properties

          APK_FILENAME="${slug}-\${TAG}-\${BUILD_VARIANT}.apk"

          echo "tag=\${TAG}" >> "\$GITHUB_OUTPUT"
          echo "version_name=\${VERSION_NAME}" >> "\$GITHUB_OUTPUT"
          echo "version_code=\${VERSION_CODE}" >> "\$GITHUB_OUTPUT"
          echo "build_variant=\${BUILD_VARIANT}" >> "\$GITHUB_OUTPUT"
          echo "should_release=\${SHOULD_RELEASE}" >> "\$GITHUB_OUTPUT"
          echo "apk_filename=\${APK_FILENAME}" >> "\$GITHUB_OUTPUT"

      - name: Set up Gradle caching
        uses: gradle/actions/setup-gradle@v4
        with:
          add-job-summary: as-needed

      - name: Make Gradle wrapper executable
        run: chmod +x android/gradlew

      - name: Build Debug APK (no secrets required)
        if: steps.meta.outputs.build_variant == 'debug'
        timeout-minutes: 12
        working-directory: android
        run: ./gradlew assembleDebug --no-daemon --console=plain --stacktrace

      - name: Decode keystore & build Signed Release APK
        if: steps.meta.outputs.build_variant == 'release'
        timeout-minutes: 12
        working-directory: android
        env:
          ANDROID_KEYSTORE_BASE64: \${{ secrets.ANDROID_KEYSTORE_BASE64 }}
          ANDROID_KEYSTORE_PASSWORD: \${{ secrets.ANDROID_KEYSTORE_PASSWORD }}
          ANDROID_KEY_ALIAS: \${{ secrets.ANDROID_KEY_ALIAS }}
          ANDROID_KEY_PASSWORD: \${{ secrets.ANDROID_KEY_PASSWORD }}
        run: |
          echo "\${ANDROID_KEYSTORE_BASE64}" | base64 --decode > "\${RUNNER_TEMP}/release.keystore"
          ./gradlew assembleRelease --no-daemon --console=plain --stacktrace \\
            -Pandroid.injected.signing.store.file="\${RUNNER_TEMP}/release.keystore" \\
            -Pandroid.injected.signing.store.password="\${ANDROID_KEYSTORE_PASSWORD}" \\
            -Pandroid.injected.signing.key.alias="\${ANDROID_KEY_ALIAS}" \\
            -Pandroid.injected.signing.key.password="\${ANDROID_KEY_PASSWORD}"

      - name: Clean up temporary keystore
        if: always()
        run: rm -f "\${RUNNER_TEMP}/release.keystore"

      - name: Package APK and SHA-256 checksum
        id: pkg
        run: |
          mkdir -p release-assets
          if [ "\${{ steps.meta.outputs.build_variant }}" = "release" ]; then
            SRC_APK="android/app/build/outputs/apk/release/app-release.apk"
          else
            SRC_APK="android/app/build/outputs/apk/debug/app-debug.apk"
          fi
          DEST_APK="release-assets/\${{ steps.meta.outputs.apk_filename }}"
          cp "\${SRC_APK}" "\${DEST_APK}"
          cd release-assets
          sha256sum "\${{ steps.meta.outputs.apk_filename }}" > "\${{ steps.meta.outputs.apk_filename }}.sha256"
          SHA256="\$(awk '{print \$1}' "\${{ steps.meta.outputs.apk_filename }}.sha256")"
          echo "sha256=\${SHA256}" >> "\$GITHUB_OUTPUT"

      - name: Upload APK workflow artifact
        uses: actions/upload-artifact@v4
        with:
          name: \${{ steps.meta.outputs.apk_filename }}
          path: release-assets/*
          if-no-files-found: error
          retention-days: 30

      - name: Publish GitHub Release
        if: steps.meta.outputs.should_release == 'true'
        uses: softprops/action-gh-release@v2
        with:
          tag_name: \${{ steps.meta.outputs.tag }}
          name: Release \${{ steps.meta.outputs.tag }} (\${{ steps.meta.outputs.build_variant }})
          draft: false
          prerelease: false
          generate_release_notes: true
          body: |
            ## Download Android APK

            Download **\`\${{ steps.meta.outputs.apk_filename }}\`** from the Assets list below to install directly on your Android device.

            - **Version:** \`\${{ steps.meta.outputs.version_name }}\` (code \`\${{ steps.meta.outputs.version_code }}\`)
            - **Variant:** \`\${{ steps.meta.outputs.build_variant }}\`
            - **SHA-256:** \`\${{ steps.pkg.outputs.sha256 }}\`

            ### Installing on Android
            1. Download the \`.apk\` file onto your phone.
            2. Open the file and allow installation from your browser or file manager if prompted.
            3. Tap **Install** and launch ${config.appName.trim()}.
          files: |
            release-assets/\${{ steps.meta.outputs.apk_filename }}
            release-assets/\${{ steps.meta.outputs.apk_filename }}.sha256
`;
}

export function generateReleaseGuide(config: ReleaseConfig): string {
  const tag = getTag(config.versionName);
  const apkName = getApkFilename(config);

  return `# ${config.appName.trim()} — Android APK Release Guide

This project is configured with **Capacitor** (\`${config.appId.trim()}\`) and **GitHub Actions** (\`.github/workflows/build-android-apk.yml\`) to automatically build and publish \`${apkName}\` to GitHub Releases.

## 1. Publish Your First APK Release

1. Push this project to GitHub (\`${config.releaseBranch.trim() || 'main'}\` branch).
2. In GitHub, open **Settings → Actions → General → Workflow permissions** and enable **Read and write permissions**.
3. Create and push a version tag:

\`\`\`bash
git tag ${tag}
git push origin ${tag}
\`\`\`

4. Open the **Releases** tab when the workflow finishes and download \`${apkName}\` on your Android device.

## 2. Optional: Signed Release APKs

Generate an upload/release keystore locally:

\`\`\`bash
keytool -genkey -v -keystore ${config.keystoreFile.trim() || 'release.keystore'} -alias ${config.keyAlias.trim() || 'appkey'} -keyalg RSA -keysize 2048 -validity 10000
base64 -w 0 ${config.keystoreFile.trim() || 'release.keystore'} > ${config.keystoreFile.trim() || 'release.keystore'}.base64.txt
\`\`\`

Add these repository secrets under **Settings → Secrets and variables → Actions**:

- \`ANDROID_KEYSTORE_BASE64\`
- \`ANDROID_KEYSTORE_PASSWORD\`
- \`ANDROID_KEY_ALIAS\` (set to \`${config.keyAlias.trim() || 'appkey'}\`)
- \`ANDROID_KEY_PASSWORD\`
`;
}

export function generateKeytoolCommand(config: ReleaseConfig): string {
  const keystore = config.keystoreFile.trim() || 'release.keystore';
  const alias = config.keyAlias.trim() || 'appkey';
  return `keytool -genkey -v -keystore ${keystore} -alias ${alias} -keyalg RSA -keysize 2048 -validity 10000`;
}

export function generateBase64Command(config: ReleaseConfig, os: 'linux' | 'macos' | 'windows'): string {
  const keystore = config.keystoreFile.trim() || 'release.keystore';
  if (os === 'macos') {
    return `base64 -i ${keystore} | tr -d '\\n' | pbcopy`;
  }
  if (os === 'windows') {
    return `[Convert]::ToBase64String([IO.File]::ReadAllBytes("${keystore}")) | Set-Clipboard`;
  }
  return `base64 -w 0 ${keystore} > ${keystore}.base64.txt`;
}
