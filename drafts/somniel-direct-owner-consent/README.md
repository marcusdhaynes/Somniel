# Direct owner-consent bridge: DRAFT, not enabled or deployed

The first explicit integration is the **actual canonical Somniel account portal**
(\`public/somniel-login/account/portal.mjs\`), on top of the existing direct
Telegram OAuth/PKCE provider sign-in. Its reviewed capability registry
(\`public/somniel-login/v1/shellagram-owner-consent-config.mjs\`) is deliberately
empty. Do not register a real app until the complete owner authorization,
cross-account, revocation, and return-path acceptance tests pass. Existing
provider/link/merge/native-relay flows are not replaced.

The same direct adapter is reusable in other participating apps, but the shared
panel is presentation only: each app owns its PKCE callback, sign-in session and
app-specific data authorization. Consumers must adopt and qualify the adapter
with their actual registered HTTPS return URL. No implicit all-app activation or
new shared login tokens.

## Intended trust-boundary flow

1. In a qualified host, the unchecked-by-default checkbox requests a separate
   Shellagram connection for the user's own Telegram account. The host retains
   the normal existing OAuth/PKCE flow, captures only a tab-local expiring intent
   bound to the actual challenge, and does nothing extra if unchecked.
2. After the existing primary callback succeeds, the client calls a proposed
   **same Supabase project's** confined authenticated endpoint
   \`/functions/v1/somniel-shellagram-owner-intent\`. An existing app bearer
   credential never leaves the existing auth project's trust domain and no
   refresh/access token is passed to another application. The body has only
   operation, exact registered app and callback, random state (and one-use
   result reference on return); no claimed account IDs. No message data.
3. The **not implemented/deployed** endpoint needs a reviewed upstream adapter
   to derive the actual verified live Somniel session, immutable Somniel UUID,
   independently confirmed numeric Telegram ID, and opaque session-bound
   server context. A checked box, Telegram OIDC identity claims, user metadata,
   phone, or an access token by themselves cannot confer MTProto access.
   Identity credentials are intentionally not forwarded to the private service.
4. The private server bridge in this directory requires exact app/callback
   registry and that qualified session authority. It checks an existing grant
   only for the exact verified owner. For a new connection it issues an opaque,
   one-use, short-lived launch, delivered by HTTPS form POST to the explicitly
   registered consent service. No query-string credential. The consent site's
   trusted handler must validate Origin, bind launch to its private browser
   session, render its explicit authorization UI and request genuine official
   Telegram approval (including required 2FA). The private service must itself
   perform and verify that approval; this bridge cannot authorize messages.
5. After explicit owner authorization/cancellation and independent result
   verification, only a one-use status reference and state return to the exact
   originating app URL. The app submits them to the same trusted authority
   endpoint, which independently rechecks the original live session and actual
   same-owner valid grant before reporting status. No grant, provider token,
   Telegram session, passphrase, messages, or remote anonymous access are
   returned. Ordinary sign-in remains active on any optional connection failure.

## Production blockers (currently **not qualified**)

- No real confined endpoint exists for the current direct-app auth path; the
  isolated pilot has a separate central PKCE identity session, not the existing
  app callback. Implementing the endpoint requires an approved deployment and
  actual direct session authority adapter. Do not enable native OAuth2.1 or
  change existing shared Auth/provider/database permissions just to get it.
- The existing pilot's server-owned refresh credential allows independent
  revalidation without handing it to apps; it cannot be reused for unrelated
  direct app sessions. For direct app sessions, demonstrate authoritative
  liveness/revocation and stable binding without copying app refresh/access
  tokens to other origins or granting broad/shared database roles. Verifying
  only a still-valid JWT/\`getUser\` is not a proof of immediate revocation.
- Confirm actual Telegram identity mapping from verified provider data, not
  user-editable metadata or phone. The same numeric Telegram account must
  independently approve real official messaging access using the documented
  Telegram QR/2FA flow; live pilot owner approval has not been successfully
  demonstrated.
- Add the exact trusted project endpoint, hardened public form handler and
  private mTLS owner-service adapter. Test rate limits, cookie/CSRF, replay,
  exact app routes, explicit cancellation, revocation, persistence and failure
  isolation using the account owner's authorized test session. Then register
  each app in both server and client registries and qualify its real callback.
- Keep checkbox hidden when unavailable, preserve existing primary sign-ins
  and app-specific storage, and do not deploy misleading UI-only authorization.

## Tests

\`node --test scripts/test-shellagram-consent-direct.mjs\`: synthetic bridge
and adapter end-to-end, positive existing-owner and new officially confirmed
result, refusal of forged checkbox/boolean, wrong origin/account/session,
expiry/revocation/replay, exact return and restart.

\`node --experimental-vm-modules --test scripts/test-shellagram-consent-portal.mjs\`:
executes actual canonical account portal source using the real identity client
with synthetic provider responses and synthetic DOM, verifies normal login
when disabled/unchecked, optional failure, declined result and mismatched
return/account. The feature's real browser UI itself is covered by PR #51's
Chrome contract fixture. No real Telegram account or messages accessed.
