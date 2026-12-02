import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { SUPABASE_URL, SUPABASE_ANON_KEY } from './config.js';

const db = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
const $ = (id) => document.getElementById(id);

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
  const { data, error } = await db.from('topics').select('id, name').order('name');
  if (error) return showError('Could not load topics: ' + error.message);
  topics = data;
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
  // shortcut: loads the whole topic at once, fine for hundreds of questions; page or use a random RPC if a topic reaches thousands.
  const { data, error } = await db.from('questions').select('text').eq('topic_id', topic.id);
  if (error) return showError('Could not load questions: ' + error.message);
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
