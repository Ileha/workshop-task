// Questions come from the public Truth or Dare API (https://api.truthordarebot.xyz): free, no key, CORS open.
import { TOPICS, GROUPS, OCCASIONS, RELATIONSHIPS, TURN_MODES, SKIPS_PER_GAME, MIN_PLAYERS, MAX_PLAYERS } from './data.js';
import * as g from './game.js';

const API = 'https://api.truthordarebot.xyz/v1';
const $ = (id) => document.getElementById(id);
const SCREENS = ['s1', 's2', 's3', 's4', 'g1', 'game', 'finish'];
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
// ?mock is for automated tests only: fixed questions, no network, instant bottle spin.
const MOCK = new URLSearchParams(location.search).has('mock');
let mockCount = 0;
const mockQuestion = () => ({ id: `mock${++mockCount}`, question: `Test question ${mockCount}` });

// Setup state (spec GameSettings shape, plus the API question type).
const settings = {
  playerCount: 2,
  relationship: 'couple',
  occasion: 'first_date',
  topic: null, // null = Surprise me
  questionCount: 20,
  turnMode: 'bottle',
  namesEnabled: true,
  names: [],
};
let session = null;

export async function fetchQuestion(topicId, seenIds, rating = 'pg') {
  // The API returns one random question per call; retry a few times to skip ones already shown.
  for (let i = 0; i < 3; i++) {
    const res = await fetch(`${API}/${topicId}?rating=${rating}`);
    if (res.status === 429) throw new Error('Too fast, wait a second and try again.');
    if (!res.ok) throw new Error(`Question service error (${res.status}).`);
    const q = await res.json();
    if (!seenIds.has(q.id) || i === 2) return q;
  }
}

const occasion = () => OCCASIONS.find((o) => o.id === settings.occasion);
const relationship = () => RELATIONSHIPS.find((r) => r.id === settings.relationship);
const mode = () => TURN_MODES.find((m) => m.id === settings.turnMode);

function el(tag, className, text) {
  const e = document.createElement(tag);
  if (className) e.className = className;
  if (text !== undefined) e.textContent = text;
  return e;
}

function avatar(player, className = 'avatar') {
  const a = el('span', className, player.initial);
  a.style.background = player.color;
  a.setAttribute('aria-hidden', 'true');
  return a;
}

// One radio-style list for relationships, occasions, topics and turn modes.
function renderChoices(container, items, selectedId, onPick, build) {
  container.replaceChildren(...items.map((item) => {
    const b = el('button');
    b.setAttribute('role', 'radio');
    b.setAttribute('aria-checked', String(item.id === selectedId));
    build(b, item);
    b.onclick = () => onPick(item.id);
    return b;
  }));
}

function rowContent(b, item, iconBg) {
  b.className = 'row';
  const icon = el('span', 'row-icon');
  if (iconBg) icon.style.background = iconBg;
  const img = el('img');
  img.src = `assets/${item.icon}.svg`;
  img.alt = '';
  icon.append(img);
  const text = el('span', 'row-text');
  text.append(el('strong', '', item.name), el('small', '', item.desc));
  b.append(icon, text);
}

function optionContent(b, item, dot) {
  b.className = 'option';
  const d = el('span', 'dot');
  d.style.background = dot;
  b.append(d, el('span', 'grow', item.name));
  if (item.adult) b.append(el('span', 'badge', '18+'));
}

// ---------- Setup screens ----------

function renderS1() {
  $('count').textContent = settings.playerCount;
  $('minus').disabled = settings.playerCount <= MIN_PLAYERS;
  $('plus').disabled = settings.playerCount >= MAX_PLAYERS;
  renderChoices($('relationships'), g.relationshipsFor(settings.playerCount), settings.relationship, (id) => {
    settings.relationship = id;
    settings.occasion = g.fixOccasion(settings.occasion, id);
    renderS1();
  }, (b, r) => {
    rowContent(b, r, r.bg);
    b.classList.add('radio-row');
    b.append(el('span', 'radio'));
  });
}

function setPlayerCount(n) {
  settings.playerCount = Math.min(MAX_PLAYERS, Math.max(MIN_PLAYERS, n));
  settings.relationship = g.fixRelationship(settings.relationship, settings.playerCount);
  settings.occasion = g.fixOccasion(settings.occasion, settings.relationship);
  renderS1();
}

function renderS2() {
  renderChoices($('occasions'), g.occasionsFor(settings.relationship), settings.occasion, (id) => {
    settings.occasion = id;
    renderS2();
  }, (b, o) => optionContent(b, o, GROUPS[o.group].dot));
  renderChoices($('topics'), TOPICS, settings.topic, (id) => {
    settings.topic = id;
    renderS2();
  }, (b, t) => optionContent(b, t, t.dot));
}

