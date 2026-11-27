import assert from 'node:assert/strict';
import { Buffer } from 'node:buffer';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import ts from 'typescript';

// Compile the real, platform-independent engine without a second test runtime.
const source = readFileSync(new URL('../src/lib/clock.ts', import.meta.url), 'utf8');
const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ESNext } }).outputText;
const { newGame, transition, formatTime, isTimeControl, parseControl } = await import(`data:text/javascript;base64,${Buffer.from(compiled).toString('base64')}`);
const control = { initialTime: 60, increment: 3 };
const start = () => transition(newGame(control), { type: 'start', now: 1000 });

test('launch and reset leave both configured clocks ready', () => {
  const game = newGame(control);
  assert.equal(game.whiteRemaining, 60);
  assert.equal(game.blackRemaining, 60);
  assert.equal(game.activePlayer, null);
  assert.equal(game.status, 'ready');
  assert.deepEqual(transition(start(), { type: 'reset', control }), game);
});
test('White starts; only the active clock counts down and accepts moves', () => {
  const game = start();
  assert.equal(game.activePlayer, 'white');
  assert.equal(transition(game, { type: 'move', player: 'black', increment: 3, now: 2000 }), game);
  const moved = transition(game, { type: 'move', player: 'white', increment: 3, now: 2500 });
  assert.equal(moved.whiteRemaining, 61.5);
  assert.equal(moved.blackRemaining, 60);
  assert.equal(moved.activePlayer, 'black');
  const next = transition(moved, { type: 'move', player: 'black', increment: 3, now: 4500 });
  assert.equal(next.whiteRemaining, 61.5);
  assert.equal(next.blackRemaining, 61);
  assert.equal(next.activePlayer, 'white');
});
test('pause freezes both clocks and rejects taps; resume excludes paused time', () => {
  const paused = transition(start(), { type: 'pause', now: 3000 });
  assert.equal(paused.whiteRemaining, 58);
  for (const player of ['white', 'black']) assert.equal(transition(paused, { type: 'move', player, increment: 3, now: 9000 }), paused);
  assert.equal(transition(paused, { type: 'tick', now: 100000 }), paused);
  const resumed = transition(paused, { type: 'resume', now: 110000 });
  const next = transition(resumed, { type: 'tick', now: 111000 });
  assert.equal(next.whiteRemaining, 57);
  assert.equal(next.blackRemaining, 60);
});
test('expiry wins over a late tap and stays frozen until reset', () => {
  const expired = transition(start(), { type: 'move', player: 'white', increment: 3, now: 61000 });
  assert.equal(expired.status, 'finished');
  assert.equal(expired.whiteRemaining, 0);
  assert.equal(expired.blackRemaining, 60);
  assert.equal(expired.activePlayer, 'white');
  for (const type of ['tick', 'pause', 'resume', 'start']) assert.equal(transition(expired, { type, now: 100000 }), expired);
  assert.equal(transition(expired, { type: 'move', player: 'white', increment: 3, now: 100000 }), expired);
});
test('elapsed time catches up after suspended or delayed callbacks', () => {
  const next = transition(start(), { type: 'tick', now: 41500 });
  assert.equal(next.whiteRemaining, 19.5);
  assert.equal(transition(next, { type: 'tick', now: 200000 }).whiteRemaining, 0);
});
test('Black can lose on time; zero increment works', () => {
  const moved = transition(start(), { type: 'move', player: 'white', increment: 0, now: 2000 });
  assert.equal(moved.whiteRemaining, 59);
  const expired = transition(moved, { type: 'tick', now: 62000 });
  assert.equal(expired.status, 'finished');
  assert.equal(expired.activePlayer, 'black');
  assert.equal(expired.blackRemaining, 0);
  assert.equal(expired.whiteRemaining, 59);
});
test('settings reject malformed, fractional and out-of-range saved or entered data', () => {
  for (const value of [null, [], {}, { initialTime: 0, increment: 0 }, { initialTime: '60', increment: 0 }, { initialTime: 10, increment: -1 }, { initialTime: 1.2, increment: 0 }, { initialTime: 86401, increment: 0 }]) assert.equal(isTimeControl(value), false);
  for (const values of [['0', '0', '0'], ['1', '60', '0'], ['-1', '0', '0'], ['1.5', '0', '0'], ['', '0', '0'], ['1', '0', '601']]) assert.equal(parseControl(...values), null);
  assert.deepEqual(parseControl('5', '30', '3'), { initialTime: 330, increment: 3 });
  assert.deepEqual(parseControl('1440', '0', '600'), { initialTime: 86400, increment: 600 });
});
test('display rounds up remaining seconds and supports long games', () => {
  assert.equal(formatTime(0), '0:00');
  assert.equal(formatTime(0.01), '0:01');
  assert.equal(formatTime(300), '5:00');
  assert.equal(formatTime(3661), '1:01:01');
});
