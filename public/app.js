const $ = (id) => document.getElementById(id);

// Fetches JSON from server.py; throws with the server's error message on failure.
async function getJSON(url) {
  const res = await fetch(url);
  const body = await res.json().catch(() => null);
  if (!res.ok) throw new Error(body?.error || `HTTP ${res.status}`);
  return body;
}

let topics = [];
let questions = [];
let index = 0;

export function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function showError(msg) { $('error').textContent = msg; }

async function loadTopics() {
  try {
    topics = await getJSON('/api/topics');
  } catch (e) {
    return showError('Could not load topics: ' + e.message);
  }
  const box = $('topics');
  box.replaceChildren();
  if (!topics.length) return showError('No topics in the database yet.');
  for (const t of topics) {
    const b = document.createElement('button');
    b.textContent = t.name;
    b.onclick = () => startTopic(t);
    box.append(b);
  }
}

async function startTopic(topic) {
  showError('');
  // shortcut: loads the whole topic at once, fine for hundreds of questions; page the API if a topic reaches thousands.
  let data;
  try {
    data = await getJSON(`/api/topics/${topic.id}/questions`);
  } catch (e) {
    return showError('Could not load questions: ' + e.message);
  }
  if (!data.length) return showError(`Topic "${topic.name}" has no questions yet.`);
  questions = shuffle(data.map((q) => q.text));
  index = 0;
  $('topic-name').textContent = 'Topic: ' + topic.name;
  $('note').textContent = '';
  $('question').textContent = questions[0];
  $('picker').hidden = true;
  $('game').hidden = false;
}

function next() {
  index++;
  $('note').textContent = '';
  if (index >= questions.length) {
    questions = shuffle(questions);
    index = 0;
    $('note').textContent = 'All questions seen — starting over.';
  }
  $('question').textContent = questions[index];
}

$('surprise').onclick = () => {
  if (topics.length) startTopic(topics[Math.floor(Math.random() * topics.length)]);
};
$('next').onclick = next;
$('change').onclick = () => {
  $('game').hidden = true;
  $('picker').hidden = false;
};

if (new URLSearchParams(location.search).has('test')) {
  const input = [1, 2, 3, 4, 5];
  const out = shuffle(input);
  console.assert(out.length === input.length && [...out].sort().join() === input.join(), 'shuffle must be a permutation');
  console.log('self-check done');
}

loadTopics();
