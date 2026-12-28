# Controlled pilot runbook — not production

The draft services have distinct responsibilities. The central service handles
identity; the private owner-consent service never exposes messages or raw
Telegram sessions. This is a proposed isolated pilot, not a live feature or
deployment authorization. No shared Supabase OAuth-server setting or RLS
change is needed to run the identity-only pilot.

## Exact proposed route boundaries (verify DNS ownership/conflicts first)

- Central isolated test HTTPS origin: `https://login-sso-test.somniel.com` (a future production origin would require separate review).
- Register only its exact direct identity-provider callback:
  `https://login-sso-test.somniel.com/sso/provider/callback`. Do not replace existing
  Site URL, provider credentials or callback entries; do not add wildcards.
- First RP pilot: client ID `shellagram-pilot`, separately registered server
  credential, exact origin `https://shellagram-sso-test.somniel.com` and
  callback `https://shellagram-sso-test.somniel.com/sso/callback`.
  These are proposals; neither DNS nor provider allowlist has been modified.
- Private central boolean liveness: `https://somniel-identity-authority.internal:3444/private/session-owner/check`; mTLS and exact identity binding only. Private owner consent: dedicated private-network service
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
- The separate `pilot-compose.example.yml` is an unexecuted topology example, with independent volumes, private aliases, no public owner/authority ports, read-only root filesystems and required external secret directories. Real deployment configuration/secret custody is separately reviewed.
- Use an isolated server instance/network only after confirming capacity;
  do not use or modify any other Somniel application's container, volume,
  deployment, provider setting or key. No new billed service is assumed.
- Branch CI builds both images with a verified official Node 22.23.5 immutable digest and checks fail-closed unconfigured startup. No registry push or production deployment.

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
- `/run/secrets/central-refresh-key`: independent 32-byte encryption key for this central service's OWN normal Supabase identity session refresh credential. No service-role credential or shared database function/role is required. Refresh rotation is serialized, verified against signed issuer/session/subject and exact /user identity, persisted encrypted and never forwarded. Fail closed on failed/ambiguous refresh or signout; never retry an old refresh credential. The central reference is short-lived and sensitive checks refresh without positive caching, so provider capacity/rate-limit qualification is required before wider rollout.
- A prior restricted-DB boolean function experiment is preserved only in local-provider/experimental; it is NOT in any migration path or used by the pilot. Do not create it in shared production. Existing /user validation alone does not establish immediate revocation.
- `/run/secrets/identity-client-secrets.json`: independent confidential client credential per exact registered app.
- Identity-only mode is `SOMNIEL_PILOT_MODE=isolated-identity-only`; owner consent mode is restricted in code to the exact two test origins above and a single `shellagram-pilot` client. The future controlled real-owner test must separately approve the mode, private mTLS service credentials, central consent signing key, and real owner mapping.

### Required private owner-consent runtime mounts

- `/run/secrets/owner-pilot.json`: exact central issuer, independent consent
  key ID, exact SHA-256 fingerprint of the central service mTLS certificate.
- Central consent public JWK; independent random 32-byte encrypted-storage
  key; private service TLS key/cert; dedicated pilot CA; Telegram developer
  API ID/hash for the approved test application. None are included.
- Private mTLS request to the exact central boolean liveness endpoint, with dedicated CA, client/server certificates and fingerprints: authoritative live verification of exact Somniel UUID + independently verified numeric Telegram account ID + central session binding. Telegram OIDC subject must not be assumed numeric;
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
3. Only after scoped operational review and authority/owner-mapping qualification, enable the optional checkbox on the exact isolated test RP using the explicit pilot mode. Do not enable on a real app or wider domain.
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

## Separately runnable status-only RP

Build `RpPilot.Dockerfile` from the same context. This separate host serves only `https://shellagram-sso-test.somniel.com`; `/healthz`, `/`, `/sso/start`, exact `/sso/callback`, and local `/sso/logout`. Its server checks its own issued app grant and returns fresh verified owner-connected status; it has no messages or shared access routes. Required private mounts: `rp-pilot.json` with exact appOrigin, brokerOrigin, issuer, clientId `shellagram-pilot`, keyId; independent `rp-client-secret` matching central scoped client registry; identity signing PUBLIC JWK only. Use `SHELLAGRAM_RP_PILOT_MODE=isolated-status-rp`. The example binds public frontends only to an explicitly approved private reverse-proxy bridge IP/ports 33080 and 33081, never 0.0.0.0/public interfaces; confirm actual gateway reachability and firewall before routing. Owner and central liveness mTLS listeners have no host ports. The RP verifies the owner's connection status only, not Telegram data viewing; full separate owner app integration remains a later explicit scope.
