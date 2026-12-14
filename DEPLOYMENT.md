# Somniel

The original AI Studio components, styles and assets are retained. The web app is published at https://marcusdhaynes.github.io/Somniel/.

## Platforms

The manual Native builds workflow builds Windows, macOS, Linux and Android packages using the same web interface. iOS source can be generated with npm run ios:init on macOS; device distribution requires Apple signing. Native packages are unsigned development builds, not app-store releases.

## Services

Firebase authentication and data services remain in the original Firebase project. marcusdhaynes.github.io is now authorized for Google sign-in.


## Mnemosyne

somniel.com/mnemosyne must always show the latest Mnemosyne GitHub build.
The DreamHost deploy stages Mnemosyne main HEAD into dist/mnemosyne on every
run, and the mnemosyne-sync workflow uploads it on its schedule. GitHub
scheduled runs can be delayed for hours; a push to Somniel main retriggers
the deploy immediately (Dec 13, 2026: Mnemosyne beta 0.4.11+33 with Somniel
Login, commit 1af9da718dc9482035aa38620b51f600d84c7932).
