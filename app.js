// Questions come from the public Truth or Dare API (https://api.truthordarebot.xyz): free, no key, CORS open.
const API = 'https://api.truthordarebot.xyz/v1';
// Topic = the API's question type. Paranoia/dare are left out: they need a group or are not conversation questions.
const TOPICS = [
  { id: 'truth', name: 'Truth' },
  { id: 'wyr', name: 'Would you rather' },
  { id: 'nhie', name: 'Never have I ever' },
];

const $ = (id) => document.getElementById(id);
let topic = null;
let seen = new Set();

function showError(msg) { $('error').textContent = msg; }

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

async function next() {
  showError('');
  $('next').disabled = true;
  try {
    const q = await fetchQuestion(topic.id, seen);
    seen.add(q.id);
    $('question').textContent = q.question;
  } catch (e) {
    // fetch throws TypeError when the network is down; our own errors already have a readable message.
    showError(e instanceof TypeError ? 'Could not reach the question service. Check your internet connection.' : e.message);
  } finally {
    $('next').disabled = false;
  }
}

function startTopic(t) {
  topic = t;
  seen = new Set();
  $('topic-name').textContent = 'Topic: ' + t.name;
  $('question').textContent = 'Loading…';
  $('picker').hidden = true;
  $('game').hidden = false;
  next();
}

for (const t of TOPICS) {
  const b = document.createElement('button');
  b.textContent = t.name;
  b.onclick = () => startTopic(t);
  $('topics').append(b);
}
$('surprise').onclick = () => startTopic(TOPICS[Math.floor(Math.random() * TOPICS.length)]);
$('next').onclick = next;
$('change').onclick = () => {
  $('game').hidden = true;
  $('picker').hidden = false;
};
