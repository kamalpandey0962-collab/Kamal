# Achat Lite — Android Studio Project (v1.02.01)

Kotlin + Jetpack Compose (Material 3, Purple & White UI) project wired to the exact same Firebase schema (`firebase-blueprint.json`) and security rules (`firestore.rules`) as the live web app.

**Important Policy:** Strictly **NO KICK OUT** and **NO MUTE** functionality exists anywhere in the UI, models, or repository.

## Setup & APK Build
1. Open the `android-studio/` folder in **Android Studio** (Ladybug or newer).
2. Download your `google-services.json` from Firebase Console → Project Settings (`authentic-mission-f61wv`) and place it at `android-studio/app/google-services.json`.
3. Enable **Google Sign-In**, **Phone Sign-In (OTP)**, **Cloud Firestore**, and **Firebase Storage** in Firebase Console.
4. For live low-latency voice transport across Android devices, plug your RTC token endpoint into `AchatRepository` (seat occupancy, speaking states, gifts, and chat sync in real time via Firestore).
5. Build APK:
   - **Debug APK:** `Build → Build Bundle(s) / APK(s) → Build APK(s)` (or `./gradlew assembleDebug`)
   - **Signed Release APK:** Configure `KEYSTORE_PATH`, `KEYSTORE_PASSWORD`, `KEY_ALIAS`, `KEY_PASSWORD` in `local.properties` and run `./gradlew assembleRelease`.
