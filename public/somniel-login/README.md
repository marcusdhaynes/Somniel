# Somniel Login — canonical reusable panel

**User command:** "Add Somniel Login" means integrate this centrally maintained login UI, NOT recreate or copy it as a new independent design.

Canonical GitHub source: `marcusdhaynes/Somniel/public/somniel-login/v1/panel.mjs`.
Stable runtime URL: https://marcusdhaynes.github.io/Somniel/somniel-login/v1/panel.mjs
Use a cache-busting query at login-page boot and a stable v1 contract. The host app imports this module at runtime, calls mountSomnielLogin(root,{appName,stage}), then binds its secure app-specific auth adapter. Do not bake a copy into production as the primary source. For offline/recovery, an explicitly marked last-known-good snapshot may be used. New design changes propagate on subsequent login-page loads after the central Pages deploy and cache expiry; already-open pages do not hot swap during an authentication flow.

## Contract
- UI renders email/password login, registration, verification, 18 accessible icon-only controls grouped in the requested order: Main (Google, Apple, Microsoft, Amazon, GitHub, LinkedIn); Social (Meta, X, Instagram, Snapchat, TikTok, Reddit); Communication (WhatsApp, Telegram, LINE); Gaming (Discord, Twitch, Steam). Optional stage element receives the neon ribbon background. Steam requires an OpenID 2.0 identity broker; WhatsApp requires a separately verified phone authentication integration and is not a general OAuth login provider. Custom providers are disabled until verified configured.
- Form and element IDs are stable v1 interface. Provider metadata is returned by mount; use data-provider-id and data-provider on buttons rather than hard-coded indexes.
- Provider availability must be derived from the app's actual auth configuration. Disable unsupported options. No synthetic account or fake success.
- Keep credentials, tokens, password processing and callback exchanges in the host application's authenticated adapter. Use Supabase PKCE / server-side provider configuration. Do not pass credentials between apps via URLs, postMessage or central scripts. Do not store provider secrets in the UI repository.
- The same panel is not automatically a shared session or permission system. Preserve each app's authorization and schema isolation.
- Meta is Facebook Login. Telegram uses custom:telegram with OIDC. Snapchat custom:snapchat requires a verified compatible OAuth identity mapping or broker. Instagram personal-account login is unsupported; professional account API is not a general consumer login.
- Native apps need an adapter using the system browser and approved callback, not embedded credentials or an insecure WebView login.

## Integration registry
Confluence: first consumer (separate host adapter). Other applications: integrate individually, preserving existing authentication and authorization. Somniel enterprise portal still uses legacy Firebase and must not switch until its identity migration is verified.

The default embedding preserves the host application's navigation and existing login slot. Pass `stage` only for applications explicitly requesting a standalone full-screen login. All provider circles have a uniform diameter within the panel; Communication and Gaming are equal-width columns.

## Telegram sign-in and settings continuity

- **Existing account:** sign in using your usual method, open **Sign-in methods**, and choose **Connect Telegram**. Once verified, either method reaches the same Somniel account. For a new account, choose Telegram directly and add other supported sign-in methods later from the same screen.
- A provider already attached to another Somniel account is not silently merged. Differences in existing purchases, app data, or admin access require individually verified migration; Telegram usernames, phone numbers and display names are not migration keys.
- Key app account information and syncable settings by the server-verified Somniel user UUID, not the provider, Telegram handle, or email. On sign-in and reload, each app should read its own owner-scoped server data and save changes back to the same account. Offline/local preferences need a deliberate adapter and conflict handling before claiming they sync. Keep device permissions, credentials, and raw tokens off profile storage. Linking alone does not transfer old Firebase accounts or local-only settings to the cloud.
- Use the approved auth adapter and callback per app; the panel alone does not activate Telegram for other clients. The portal can manage identities on the same account after the user authenticates there; it never passes its session to another app.

### Release gate (operator)

1. In [BotFather](https://t.me/BotFather), use the Somniel-owned login bot, switch its Login Widget to OpenID Connect, and add the exact allowed redirect URI `https://tbrqqjrzknhdnwcpkqro.supabase.co/auth/v1/callback`. Obtain the **OAuth** client credentials there; do not use/reveal a bot API token. Enter the secret only in the secure Supabase provider configuration, never in chat, logs, or the repository.
2. Register `custom:telegram` as [Supabase Custom OIDC](https://supabase.com/docs/guides/auth/custom-oauth-providers) with issuer `https://oauth.telegram.org`, scopes `openid profile`, and email optional. Telegram does not provide an email. Do not request phone or messaging permissions. Keep exact app redirect allowlists, S256 PKCE, and existing sign-in providers. Verify project manual linking in staging first; do not change global auth behavior just to work around a client error. This is [Telegram’s supported OIDC flow](https://core.telegram.org/bots/telegram-login).
3. In an isolated staging preview, verify real consent and callback (new Telegram account and returning one), link Telegram to a pre-existing verified account, sign out and return through Telegram in a fresh browser, and verify identical UUID and actual saved app state. Test the reverse link direction, refusal, expiry, conflicts between two different accounts, and no data access to the other account. Do not test with a real user's app data.
4. Only after that, record `custom:telegram` in `v1/provider-readiness.mjs` (hosted Auth’s public settings does not list custom providers) and qualify each app using its real callback with existing sign-in paths unaffected. Roll back the flag if the provider is disabled. Do not mark untested hosts or local-only settings as working.
