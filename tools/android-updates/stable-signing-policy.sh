#!/usr/bin/env bash
# Strict public metadata validation for the separately authorized hub package.
set -euo pipefail
hub_fail(){ echo "Hub signing qualification failed: $*" >&2; return 1; }
hub_version(){
 local version="$1" watermark="$2"
 [[ "$version" =~ ^[1-9][0-9]{0,9}$ && "$watermark" =~ ^(0|[1-9][0-9]{0,9})$ ]] || { hub_fail "invalid version or watermark"; return 1; }
 ((10#$version <= 2100000000 && 10#$version > 10#$watermark)) || { hub_fail "version did not increase"; return 1; }
}
hub_metadata(){
 local report="$1" version="$2"
 [[ $(grep -c '^package: ' "$report") = 1 ]] || { hub_fail "ambiguous package"; return 1; }
 grep -Fq "package: name='com.marcusdhaynes.somniel.stable' versionCode='$version'" "$report" || { hub_fail "wrong stable package or version"; return 1; }
 grep -Eq "^targetSdkVersion:'(3[5-9]|[4-9][0-9])'$" "$report" || { hub_fail "SDK too old"; return 1; }
 for abi in arm64-v8a x86_64; do grep -Eq "^native-code:.*'$abi'" "$report" || { hub_fail "missing ABI: $abi"; return 1; }; done
 if grep -q '^application-debuggable' "$report"; then hub_fail "debuggable stable APK"; return 1; fi
 grep -Fq 'android.permission.REQUEST_INSTALL_PACKAGES' "$report" && grep -Fq 'android.permission.UPDATE_PACKAGES_WITHOUT_USER_ACTION' "$report" || { hub_fail "required updater permission absent"; return 1; }
}
hub_certificate(){
 local report="$1" pin="$2" actual
 [[ "$pin" =~ ^[a-f0-9]{64}$ ]] || { hub_fail "wrong public certificate pin format"; return 1; }
 grep -Fxq 'Verified using v2 scheme (APK Signature Scheme v2): true' "$report" &&
 grep -Fxq 'Verified using v3 scheme (APK Signature Scheme v3): true' "$report" || { hub_fail "missing signature scheme"; return 1; }
 [[ $(grep -Ec '^Signer #[0-9]+ certificate SHA-256 digest:' "$report") = 1 ]] || { hub_fail "missing/multiple signers"; return 1; }
 actual=$(sed -n 's/^Signer #1 certificate SHA-256 digest: //p' "$report")
 [[ "$actual" = "$pin" ]] || { hub_fail "wrong pinned signer"; return 1; }
}
