#!/usr/bin/env bash
# Runs in the GitHub build, on an emulated phone: install, start a round, close the app, continue the round.
set -euo pipefail
app=lu.andreasbraun.smallstate
mkdir -p phone
adb install SmallState-*.apk
adb logcat -c
adb shell settings put global hide_error_dialogs 1 # the emulator's home screen sometimes hangs and covers the app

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

# On the map the carts never stand still, and uiautomator only reads a screen at rest. Tap by position there.
tap_at() { adb shell input tap "$1" "$2"; sleep 8; }

# how the phone shows the app: its icon, and the moment while it starts (pictures only, nothing here can fail the check)
adb shell am start -a android.settings.APPLICATION_DETAILS_SETTINGS -d package:$app >/dev/null || true
sleep 6
shot 0-icon
adb shell input keyevent HOME
sleep 3
adb shell "am start -n $app/.MainActivity; for i in 1 2 3 4 5 6 7 8; do screencap -p /sdcard/starting-\$i.png; done" || true
for i in 1 2 3 4 5 6 7 8; do adb pull "/sdcard/starting-$i.png" "phone/0-starting-$i.png" >/dev/null || true; done
sleep 10
shot 1-start
tap "New round"
sleep 8
shot 2-news
tap_at 792 1172      # thank the steward for the advice
tap_at 540 2230      # receive the envoys
tap_at 792 1172      # and once more
shot 3-envoy
tap_at 200 2230      # refuse, first tap shows the effect
tap_at 200 2230      # second tap does it
shot 4-next-envoy

# Music while the game is open, silence as soon as it is not.
uid=$(adb shell pm list packages -U $app | grep -oE 'uid:[0-9]+' | head -1 | cut -d: -f2)
sounding() { adb shell dumpsys audio | grep -E "AudioPlaybackConfiguration.*u/pid:$uid/.*state:started" || true; }
open=$(sounding)
adb shell input keyevent HOME
sleep 5
away=$(sounding)
printf 'open:\n%s\naway:\n%s\n' "$open" "$away" | tee phone/audio.txt
adb shell dumpsys audio | grep -A12 'Audio Focus stack' | tee -a phone/audio.txt || true
if [ -z "$open" ]; then echo "no sound while the game is open"; exit 1; fi
if [ -n "$away" ]; then echo "the game sounds in the background"; exit 1; fi

adb shell am force-stop $app
adb shell am start -W -n $app/.MainActivity
sleep 10
shot 5-after-closing
tap "Continue: year 1" # the round survived
sleep 8
shot 6-continued

# Only the game's own log counts: Android's services on the emulator report errors of their own.
adb logcat -d --uid="$uid" > phone/log.txt
if ! grep -q "Capacitor" phone/log.txt; then echo "the game's log is missing, so this check proves nothing"; exit 1; fi
if grep -E "FATAL EXCEPTION|(chromium|Capacitor/Console).*(Uncaught|Error)" phone/log.txt; then echo "the game reported an error"; exit 1; fi
if adb logcat -d | grep "ANR in $app"; then echo "the game stopped responding"; exit 1; fi
if adb shell dumpsys package $app | grep "android.permission.INTERNET"; then echo "the app asks for the network"; exit 1; fi
echo "The app starts, plays, keeps its round and has no network permission."
