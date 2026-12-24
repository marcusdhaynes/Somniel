#!/usr/bin/env bash
set -euo pipefail
root="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
source "$root/stable-signing-policy.sh"
tmp=$(mktemp -d); trap 'rm -rf -- "$tmp"' EXIT
pin=$(printf 'a%.0s' {1..64})
cat >"$tmp/base" <<'FIXTURE'
package: name='com.marcusdhaynes.somniel.stable' versionCode='501' versionName='fixture'
targetSdkVersion:'37'
native-code: 'arm64-v8a' 'x86_64'
uses-permission: name='android.permission.REQUEST_INSTALL_PACKAGES'
uses-permission: name='android.permission.UPDATE_PACKAGES_WITHOUT_USER_ACTION'
FIXTURE
cat >"$tmp/cert" <<FIXTURE
Verified using v2 scheme (APK Signature Scheme v2): true
Verified using v3 scheme (APK Signature Scheme v3): true
Signer #1 certificate SHA-256 digest: $pin
FIXTURE
pass(){ "$@" >/dev/null; echo "PASS: $*"; }
deny(){ if "$@" >/dev/null 2>&1; then echo "Unexpected acceptance: $*" >&2; exit 1; fi; echo "PASS deny: $*"; }
pass hub_version 501 0
pass hub_version 502 501
deny hub_version 501 501
deny hub_version 500 501
deny hub_version 501 -1
deny hub_version 2100000001 0
pass hub_metadata "$tmp/base" 501
deny hub_metadata "$tmp/base" 502
sed 's/\.stable/\.preview/g' "$tmp/base" >"$tmp/wrong"; deny hub_metadata "$tmp/wrong" 501
sed "s/37/34/" "$tmp/base" >"$tmp/wrong"; deny hub_metadata "$tmp/wrong" 501
sed "s/'x86_64'//" "$tmp/base" >"$tmp/wrong"; deny hub_metadata "$tmp/wrong" 501
sed '/REQUEST_INSTALL_PACKAGES/d' "$tmp/base" >"$tmp/wrong"; deny hub_metadata "$tmp/wrong" 501
sed '/UPDATE_PACKAGES_WITHOUT_USER_ACTION/d' "$tmp/base" >"$tmp/wrong"; deny hub_metadata "$tmp/wrong" 501
cp "$tmp/base" "$tmp/wrong"; echo application-debuggable >>"$tmp/wrong"; deny hub_metadata "$tmp/wrong" 501
cat "$tmp/base" "$tmp/base" >"$tmp/wrong"; deny hub_metadata "$tmp/wrong" 501
pass hub_certificate "$tmp/cert" "$pin"
deny hub_certificate "$tmp/cert" bad
deny hub_certificate "$tmp/cert" "$(printf 'b%.0s' {1..64})"
sed '/v2 scheme/s/true/false/' "$tmp/cert" >"$tmp/wrong"; deny hub_certificate "$tmp/wrong" "$pin"
sed '/v3 scheme/s/true/false/' "$tmp/cert" >"$tmp/wrong"; deny hub_certificate "$tmp/wrong" "$pin"
cp "$tmp/cert" "$tmp/wrong"; printf 'Signer #2 certificate SHA-256 digest: %s\n' "$pin" >>"$tmp/wrong"; deny hub_certificate "$tmp/wrong" "$pin"
sed '/Signer #1/d' "$tmp/cert" >"$tmp/wrong"; deny hub_certificate "$tmp/wrong" "$pin"
echo 'PASS credential-free synthetic hub public metadata; no signer, APK, install or release.'
