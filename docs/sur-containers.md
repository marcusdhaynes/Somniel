# SUR container downloads — every option live, button only when verified

Marcus, 2026-12-21: previews dropped; downloads are the new SUR containers only
(thin device-unique container pulling one uniform universal signed bundle per app,
silent in-container updates, no new APK/installer for content updates); 1 click from
the Somniel projects page; every in-scope app x every platform, honest status.
Excluded/untouched: Wishless, Calypso (existing card only), Deltos (7 links byte-identical).

## STATUS / GATE (updated Dec 21, 2026 evening)
Marcus: buttons for every possible option live on somniel.com/projects now,
honest status where no real file exists, a button only for a verified file.
Containers compiled in CI Dec 21, 2026 for Pheme, SDGGold, Shellagram,
Calliopen, Starborn, ProSeU, PluTrade, Somniel, Axiom, ChatGPT Backup,
Subversion, Seneternal, Iris, MeTABolic (macOS pending) and Marmaladeum
(Linux/macOS); release publishing is in progress. Those cells read 'building'
with that reason — compiled is not verified, so still no button until a
`verifiedContainers` entry carries the pinned direct release URL, exact size,
SHA-256 and proof. Note the trade-off Marcus accepted: merging with
`verifiedContainers = []` removes every native download button except Deltos
(old full APKs, Minternet portable, Enumu .deb, Confluence .mext) until the
first verified entries land — web/Open App unchanged. `main` is the only
deploy branch (deploy-dreamhost.yml, pages.yml: `branches: [main]`); the
app's own `sur-containers` branch (sur/** container code) does not deploy.

## verifiedContainers mechanism
Single logical source: `src/data/downloadsManifest.mjs` (+ identical copy
`public/downloads/downloadsManifest.mjs` for the static /downloads/ page, which now
makes 0 GitHub API calls). A download BUTTON can only come from `verifiedContainers`.
Each entry is validated at import — invalid entry throws and fails the build:
- slug (in-scope only; Calypso/Wishless/Deltos rejected), platformId (not web)
- kind: portable|appimage|apk|installer|store (portable/AppImage sort first)
- url: pinned direct 1-click file only — no `/latest/`, no release page, no preview/debug
- sizeBytes (exact), sha256 (64 hex), version, signed (bool), verified (date)
- proof: string naming CI run + device test
Unsigned builds auto-label SmartScreen ("More info -> Run anyway") / Gatekeeper
("right-click -> Open"). Visitor OS highlighted, nothing hidden. All other cells are
honest text: building / pending Apple account / pending Microsoft|Sony|Nintendo
authorization / not applicable / live web. 20 apps x 15 platforms.

## Exact edit when the FIRST container verifies
Honest count: one logical entry, but 4 files — the manifest exists in two identical
copies and two verifiers hardcode today's total. Do not skip the verifier bumps or CI fails.
1. `src/data/downloadsManifest.mjs` — add the entry to `verifiedContainers`, e.g.
   `{slug:'pheme',platformId:'android',kind:'apk',version:'<v>',sizeBytes:<exact>,
     sha256:'<64hex>',url:'https://github.com/marcusdhaynes/<repo>/releases/download/<pinned-tag>/<file>',
     signed:true,verified:'<date>',proof:'CI run <id> green + <device> install/silent-update test <date>'}`
2. `public/downloads/downloadsManifest.mjs` — same entry (keep files byte-identical; `cmp` them).
3. `scripts/verify-project-routes.mjs` — `assert.equal(count,7)` -> `7+<n verified>`;
   android-slug list `["deltos"]` -> add the app if Android; if the app is MeTABolic/Enumu,
   replace its `deepEqual(projectDownloads(...),[])` assertion with the real entry check.
4. `scripts/verify-rendered-banner-heights.mjs` — `downloads.length !== 7` -> `7+<n>`;
   `actualAndroid!=='Deltos'` -> include the app if Android; Enumu 0-links check if Enumu;
   `windows:2,linux:3` variant string only changes if a card gains multi-format details.
Then: PR (project-routes-qualification green, incl. Chrome banner verifier), merge,
live click-test: 1 click from somniel.com/projects downloads the exact file (size+sha256),
/downloads/ 0 api.github.com requests, Deltos 7, Calypso/Wishless no buttons, web apps open.
Rollback: revert the single PR.
