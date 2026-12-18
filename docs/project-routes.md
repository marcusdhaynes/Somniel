# Public project routes and Downloads

Somniel's existing DreamHost and GitHub Pages builds generate one stable slug for each reviewed public catalog application and Wishless. These routes preserve the deployed owner's apex-to-www redirect and never copy query strings or fragments to other domains. The audited catalog is intentionally independent from arbitrary GitHub discovery.

- **In place:** Somniel's own route is an additional entry to the existing React site. Mnemosyne's dedicated directory and publisher stay unchanged. Axiom's specific audited static file set is fetched from its official Pages site, checked against SHA-256 digests, and served in place with subpath worker scope and restrictive headers. No arbitrary new Axiom bytes execute on the Somniel origin; if any download or pin check fails, the Axiom URL shows a transparent handoff.
- **Enumu browser preview:** production HTML/JS/CSS pinned independently; only its reviewed asset prefix is rebased to the local directory. Origin audit found no web auth, storage, cookies, worker or operational network calls. Sample and file-queue interactions stay in memory; the app’s exact Tauri-native runtime check remains mandatory for actual renaming. The older browser preview and native application are not represented as having equivalent filesystem features.
- **Existing live origins:** all other web apps retain their official origins and sign-in/storage behavior. The branded route explicitly says so and does not frame or copy them. Standalone-to-subpath migrations require application-specific service worker, storage, cookies, auth, routing and origin audits first. This includes the four explicit production domains (Calliopen, Marmaladeum, PluTrade, Seneternal); PluTrade does not switch to GitHub.
- **Wishless:** a project status/source entry, not a public web build or installer. Project X has no published route.

The compact downloads mark individual qualified assets, not arbitrary GitHub Actions artifacts. Included: public Iris and Minternet signed Android releases, Deltos Linux x86-64 AppImage/DEB/RPM, and the published Confluence Native Access package (labeled as a Minternet extension). The owner’s official Deltos Windows setup/MSI and Apple Silicon DMG, and the Minternet Windows portable EXE, are deliberate selections. Full downloads matched the SHA-256 in the respective release, and platform/format matches the publisher label and file header. Minternet’s executable and Deltos’s setup stub have no Authenticode table; Deltos MSI signing and Mac notarization were not independently established. Labels say so. REAlity’s Windows Preview is explicitly experimental in its own release notes and is not linked. Debug, simulator, unsigned iOS, rollback checkpoints and unqualified beta artifacts are also excluded; MeTABolic has no official signed APK to list. Do not solve portability gaps by linking a development artifact or masking signing limitations.

The published [Enumu 0.1.0 Linux package](https://github.com/marcusdhaynes/Enumu/releases/tag/v0.1.0) is also listed on its app card. The AMD64 Debian package was installed and visually smoke-tested in the publisher’s Ubuntu runner. The public package independently matched the published SHA-256 and the release provenance, and its metadata identifies Enumu 0.1.0. Other Enumu platform icons stay unavailable until their own packages qualify.

## Qualification

The existing publishers remain authoritative. The dedicated pre-merge workflow builds both public layouts and tests the canonical routes, icon-only accessible download links at multiple sizes, original URLs, and the in-place Axiom file entry point. Review new native artifacts against the owner-confirmed channel, asset provenance and applicable signing before pinning; do not auto-promote releases from filename/HTTP status alone.

### Origin audit for remaining ports

| App | Concrete reason to keep current origin |
| --- | --- |
| Calliopen | Live bundle contains legacy Firebase browser persistence, cookie bootstrap, account/OAuth logic. |
| Calypso | Live `app.js` uses its workspace bridge API and registers its PWA worker. |
| ChatGPT Backup | In place using seven SHA-256-pinned owner files. Archive contents stay in memory, no PWA registration; its local parser uses a blob worker under a deny-egress CSP. Only a namespaced appearance preference is saved; no old data is copied or migrated. |
| Confluence | `bootstrap.mjs` dynamically imports its deployed live app and requires WebRTC/remote integration. |
| Deltos | Google identity client, account-keyed localStorage/IndexedDB and a scoped service worker. |
| Iris | Live account overlay persists session state, uses Google OAuth/Supabase and opens WebRTC calls. |
| Marmaladeum | Origin-keyed local/session storage and persisted file handles; WebRTC plus relative relay config. |
| MeTABolic | Local journal, nutrition provider requests, app OAuth session key/PKCE and a service worker. |
| Minternet | Native bridge and Google desktop OAuth, plus preference state. |
| Pheme | `pheme.*` preferences, same-path news feed and registered worker. Live relative update include returned 404 during audit; requires publisher-integrated staging and repeat freshness checks. |
| PluTrade | Production bundle registers a root-scoped worker and uses local persistence, WebSocket market feed, and other routes under its live origin. |
| ProSeU | Live bundle includes Firebase and Supabase auth/persistence and chunks scoped to its published path. |
| REAlity | GitHub OAuth and backend reconstruction route. |
| SDGGold | IndexedDB checkpoints plus Google/Supabase sign-ins in course cloud module. |
| Seneternal | Root-scoped worker plus Supabase/OAuth, local state and peer/network sessions. |
| Shellagram | Local private export preview persists consent; requires explicit scope and user data migration review. |
| Starborn | Published bundle and source include Firebase/Supabase plus synchronized game data. |
| Subversion | IndexedDB/local subtitle projects and WebSocket collaboration with absolute asset base. |

The evidence comes from current first-party deployed HTML/JS and, for Enumu and the app's bridge contract, checked-in source. A safe subpath deployment must preserve the claimed web function, not merely return the corporate app or a screenshot under an app-looking URL.

### MeTABolic base-path candidate

`/metabolic/` displays a SHA-256-pinned MeTABolic release, including built-in food and exercise catalogs and the barcode decoder. The app uses its own local journal and account keys, existing official Supabase origin, and a worker scoped only to its directory. There is no old-data migration, no generic root API or configurable proxy, and no social redirect from this site while the provider callback is unverified. Existing-account email sign-in retains the same shared identity client; real credentials were not used. The browser suite exercises the first-login questionnaire, saves the plan to an intercepted synthetic account, signs out and back in, and confirms the existing diary and dashboard remain intact. Source modules/media are pinned to immutable commit `b12d1b20b350fca6a23b3e60c001a5404d80b8bf`; curated food/exercise collections and notices match reviewed Pages SHA-256 digests and ZXing is pinned to its immutable npm version. Missing or changed upstream bytes never load on the shared origin. To update pins, review publisher bytes again. Draft only until qualification and rollout review.

**Blank dashboard regression.** Browser diagnostics reproduced the upstream bug: journal sync and the authentication error handler both set `document.documentElement.dataset.syncStatus`, then globally update the text of `[data-sync-status]`. That selector matches `<html>` itself; the trace recorded removal of `HEAD` and `BODY`, leaving `<html data-sync-status="Synced">Synced</html>`. Minimal upstream fix in `public/app.mjs` and `public/somniel.mjs`: scope `document.querySelectorAll('[data-sync-status]')` to `document.body?.querySelectorAll('[data-sync-status]') || []` before updating text. The mount applies this to the pinned source without editing upstream. The successful mock flow asserts original head/body node identity, while a rejected synthetic return separately asserts visible dashboard and recovery notice.
