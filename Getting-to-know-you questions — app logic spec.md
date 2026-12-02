# Getting-to-know-you questions — app logic spec

Dec 2, 2026 · @Daria

## Overview

A mobile party/date app that serves conversation questions to 2–12 people sitting together around ONE phone. The phone is passed around; there are no accounts, no networking and no multiplayer sync in the MVP.

- **Platform:** mobile app, portrait, designed at 390×844 (iPhone 14/15 size). Works offline.
- **Audience:** couples on dates, friends, families, coworkers, people who just met.
- **Core loop:** set up a game → the app picks who answers → shows a question card → the player answers out loud → next question → summary at the end.
- **Language:** English UI and question bank (the design was originally drafted in Russian; keep strings in a localization file).
- **Style used for the final screens:** "Style B" — light pastel, rounded, friendly (see Design system).

## Screens and navigation

10 screens in three groups (start, setup, game). Bottom tabs appear only on the Start screen.

| ID | Screen | Purpose | Goes to |
| --- | --- | --- | --- |
| S0 | Start | Home tab: New game, Quick start, Continue, My presets | S1 (New game), G2 (Quick start / Continue), S4 (tap a preset) |
| S1 | Setup 1 · Who’s playing | Player count + relationship | S2 |
| S2 | Setup 2 · Occasion | Pick one occasion | S3 |
| S3 | Setup 3 · Questions & turns | Question count, turn mode, optional names | S4 |
| S4 | Setup 4 · Ready | Summary with Edit links, Save as preset, Start game | G1 (Bottle mode) or G2/G3 |
| G1 | Bottle | Spin to pick a random answerer | G2 |
| G2 | Question (couple / bottle) | Question card for the chosen player | G1 (next turn), G4 (pause) |
| G3 | Question (group, in turns) | Card + visible turn queue | next player, G4 |
| G4 | Pause (bottom sheet) | Change depth, players, turn mode, shuffle; Continue or End game | back to game, G5 |
| G5 | Finish | Stats, saved questions, 10 more / Save preset / Home | G1/G2, S4, S0 |

**Tabs on S0:** Play (S0) · Favorites (saved questions) · Mine (user-written questions) · Settings (app-level: language, show 18+ content, theme, haptics). Only Play is designed; the other three are open.

**Main flow:** S0 → S1 → S2 → S3 → S4 → game loop (G1/G2 or G3) → G5. Pause (G4) can be opened from any game screen. Back on S1–S4 returns to the previous step; Close on S1 returns to S0. Setup state is kept while moving back and forth.

## Game setup wizard

Three steps plus a summary; every step has sensible defaults so a user can tap Next → Next → Done. A progress bar shows “N of 3”.

**Step 1 — Who’s playing (S1)**

- Player count: stepper, min 2, max 12, default 2.
- Relationship (single choice, default depends on count):
  - Friends — old and new
  - Romantic partner — shown only when count = 2
  - Several couples — replaces Romantic partner when count > 2
  - Family — parents, kids, relatives
  - Coworkers — team, team building
  - Just met — almost strangers
- Changing the count between 2 and 3+ swaps Romantic partner ↔ Several couples; if that option was selected, the selection follows the swap.

**Step 2 — Occasion (S2)**

Single choice from 14 occasions, shown as a 2-column chip grid. Each occasion belongs to a group (colored dot). When relationship = Romantic partner or Several couples, the Romance group is listed first.

| Group | Occasions | 18+ |
| --- | --- | --- |
| Romance | First date, Date at home, Anniversary | no |
| Family | Family night, Meeting the parents | no |
| Friends | Hanging out with friends, Party with drinks, Bachelorette / bachelor, Sleepover | Party with drinks, Bachelorette / bachelor |
| Occasions | Road trip, New Year & holidays, Class reunion | no |
| Work / remote | Team building, Video call | no |

18+ occasions show an “18+” badge and are hidden when Settings › Show 18+ content is off.

**Step 3 — Questions & turns (S3)**

- Number of questions: slider 5–100, step 5, default 20. The current value is shown large next to the title. No time estimate.
- Who answers (single choice, default Bottle):
  - In turns — round the circle, nobody skips
  - Bottle — a random player for each question
  - Whoever wants — no order; whoever wants answers
