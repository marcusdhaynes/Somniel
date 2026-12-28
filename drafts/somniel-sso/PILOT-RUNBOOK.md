# Controlled pilot runbook — not production

The draft services have distinct responsibilities. The central service handles
identity; the private owner-consent service never exposes messages or raw
Telegram sessions. This is a proposed isolated pilot, not a live feature or
deployment authorization. No shared Supabase OAuth-server setting or RLS
change is needed to run the identity-only pilot.

## Exact proposed route boundaries (verify DNS ownership/conflicts first)

- Central first-party HTTPS origin: `https://login.somniel.com`.
- Register only its exact direct identity-provider callback:
  `https://login.somniel.com/sso/provider/callback`. Do not replace existing
  Site URL, provider credentials or callback entries; do not add wildcards.
- First RP pilot: client ID `shellagram-pilot`, separately registered server
  credential, exact origin `https://shellagram-sso-test.somniel.com` and
  callback `https://shellagram-sso-test.somniel.com/sso/callback`.
  These are proposals; neither DNS nor provider allowlist has been modified.
- Private owner consent: dedicated private-network service
  `https://shellagram-owner-pilot.internal:3443`; never expose to public DNS,
  reverse-proxy public routes, or app/browser callers. Only the central service
  may communicate using mTLS plus a signed single-use assertion with audience
  `shellagram-owner-consent`. Never reuse ordinary identity signing keys here.

## Build artifacts and isolated runtime boundaries

- Central: build `IdentityPilot.Dockerfile` from `drafts/somniel-sso`, using
  an independently verified immutable Node 22 image digest as NODE_IMAGE.
  The isolated runtime lockfile includes JOSE only, no Supabase CLI.
- Shellagram: build `rebuild/drafts/OwnerPilot.Dockerfile` from `rebuild`
  on the separate draft branch, same verified image policy. It includes the
  existing official QR adapter and the separate owner-consent service only;
  it does not copy or run the legacy web server.
- Both run as non-root; use separate read-only root filesystems, no privileged
  mode/host mounts, no docker socket, no extra capabilities, independent
  encrypted persistent volumes and separate secret mounts. Preserve each
  volume/key across restarts; use owner-only permissions and encrypted
  backups. The central service's internal :3080 is reachable only by its
  scoped TLS reverse proxy using the exact Host header. The owner service's
  :3443 is private mTLS only. Rate-limit both at their ingress boundary.
- Use an isolated server instance/network only after confirming capacity;
  do not use or modify any other Somniel application's container, volume,
  deployment, provider setting or key. No new billed service is assumed.
- Docker image builds have not been executed on the current executor
  (Docker/Podman unavailable); syntax/locked dependency and local service
  qualification are separate from container qualification.

### Required central runtime mounts

- `/run/secrets/identity-pilot.json` (proposed fields):
  `origin`, `issuer` (exact origin plus slash), `callback`,
  `providerIssuer` (existing approved Supabase project auth endpoint),
  `provider` (e.g. existing custom:telegram), `keyId`, and exact `clients`
  registry mapping each client ID to its origin and callback.
- `/run/secrets/identity-signing-private.jwk`: independent ES256 key. Publish
  only corresponding public verification key to approved app servers.
- `/run/secrets/supabase-publishable-key`: existing project publishable key,
  not a service role credential.
- `/run/authority/identity-authority.mjs`: reviewed private implementation
  for confidential client authentication, verified session registration,
  verified provider-session resolution, and authoritative individual-session
  liveness/revocation. It must never forward Supabase access/refresh tokens;
  the draft verified direct adapter returns only authenticated subject and
  signed provider session ID/expiry. **This production authority is not
  implemented or supplied.** Do not substitute a permissive implementation
  or treat access-token expiry alone as immediate revocation.
- Set SOMNIEL_PILOT_MODE=isolated-identity-only. The launcher deliberately
  refuses owner-consent activation pending real service review; it must not
  be presented as a working checked login.

### Required private owner-consent runtime mounts

- `/run/secrets/owner-pilot.json`: exact central issuer, independent consent
  key ID, exact SHA-256 fingerprint of the central service mTLS certificate.
- Central consent public JWK; independent random 32-byte encrypted-storage
  key; private service TLS key/cert; dedicated pilot CA; Telegram developer
  API ID/hash for the approved test application. None are included.
- `/run/authority/owner-authority.mjs`: authoritative live verification of
  exact Somniel UUID + independently verified numeric Telegram account ID +
  central session binding. Telegram OIDC subject must not be assumed numeric;
  missing/mismatched verified account mapping must deny the flow.
- Set OWNER_PILOT_MODE=isolated-owner-consent. The service has no general
  messaging or legacy share routes. Only signed, short-lived, operation-bound
  owner-consent assertions from authenticated private central transport
  are accepted. A separate real 2FA owner flow is not supported yet; the
  current draft fails closed rather than collecting the password.

## Minimal controlled acceptance sequence

1. Review build/runtime, independent storage and secrets, exact callback
   ownership, scoped app registry, and authoritative session/mapping adapters;
   verify actual upstream direct provider callback/PKCE behavior using an
   explicitly consenting test identity. Validate TLS and service identity.
2. Build and boot isolated identity pilot and internal owner service.
   Qualify restart, revocation, failed callback, client/owner mismatch,
   rate limits, secret redaction, and existing provider fallback. Confirm no
   public access to private service and no other app/config changes.
3. Only after real owner consent adapter review, enable the optional checkbox
   on the scoped test RP (existing fixture gate must not simply be removed).
   Use an officially registered test Telegram account under the tester's
   control. Check checkbox, complete normal identity login, visibly consent
   to messaging, scan official QR using that same account. If official 2FA
   is required, this pilot must report the missing reviewed 2FA flow instead
   of collecting or bypassing it. Verify cancel and wrong-account rejection.
4. Verify app callback exactly, no raw token/session leakage, no legacy
   promotion/vault/passphrase activation. Tablet must first authenticate as
   the SAME Somniel account through its own trusted app session; it may
   then use its authorized owner-only connection while valid. No anonymous
   or arbitrary unauthenticated device access. Use synthetic test messages
   only, not private conversations; restart and revoke to test denial.
5. Existing full Shellagram calendar/media/browser/native feature compatibility
   and per-app SSO adoption remain separate gates. Do not claim all apps
   updated or that real Telegram content viewing is operational on the
   current draft. No merge, DNS, provider, production or billing change
   until the approved pilot passes.
