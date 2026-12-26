# LumiTama 🦊

LumiTama is an offline-first Android cyber-pet game prototype. The Android app hosts the game locally in a secure WebView using AndroidX WebKit `WebViewAssetLoader`. No remote website is required for core gameplay.

## Included

- Kotlin Android shell and Android manifest.
- Local HTML/CSS/JavaScript game in `app/src/main/assets/`.
- Original transparent Lumi fox sprite sheet (1536×256, six 256×256 frames).
- Canvas-rendered room with day/evening/night palettes and animated effects.
- Pet care, status meters, coins, shop, quests, collectibles, evolution/story prototypes and mini-games.
- Original procedural chiptune and synthesized sound effects via Web Audio API; no external music files or copyrighted tracks.
- Optional Gemini chat integration. The game remains playable offline without Gemini.
- GitHub Actions workflow that builds debug and unsigned release APKs.

## Quick build (recommended)

Use GitHub Actions. Follow [BUILD-WINDOWS.md](BUILD-WINDOWS.md), section **Самый простой способ: GitHub Actions**. The workflow uploads an artifact containing `LumiTama-debug.apk`, `LumiTama-release-unsigned.apk`, and SHA-256 checksums.

## Local build

Requirements: Windows 11/macOS/Linux, JDK 17, Android SDK Platform 35, Build Tools 35.0.0, and Gradle 8.9. This archive does not include the Gradle wrapper JAR; install Gradle 8.9 and run `gradle clean assembleDebug`. Full instructions: [BUILD-WINDOWS.md](BUILD-WINDOWS.md).

## Project checks

On a machine with Node.js and Python 3, run:

```bash
bash scripts/check-project.sh
```

The GitHub workflow independently runs `node --check` before compiling.

## Android compatibility

- Minimum Android: 7.0 / API 24.
- Compile/target SDK: 35.
- App ID: `app.lumitama.cyber`.
- Version: `0.6.0` (prototype).

## Gemini and security

Gemini is optional. It requires internet access and the user's own API key. In this prototype the key is stored in WebView `localStorage`; this is not suitable for a public production release. Never commit a real key or embed a shared key in the APK. A public release should use a protected backend or a properly reviewed native secure-key design.

## Important status

This is a playable prototype project, not a fully QA-tested commercial game. The sprite art, core care loop, mini-games, audio and Android wrapper are included, but gameplay balance, device-specific behavior, accessibility, privacy disclosures, Gemini security and release signing still require testing before store publication. See [docs/RELEASE-CHECKLIST.md](docs/RELEASE-CHECKLIST.md).

## License

No third-party game engine or external music is bundled. Add a project license before accepting outside contributions or distributing source code publicly.
