# Zint — Native Kotlin Android Release Guide

The real Android application lives in `android-app/` and is built with **Kotlin, XML, ViewBinding, Material 3, ConstraintLayout, Navigation Component, MVI, and Clean Architecture** — no Capacitor, no Node, and no TypeScript in the APK build.

## Automatic GitHub Releases

Every push to `main`, every `v*` tag push, and every manual workflow run executes `.github/workflows/build-android-apk.yml`:

1. Sets up Java 17 and Gradle 8.11.1.
2. Uses the runner's pre-installed Android SDK (API 35) with pre-accepted licenses.
3. Runs Kotlin unit tests (`gradle testDebugUnitTest`).
4. Builds `zint-v1.0.<run>-debug.apk` (or signed `release` APK if signing secrets are configured).
5. Publishes the `.apk` and `.sha256` directly to **GitHub Releases** as **Latest**.

## One-Time GitHub Setup

1. Open repository **Settings → Actions → General → Workflow permissions**.
2. Select **Read and write permissions** and click **Save**.
3. Push this repository to `main`.

## First Launch on Android (8.0+)

1. Download **`zint-v1.0.<run>-debug.apk`** from the **Releases** tab on your phone and install it.
2. Open **Zint → Settings** and allow **Notifications**, **Exact alarm timing**, and **Full-screen lock alert**.
3. Return to **Alarms** and tap **Test full-screen alarm** to verify sound, vibration, and the lock-screen alarm overlay.
