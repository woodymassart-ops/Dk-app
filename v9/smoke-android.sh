#!/usr/bin/env bash
set -euo pipefail

apk="project/EbonBladeCompanionV2/android/app/build/outputs/apk/debug/app-debug.apk"
activity="be.ebonblade.companion/.MainActivity"
mkdir -p v9/screenshots-android
adb install "$apk"
adb shell wm dismiss-keyguard
adb shell am start -W -n "$activity"
ready=0
for attempt in 1 2 3 4 5; do
  if timeout 20 adb shell uiautomator dump /sdcard/mordrim-window.xml >/dev/null &&
    adb shell cat /sdcard/mordrim-window.xml | grep -i mordrim >/dev/null; then
    ready=1
    break
  fi
  sleep 2
done
adb exec-out screencap -p > v9/screenshots-android/Personnage.png
if [ "$ready" -ne 1 ]; then
  adb logcat -d -t 200
  exit 1
fi
