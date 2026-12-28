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

### Optional Shellagram messaging-authorization intent

The shared v1 panel supports an unchecked, Telegram-only "Also connect my Telegram messages to Shellagram" checkbox. It is hidden unless a host supplies the explicitly qualified capability `shellagramConsent: {officialOwnerApprovalReady: true, startOfficialOwnerApproval}` to `mountSomnielLogin`. Existing embeddings, provider settings, login URLs and app-specific sessions are unchanged. The checkbox is solely an opt-in request; it is not proof of identity, authorization, or permission to retrieve any messages.

For a qualified host, capture the opt-in in the actual Telegram button click using `mounted.shellagramConsent.takeIntent(provider,event)` before async PKCE operations. The tab-local `createShellagramConsentIntents` adapter stores only the boolean intent's challenge binding and exact HTTPS return URL for ten minutes; cancel or switch providers clears it. Consume it only after the normal PKCE exchange succeeds, then use the host's reviewed account-bound, official Telegram authorization adapter. Never treat the browser's intent as a security grant; the service must independently verify the authenticated Somniel identity, exact Telegram account, and explicit official owner authorization. Do not expose the checkbox on any live embedding until that whole path and cancellation/revocation have passed. A failure must not disrupt normal Somniel login.
