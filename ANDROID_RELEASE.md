# Android APK Release Guide

This project is pre-configured with **Capacitor** and a **GitHub Actions** workflow (`.github/workflows/build-android-apk.yml`) that builds an installable Android `.apk` and attaches it directly to a GitHub Release.

## Quick Start (Zero Secrets Required)

1. Push this repository to GitHub.
2. In your GitHub repository, open **Settings → Actions → General → Workflow permissions** and select **Read and write permissions**.
3. Create and push a version tag to trigger your first downloadable APK release:

```bash
git tag v1.0.0
git push origin v1.0.0
```

4. Wait for the **Build Android APK & Release** action to finish under the **Actions** tab.
5. Open the **Releases** tab and download the `.apk` file directly to your Android device.

You can also trigger a build manually anytime via **Actions → Build Android APK & Release → Run workflow**.

## Optional: Signed Release APKs

By default (with no secrets configured), the workflow produces a ready-to-install `debug` APK. To publish signed `release` APKs, generate a keystore and add four repository secrets under **Settings → Secrets and variables → Actions**:

```bash
keytool -genkey -v -keystore release.keystore -alias appkey -keyalg RSA -keysize 2048 -validity 10000
base64 -w 0 release.keystore > release.keystore.base64.txt
```

| Secret Name | Value |
| :--- | :--- |
| `ANDROID_KEYSTORE_BASE64` | Single-line base64 string of `release.keystore` |
| `ANDROID_KEYSTORE_PASSWORD` | Keystore password |
| `ANDROID_KEY_ALIAS` | Alias used with `-alias` (e.g. `appkey`) |
| `ANDROID_KEY_PASSWORD` | Private key password |

Once those four secrets are set, tag pushes (`v*`) automatically compile and attach a signed `release` APK to GitHub Releases.

## Local Development

```bash
npm run build
npx cap add android   # first time only
npx cap sync android
```
