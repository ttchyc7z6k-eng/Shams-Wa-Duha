# الشمس وضحاها | Shams Wa Duha
**فكرة وتطوير: يوسف العبدالمحسن**

V1.0.1 — Interactive solar dial, prayer virtues, and Qibla guidance.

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
Run `node build.cjs` to regenerate the static shell, manifest, icons, and local standalone preview. The build and tests use `@napi-rs/canvas`. Run `node test.cjs`, `node ui-test.cjs` and `node regression-101.cjs`. These tests verify calculations and simulated DOM interactions; they do not replace physical device testing.

Authority profiles were ported from the approved Kitaban Timings v22.2.0 source. The standalone application retains independent preferences. Kitaban V23.0.0 incorporates the same dial engine as an alternate home view with shared location and authority settings; the Scriptable widgets are unchanged.
