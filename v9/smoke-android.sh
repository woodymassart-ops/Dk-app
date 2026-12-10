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
  timeout -k 2 8 adb logcat -d -t 200 || true
  exit 1
fi
pid=""
webview_ready=false
for attempt in $(seq 1 16); do
  pid="$(adb shell pidof "$package" | tr -d '\r' | awk '{print $1}' || true)"
  if [ -n "$pid" ] && adb shell cat /proc/net/unix | grep "webview_devtools_remote_$pid" >/dev/null; then
    webview_ready=true
    break
  fi
  sleep 1
done
if [ "$webview_ready" != true ]; then
  echo "Android WebView DevTools socket did not become ready"
  timeout -k 2 8 adb logcat -d -t 350 || true
  exit 1
fi
adb shell run-as "$package" mkdir -p files
adb shell -T run-as "$package" tee files/recette-windows.mordrim < v9/transfer-recette/windows.mordrim > /dev/null
expected_hash="$(sha256sum v9/transfer-recette/windows.mordrim | cut -d ' ' -f1)"
actual_hash="$(adb exec-out run-as "$package" cat files/recette-windows.mordrim | sha256sum | cut -d ' ' -f1)"
if [ "$expected_hash" != "$actual_hash" ]; then
  echo "Android transfer fixture changed while copying"
  exit 1
fi
fixture_dir="$(adb shell run-as "$package" pwd | tr -d '\r')"
export MORDRIM_ANDROID_TEST_FILE="$fixture_dir/files/recette-windows.mordrim"
adb forward tcp:9222 "localabstract:webview_devtools_remote_$pid"
status=0
node v9/android-webview-check.mjs || status=$?
if [ "$status" -eq 0 ]; then
  sleep 2
  timeout -k 2 16 adb wait-for-device || status=$?
  if [ "$status" -eq 0 ]; then
    node v9/android-webview-check.mjs --after-restore || status=$?
  fi
  if [ "$status" -eq 0 ]; then
    if ! timeout -k 2 8 adb shell run-as "$package" ls files | grep -Eq '^mordrim-avant-restauration-[0-9]+\.mordrim[[:space:]]*$'; then
      echo "No Android recovery file in the application storage"
      status=1
    fi
  fi
fi
capture=v9/screenshots-android/Personnage.png
for attempt in 1 2 3; do
  if timeout -k 2 8 adb exec-out screencap -p > "$capture" &&
     [ "$(od -An -tx1 -N8 "$capture" | tr -d ' \n')" = 89504e470d0a1a0a ]; then
    break
  fi
  if [ "$attempt" -eq 3 ]; then
    rm -f -- "$capture"
    if [ "$status" -eq 0 ] && [ ! -s v9/screenshots-android/WebView.png ]; then status=1; fi
  else
    sleep 2
  fi
done
if [ "$status" -ne 0 ]; then
  timeout -k 2 8 adb logcat -d --pid="$pid" || true
  timeout -k 2 8 adb logcat -d -t 350 || true
  exit "$status"
fi
