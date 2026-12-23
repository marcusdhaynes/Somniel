#!/usr/bin/env bash
# Candidate-only first permanent signing preflight. Does not read secret
# values except presence tests; signing itself is intentionally NOT invoked.
# Intended future protected owner-controlled signer job, after package decision.
set -euo pipefail
set +x
fail(){ printf '%s\n' "$1" >&2; exit 1; }
APK="${1:-}"
[[ "${SOMNIEL_HUB_ANDROID_APPROVED_PACKAGE:-}" == com.somniel.hub.android ]] || fail "Owner-confirmed exact package decision required"
[[ "${SOMNIEL_HUB_ANDROID_SIGNING_CUSTODY_APPROVED:-}" == 1 ]] || fail "Permanent owner-controlled signing custody not approved"
[[ "${SOMNIEL_HUB_ANDROID_CERT_SHA256:-}" =~ ^[0-9a-fA-F]{64}$ ]] || fail "Independent permanent certificate SHA-256 pin required"
[[ "${SOMNIEL_HUB_ANDROID_LAST_VERSION_CODE:-}" =~ ^[0-9]+$ ]] || fail "Verified previous public versionCode required (0 only for confirmed first public install)"
[[ "${SOMNIEL_HUB_ANDROID_QUALIFIED_APK_SHA256:-}" =~ ^[0-9a-fA-F]{64}$ ]] || fail "Exact separately-qualified unsigned APK SHA-256 required"
for name in SOMNIEL_HUB_ANDROID_KEYSTORE_B64 SOMNIEL_HUB_ANDROID_STORE_PASSWORD SOMNIEL_HUB_ANDROID_KEY_PASSWORD SOMNIEL_HUB_ANDROID_KEY_ALIAS; do
  [[ -n "${!name:-}" ]] || fail "Required owner-controlled signing input not provisioned: $name"
done
[[ -f "$APK" && -s "$APK" ]] || fail "Qualified unsigned APK required"
actual=$(sha256sum "$APK" | awk '{print $1}')
[[ "$actual" == "${SOMNIEL_HUB_ANDROID_QUALIFIED_APK_SHA256,,}" ]] || fail "Input APK digest mismatch"
TOOLS=$(find "${ANDROID_HOME:?Android SDK required}/build-tools" -mindepth 1 -maxdepth 1 -type d | sort -V | tail -1)
[[ -x "$TOOLS/aapt" && -x "$TOOLS/apksigner" && -x "$TOOLS/zipalign" ]] || fail "Pinned Android build tools required"
badging=$("$TOOLS/aapt" dump badging "$APK")
grep -q "^package: name='com.somniel.hub.android'" <<<"$badging" || fail "APK identity mismatch"
code=$(sed -n "s/^package: .*versionCode='\([0-9]*\)'.*/\1/p" <<<"$badging")
[[ "$code" =~ ^[0-9]+$ ]] || fail "Invalid APK version"
[[ "${#code}" -le 10 && "${#SOMNIEL_HUB_ANDROID_LAST_VERSION_CODE}" -le 10 ]] || fail "Version out of range"
((10#$code>10#$SOMNIEL_HUB_ANDROID_LAST_VERSION_CODE && 10#$code<=2100000000)) || fail "APK version must increase"
grep -q "^targetSdkVersion:'35'" <<<"$badging" || fail "Unexpected APK target SDK"
# This is deliberately not a signing tool, and these outputs are not a release.
root="$(cd "$(dirname "$0")/../.." && pwd)"
python3 "$root/sur/tools/verify-artifact.py" zip "$APK" --require '^AndroidManifest\.xml$' --require '^classes[0-9]*\.dex$' --require '^assets/www/index\.html$' --require '^assets/www/.+\.js$' --forbid 'stories\.json$' --forbid '^assets/www/sw\.js$'
echo 'PASS preflight only; permanent signing, exact certificate comparison, emulator install, authentication and public release still required.'