- Add player names: toggle, default on. When on, one text field per player (“Player 1”, “Player 2”…). When off, players are shown as Player 1, Player 2… Names are required for In turns and Bottle to show who answers; with names off those modes use “Player N”.

**Summary (S4)**

A hero card with the occasion title and player avatars (initial + pastel color), then four rows — Players, Occasion, Questions, Turns — each with an Edit link back to its step. Buttons: Save as preset (toggles to “Saved to presets”), Start game.

## Gameplay

A game is a sequence of turns until the question count is reached or the players end it. Each turn = pick the answerer → show one question → resolve it (answered, skipped or dare).

**Picking the answerer — by turn mode**

| Mode | Screen | Rule |
| --- | --- | --- |
| Bottle | G1 → G2 | Before each question the bottle spins (\~1.2 s, ease-out) and stops pointing at a random player. Avoid the same player 3 times in a row. “Spin again” re-rolls; “To the question” opens G2. |
| In turns | G3 | Fixed order = player list order, looping. A queue of avatars shows “now” and “next”; past players are dimmed. The main button reads “Pass → \<next name>”. Round counter increments after the last player. |
| Whoever wants | G2 without a name | No answerer shown; the card just shows the question. |

**Question card (G2 / G3)**

- Header: Pause button, progress bar, “N/total”. G3 also shows the occasion chip and an 18+ chip if relevant.
- Who answers: avatar + name (“Answering · Dato”).
- Card colored by occasion group; chips show occasion and depth (Easy / Deeper / Candid).
- Hint line at the bottom: for couples “\<other player>, you can ask a follow-up question”; for groups “Don’t want to answer? Take a dare”.
- Actions:
  1. **Skip** — limited per game (default 2 for couples); shows “N left”, disabled at 0. A skipped question does not count toward progress.
  2. **Dare** (group / party occasions) — instead of answering, the player does a dare from a separate dare list. Counts as resolved.
  3. **Save** (bookmark) — toggles the question in Favorites. Does not advance.
  4. **Answered** / **Pass → name** — counts the question, credits the answer to the player, advances to the next turn.

**Pause (G4)** — bottom sheet over the dimmed game. Changes apply to remaining questions only:

- Question depth: Easy / Deeper / Candid (segmented).
- Players: add or rename players mid-game.
- Who answers: switch turn mode.
- Shuffle the rest: reshuffles the remaining queue (shows how many are left).
- Continue (close sheet) or End game (→ G5).

**Finish (G5)** — shown when progress hits the total or on End game.

- Title line: occasion · player names, headline “What a conversation!”.
- Stat tiles: questions done, saved, answers per player (e.g. 11 / 9), skips.
- Saved questions list (first 2 + “N more in favorites”).
- Buttons: 10 more questions (continues the same session, same settings), Save preset, Home.

**Continue / Quick start (S0)**

- Continue resumes the last unfinished session exactly where it stopped (shown as “Date · 12 of 20”). Only one unfinished session is kept.
- Quick start skips setup: 2 players without names, relationship Friends, all non-18+ occasions mixed, 20 questions, Whoever wants.

## Data model

All data is local (on-device storage). Questions ship as a bundled JSON file.

```json
{
  "Question": {
    "id": "q001",
    "text": "What place in the city would you show me first?",
    "depth": 1,
    "occasions": ["first_date", "date_home"],
    "relationships": ["couple", "just_met"],
    "adult": false
  },
  "Dare": { "id": "d001", "text": "Do your best impression of someone here", "adult": false },
  "Player": { "id": "p1", "name": "Anya", "initial": "A", "color": "#FFD9C7" },
  "GameSettings": {
    "playerCount": 2,
    "relationship": "friends | couple | couples | family | coworkers | just_met",
    "occasion": "first_date",
    "questionCount": 20,
    "turnMode": "turns | bottle | free",
    "namesEnabled": true,
    "players": ["Player"],
    "depth": 1,
    "skipsAllowed": 2
  },
  "Session": {
    "id": "s1",
    "settings": "GameSettings",
    "queue": ["q001", "q017"],
    "index": 6,
    "currentPlayerId": "p2",
    "answers": { "p1": 11, "p2": 9 },
    "skipsUsed": 1,
    "saved": ["q017"],
    "status": "active | finished",
    "updatedAt": "2026-12-02T20:00:00Z"
  },
  "Preset": { "id": "pr1", "title": "Date with Dato", "settings": "GameSettings" },
  "AppSettings": { "language": "en", "showAdult": false, "theme": "light", "haptics": true }
}
```

