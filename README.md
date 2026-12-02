# Get to know each other — conversation questions

A small web app for dates, parties and speed-friending events: set up a game for 2–12 people
around one phone, and the app picks who answers and shows a question card.
Questions are stored in a local SQLite database file, and each question belongs to a topic.

Everything runs on your computer. You need no accounts or internet access, and there's nothing to install.

## What you need
- Python 3.8 or newer. It already includes SQLite and the web server, so `pip install` isn't needed.
- A modern browser.

## Run it
From this folder:
```bash
python3 server.py
```
Open http://localhost:8000.

On the first run this creates `questions.db` from `db/schema.sql` and `db/seed.sql`,
with 8 topics and 12 questions each. Later runs reuse the existing file.

Options:
- `--port 8080` uses a different port.
- `--host 127.0.0.1` makes the page reachable from this computer only.
- `--reset` rebuilds `questions.db` from the `db/*.sql` files.

To use it on phones at the event (same Wi-Fi), open `http://<your-computer-ip>:8000`
on the phone. Find your IP with `hostname -I` (Linux) or `ipconfig getifaddr en0` (macOS).

Opening `public/index.html` by double-clicking will **not** work, because the page needs
`server.py` to read the database.

## Using the app
Setup takes three steps; every step has defaults, so Next → Next → Done → Start game works.

1. **Who's playing:** 2–12 players and how you know each other. Romantic partner is offered for 2 players,
   Several couples for 3 or more (the choice switches automatically when you change the count).
2. **Occasion:** 14 occasions in 5 color groups. Romance occasions only appear for couples.
   Below it, the **topic** from the database, or **Surprise me** to mix questions from all topics.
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

Questions come in random order without repeats. When all questions of the topic have been shown
(a topic has 12, Surprise me has all 96), they are reshuffled and start again.

The occasion doesn't choose the questions: the database has no occasion data, so the occasion sets
the card color and tags. The starter questions are all family-friendly; for 18+ occasions
(Party with drinks, Bachelorette / bachelor) the card shows an 18+ tag, except when players are Family or Coworkers.

Design: Figma "style B". Rules: `Getting-to-know-you questions — app logic spec.md`.
The Rubik font is bundled in `public/fonts/`, so the page also works offline.
Not built yet from the spec: start screen, Quick start, Continue, presets, pause sheet,
saving favorites, dares, question depth, filtering questions by occasion.

## Adding or editing questions
The easiest way is to edit `db/seed.sql`:
- Add a topic name to the `insert into topics` list to create a topic.
- Add a `('Topic name', 'Question text?'),` row to the questions list. The topic name must match
  exactly. A row with an unknown topic is skipped.
- In SQL, write an apostrophe inside text as two: `'What''s your favorite song?'`.

Then restart with `python3 server.py --reset`.

Or edit the database directly with the `sqlite3` command-line tool, if you have it installed.
No restart is needed: reload the page to see the changes.
```bash
sqlite3 questions.db "insert into questions (topic_id, text) values (1, 'Where was your last holiday?');"
```
Changes made this way are lost the next time you run `--reset`.

Topic colors are assigned in turn from `TOPIC_COLORS` in `public/data.js`.

## Troubleshooting
| What you see | What to do |
|---|---|
| "Could not load topics: no such table: topics" | `questions.db` is broken or empty. Run `python3 server.py --reset`. |
| "No topics in the database yet." | Tables exist but are empty. Check `db/seed.sql`, then run `python3 server.py --reset`. |
| "…Could not reach the server. Is server.py running?" | `server.py` was stopped. Start it again and reload the page. |
| `OSError: [Errno 98] Address already in use` | Port 8000 is taken. Use `python3 server.py --port 8080`. |
| Topic list stays on "Loading topics…" | Open the browser console (F12). Usually the page was opened from disk instead of `http://localhost:8000`. |

## Tests
The game rules have tests that run with Node.js (optional, not needed to run the app):
```bash
node tests/game.test.mjs
```

## Files
- `server.py`: serves the page and a read-only JSON API from the SQLite database
  - `GET /api/topics` returns `[{id, name}]`
  - `GET /api/topics/<id>/questions` returns `[{id, text}]`
  - `GET /api/questions` returns all questions as `[{id, text, topic}]`
- `public/index.html`: page layout
- `public/app.js`: screens, game flow, loading topics and questions
- `public/data.js`: occasions, relationships, turn modes, colors
- `public/game.js`: game rules (tested by `tests/game.test.mjs`)
- `public/style.css`: styles (colors and sizes taken from the Figma design)
- `public/assets/`: icons and bottle exported from the Figma design
- `public/fonts/`: Rubik font files and their license (`OFL.txt`)
- `db/schema.sql`: tables
- `db/seed.sql`: starter topics and questions
- `questions.db`: the database, created on first run (not committed to git)
- `Getting-to-know-you questions — app logic spec.md`: product spec
