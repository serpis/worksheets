const assert = require('node:assert/strict');
const test = require('node:test');
const Arithmetic = require('./arithmetic.js');
require('./core.js');
require('./paper.js');
require('./numbers.js');
require('./arithmetic-sheet.js');

test('Blandar fyra räknesätt jämnt och kan återskapa samma blad', () => {
  const make = () => ArithmeticSheet.build({
    operations: ['+', '-', '*', '/'], count: 24, limit: 100, table: 6,
    stacked: false, random: Matte.random('test').next,
  });
  const result = make();
  assert.deepEqual(result, make());
  assert.equal(result.pages.length, 1);
  for (const op of ['+', '-', '*', '/']) assert.equal(result.tasks.filter((t) => t.op === op).length, 6);
  for (const t of result.tasks.filter((t) => t.op === '/')) {
    assert.equal(t.b, 6);
    assert.ok(Number.isInteger(t.res));
    assert.equal(t.res * t.b, t.a);
  }
  assert.equal(new Set(result.tasks.map((t) => [t.a, t.op, t.b].join(':'))).size, 24);
});

test('6:ans tabell innehåller högst 19 uttryck och inga dubbletter', () => {
  const { tasks, warnings } = ArithmeticSheet.build({
    operations: ['*'], count: 24, limit: 100, table: 6, random: Matte.random('sex').next,
  });
  assert.equal(tasks.length, 19);
  assert.ok(tasks.every(({ a, b, res }) => (a === 6 || b === 6) && a * b === res));
  assert.match(warnings[0], /19 av 24/);
});

test('Delad motor filtrerar och räknar möjliga ordnade talpar', () => {
  const pool = Arithmetic.candidates({ operations: ['/', '/', '+'], aMin: 1, aMax: 3, bMin: 0, bMax: 2 });
  const { chosen, total } = Arithmetic.sample(pool, 10, { accepts: (problem) => problem.op === '/' });
  assert.equal(total, 4);
  assert.ok(chosen.every(({ a, b, res }) => b !== 0 && b * res === a));
});
