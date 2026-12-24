#!/usr/bin/env bash
# Runs in the GitHub build, on an emulated phone: install, start a round, close the app, continue the round.
set -euo pipefail
app=lu.andreasbraun.smallstate
mkdir -p phone
adb install SmallState-*.apk
adb logcat -c

shot() { adb exec-out screencap -p > "phone/$1.png"; }
screen() { adb shell uiautomator dump /sdcard/ui.xml >/dev/null 2>&1 && adb shell cat /sdcard/ui.xml; }

# Taps the middle of the first element whose text contains $1; waits up to a minute for it.
tap() {
  local b
  for _ in $(seq 1 20); do
    b=$(screen | tr '>' '\n' | grep -F "$1" | grep -oE 'bounds="[^"]*"' | head -1 | grep -oE '[0-9]+' | tr '\n' ' ') || true
    if [ -n "$b" ]; then
      set -- $b
      adb shell input tap $((($1 + $3) / 2)) $((($2 + $4) / 2))
      sleep 2
      return 0
    fi
    sleep 3
  done
  echo "not on the screen: $1"
  shot failed
  adb logcat -d | grep -iE 'chromium|capacitor|AndroidRuntime' | tail -40 || true
  return 1
}

adb shell am start -W -n $app/.MainActivity
sleep 8
shot 1-start
tap "New round"
shot 2-news
tap "Receive the envoys"
shot 3-envoy

adb shell am force-stop $app
adb shell am start -W -n $app/.MainActivity
sleep 5
shot 4-after-closing
tap "Continue: year 1"
shot 5-continued

if adb logcat -d | grep -E "FATAL EXCEPTION|Uncaught"; then exit 1; fi
if adb shell dumpsys package $app | grep "android.permission.INTERNET"; then echo "the app asks for the network"; exit 1; fi
echo "The app starts, plays, keeps its round and has no network permission."
