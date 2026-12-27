# الشمس وضحاها | Shams Wa Duha
**فكرة وتطوير: يوسف العبدالمحسن**

V1.1.1 — Interactive solar dial, prayer virtues, and Qibla guidance.

## Web app
The application is served from this repository's root on GitHub Pages. Open `index.html` via an HTTPS static host. No server-side dependency or account is required.

- Solar position, shadow length, true Qibla direction, and prayer virtue times are calculated locally.
- Select a religious authority directly on the main page, choose location, simulate date and time, or unlock the dial to adjust its viewing angle.
- Location and device compass require permission, and actual hardware accuracy depends on the device.
- The Hijri calendar is an adjustable civil calculation, not a claim of observed crescent visibility.
- In polar regions, nonexistent astronomical events are not assigned invented times.
- The app is a PWA with offline caching. Safari users can add it to the Home Screen.

## Source and tests
The root contains the deployable application, its source template (`interface.html`), astronomy and fiqh calculations, renderer and controls.
Run `node build.cjs` to regenerate the static shell, manifest, icons, and local standalone preview. The build and tests use `@napi-rs/canvas`. Run `node test.cjs`, `node ui-test.cjs` `node regression-103.cjs` and `node regression-110.cjs`. These tests verify calculations and simulated DOM interactions; they do not replace physical device testing.

Authority profiles were ported from the approved Kitaban Timings v22.2.0 source. The standalone application retains independent preferences. Kitaban V23.1.0 incorporates the same dial engine as an alternate home view with shared location and authority settings; the Scriptable widgets are unchanged.

## Shared sundial release source
This repository is the canonical source for the sundial. Build the self-contained index.html once, then copy that exact artifact and the matching JavaScript sources to Kitaban’s official/sundial/ directory when the release is approved. Verify hashes before publishing both repositories. Kitaban retains its independent navigation, shared settings, application service worker and release version. Do not develop a divergent sundial in Kitaban or publish either application automatically without approval.

V1.1.1 release: includes 350 searchable cities, automatic DST, visible location, reversed northern-noon dial direction, live Open-Meteo temperature (hidden in simulation), optional Moon and local solar/lunar eclipse rendering powered by the same MIT-licensed Astronomy Engine as Kitaban. 

V1.1.1: stable local eclipse event titles across phases; larger Sun/Moon and full-width dial; right-aligned location and white HH:mm:ss time.
The lunar disc remains visible as a subdued black marker during an ordinary new Moon above the horizon; only a true eclipse changes the solar disc.

V1.1.2: draw the whole dark lunar disc during solar eclipses with true angular separation and radius ratio.

V1.1.3: continuous lunar/solar sky rendering with shared topocentric positions and smooth angular display scaling before, during and after conjunction.
