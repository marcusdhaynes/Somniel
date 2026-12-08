# Public project routes and Downloads

Somniel's existing DreamHost and GitHub Pages builds generate one stable slug for each reviewed public catalog application and Wishless. These routes preserve the deployed owner's apex-to-www redirect and never copy query strings or fragments to other domains. The audited catalog is intentionally independent from arbitrary GitHub discovery.

- **In place:** Somniel's own route is an additional entry to the existing React site. Mnemosyne's dedicated directory and publisher stay unchanged. Axiom's specific audited static file set is fetched from its official Pages site, checked against SHA-256 digests, and served in place with subpath worker scope and restrictive headers. No arbitrary new Axiom bytes execute on the Somniel origin; if any download or pin check fails, the Axiom URL shows a transparent handoff.
- **Existing live origins:** all other web apps retain their official origins and sign-in/storage behavior. The branded route explicitly says so and does not frame or copy them. Standalone-to-subpath migrations require application-specific service worker, storage, cookies, auth, routing and origin audits first. This includes the four explicit production domains (Calliopen, Marmaladeum, PluTrade, Seneternal); PluTrade does not switch to GitHub.
- **Wishless:** a project status/source entry, not a public web build or installer. Project X has no published route.

The compact downloads mark individual qualified assets, not arbitrary GitHub Actions artifacts. Included: public Iris and Minternet signed Android releases, Deltos Linux x86-64 AppImage/DEB/RPM, and the published Confluence Native Access package (labeled as a Minternet extension). Unsigned Windows executables on the reviewed Minternet, REAlity and Deltos releases are excluded after verifying the PE headers did not contain an Authenticode table. Debug, simulator, unsigned iOS, rollback checkpoints and unqualified beta artifacts are also excluded; MeTABolic has no official signed APK to list. Do not solve portability gaps by adding a broken or unsigned installer.

## Qualification

The existing publishers remain authoritative. The dedicated pre-merge workflow builds both public layouts and tests the canonical routes, icon-only accessible download links at multiple sizes, original URLs, and the in-place Axiom file entry point. Review new native artifacts against the owner-confirmed channel, asset provenance and applicable signing before pinning; do not auto-promote releases from filename/HTTP status alone.
