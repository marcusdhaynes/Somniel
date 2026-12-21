# Somniel hub SUR — staging notes (2026-12-21, live-read)
Identity: existing Tauri `com.marcusdhaynes.somniel` (@a21273c, kept desktop); NO Android today => NEW `com.somniel.hub.android` chosen per task (Marcus may rename before first install — irreversible after).
Build: build:web=vite build, base './' unless GITHUB_PAGES/SOMNIEL_WEB. vite.config defines process.env.GEMINI_API_KEY from env => CI unsets it + scan-fail (AIza/assigned-secret). AI features dead in secret-free container until server route.
Excludes dist/somniel-login, dist/mnemosyne, dist/downloads (builder also throws if present); dist >=100MB fails CI (Dec 11 469MB preview guard). Login stays canonical remote.
Native lost: Tauri no plugins => none material; downloads cards must read live manifest not stale bundle (unverified); Firebase/Google login in WebView unproven; html2pdf etc web-only fine.
Highest blast radius — ship last. Health DOM+first-render. Manifest proposed (hub deploys DreamHost, Pages URL may be wrong host).
CI retry 2026-12-21: macOS+iOS jobs cancelled in queue (runner not acquired, capacity) on runs 50912180707 + 50920419753; bundle/Android/Windows/Linux green, contents CI-asserted. No code change.
