#!/usr/bin/env bash
set -euo pipefail
umask 077
root="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
source "$root/stable-signing-policy.sh"
scratch="$(mktemp -d "${RUNNER_TEMP:?runner temp}/android-signer.XXXXXX")"
cleanup(){ rm -rf -- "$scratch"; if [[ "${PHASE:-}" == proof ]]; then rm -f -- "$RUNNER_TEMP/test-signing.p12"; fi; }
trap cleanup EXIT
[[ "${VERSION_CODE:-}" =~ ^[1-9][0-9]{0,9}$ && "${APP_CERT_SHA256:-}" =~ ^[a-f0-9]{64}$ ]]
case "${PHASE:-}" in
proof)
 key="$RUNNER_TEMP/test-signing.p12"
 [[ -f "$key" && ! -L "$key" ]]
 export SIGNING_STORE_PASSWORD=disposable-test-only SIGNING_KEY_PASSWORD=disposable-test-only
 KEY_ALIAS=updater-test
 mapfile -t builds < <(find src-tauri/gen/android/app/build/outputs/apk -name '*unsigned.apk' -type f)
 ;;
production)
 [[ "${GITHUB_REPOSITORY:-}" == marcusdhaynes/Somniel ]]
 [[ "${GITHUB_REF:-}" == refs/heads/main || "${GITHUB_REF:-}" == refs/heads/verify/android-owner-custody-qualification-20261224 ]]
 [[ "${GITHUB_REF_PROTECTED:-}" == true ]]
 [[ "${GITHUB_SHA:-}" =~ ^[a-f0-9]{40}$ && "${OWNER_APPROVED_SOURCE_SHA:-}" == "$GITHUB_SHA" ]]
 hub_version "$VERSION_CODE" "${LAST_PUBLISHED_VERSION:?verified last published version}"
 [[ "$APP_CERT_SHA256" != 1d695d8036b6a0947d56160103fcf304da890efc4b7f9ab4a6dc8f34e6813c5b ]]
 [[ -f signing-input/source-sha && ! -L signing-input/source-sha && "$(cat signing-input/source-sha)" == "$GITHUB_SHA" ]]
 [[ -f signing-input/SHA256SUMS.txt && ! -L signing-input/SHA256SUMS.txt ]]
 [[ $(wc -l < signing-input/SHA256SUMS.txt) == 1 ]]
 grep -Ex '[0-9a-f]{64}  Android-unsigned\.apk' signing-input/SHA256SUMS.txt >/dev/null
 [[ -f signing-input/Android-unsigned.apk && ! -L signing-input/Android-unsigned.apk ]]
 (cd signing-input && sha256sum --check --strict SHA256SUMS.txt)
 [[ "${SIGNING_INPUT_SHA256:-}" =~ ^[a-f0-9]{64}$ && "$(sha256sum signing-input/Android-unsigned.apk | cut -d' ' -f1)" == "$SIGNING_INPUT_SHA256" ]]
 builds=(signing-input/Android-unsigned.apk)
 key="$scratch/android-distribution.p12"
 ;;
*) echo "Unknown signer phase"; exit 1;;
esac
[[ "${#builds[@]}" == 1 && -f "${builds[0]}" && ! -L "${builds[0]}" && -s "${builds[0]}" ]]
tools="$(find "$ANDROID_HOME/build-tools" -mindepth 1 -maxdepth 1 -type d | sort -V | tail -1)"
id=com.marcusdhaynes.somniel.stable
"$tools/aapt" dump badging "${builds[0]}" > "$scratch/unsigned-package.txt"
hub_metadata "$scratch/unsigned-package.txt" "$VERSION_CODE"
if "$tools/apksigner" verify "${builds[0]}" >/dev/null 2>&1; then echo "Expected unsigned input"; exit 1; fi
[[ ! -e candidate ]]
if [[ "$PHASE" == production ]]; then
 [[ -n "${KEYSTORE_B64:-}" && -n "${SIGNING_STORE_PASSWORD:-}" && -n "${SIGNING_KEY_PASSWORD:-}" && -n "${KEY_ALIAS:-}" ]]
 printf '%s' "$KEYSTORE_B64" | base64 --decode > "$key"
 unset KEYSTORE_B64
fi
mkdir "$scratch/held"
"$tools/zipalign" -p -f 4 "${builds[0]}" "$scratch/aligned.apk"
"$tools/apksigner" sign --ks "$key" --ks-key-alias "$KEY_ALIAS" --ks-pass env:SIGNING_STORE_PASSWORD --key-pass env:SIGNING_KEY_PASSWORD --v2-signing-enabled true --v3-signing-enabled true --out "$scratch/held/Android.apk" "$scratch/aligned.apk"
"$tools/apksigner" verify --verbose --print-certs "$scratch/held/Android.apk" > "$scratch/held/certificate.txt"
"$tools/zipalign" -c -p 4 "$scratch/held/Android.apk"
hub_certificate "$scratch/held/certificate.txt" "$APP_CERT_SHA256"
"$tools/aapt" dump badging "$scratch/held/Android.apk" > "$scratch/held/package.txt"
hub_metadata "$scratch/held/package.txt" "$VERSION_CODE"
(cd "$scratch/held" && sha256sum Android.apk > SHA256SUMS.txt)
printf 'Build mode: %s\nSource commit: %s\nNo publication performed.\n' "$PHASE" "$GITHUB_SHA" > "$scratch/held/README.txt"
if [[ "$PHASE" == production ]]; then
 python3 - "$id" "$scratch/held" <<'PY'
import hashlib,json,os,pathlib,sys
root=pathlib.Path(sys.argv[2]); p=root/"Android.apk"
v=int(os.environ["VERSION_CODE"])
with p.open("rb") as f: raw=hashlib.file_digest(f,"sha256").hexdigest()
base=f"https://github.com/{os.environ['GITHUB_REPOSITORY']}/releases/download"
data=dict(schema=1,packageName=sys.argv[1],versionCode=v,apkUrl=f"{base}/android-v{v}/Android.apk",sha256=raw,signerSha256=os.environ["APP_CERT_SHA256"])
(root/"android-update.json").write_text(json.dumps(data,separators=(",",":"))+"\n")
PY
 rm -f -- "$key"
fi
mv "$scratch/held" candidate
