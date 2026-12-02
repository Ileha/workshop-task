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
- Click a topic, or **Surprise me** to get a random one. The topic name shows above the question.
- **Next question** fetches a new random question for that topic from the API.
  The app skips questions it has already shown in this topic when it can.
- **Change topic** takes you back to the topic list.

## Troubleshooting
| What you see | What to do |
|---|---|
| "Too fast, wait a second and press Next again." | The API allows about 5 requests per 5 seconds per device. Wait and retry. |
| "Could not reach the question service…" | No internet, or the API is down. Check https://api.truthordarebot.xyz/v1/truth in the browser. |

## Files
- `index.html`: page layout
- `app.js`: topics, calls to the question API, button handling
- `style.css`: styles
