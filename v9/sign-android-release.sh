#!/usr/bin/env bash
set -euo pipefail

if [[ $# != 2 || ! -f "$1" || -e "$2" ]]; then
  printf '%s\n' 'Usage: bash v9/sign-android-release.sh app-release-unsigned.apk signed.apk' >&2
  exit 2
fi

: "${ANDROID_HOME:?Set the Android SDK path}"
: "${MORDRIM_ANDROID_KEYSTORE:?Set the path to the release keystore}"
: "${MORDRIM_ANDROID_KEY_ALIAS:?Set the release key alias}"
: "${MORDRIM_ANDROID_STORE_PASSWORD:?Provide the keystore password in the environment}"
: "${MORDRIM_ANDROID_KEY_PASSWORD:?Provide the key password in the environment}"
: "${MORDRIM_ANDROID_CERT_SHA256:?Set the expected signing certificate SHA-256}"

tools="$ANDROID_HOME/build-tools/35.0.0"
temp_dir="$(mktemp -d)"
trap 'rm -f -- "$temp_dir/aligned.apk" "$temp_dir/signed.apk" "$temp_dir/signed.apk.idsig"; rmdir -- "$temp_dir"' EXIT

"$tools/zipalign" -P 16 -f 4 "$1" "$temp_dir/aligned.apk"
"$tools/apksigner" sign --ks "$MORDRIM_ANDROID_KEYSTORE" --ks-key-alias "$MORDRIM_ANDROID_KEY_ALIAS" \
  --ks-pass env:MORDRIM_ANDROID_STORE_PASSWORD --key-pass env:MORDRIM_ANDROID_KEY_PASSWORD \
  --v4-signing-enabled false --out "$temp_dir/signed.apk" "$temp_dir/aligned.apk"
certificates="$("$tools/apksigner" verify --verbose --print-certs "$temp_dir/signed.apk")"
if ! grep -Fxq 'Verified using v2 scheme (APK Signature Scheme v2): true' <<< "$certificates"; then
  printf '%s\n' 'The APK Signature Scheme v2 verification is required.' >&2
  exit 1
fi
actual="$(awk -F': ' '/^Signer #[0-9]+ certificate SHA-256 digest:/ {print tolower($2)}' <<< "$certificates")"
expected="$(printf '%s' "$MORDRIM_ANDROID_CERT_SHA256" | tr '[:upper:]' '[:lower:]' | tr -d ':[:space:]')"
if [[ ! "$expected" =~ ^[0-9a-f]{64}$ || "$actual" != "$expected" ]]; then
  printf '%s\n' 'Signing certificate fingerprint mismatch.' >&2
  exit 1
fi
# Do not overwrite a package created by another invocation.
(set -o noclobber; cat -- "$temp_dir/signed.apk" > "$2")
