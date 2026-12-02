# Get to know each other — speed-friending questions

A small web page for speed-friending / speed-dating events. Pick a topic (or press
**Surprise me** for a random one), then press **Next question** to get a new question.
Questions are stored in a local SQLite database file, and each question belongs to a topic.

Everything runs on your computer. You need no accounts or internet access, and there's nothing to install.

## What you need
- Python 3.8 or newer. It already includes SQLite and the web server, so `pip install` isn't needed.

## Run it
From this folder:
```bash
python3 server.py
```
Open http://localhost:8000 in your browser.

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
- Click a topic, or **Surprise me** to get a random one. The topic name shows above the question.
- **Next question** shows another question from the same topic, in random order.
  When all questions have been shown, they are reshuffled and start again.
- **Change topic** takes you back to the topic list.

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

## Troubleshooting
| What you see | What to do |
|---|---|
| "Could not load topics: no such table: topics" | `questions.db` is broken or empty. Run `python3 server.py --reset`. |
| "No topics in the database yet." | Tables exist but are empty. Check `db/seed.sql`, then run `python3 server.py --reset`. |
| "Could not load questions: Failed to fetch" | `server.py` was stopped. Start it again and reload the page. |
| `OSError: [Errno 98] Address already in use` | Port 8000 is taken. Use `python3 server.py --port 8080`. |
| Page stays on "Loading topics…" | Open the browser console (F12). Usually the page was opened from disk instead of `http://localhost:8000`. |

## Self-check
Open http://localhost:8000/?test and check the browser console for `self-check done`
with no assertion errors.

## Files
- `server.py`: serves the page and a read-only JSON API from the SQLite database
  - `GET /api/topics` returns `[{id, name}]`
  - `GET /api/topics/<id>/questions` returns `[{id, text}]`
- `public/index.html`: page layout
- `public/app.js`: loads topics and questions, shuffles them, handles the buttons
- `public/style.css`: styles
- `db/schema.sql`: tables
- `db/seed.sql`: starter topics and questions
- `questions.db`: the database, created on first run (not committed to git)
