#!/usr/bin/env bash
set -euo pipefail

apk="project/EbonBladeCompanionV2/android/app/build/outputs/apk/debug/app-debug.apk"
package="be.ebonblade.companion.preview"
activity="$package/be.ebonblade.companion.MainActivity"
mkdir -p v9/screenshots-android
adb install "$apk"
adb shell wm dismiss-keyguard
startup="$(adb shell am start -W -n "$activity" | tr -d '\r')"
printf '%s\n' "$startup"
if ! grep -Fxq 'Status: ok' <<< "$startup"; then
  adb logcat -d -t 200
  exit 1
fi
sleep 3
adb exec-out screencap -p > v9/screenshots-android/Personnage.png
test "$(od -An -tx1 -N8 v9/screenshots-android/Personnage.png | tr -d ' \n')" = 89504e470d0a1a0a
adb shell pidof "$package"
