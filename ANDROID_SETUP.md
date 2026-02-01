# How to Build the Android App

I have set up **Capacitor**, which wraps your React website into a native Android App.
Since I cannot run Android Studio for you (it requires a GUI), you need to do the final build steps.

## Prerequisites
1.  **Download Android Studio:** [https://developer.android.com/studio](https://developer.android.com/studio)
2.  Install it and open it once to let it set up the SDKs.

## Steps to Build

### 1. Open the Project
1.  Open **Android Studio**.
2.  Click **"Open"**.
3.  Navigate to: `C:\Users\Ori\.gemini\antigravity\scratch\tri-trainer\android`
4.  Click **OK**.

### 2. Wait for Gradle
*   Android Studio will start "Syncing". This might take 5-10 minutes the first time as it downloads build tools.
*   Wait until the "Loading..." bars at the bottom right validation finish.

### 3. Run on your Phone (Recommended)
1.  Enable **Developer Mode** on your Android Phone (Settings -> About Phone -> Tap "Build Number" 7 times).
2.  Enable **USB Debugging** in Developer Options.
3.  Connect your phone to your PC via USB.
4.  In Android Studio, you should see your phone name in the top dropdown (where it might say "No Devices" or "Pixel Emulator").
5.  Click the Green **Play Button** (▶).

### 4. Run on Emulator
1.  **Open Device Manager:**
    *   Look for the **Phone Icon** on the far right sidebar.
    *   OR go to `Tools` -> `Device Manager` in the top menu.
2.  **Wipe Data (If stuck):**
    *   Click the **3-dots menu** (⋮) next to your device.
    *   Select **"Wipe Data"**.
    *   Restart the device.
3.  Click the Green **Play Button** (▶) to run.

## Updating the App
Whenever you change your React code (colors, components, etc.):

1.  **Rebuild React:**
    ```bash
    npm run build
    ```
2.  **Sync to Android:**
    ```bash
    npx cap sync
    ```
3.  **Run in Android Studio:**
    Click the **Play Button** again (or "Apply Changes").
