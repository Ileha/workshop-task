// Game rules from the app logic spec. Pure functions, no DOM, so they can be tested with node.
import { OCCASIONS, RELATIONSHIPS, AVATAR_COLORS } from './data.js';

export const isCouple = (rel) => rel === 'couple' || rel === 'couples';

// Romantic partner only for 2 players, Several couples only for 3+.
export const relationshipsFor = (count) =>
  RELATIONSHIPS.filter((r) => (r.id === 'couple' ? count === 2 : r.id === 'couples' ? count > 2 : true));

export const defaultRelationship = (count) => (count === 2 ? 'couple' : 'friends');

// Crossing 2 <-> 3 players swaps Romantic partner <-> Several couples; the selection follows.
export function fixRelationship(rel, count) {
  if (rel === 'couple' && count > 2) return 'couples';
  if (rel === 'couples' && count === 2) return 'couple';
  return rel;
}

// Romance occasions require a couple relationship (spec content rule); they are listed first.
export const occasionsFor = (rel) => (isCouple(rel) ? OCCASIONS : OCCASIONS.filter((o) => o.group !== 'romance'));

export const defaultOccasion = (rel) => (isCouple(rel) ? 'first_date' : 'friends_hangout');

export const fixOccasion = (occ, rel) => (occasionsFor(rel).some((o) => o.id === occ) ? occ : defaultOccasion(rel));

// No 18+ questions for Family, Coworkers or any non-18+ occasion.
export function ratingFor(occasionId, rel) {
  const adult = OCCASIONS.find((o) => o.id === occasionId)?.adult;
  return adult && rel !== 'family' && rel !== 'coworkers' ? 'pg13' : 'pg';
}

export function playerList(count, namesEnabled, typed = []) {
  return Array.from({ length: count }, (_, i) => {
    const name = (namesEnabled && typed[i]?.trim()) || '';
    return {
      id: `p${i + 1}`,
      name: name || `Player ${i + 1}`,
      initial: name ? name[0].toUpperCase() : String(i + 1),
      color: AVATAR_COLORS[i % AVATAR_COLORS.length],
    };
  });
}

// Random player, but never the same player 3 times in a row.
export function pickBottle(count, history, rand = Math.random) {
  const [a, b] = history.slice(-2);
  const banned = history.length >= 2 && a === b ? a : -1;
  const options = [...Array(count).keys()].filter((i) => i !== banned);
  return options[Math.floor(rand() * options.length)];
}

export function nextTurn(index, count, round) {
  const next = (index + 1) % count;
  return { index: next, round: next === 0 ? round + 1 : round };
}

export function shuffle(arr, rand = Math.random) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Moves to the next question of a shuffled queue (start with pos = -1). When the queue runs out it is
// reshuffled, and the question just shown is kept from coming straight back.
export function advance(queue, pos, rand = Math.random) {
  if (pos + 1 < queue.length) return { queue, pos: pos + 1, reshuffled: false };
  const next = shuffle(queue, rand);
  if (next.length > 1 && next[0] === queue[pos]) next.push(next.shift());
  return { queue: next, pos: 0, reshuffled: true };
}

export function joinNames(names) {
  return names.length <= 1 ? names.join('') : `${names.slice(0, -1).join(', ')} and ${names.at(-1)}`;
}