function renderS3() {
  $('qcount').value = settings.questionCount;
  $('qcount-value').textContent = settings.questionCount;
  renderChoices($('modes'), TURN_MODES, settings.turnMode, (id) => {
    settings.turnMode = id;
    renderS3();
  }, (b, m) => rowContent(b, m));
  $('names-on').checked = settings.namesEnabled;
  const fields = [];
  if (settings.namesEnabled) {
    for (let i = 0; i < settings.playerCount; i++) {
      const label = el('label', 'field', `Player ${i + 1}`);
      const input = el('input');
      input.type = 'text';
      input.maxLength = 20;
      input.autocomplete = 'off';
      input.value = settings.names[i] || '';
      input.oninput = () => { settings.names[i] = input.value; };
      label.append(input);
      fields.push(label);
    }
  }
  $('names').replaceChildren(...fields);
}

function renderS4() {
  const players = g.playerList(settings.playerCount, settings.namesEnabled, settings.names);
  $('hero').style.background = GROUPS[occasion().group].card;
  $('hero-title').textContent = occasion().name;
  $('hero-avatars').replaceChildren(...players.slice(0, 5).map((p) => avatar(p)));
  $('hero-line').textContent = `${g.joinNames(players.map((p) => p.name))} · ${relationship().short}`;
  $('sum-players').textContent = `${settings.playerCount} players, ${relationship().name.toLowerCase()}`;
  $('sum-occasion').textContent = occasion().name + (occasion().adult ? ' · 18+' : '');
  $('sum-questions').textContent = `${settings.questionCount} questions`;
  $('sum-turns').textContent = mode().name;
}

const RENDER = { s1: renderS1, s2: renderS2, s3: renderS3, s4: renderS4 };

function show(screen) {
  RENDER[screen]?.();
  for (const id of SCREENS) $(id).hidden = id !== screen;
  scrollTo(0, 0);
}

// ---------- Game ----------

function startGame() {
  const topic = settings.topic ? TOPICS.find((t) => t.id === settings.topic) : null;
  session = {
    players: g.playerList(settings.playerCount, settings.namesEnabled, settings.names),
    total: settings.questionCount,
    done: 0,
    skipsUsed: 0,
    answers: {},
    current: 0,
    round: 1,
    bottleHistory: [],
    rotation: 0,
    seen: new Set(),
    // Surprise me: pick one API question type for the whole game.
    topic: topic || TOPICS[Math.floor(Math.random() * 3)],
    rating: g.ratingFor(settings.occasion, settings.relationship),
  };
  nextTurnScreen();
}

function nextTurnScreen() {
  if (settings.turnMode === 'bottle') {
    show('g1');
    renderCircle();
    spin();
  } else {
    showQuestion();
  }
}

function renderCircle() {
  const n = session.players.length;
  $('bottle-chip').textContent = occasion().name;
  $('bottle-chip').style.background = GROUPS[occasion().group].card;
  $('bottle-count').textContent = `${session.done + 1}/${session.total}`;
  $('circle').querySelectorAll('.avatar').forEach((a) => a.remove());
  session.players.forEach((p, i) => {
    const a = avatar(p, 'avatar seat');
    const angle = (i * 2 * Math.PI) / n; // clockwise from the top
    a.style.left = `${50 + 41 * Math.sin(angle)}%`;
    a.style.top = `${50 - 41 * Math.cos(angle)}%`;
    $('circle').append(a);
  });
}

function spin() {
  const n = session.players.length;
  const pick = g.pickBottle(n, session.bottleHistory);
  session.bottleHistory.push(pick);
  session.current = pick;
  const target = (pick * 360) / n;
  // A few full turns, then stop with the bottle neck on the picked player.
  session.rotation += 3 * 360 + ((target - (session.rotation % 360)) + 360) % 360;
  $('bottle').style.transform = `rotate(${session.rotation}deg)`;
  $('bottle-name').textContent = '';
  $('spin').disabled = $('to-question').disabled = true;
  setTimeout(() => {
    $('bottle-name').textContent = session.players[pick].name;
    $('spin').disabled = $('to-question').disabled = false;
  }, reducedMotion.matches || MOCK ? 0 : 1200);
}

