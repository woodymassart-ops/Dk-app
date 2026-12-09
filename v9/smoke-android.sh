#!/usr/bin/env bash
set -euo pipefail

apk="project/EbonBladeCompanionV2/android/app/build/outputs/apk/debug/app-debug.apk"
package="be.ebonblade.companion.preview"
activity="$package/be.ebonblade.companion.MainActivity"
mkdir -p v9/screenshots-android
adb install "$apk"
adb shell wm dismiss-keyguard
adb shell wm size 720x1280
adb shell wm density 280
startup="$(adb shell am start -W -n "$activity" | tr -d '\r')"
printf '%s\n' "$startup"
if ! grep -Fxq 'Status: ok' <<< "$startup"; then
  adb logcat -d -t 200
  exit 1
fi
pid=""
for attempt in $(seq 1 16); do
  pid="$(adb shell pidof "$package" | tr -d '\r' | awk '{print $1}' || true)"
  if [ -n "$pid" ] && adb shell cat /proc/net/unix | grep "webview_devtools_remote_$pid" >/dev/null; then
    break
  fi
  sleep 1
done
if [ -z "$pid" ]; then
  adb logcat -d -t 350
  exit 1
fi
adb forward tcp:9222 "localabstract:webview_devtools_remote_$pid"
status=0
node v9/android-webview-check.mjs || status=$?
capture=v9/screenshots-android/Personnage.png
for attempt in 1 2 3; do
  if timeout 8 adb exec-out screencap -p > "$capture" &&
     [ "$(od -An -tx1 -N8 "$capture" | tr -d ' \n')" = 89504e470d0a1a0a ]; then
    break
  fi
  if [ "$attempt" -eq 3 ]; then
    rm -f -- "$capture"
    if [ "$status" -eq 0 ]; then status=1; fi
  else
    sleep 2
  fi
done
if [ "$status" -ne 0 ]; then
  adb logcat -d --pid="$pid" || true
  adb logcat -d -t 350
  exit "$status"
fi
