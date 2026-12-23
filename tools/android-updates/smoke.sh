#!/usr/bin/env bash
set -euo pipefail
id=$(sed -nE "s/^package: name='([^']+)'.*/\1/p" candidate/package.txt)
if [[ "${STABLE_REPLACEMENT_PROOF:-}" == 1 ]]; then
  [[ "$GITHUB_REF" == refs/heads/verify/somniel-stable-replacement-20261223 && "$id" == com.marcusdhaynes.somniel.stable ]]
else
  [[ "$id" == *.updaterproof ]]
fi
[[ "$(adb shell getprop ro.kernel.qemu | tr -d '\r')" == 1 ]]
if adb shell pm path "$id" | grep -q '^package:'; then
  echo 'Refusing occupied qualification emulator profile' >&2; exit 1
fi
adb install candidate/Android.apk
component=$(adb shell cmd package resolve-activity --brief -a android.intent.action.MAIN -c android.intent.category.LAUNCHER "$id" | tail -1 | tr -d '\r')
[[ "$component" == "$id/"* ]]
adb shell am start -W -n "$component" | tee candidate/launch.txt
grep -q 'Status: ok' candidate/launch.txt
sleep 8
adb shell pidof "$id"
adb shell am start -W -n "$id/somniel.updates.UpdateSettings" | tee candidate/settings.txt
grep -q 'Status: ok' candidate/settings.txt
ok=0
for attempt in $(seq 1 20); do
  adb shell rm -f /data/local/tmp/somniel-update-test.xml >/dev/null 2>&1 || true
  if timeout 25s adb shell uiautomator dump /data/local/tmp/somniel-update-test.xml >/dev/null 2>&1 &&
     xml="$(adb shell cat /data/local/tmp/somniel-update-test.xml 2>/dev/null)" &&
     grep -Fq 'No production update channel is configured' <<<"$xml"; then
    ok=1; break
  fi
  sleep 2
done
test "$ok" = 1
echo 'PASS: disposable launcher APK installed; update settings open; production feed absent' | tee -a candidate/settings.txt
