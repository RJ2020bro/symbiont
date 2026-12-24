# Packaging Symbiont

The game is plain HTML and JavaScript, so every store build wraps the same files.

| Target | Command | Output |
|---|---|---|
| Web / itch.io | `npm run single` | `dist/Symbiont.html` (one file, works offline) |
| iPhone / iPad | `npm run cap:add` once, then `npm run ios` | Xcode project in `ios/` |
| Android / Chromebook | `npm run cap:add` once, then `npm run android` | Android Studio project in `android/` |
| Windows / macOS / Linux (Steam) | `npm run dist:steam` | `dist/win-unpacked`, `dist/mac-arm64` (or `dist/mac` on Intel), `dist/linux-unpacked` |

`npm run build` copies the game into `www/`, which Capacitor and Electron load. `npm run icons` redraws `resources/icon.png` (1024) and `resources/splash.png` (2732); `npm run cap:assets` makes every phone size from them.

## Store accounts (need an adult account holder)

Apple ($99/yr), Google Play ($25, 12 testers for 14 days on a new personal account) and Steam ($100, 30-day wait, coming-soon page 2 weeks before launch). The step-by-step for each is the same as BioShip's PACKAGING.md; use bundle ID `com.rj2020bro.symbiont`.

## Steam

- Put the real App ID in `steam/steam_appid.txt` (ships as 480, Valve's test app) and depot IDs in `steam/*.vdf`, then upload with `steamcmd +login <builder> +run_app_build ../steam/app_build.vdf +quit`.
- Achievements (create these API names in Steamworks; the game already unlocks them on the desktop build): `ACH_FIRST_MERGE`, `ACH_MITOCHONDRION`, `ACH_ANOMALOCARIS`, `ACH_TYRANNOSAURUS`, `ACH_TODAY` (reach the present day), `ACH_PERFECT_RUN` (win with every answer right), `ACH_NO_SPORES` (win without bouncing back).
- Cloud saves: Steam Auto-Cloud, 1 MB quota, root overrides for the Electron save folder (`Symbiont/Local Storage/leveldb`, pattern `*`) under `WinAppDataRoaming`, `MacAppSupport` and `LinuxXdgConfigHome`.

## Haptics

On the phone builds, `@capacitor/haptics` gives a light tap when you are hurt and a heavy one when you evolve. On the web it falls back to the vibration API (Android Chrome); iPhone Safari has none. Reduced motion turns haptics off.
