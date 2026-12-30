# Android APK Release Guide

This project is pre-configured with **Capacitor** and a **GitHub Actions** workflow (`.github/workflows/build-android-apk.yml`) that automatically builds an installable Android `.apk` and publishes it to **GitHub Releases** on every push to `main`, every `v*` tag push, and every manual workflow run.

## One-Time Setup

1. Push this repository to GitHub (`main` branch).
2. Open your repository **Settings → Actions → General → Workflow permissions**.
3. Select **Read and write permissions** and click **Save**.

## Automatic Releases (Zero Extra Steps)

- **Push to `main`:** Automatically builds the APK and publishes **Release `v1.0.<run_number>`** under the **Releases** tab (marked as **Latest**), with both the `.apk` and `.apk.sha256` attached.
- **Custom version tag:** Push a tag (e.g., `git tag v2.0.0 && git push origin v2.0.0`) to publish under that exact version tag.
- **Manual run:** Open **Actions → Build Android APK & Release → Run workflow** to build on demand (leave `release_tag` blank for automatic numbering, or enter a tag like `v1.2.0`).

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

Once those four secrets are set, tag pushes (`v*`) and manual runs set to `release` automatically compile and attach a signed `release` APK to GitHub Releases.
