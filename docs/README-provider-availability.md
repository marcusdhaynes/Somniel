# Somniel Login provider availability

Admin-controlled data only: edit `public/somniel-login/provider-availability.json` in GitHub and use Somniel's ordinary reviewed Pages deployment. The stable public policy URL is:

`https://marcusdhaynes.github.io/Somniel/somniel-login/provider-availability.json`

Schema v1:
```json
{"schemaVersion":1,"disabled":[],"enabledCustom":["custom:telegram"]}
```

- Built-in providers: active only when Supabase Auth's actual settings report the provider enabled and it is not in `disabled`.
- Custom providers: first register/configure the provider correctly in Supabase; then list its ID in `enabledCustom` to declare it active, unless it is in `disabled`. Removing it or adding it to `disabled` turns it off. The public policy does not register, configure or authenticate a provider.
- The existing default preserves actual built-ins and configured Telegram. Explicit disable wins. Arrays are unique syntactically valid lower-case IDs (max 64 each); `enabledCustom` is custom-prefixed only. Older clients ignore future valid IDs they do not support, while the relay accepts only a current known active ID.
- The shared identity and native relay fetch fresh fixed policy and actual Auth settings on panel load/new authorization preflight, without persistent positive caching or background polling. Invalid/unavailable provider metadata fails closed. Changes to availability of already-supported providers require only the central policy deployment, no new APK/container. A newly supported provider may still need client feature/label support.
- Never place credentials, tokens, redirect paths, user information or arbitrary code in the public policy. Supabase secrets remain server-side.

Native MeTABolic relay uses a same-tab, one-use browser transaction (nonce, provider, timestamp; <=10 minutes) and Supabase PKCE. The verifier stays native. It accepts only the exact GitHub Pages account callback marker, clears the transaction and callback URL before returning the bounded code or generic failure to the app scheme. No other app/session/account flow is altered by the native transaction.
