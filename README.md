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
- Tap a topic, then **Start**. Choosing **Surprise me**, or pressing Start without choosing, picks a random topic.
- **Next question** loads a new question and counts the current one as answered.
  **Skip** loads a new question and counts it as skipped.
  The app avoids repeating questions within a topic when it can.
- The back button (top left) ends the round and shows how many questions were answered and skipped.
- **Pick another topic** goes back to the topic list.

The look follows the Figma design "style B" (Occasion, Question and Final screens),
font Rubik from Google Fonts.

## Troubleshooting
| What you see | What to do |
|---|---|
| "Too fast, wait a second and press Next again." | The API allows about 5 requests per 5 seconds per device. Wait and retry. |
| "Could not reach the question service…" | No internet, or the API is down. Check https://api.truthordarebot.xyz/v1/truth in the browser. |

## Files
- `index.html`: page layout
- `app.js`: topics, calls to the question API, button handling
- `style.css`: styles (colors and sizes taken from the Figma design)
- `assets/icon-back.svg`: back icon exported from the Figma design