- depth: 1 = Easy, 2 = Deeper, 3 = Candid.
- Favorites = a global set of question ids (also copied into each Session.saved for the Finish screen).
- Preset subtitle is generated from settings, e.g. “Couple · bottle · 20 questions”.

## Question selection

The queue is built once at game start and rebuilt only on Shuffle or a depth change.

1. Filter the bank: question.occasions contains the chosen occasion AND question.relationships contains the chosen relationship.
2. Drop adult questions unless the occasion is 18+ AND Settings › Show 18+ content is on.
3. Drop questions already asked in the last 3 sessions with the same occasion (keep a local history of ids).
4. Shape the depth curve: start Easy, then mix. Default for 20 questions: first 30% depth 1, middle 40% depth 1–2, last 30% depth 2–3. A depth change in Pause applies to all remaining slots.
5. Shuffle within each depth band, then take `questionCount` items. If the pool is too small, relax step 3, then widen to neighbouring occasions of the same group.

**Content rules**

- No 18+ question ever appears for Family, Coworkers or any non-18+ occasion.
- Romance occasions require relationship = couple or couples.
- Coworker questions avoid health, money, religion and politics.
- Question text is second person, one sentence, ≤ 90 characters so it fits the card at 28 px.

**Content target:** about 100–150 questions for the MVP (most questions are tagged with several occasions, so each occasion × depth pair still gets 8+), plus \~30 dares.

## Design system (Style B)

| Token | Value | Use |
| --- | --- | --- |
| Background | #FBF8F4 | Screen background |
| Ink | #2B2740 | Text, primary buttons, selected states |
| Muted | #6B6580 | Secondary text |
| Lavender | #EFEAF7 | Icon buttons, segmented controls, secondary buttons |
| Border | #ECE6F2 | Card and row borders |
| Pink | #FBDDEA | Romance cards |
| Butter | #FFF0B8 | Friends / party cards |
| Mint | #D7F1E3 | Family |
| Sky | #D6E9FF | Occasions / travel |
| Lilac | #E3DCFF | Dreams, New game card |
| Peach | #FFD9C7 | 18+ badge, avatar |
| Danger | #B3261E | End game |

- **Type:** Rubik (supports Cyrillic) — 400 / 500 / 600 / 700. Screen titles 26–30 px bold; question text 28 px semibold, line-height 1.25; body 14–16 px; captions 12–13 px.
- **Shape:** pill buttons 56 px tall, radius 28; cards radius 28–32; rows radius 16–20; icon buttons 44 px circles. Minimum touch target 44 px.
- **Components:** primary pill button (Ink), secondary pill (Lavender), circular icon button, segmented control (white thumb on Lavender track), selectable row with radio, chip with colored dot, stepper, slider, toggle, avatar (initial on pastel circle), bottom sheet with handle, progress bar (6 px).
- **Icons:** simple stroke icons, 2 px, rounded caps (Lucide-style). No emoji.
- **Motion:** bottle spin 1.2 s ease-out; card change slide/fade \~250 ms; haptic tick on Answered.
- Screen mockups (Claude Design canvas, English): https://claude.ai/artifact/GoVQ47ncHaorEVvbejfPKi

## MVP scope and open questions

**In the MVP:** S0–S4 setup flow, Bottle / In turns / Whoever wants, question card with Skip, Save and Answered, Pause sheet, Finish screen, presets, Continue last game, bundled English question bank, local storage only.

**Out of scope:** accounts and sync, online multiplayer, user-written questions (Mine tab), sharing results, paid packs, ads.

**Open questions**

- [ ] Dare mechanic: separate dare list, or should Dare only appear for party occasions?
- [ ] Skip limit for groups: fixed number per game or per player?
- [ ] Should depth also be chosen in setup, or only changed during the game?
- [ ] Favorites, Mine and Settings tabs are not designed yet.
- [ ] How is 18+ gated: a toggle in Settings, an age confirmation, or both?
- [ ] Questions in other languages (Russian first?) and how they are stored.