function renderQuestionScreen() {
  const s = session;
  const occ = occasion();
  const player = s.players[s.current];
  const turns = settings.turnMode === 'turns';
  const free = settings.turnMode === 'free';
  const couple = s.players.length === 2 && !free;

  $('bar-fill').style.width = `${(s.done / s.total) * 100}%`;
  $('counter').textContent = `${Math.min(s.done + 1, s.total)}/${s.total}`;

  $('queue-wrap').hidden = !turns;
  if (turns) {
    $('round').textContent = `Round ${s.round}`;
    const next = (s.current + 1) % s.players.length;
    $('queue').replaceChildren(...s.players.map((p, i) => {
      const li = el('li', i < s.current ? 'past' : '');
      li.append(avatar(p), el('span', 'q-name', p.name));
      if (i === s.current) li.append(el('small', 'now', 'now'));
      else if (i === next) li.append(el('small', '', 'next'));
      if (i === s.current) li.setAttribute('aria-current', 'true');
      return li;
    }));
  }

  $('answering').hidden = turns || free;
  if (!free) {
    $('answering-avatar').textContent = player.initial;
    $('answering-avatar').style.background = player.color;
    $('answering-name').textContent = player.name;
  }

  $('card').style.setProperty('--card', GROUPS[occ.group].card);
  $('occ-chip').textContent = occ.name;
  $('adult-chip').hidden = s.rating !== 'pg13';
  $('topic-chip').textContent = s.topic.name;
  $('question-for').hidden = !turns;
  $('question-for').textContent = `Question for ${player.name}`;
  $('hint').textContent = couple
    ? `${s.players[1 - s.current].name}, you can ask a follow-up question`
    : 'Ask a follow-up question';

  const left = SKIPS_PER_GAME - s.skipsUsed;
  $('skips-left').textContent = `${left} left`;
  $('skip').disabled = left <= 0;
  $('answer').textContent = turns ? `Pass → ${s.players[(s.current + 1) % s.players.length].name}` : 'Answered';
}

function setBusy(busy) {
  $('answer').disabled = busy;
  $('skip').disabled = busy || SKIPS_PER_GAME - session.skipsUsed <= 0;
}

async function loadQuestion() {
  $('error').textContent = '';
  $('retry').hidden = true;
  $('answer').hidden = false;
  setBusy(true);
  try {
    const q = MOCK ? mockQuestion() : await fetchQuestion(session.topic.id, session.seen, session.rating);
    session.seen.add(q.id);
    $('question').textContent = q.question;
    return true;
  } catch (e) {
    // fetch throws TypeError when the network is down; our own errors already have a readable message.
    $('error').textContent = e instanceof TypeError ? 'Could not reach the question service. Check your internet connection.' : e.message;
    $('retry').hidden = false;
    $('answer').hidden = true;
    return false;
  } finally {
    setBusy(false);
  }
}

function showQuestion() {
  show('game');
  $('question').textContent = 'Loading…';
  renderQuestionScreen();
  loadQuestion();
}

async function skip() {
  if (SKIPS_PER_GAME - session.skipsUsed <= 0) return;
  // A skip is only used up once a new question has actually loaded. It doesn't count toward progress.
  if (await loadQuestion()) session.skipsUsed++;
  renderQuestionScreen();
}

function answer() {
  const s = session;
  s.done++;
  if (settings.turnMode !== 'free') {
    const id = s.players[s.current].id;
    s.answers[id] = (s.answers[id] || 0) + 1;
  }
  if (settings.turnMode === 'turns') {
    const { index, round } = g.nextTurn(s.current, s.players.length, s.round);
    s.current = index;
    s.round = round;
  }
  if (s.done >= s.total) return showFinish();
  nextTurnScreen();
}

function showFinish() {
  const s = session;
  $('finish-line').textContent = `${occasion().name} · ${g.joinNames(s.players.map((p) => p.name))}`;
  $('stat-done').textContent = s.done;
  $('stat-skips').textContent = s.skipsUsed;
  const perPlayer = settings.turnMode !== 'free';
  $('stat-players').hidden = !perPlayer;
  if (perPlayer) {
    $('stat-answers').textContent = s.players.map((p) => s.answers[p.id] || 0).join(' / ');
    $('stat-answers-label').textContent = `answers: ${s.players.map((p) => p.name).join(' / ')}`;
  }
  show('finish');
}

// ---------- Wiring ----------

document.querySelectorAll('[data-go]').forEach((b) => { b.onclick = () => show(b.dataset.go); });
document.querySelectorAll('.end').forEach((b) => { b.onclick = showFinish; });
$('minus').onclick = () => setPlayerCount(settings.playerCount - 1);
$('plus').onclick = () => setPlayerCount(settings.playerCount + 1);
$('qcount').oninput = () => {
  settings.questionCount = Number($('qcount').value);
  $('qcount-value').textContent = settings.questionCount;
};
$('names-on').onchange = () => {
  settings.namesEnabled = $('names-on').checked;
  renderS3();
};
$('start').onclick = startGame;
$('spin').onclick = spin;
$('to-question').onclick = showQuestion;
$('skip').onclick = skip;
$('answer').onclick = answer;
$('retry').onclick = loadQuestion;
$('more').onclick = () => {
  session.total = Math.max(session.total, session.done) + 10;
  nextTurnScreen();
};

show('s1');
