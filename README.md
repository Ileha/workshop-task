# Get to know each other — speed-friending questions

A small web page for speed-friending / speed-dating events. Pick a topic (or press
**Surprise me** for a random one), then press **Next question** to get a new question.

Questions come live from the free public [Truth or Dare API](https://api.truthordarebot.xyz)
(`https://api.truthordarebot.xyz/v1/<topic>?rating=pg`). No account or key needed.

| Topic in the app | API endpoint |
|---|---|
| Truth | `/v1/truth` |
| Would you rather | `/v1/wyr` |
| Never have I ever | `/v1/nhie` |

Only family-friendly (`rating=pg`) questions are requested.

## What you need
- A modern browser and an internet connection.
- Python 3 (or any static web server) to serve the page.

## Run it
From this folder:
```bash
python3 -m http.server 8000
```
Open http://localhost:8000.

To use it on phones at the event (same Wi-Fi), open `http://<your-computer-ip>:8000`
on the phone. Find your IP with `hostname -I` (Linux) or `ipconfig getifaddr en0` (macOS).

Opening `index.html` by double-clicking will **not** work: browsers block JavaScript
modules loaded from `file://`, so the page must be served over http.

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
or with the back button (top left). The finish screen shows questions done, skips and answers per player;
**10 more questions** continues the same game.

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
| "Could not reach the question service…" | No internet, or the API is down. Check https://api.truthordarebot.xyz/v1/truth in the browser. |

## Tests
**Game rules** (no browser needed):
```bash
node game.test.mjs
```

**End-to-end flows** with [Maestro](https://maestro.dev) (web support is in beta: Chromium only, fixed window size).
Needs Java 17+.
```bash
curl -fsSL "https://get.maestro.mobile.dev" | bash   # install once
python3 -m http.server 8000 &                        # start the app
maestro test .maestro/                               # run all flows
maestro test .maestro/bottle.yaml                    # or one flow
```
The flows open `http://localhost:8000/?mock`. In mock mode the app shows fixed questions
("Test question 1", "Test question 2"…) instead of calling the question service, and the bottle
stops at once, so tests don't depend on the network or its rate limit. Use `?mock` only for tests.

| Flow | Checks |
|---|---|
| `setup_defaults.yaml` | Next → Next → Done reaches the summary with the default settings |
| `couples_swap.yaml` | Romantic partner ↔ Several couples with player count; romance occasions only for couples |
| `edit_links.yaml` | Edit on the summary returns to the right step and keeps the rest |
| `in_turns.yaml` | Named players answer in order, "Pass → name", round counter |
| `bottle.yaml` | Bottle screen before each question, progress counter |
| `skip_limit.yaml` | 2 skips per game, skips don't move progress |
| `finish_more.yaml` | Finish stats, 10 more questions, New game |

Maestro web quirks found while writing the flows (Maestro 2.13, beta):
- Icon buttons are found by CSS (`css: "#plus"`, `css: "#game .end"`): their `aria-label` isn't matched as text.
- Taps don't scroll the page; use `scrollUntilVisible` for elements below the visible area.
- Tapping a second text field doesn't move keyboard focus, and the Tab key isn't supported,
  so the flows type only the first player name.
- The full run takes about 7 minutes; Maestro waits up to ~30 s after taps that don't change the page.

## Files
- `index.html`: page layout
- `app.js`: screens, game flow, calls to the question API
- `data.js`: occasions, relationships, turn modes, colors
- `game.js`: game rules (tested by `node game.test.mjs`)
- `.maestro/`: end-to-end test flows
- `style.css`: styles (colors and sizes taken from the Figma design)
- `assets/`: icons and bottle exported from the Figma design
