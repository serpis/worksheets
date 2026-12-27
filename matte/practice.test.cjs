'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
require('./core');
require('./paper');
require('./practice');
const plain = (html) =>
  html
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
const nums = (s) => [...s.matchAll(/\d+(?:,\d+)?/g)].map((m) => Number(m[0].replace(',', '.')));
const same = assert.deepEqual;
const near = (x, y) => assert.ok(Math.abs(x - y) < 1e-8, `${x} ≠ ${y}`);

// Utgå från vad barnet får se, även för diagram, klockor och vikmönster.
function check(id, { prompt, body, answer, tip, tool, practical }, level) {
  assert.ok(prompt && body && answer && tip);
  assert.doesNotMatch([prompt, body, answer, tip].join(' '), /undefined|NaN|Infinity|\[object/);
  const words = plain(body),
    figures = nums(words),
    [a, b, c, d] = figures;
  const [x, y, z] = nums(answer),
    help = nums(tip);
  switch (id) {
    case 'podium':
      assert.ok(answer.includes(['', 'andra', 'tredje', 'fjärde', 'femte', 'sjätte'][a]));
      if (level) same(help.at(-1), b - a - 1);
      break;
    case 'bundles':
      same(x, a * 10 + b);
      same(
        x,
        nums(answer)
          .slice(1)
          .reduce((a, b) => a + b),
      );
      assert.ok(nums(answer).at(-1) < 10);
      break;
    case 'zeroSigns': {
      const n = nums(prompt)[0] / 10;
      same(answer.split(' och '), ['∩'.repeat(n), 'X'.repeat(n)]);
      break;
    }
    case 'measuringCup': {
      const height = +body.match(/height="([\d.]+)" fill="#a5cbda"/)[1];
      near(x / y, height / 90);
      same(y, (body.match(/h56"/g) || []).length + 1);
      same(help.slice(-2), [y - x, y]);
      break;
    }
    case 'fruit':
      same([x, y], [a * 2, b * 2]);
      same(help[0], b / a);
      break;
    case 'receipt':
      same(x, a + b);
      same(answer.startsWith('Ja'), a + b === c);
      same(tool.kind, 'calculator');
      break;
    case 'exchange':
      same([a, b], [d, c]);
      same(x, words.includes('×') ? a * b : a + b);
      assert.ok(b > a);
      break;
    case 'grouping':
      same(x, a * (b + c));
      same(help.slice(-2), [a * b, a * c]);
      break;
    case 'necklace': {
      const [u, v, w] = words.split(' ');
      same(u, v);
      same(w.replace('_', answer), v);
      break;
    }
    case 'ownSeries': {
      const values = help.slice(0, a);
      same(values[0], nums(prompt)[0]);
      for (let i = 1; i < values.length; i++) same(values[i] - values[i - 1], help[a]);
      same(values.at(-1) + help[a], help[a + 1]);
      break;
    }
    case 'grow': {
      const groups = [0, 0, 0];
      for (const [, value] of body.matchAll(/cx="(\d+)"/g)) groups[Math.floor(value / 85)]++;
      same(groups[1] - groups[0], groups[2] - groups[1]);
      same(x, 2 * groups[2] - groups[1]);
      break;
    }
    case 'treasure':
      same(answer, (words.includes('höger') ? '→' : '←').repeat(a) + '↑'.repeat(b));
      break;
    case 'printFaces': {
      const shapes = words.match(/kon|cylinder|klot|rätblock/g);
      same(
        answer,
        shapes
          .map(
            (k) =>
              ({
                klot: 'ingen plan yta',
                kon: 'en cirkel',
                cylinder: 'två cirklar',
                rätblock: 'sex rektanglar',
              })[k],
          )
          .join(', '),
      );
      break;
    }
    case 'compareLength':
    case 'compareMass':
    case 'compareArea':
    case 'compareTime':
    case 'compareVolume':
      assert.match(words, /Gissa/);
      assert.match(body, /<svg/);
      assert.match(practical.body, /Mät med/);
      assert.match(practical.tip, /båda/);
      assert.notEqual(x, y);
      same(answer.startsWith('A'), x > y);
      same(help.at(-1), Math.abs(x - y));
      break;
    case 'fathom':
      assert.match(words, /fingertopp/);
      assert.match(practical.tip, /snöre/);
      same(x, (body.match(/<rect /g) || []).length - 1);
      if (level) same(y, x * b);
      break;
    case 'resize':
      same(nums(answer), [2 * a, 2 * b, a / 2, b / 2]);
      break;
    case 'fold':
      assert.match(words, /Spegla/);
      assert.match(tip, /viker/);
      break;
    case 'tileLines':
      assert.ok(a === b && b !== c);
      same([x, y], [4, 2]);
      break;
    case 'drawBag':
      same(Math.abs(a - b), x);
      same(answer.startsWith('Vit'), a > b);
      break;
    case 'observe':
      same(tool.kind, 'chart');
      same(tool.n, nums(prompt)[0]);
      for (const l of tool.labels) assert.ok(words.toLowerCase().includes(l.toLowerCase()));
      break;
    case 'goals':
      same([x * c, y * c], [a, b]);
      break;
    case 'argument':
      same(x, a * b);
      same(help[0], 2 * a);
      break;
    case 'cool':
      same(x, a + b);
      if (level === 2) same(help.at(-1), b + 2);
      break;
    case 'raceTimes':
      same(answer, a < b ? 'Lo' : 'Sam');
      assert.ok(a !== b);
      near(
        help.slice(1).reduce((a, b) => a + b),
        b,
      );
      break;
    case 'samePiece':
      same(answer === 'Ja.', a * d === b * c);
      break;
    case 'battery': {
      const cells = [...body.matchAll(/<rect [^>]+fill="([^"]+)"/g)];
      same(y, cells.length - 1);
      same(x, cells.filter((m) => m[1] !== 'none').length);
      near(z, (100 * x) / y);
      near(nums(answer)[3], (a * x) / y);
      break;
    }
    case 'brackets':
      same([x, y], [a + b * c, (a + b) * c]);
      assert.notEqual(x, y);
      break;
    case 'subtractParts':
      near(x / y, a / b - c);
      break;
    case 'headStart':
      near(x, a + b / c);
      near(x, d + figures[4]);
      break;
    case 'change':
      near(x, a - b);
      break;
    case 'hire':
      same([x, y, z], [a, b, a + b * c]);
      same(a + b * help.at(-1), d);
      break;
    case 'undo':
      same(a * x + b, c);
      break;
    case 'cubeNet': {
      same((body.match(/<rect /g) || []).length, 6);
      const marked = 1 + (+body.match(/cx="(\d+)"/)[1] - 54) / 24;
      same(Math.abs(marked - x), 2);
      assert.ok(x >= 1 && x <= 4);
      break;
    }
    case 'clockAngle': {
      const hands = [...body.matchAll(/M100 66l([-+e\d.]+) ([-+e\d.]+)/g)].map(
        (m) => (Math.atan2(+m[1], -m[2]) * 180) / Math.PI,
      );
      near(Math.abs(hands[0] - hands[1]), x);
      const [hour, min] = nums(prompt);
      near(hands[0], hour * 30 + min / 2);
      near(hands[1], min * 6);
      break;
    }
    case 'testRule':
      same(tool.kind, 'dice');
      same([tool.left, tool.right, tool.n], [a, b, [18, 36, 72][level]]);
      assert.ok(a < b);
      assert.match(answer, /ingen garanti/);
      break;
    case 'lunch':
      same([x, y], [a * b, a * (b - 1)]);
      break;
    case 'league': {
      let total = 0;
      for (let i = 1; i < a; i++) total += i;
      same(x, total);
      break;
    }
    case 'typical': {
      const sorted = figures.slice(0, 5).sort((a, b) => a - b);
      same(x, sorted.reduce((a, b) => a + b) / 5);
      same(y, sorted[2]);
      same(z, y);
      same(sorted.filter((n) => n === y).length, 2);
      break;
    }
    case 'letters':
      same(a % 2, 1);
      same(help, [b, a]);
      break;
    case 'blend':
      near(x / y, a / (a + b));
      near(z, x / y);
      near(nums(answer)[3], z * 100);
      near(help.at(-1), c * z);
      break;
    case 'distanceGraph':
      same(x, 2 * a);
      same(help[1], a * c);
      break;
    case 'restore':
      same(x + a, b);
      break;
    case 'rollChoice': {
      const [, single, target, many, limit] = words.match(
        /([AB]) ger en poäng om du slår (\d+)\. ([AB]) ger en poäng om du slår mer än (\d+)\./,
      );
      assert.notEqual(single, many);
      same(answer, 'Spel ' + many + '.');
      assert.ok(6 - limit > 1);
      const rolls = figures.slice(2);
      same(help, [
        6 - limit,
        rolls.filter((v) => v === +target).length,
        rolls.filter((v) => v > +limit).length,
      ]);
      break;
    }
    case 'patch':
      same(x * y, a);
      same(help.at(-1), 2 * (x + y) - 1);
      break;
    case 'share':
      same([x, y], [a * 2, a]);
      break;
    default:
      assert.fail('Ogranskad sort ' + id);
  }
}
for (const t of Matte.library)
  test(t.name + ' – kontrollera uppgift och facit', () => {
    for (let grade = t.first; grade <= 6; grade++)
      for (const level of [0, 1, 2]) {
        const ctx = { ...Matte.random([t.id, grade, level]), grade, level };
        for (let i = 0; i < 30; i++) {
          const task = t.make(ctx);
          try {
            check(t.id, task, level);
          } catch (error) {
            throw Error(
              `${t.id} ${grade}/${level} ${task.prompt} ${plain(task.body)} → ${task.answer} ${task.tip}`,
              { cause: error },
            );
          }
        }
      }
  });
