# RainFusion Zambia — Android app

This repository now includes an Android build pipeline based on Capacitor. The Android app packages the existing RainFusion Zambia web application, so the forecast interface and ECMWF/GFS comparison remain shared with the website.

## Build an Android APK

1. Open the repository on GitHub.
2. Select **Actions**.
3. Select **Build RainFusion Zambia Android APK**.
4. Choose **Run workflow** and confirm.
5. When the run finishes successfully, open its summary and download the artifact named **RainFusion-Zambia-Android-APK**.
6. Extract the ZIP file. Install `app-debug.apk` on an Android phone. Android may ask you to allow installation from that source.

A new APK build is also triggered by changes to the main app files on the `main` branch.

## App details

- App name: RainFusion Zambia
- Android application ID: `com.rainfusion.zambia`
- Build: debug APK for testing
- Forecast data: requires an internet connection

The debug APK is for testing and direct installation. A signed release build / Google Play App Bundle should be prepared separately with a securely stored signing key before public Play Store release.
