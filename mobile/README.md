# Ritual for Android

The same Ritual app, packaged for Android phones, with:

- **A home-screen widget** that shows today's rituals, how many are done, and this week's
  progress (green = done, red = missed or not completed, □ = still to do). Tap **Yes** on a
  Yes/No ritual to complete it without opening the app. Tap any other ritual to open the app on
  its question. Resize the widget to show more rituals.
- **Check-in notifications** at the times you chose, even when Ritual is closed. Yes/No rituals
  can be answered from the notification. **Remind me in 15 min** snoozes the check-in.
- **Sync with the desktop app** over your Wi-Fi: turn it on in the desktop app (page with **+**,
  under *Sync*), then enter the address and code it shows in the phone's *Sync* section. The phone
  syncs when it opens, after each change, and every 5 minutes while open.
- Nothing connects to the internet: everything stays on the phone, and on your computer if you sync.

## Install on a phone

1. Copy `mobile/dist/Ritual-<version>.apk` to the phone, by USB cable, Google Drive or email.
2. Open it on the phone. Android asks to allow installing apps from that source (for example
   *Files* or *Drive*). Allow it, go back, and tap **Install**.
3. Open Ritual and allow notifications.
4. Add the widget: long-press the home screen → **Widgets** → **Ritual**, and drag it to the
   home screen.

With USB debugging on, you can install from this computer instead:

```powershell
& "$env:LOCALAPPDATA\Android\Sdk\platform-tools\adb.exe" install -r mobile\dist\Ritual-1.0.0.apk
```

Some phones (Xiaomi, Huawei, Samsung and others) stop apps in the background to save battery,
which can delay notifications. If check-ins arrive late, set Ritual's battery usage to
**Unrestricted** in the app's settings.

## Build the APK

You need Node.js, Java 17, and the Android SDK (in `%LOCALAPPDATA%\Android\Sdk`, or set
`ANDROID_HOME`). Android Studio installs the SDK, or you can use just the
[command-line tools](https://developer.android.com/studio#command-line-tools-only):

```powershell
sdkmanager --sdk_root="$env:LOCALAPPDATA\Android\Sdk" "platform-tools" "platforms;android-34" "build-tools;34.0.0"
```

Then:

```powershell
cd mobile
npm install      # first time only
npm run dist
```

This builds `mobile/dist/Ritual-<version>.apk`. After changing the app, build it again and
install it over the old one. Saved rituals are kept, as long as the new APK is built on the
same computer, because it's signed with this computer's Android debug key.

## How it works

- `npm run dist` runs `build.cjs`. That makes a static build of the web app
  (`RITUAL_TARGET=android` in `../vite.config.ts` turns on single-page mode), copies it into the
  Android project with Capacitor, and builds the APK with Gradle.
- The web app talks to Android through `src/lib/android.ts`. After every change it sends the
  rituals to the native side, and when it opens it picks up answers given on the widget or in a
  notification.
- The native code is in `android/app/src/main/java/com/ritual/habits/`:
  - `RitualStore` keeps the copy of the rituals.
  - `CheckinScheduler` and `AlarmReceiver` handle notifications.
  - `RitualWidget` is the widget.
  - `ActionReceiver` handles the widget and notification buttons.
