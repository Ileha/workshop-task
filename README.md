# Get to know each other — speed-friending questions

A small web page for speed-friending / speed-dating events. Pick a topic (or press
**Surprise me** for a random one), then press **Next question** to get a new question.
Questions are stored in a Supabase database, and each question belongs to a topic.

## What you need
- A free Supabase account: https://supabase.com
- Python 3 (to serve the page locally). Any static web server works too.
- Internet access (the page loads the Supabase library from a CDN).

## 1. Create the database
1. Log in to Supabase and click **New project**. Pick any name, set a database password and choose a region.
2. When the project is ready, open **SQL Editor** → **New query**.
3. Paste the whole contents of `supabase/schema.sql` and click **Run**.
   This creates the `topics` and `questions` tables, makes them read-only for the public,
   and adds 5 topics with 10 questions each.

## 2. Connect the app to the database
1. In Supabase open **Project Settings** → **API** (or **Data API**).
2. Copy the **Project URL** and the **anon / publishable** key.
3. Paste them into `config.js`:
   ```js
   export const SUPABASE_URL = 'https://abcd1234.supabase.co';
   export const SUPABASE_ANON_KEY = 'eyJhbGciOi...';
   ```
   The anon key is safe to put in a browser page: the database only lets it read.
   Never put the `service_role` / secret key here.

## 3. Run it
From this folder:
```bash
python3 -m http.server 8000
```
Open http://localhost:8000 in your browser.

To use it on phones at the event (same Wi-Fi), open `http://<your-computer-ip>:8000`
on the phone. Find your IP with `hostname -I` (Linux) or `ipconfig getifaddr en0` (macOS).

Opening `index.html` by double-clicking will **not** work: the browser blocks
JavaScript modules loaded from `file://`, so the page must be served over http.

## Using the app
- Click a topic, or **Surprise me** to get a random one. The topic name shows above the question.
- **Next question** shows another question from the same topic, in random order.
  When all questions have been shown, they are reshuffled and start again.
- **Change topic** takes you back to the topic list.

## Adding or editing questions
Supabase dashboard → **Table Editor**:
- `topics`: add a row with a `name` to create a new topic.
- `questions`: add a row with `topic_id` (the id of a topic) and `text`.

Reload the page to see the changes.

## Troubleshooting
| What you see | What to do |
|---|---|
| "Could not load topics: Invalid API key" | Check the URL and key in `config.js`. |
| "Could not load topics: relation ... does not exist" | `schema.sql` was not run. Run it in the SQL Editor. |
| "No topics in the database yet." | Tables exist but are empty. Run the `insert` part of `schema.sql` again. |
| Page stays on "Loading topics…" | Open the browser console (F12). Usually the page was opened from disk instead of `http://localhost:8000`. |

## Self-check
Open http://localhost:8000/?test and check the browser console for `self-check done`
with no assertion errors.

## Files
- `index.html`: page layout
- `app.js`: loads topics and questions, shuffles them, handles the buttons
- `style.css`: styles
- `config.js`: Supabase URL and key
- `supabase/schema.sql`: tables, access rules and starter questions
