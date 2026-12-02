// Run: node tests/game.test.mjs
import assert from 'node:assert/strict';
import * as g from '../public/game.js';

assert.equal(g.fixRelationship('couple', 3), 'couples');
assert.equal(g.fixRelationship('couples', 2), 'couple');
assert.equal(g.fixRelationship('friends', 5), 'friends');
assert.ok(g.relationshipsFor(2).some((r) => r.id === 'couple') && !g.relationshipsFor(2).some((r) => r.id === 'couples'));
assert.ok(g.relationshipsFor(4).some((r) => r.id === 'couples') && !g.relationshipsFor(4).some((r) => r.id === 'couple'));

assert.ok(!g.occasionsFor('friends').some((o) => o.group === 'romance'));
assert.equal(g.occasionsFor('couple')[0].id, 'first_date');
assert.equal(g.fixOccasion('first_date', 'friends'), 'friends_hangout');
assert.equal(g.fixOccasion('road_trip', 'friends'), 'road_trip');

assert.equal(g.ratingFor('drinks_party', 'friends'), 'pg13');
assert.equal(g.ratingFor('drinks_party', 'family'), 'pg');
assert.equal(g.ratingFor('drinks_party', 'coworkers'), 'pg');
assert.equal(g.ratingFor('first_date', 'couple'), 'pg');

const players = g.playerList(3, true, ['anya', '  ', 'Dato']);
assert.deepEqual(players.map((p) => p.name), ['anya', 'Player 2', 'Dato']);
assert.deepEqual(players.map((p) => p.initial), ['A', '2', 'D']);
assert.deepEqual(g.playerList(2, false, ['Anya']).map((p) => p.name), ['Player 1', 'Player 2']);

// Bottle: never the same player 3 times in a row, always in range.
let seed = 1;
const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
for (const n of [2, 3, 7]) {
  const history = [];
  for (let i = 0; i < 1000; i++) {
    const p = g.pickBottle(n, history, rand);
    assert.ok(p >= 0 && p < n);
    if (history.length >= 2) assert.ok(!(history.at(-1) === p && history.at(-2) === p));
    history.push(p);
  }
}

assert.deepEqual(g.nextTurn(0, 3, 1), { index: 1, round: 1 });
assert.deepEqual(g.nextTurn(2, 3, 1), { index: 0, round: 2 });

// Shuffle is a permutation; the queue walks every question once, then reshuffles without an immediate repeat.
assert.deepEqual([...g.shuffle([1, 2, 3, 4, 5], rand)].sort(), [1, 2, 3, 4, 5]);
for (let trial = 0; trial < 200; trial++) {
  let state = { queue: g.shuffle(['a', 'b', 'c'], rand), pos: -1 };
  const shown = [];
  for (let i = 0; i < 9; i++) {
    state = g.advance(state.queue, state.pos, rand);
    assert.equal(state.reshuffled, i > 0 && i % 3 === 0);
    shown.push(state.queue[state.pos]);
  }
  assert.deepEqual([...shown.slice(0, 3)].sort(), ['a', 'b', 'c']);
  for (let i = 1; i < shown.length; i++) assert.notEqual(shown[i], shown[i - 1]);
}
assert.deepEqual(g.advance(['x'], 0), { queue: ['x'], pos: 0, reshuffled: true });

assert.equal(g.joinNames(['Anya', 'Dato']), 'Anya and Dato');
assert.equal(g.joinNames(['A', 'B', 'C']), 'A, B and C');

console.log('game.test: all passed');
