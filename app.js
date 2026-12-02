// Questions come from the public Truth or Dare API (https://api.truthordarebot.xyz): free, no key, CORS open.
const API = 'https://api.truthordarebot.xyz/v1';
// Topic = the API's question type. Paranoia/dare are left out: they need a group or are not conversation questions.
// dot/card colors come from the Figma design palette.
const TOPICS = [
  { id: 'truth', name: 'Truth', dot: '#f4a7c3', card: '#fbddea' },
  { id: 'wyr', name: 'Would you rather', dot: '#8dbdf5', card: '#d6e9ff' },
  { id: 'nhie', name: 'Never have I ever', dot: '#f2cf5b', card: '#fcefc4' },
];
const SURPRISE = { id: null, name: 'Surprise me', dot: '#b5a6f2' };

const $ = (id) => document.getElementById(id);
let selected = null;
let topic = null;
let seen = new Set();
let answered = 0;
let skipped = 0;

export async function fetchQuestion(topicId, seenIds) {
  // The API returns one random question per call; retry a few times to skip ones already shown.
  for (let i = 0; i < 3; i++) {
    const res = await fetch(`${API}/${topicId}?rating=pg`);
    if (res.status === 429) throw new Error('Too fast, wait a second and press Next again.');
    if (!res.ok) throw new Error(`Question service error (${res.status}).`);
    const q = await res.json();
    if (!seenIds.has(q.id) || i === 2) return q;
  }
}

function show(screen) {
  for (const id of ['picker', 'game', 'finish']) $(id).hidden = id !== screen;
}

function updateCounter() {
  $('counter').textContent = `#${answered + skipped + 1}`;
}

async function next() {
  $('error').textContent = '';
  $('next').disabled = $('skip').disabled = true;
  try {
    const q = await fetchQuestion(topic.id, seen);
    seen.add(q.id);
    $('question').textContent = q.question;
    return true;
  } catch (e) {
    // fetch throws TypeError when the network is down; our own errors already have a readable message.
    $('error').textContent = e instanceof TypeError ? 'Could not reach the question service. Check your internet connection.' : e.message;
    return false;
  } finally {
    $('next').disabled = $('skip').disabled = false;
  }
}

// Count the current question only once a new one has loaded, so a failed request is not counted.
async function move(isAnswered) {
  if (!(await next())) return;
  isAnswered ? answered++ : skipped++;
  updateCounter();
}

function start() {
  topic = selected?.id ? selected : TOPICS[Math.floor(Math.random() * TOPICS.length)];
  seen = new Set();
  answered = skipped = 0;
  $('card').style.setProperty('--card', topic.card);
  $('topic-chip').textContent = topic.name;
  $('question').textContent = 'Loading…';
  updateCounter();
  show('game');
  next();
}

function renderOptions() {
  $('topics').replaceChildren(...[...TOPICS, SURPRISE].map((t) => {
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

renderOptions();
