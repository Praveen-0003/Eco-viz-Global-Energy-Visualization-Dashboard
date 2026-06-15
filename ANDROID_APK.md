# EcoViz — Android APK Build Guide

## Prerequisites

1. **Node.js** 18+ and **npm** 9+
2. **Android Studio** (latest stable) → [Download](https://developer.android.com/studio)
3. **Java 17+** (bundled with Android Studio)
4. **Android SDK** — install via Android Studio SDK Manager:
   - SDK Platform: Android 14 (API 34)
   - SDK Tools: Android SDK Build-Tools 34, Android Emulator

---

## Build Steps

### Step 1 — Install dependencies
```bash
npm install
```

### Step 2 — Build the web app
```bash
npm run build
```
> This creates the `dist/` folder which Capacitor packages into the APK.

### Step 3 — Add Android platform (first time only)
```bash
npx cap add android
```

### Step 4 — Sync web assets to Android
```bash
npx cap sync android
```
> Run this after every `npm run build`.

### Step 5 — Open in Android Studio
```bash
npx cap open android
```
> Android Studio opens the `android/` project automatically.

---

## Build APK in Android Studio

1. Wait for Gradle sync to complete (2–5 min first time)
2. **Build → Build Bundle(s) / APK(s) → Build APK(s)**
3. Click **"locate"** in the notification or find the APK at:
   ```
   android/app/build/outputs/apk/debug/app-debug.apk
   ```

### Signed Release APK
1. **Build → Generate Signed Bundle / APK**
2. Choose **APK**
3. Create a new keystore or use existing
4. Select `release` build variant
5. APK at: `android/app/build/outputs/apk/release/app-release.apk`

---

## Install on Device

### Via ADB (USB debugging enabled):
```bash
adb install android/app/build/outputs/apk/debug/app-debug.apk
```

### Via Android Emulator:
1. Create a virtual device in AVD Manager (API 29+ recommended)
2. Run the emulator
3. Drag and drop the APK onto the emulator

---

## Capacitor Config Reference

Located at `capacitor.config.ts`:
- `appId`: `app.ecoviz.global`
- `appName`: `EcoViz`
- `webDir`: `dist`
- `androidScheme`: `https` (required for secure context APIs)

---

## Update After Code Changes

```bash
npm run build
npx cap sync android
# Then rebuild in Android Studio or use:
npx cap run android
```

---

## Minimum Android Version

- **Android 10 (API 29)** — as configured in `android/app/build.gradle`
- WebGL is required for the 3D Globe feature
- On low-end devices without WebGL, the globe degrades to the 2D SVG map

---

## Permissions (auto-granted by Capacitor)

- `INTERNET` — for fetching the world atlas SVG
- `ACCESS_NETWORK_STATE` — for connectivity checks

---

## Bundle Size (estimated)

| Chunk | Size |
|---|---|
| three + R3F | ~800 KB gzip |
| recharts | ~180 KB gzip |
| react vendor | ~130 KB gzip |
| framer-motion | ~80 KB gzip |
| app code | ~120 KB gzip |
| **Total** | **~1.3 MB gzip** |
