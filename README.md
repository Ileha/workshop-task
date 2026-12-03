# Get to know each other — speed-friending questions

A React Native app (Expo) for speed-friending / speed-dating events, parties and family nights.
Set up the game in three steps, then answer questions one by one: the bottle, a fixed order
or whoever wants picks who answers.

Questions come live from the free public [Truth or Dare API](https://api.truthordarebot.xyz)
(`https://api.truthordarebot.xyz/v1/<topic>?rating=pg`). No account or key needed.

| Topic in the app | API endpoint |
|---|---|
| Truth | `/v1/truth` |
| Would you rather | `/v1/wyr` |
| Never have I ever | `/v1/nhie` |

## What you need
- Node.js 20+ and npm.
- To run on a phone: the [Expo Go](https://expo.dev/go) app, or a development build (see below).
- To run in a simulator: Android Studio (Android emulator) or Xcode (iOS Simulator, macOS only).

## Run it
```bash
npm install
npm start          # Expo dev server; scan the QR code with Expo Go, or press a / i / w
npm run android    # open on an Android emulator or a connected device
npm run ios        # open in the iOS Simulator (macOS)
npm run web        # open in the browser
```
The phone and the computer must be on the same Wi-Fi for Expo Go (or use `npx expo start --tunnel`).

Native build without Expo Go (generates `android/` / `ios/`, which are not committed):
```bash
npx expo run:android
npx expo run:ios
```

## Using the app
Setup takes three steps; every step has defaults, so Next → Next → Done → Start game works.

1. **Who's playing:** 2–12 players and how you know each other. Romantic partner is offered for 2 players,
   Several couples for 3 or more (the choice switches automatically when you change the count).
2. **Occasion:** 14 occasions in 5 color groups. Romance occasions only appear for couples.
   Below it, the **question type** (Truth / Would you rather / Never have I ever / Surprise me).
3. **Questions & turns:** number of questions (5–100), who answers, and optional player names.
4. **Ready:** a summary with Edit links, then **Start game**.

Who answers:
- **Bottle:** before each question the bottle spins and points at a random player (never the same player 3 times in a row).
- **In turns:** players answer in order; the queue shows who is now and next, and the button reads "Pass → name".
- **Whoever wants:** no player is shown.

During the game: **Skip** gives a new question (2 skips per game, they don't count toward progress).
**Answered** / **Pass** counts the question for that player. The game ends at the chosen number of questions,
or with the back button (top left, or the Android back button). The finish screen shows questions done,
skips and answers per player; **10 more questions** continues the same game.

18+ occasions (Party with drinks, Bachelorette / bachelor) ask the API for PG-13 questions,
except when players are Family or Coworkers. Everything else uses PG.

The occasion doesn't choose the questions themselves: the question service has no occasion data,
so it sets the card color, the tags and the 18+ rating.

Design: Figma "style B". Rules: `Getting-to-know-you questions — app logic spec.md`.
Not built yet from the spec: start screen, Quick start, Continue, presets, pause sheet,
saving favorites, dares, question depth, offline question bank.

## Troubleshooting
| What you see | What to do |
|---|---|
| "Too fast, wait a second and try again." | The API allows about 5 requests per 5 seconds per device. Wait and retry. |
| "Could not reach the question service…" | No internet, or the API is down. Check https://api.truthordarebot.xyz/v1/truth in a browser. |
| "Port 8081 is being used by another process" | Another Metro server is running. Stop it, or start with `npx expo start --port 8082`. |

## Tests
**Game rules** (no device needed):
```bash
npm test
```

**End-to-end flows** with [Maestro](https://maestro.dev). They run against a build of the app with
the app id `com.workshop.gettoknow` on an Android emulator or iOS Simulator, in mock mode:
```bash
curl -fsSL "https://get.maestro.mobile.dev" | bash      # install Maestro once (needs Java 17+)
npx cross-env EXPO_PUBLIC_MOCK=1 npx expo run:android   # build and install in mock mode (or run:ios)
maestro test .maestro/                                  # run all flows
maestro test .maestro/bottle.yaml                       # or one flow
```
`EXPO_PUBLIC_MOCK=1` is read at bundle time. In mock mode the app shows fixed questions
("Test question 1", "Test question 2"…) instead of calling the question service, so tests don't
depend on the network or its rate limit. Use it only for tests. `npm run start:mock` starts the
dev server in mock mode.

Flows find icon buttons and fields by `testID` (`id: "plus"`, `id: "minus"`, `id: "end-game"`,
`id: "edit-occasion"`, `id: "name-1"`…).

| Flow | Checks |
|---|---|
| `setup_defaults.yaml` | Next → Next → Done reaches the summary with the default settings |
| `couples_swap.yaml` | Romantic partner ↔ Several couples with player count; romance occasions only for couples |
| `edit_links.yaml` | Edit on the summary returns to the right step and keeps the rest |
| `in_turns.yaml` | Named players answer in order, "Pass → name", round counter |
| `bottle.yaml` | Bottle screen before each question, progress counter |
| `skip_limit.yaml` | 2 skips per game, skips don't move progress |
| `finish_more.yaml` | Finish stats, 10 more questions, New game |

## Files
- `App.js`: screen switching, game flow and session state
- `src/screens/Setup.js`: setup screens S1–S4
- `src/screens/Game.js`: bottle, question and finish screens
- `src/ui.js`: shared components (screen layout, buttons, choice lists, avatars, chips)
- `src/api.js`: calls to the question API, mock mode
- `src/game.js`: game rules (tested by `npm test`)
- `src/data.js`: occasions, relationships, turn modes, colors
- `src/theme.js`: colors and fonts (Rubik) from the Figma design
- `src/icons.js`: SVG icons, generated from `assets/*.svg` by `npm run icons`
- `assets/`: icons and bottle exported from the Figma design; `assets/images/`: app icon, splash, favicon
- `.maestro/`: end-to-end test flows
