// Topics and questions come from server.py, which reads them from the local SQLite database (questions.db).
// Topics take dot/card colors in turn: the first three are from the Figma design palette, the rest are matching pastels.
const COLORS = [
  { dot: '#f4a7c3', card: '#fbddea' },
  { dot: '#8dbdf5', card: '#d6e9ff' },
  { dot: '#f2cf5b', card: '#fcefc4' },
  { dot: '#94d3a2', card: '#dcf2e1' },
  { dot: '#f5b07a', card: '#fde3cf' },
  { dot: '#7fcfcf', card: '#d5f0f0' },
  { dot: '#ef9a8f', card: '#fbdcd8' },
  { dot: '#cdb48f', card: '#f1e7d8' },
];
const SURPRISE = { id: null, name: 'Surprise me', dot: '#b5a6f2' };

const $ = (id) => document.getElementById(id);
let topics = [];
let selected = null;
let topic = null;
let questions = [];
let index = 0;
let answered = 0;
let skipped = 0;
let runs = 0;

// Fetches JSON from server.py; throws with a readable message on failure.
async function getJSON(url) {
  let res;
  try {
    res = await fetch(url);
  } catch {
    throw new Error('Could not reach the server. Is server.py running?');
  }
  const body = await res.json().catch(() => null);
  if (!res.ok) throw new Error(body?.error || `HTTP ${res.status}`);
  return body;
}

export function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function show(screen) {
  for (const id of ['picker', 'game', 'finish']) $(id).hidden = id !== screen;
}

function updateCounter() {
  $('counter').textContent = `#${answered + skipped + 1}`;
}

async function loadTopics() {
  let data;
  try {
    data = await getJSON('/api/topics');
  } catch (e) {
    $('topics').replaceChildren();
    $('picker-error').textContent = 'Could not load topics: ' + e.message;
    return;
  }
  topics = data.map((t, i) => ({ ...t, ...COLORS[i % COLORS.length] }));
  if (!topics.length) {
    $('topics').replaceChildren();
    $('picker-error').textContent = 'No topics in the database yet.';
    return;
  }
  renderOptions();
}

async function start() {
  if (!topics.length) return;
  const run = ++runs;
  topic = selected?.id ? selected : topics[Math.floor(Math.random() * topics.length)];
  questions = [];
  index = 0;
  answered = skipped = 0;
  $('card').style.setProperty('--card', topic.card);
  $('topic-chip').textContent = topic.name;
  $('question').textContent = 'Loading…';
  $('note').textContent = $('error').textContent = '';
  updateCounter();
  show('game');

  // shortcut: loads the whole topic at once, fine for hundreds of questions; page the API if a topic reaches thousands.
  let data, error;
  try {
    data = await getJSON(`/api/topics/${topic.id}/questions`);
    if (!data.length) error = `Topic "${topic.name}" has no questions yet.`;
  } catch (e) {
    error = 'Could not load questions: ' + e.message;
  }
  if (run !== runs) return; // another round was started while this one was loading
  if (error) {
    $('question').textContent = '';
    $('error').textContent = error;
    return;
  }
  questions = shuffle(data.map((q) => q.text));
  $('question').textContent = questions[0];
}

// Counts the current question as answered or skipped, then shows the next one.
// After the last question the topic is reshuffled and starts over.
function move(isAnswered) {
  if (!questions.length) return;
  isAnswered ? answered++ : skipped++;
  index++;
  $('note').textContent = '';
  if (index >= questions.length) {
    questions = shuffle(questions);
    index = 0;
    $('note').textContent = 'All questions seen — starting over.';
  }
  $('question').textContent = questions[index];
  updateCounter();
}

function renderOptions() {
  $('topics').replaceChildren(...[...topics, SURPRISE].map((t) => {
    const b = document.createElement('button');
    b.className = 'option';
    b.setAttribute('aria-pressed', String(selected === t));
    const dot = document.createElement('span');
    dot.className = 'dot';
    dot.style.background = t.dot;
    b.append(dot, t.name);
    b.onclick = () => { selected = selected === t ? null : t; renderOptions(); };
    return b;
  }));
}

$('start').onclick = start;
$('next').onclick = () => move(true);
$('skip').onclick = () => move(false);
$('end').onclick = () => {
  $('finish-topic').textContent = topic.name;
  $('answered').textContent = answered;
  $('skipped').textContent = skipped;
  show('finish');
};
$('again').onclick = () => show('picker');

if (new URLSearchParams(location.search).has('test')) {
  const input = [1, 2, 3, 4, 5];
  const out = shuffle(input);
  console.assert(out.length === input.length && [...out].sort().join() === input.join(), 'shuffle must be a permutation');
  console.log('self-check done');
}

loadTopics();
