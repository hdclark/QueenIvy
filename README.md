# Queen Ivy: The Queendom's Last Stand

An original, offline Android fantasy settlement-building, familiar-catching and tower-defense game. You are the royal advisor to Ivy, a charismatic middle-aged queen whose determination masks her exhaustion.

## Install without a local developer machine

1. Open [GitHub Actions](https://github.com/hdclark/QueenIvy/actions) in this repository.
2. Select **Android game CI**, choose a successful run from the desired branch, or use **Run workflow** to start a new build.
3. Download the artifact **QueenIvy-debug-APK**. Unzip it to obtain `app-debug.apk`.
4. Transfer the APK to an Android device and open it. Android may ask for permission to install from this source. It is debug-signed, suitable for testing/sideloading, not for Play Store publication.

The workflow provisions Java 17, Android API 35 / Build Tools 35, and Gradle 8.9 on GitHub's Linux runner. No local Android SDK, signing key, build machine, server, API keys, or paid game engine is required. Minimum Android version is 6.0 (API 23), with an up-to-date Android System WebView recommended.

## How to play

- **Build:** Select a structure, place it on an unlocked meadow. Cottages house people, farms produce food, roads improve trade and influence enemy routes. Markets, walls, royal gardens, arcane spires, bastions and sanctuaries unlock as you progress. Tap an existing building to assign, upgrade, repair or demolish it.
- **Catch:** Tap an active golden Luminseed shrine; an interactive three-attempt timing meter lets you attune to the familiar. Shrines recharge five real-world minutes after use. Discover 18 species in six original elemental families. Each individual has its own power and XP/level.
- **Defend:** Assign a familiar to a watchtower/spire/bastion. Review the wave preview, then begin. Ground enemies use cost-weighted pathfinding toward the keep; flying enemies take a direct route. Towers near forest and mountains increase the respective hostile types. Elemental attacks have unique effects. Breaches damage the town and reduce safety and happiness.
- **Grow:** Expand the map after waves 4 and 8; more enemy gates open later. Bosses appear every three waves. Tap glimmering terrain to discover hidden royal relics.
- **Care:** Every two completed waves through wave 18, a cinematic audience reveals Ivy's story. Decisions have economic, safety, happiness and relationship consequences. Three different endings are possible. Continue playing in endless mode after the campaign.
- **Save:** State autosaves locally with a backup, including active waves, pending encounters and shrine deadlines. The Royal Archive offers manual save, help, music controls and reset. Battles pause while the app is away, but shrine timers continue via device wall-clock time. Clock changes can affect those timers; no server is used. Progress is device-local, with no online sync.
- **Recover:** If safety reaches zero, accept royal relief, repair or rebuild, and retry the same wave.

## Implementation

- `model.js`: pure simulation, economy, pathfinding, elements, progression, catching, save schema.
- `story.js`: full nine-part campaign, decisions, dialogue and three endings.
- `art.js`: original resolution-independent 2D illustrations, animated familiar attacks, map terrain, architecture, portraits and distinct dream sequences.
- `game.js`: touch interface, tutorial, menus, scene control, audio, persistence and lifecycle.
- Native Java activity hosts packaged offline content in Android WebView. No network permission or external runtime assets. Original soundtrack cues, `vale.ogg` and `dream.ogg`, generated specifically for this game.
- Original Luminseed shrines and familiars are deliberately distinct from licensed franchises.

## Testing

GitHub Actions runs independent simulation, browser smoke, and Android build/lint jobs. The APK job uploads the artifact before lint. Browser smoke exercises genuine player controls on a phone-sized viewport, including catching, building, tower binding and save/reload.

```sh
node --test tests/model.test.cjs
# Optional desktop browser development:
npm install --no-save --no-package-lock playwright@1.51.1
npx playwright install chromium
node tests/ui.cjs
```

For a browser preview, open `app/src/main/assets/index.html` in a modern browser. Android is the intended target. The game is a compact illustrated 2D indie campaign rather than a commercial 3D production; the first version has no multiplayer, account system, voice acting or store signing.
