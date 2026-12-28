'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
require('./core');
require('./paper');
require('./variations');
require('./workshop');

const same = assert.deepEqual;
const plain = (html) =>
  html
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
const numbers = (s) => [...s.matchAll(/-?\d+(?:,\d+)?/g)].map((m) => Number(m[0].replace(',', '.')));
const sum = (values) => values.reduce((a, b) => a + b, 0);
const sorted = (values) => values.slice().sort((a, b) => a - b);
const points = (body) =>
  [...body.matchAll(/<circle cx="([\d.]+)" cy="([\d.]+)"/g)].map(([, x, y]) => [+x, +y]);
const boxes = (body) =>
  [...body.matchAll(/<rect [^>]+>/g)].map(([tag]) => ({
    size: numbers(tag),
    marked: !tag.includes('fill="none"'),
  }));

// Läs elevens text och bilder utan att hämta några dolda värden ur generatorn.
function check(id, { prompt, body, answer, tip, tool }, level) {
  const words = plain(body),
    values = numbers(words);
  const [a, b, c, d] = values,
    results = numbers(answer),
    [x, y] = results,
    help = numbers(tip);
  assert.ok(prompt && body && answer && tip);
  assert.doesNotMatch(
    [prompt, body, answer, tip].join(' '),
    /undefined|NaN|Infinity|\[object|\b1 (?:rutor|förluster)\b/,
  );
  switch (id) {
    case 'doors': {
      const expected = values
        .slice(2)
        .filter((v) => v > a && v < b && v % 2 === Number(words.includes('udda')));
      assert.ok(expected.length >= 2);
      same(results, sorted(expected));
      break;
    }
    case 'calendar': {
      const day = ['första', 'andra', 'tredje', 'fjärde', 'femte', 'sjätte', 'sjunde'].findIndex((s) =>
        prompt.includes(s),
      );
      same(results, [values[day], values.length - day - 1]);
      break;
    }
    case 'swapDigits': {
      const digits = String(a).split('');
      same(+digits.at(-2), b);
      same(results, [10 * b, b]);
      same(help[0], Number(digits.slice(0, -2).join('') + digits.at(-1) + digits.at(-2)));
      same(help[0], sum(help.slice(1, -1)));
      break;
    }
    case 'museum': {
      const value = sum([...words.split(' ')[0]].map((v) => ({ X: 10, V: 5, I: 1 })[v]));
      same(answer, `${value} = ${'∩'.repeat(Math.floor(value / 10))} ${'I'.repeat(value % 10)}`);
      break;
    }
    case 'berries':
      same(points(body).length, a);
      same(x, (a / b) * c);
      break;
    case 'ribbon':
    case 'seats': {
      const parts = boxes(body),
        total = parts.length,
        k = parts.filter((p) => p.marked).length;
      assert.ok(k > 0 && k < total);
      if (id === 'ribbon') {
        same(results, [k, total, k, a]);
        same([b, c], [a + 1, a]);
        same(help.slice(-2), [a, b]);
      } else {
        same(x, (k * a) / total);
        same(help, [k, total, k / total, (100 * k) / total, a / total]);
      }
      break;
    }
    case 'lostChange':
      same(results, [a - b, Math.abs(a - b - c)]);
      assert.ok(y > 0 && answer.includes(c + b > a ? 'mycket' : 'lite'));
      break;
    case 'stepSize':
      same(x, a * b);
      same(y, Math.abs(x - c));
      same(tip.includes('mindre än ett steg'), y < b);
      break;
    case 'thaw':
      assert.ok(a * b < 0);
      same(x, Math.abs(b - a));
      same(answer.includes('varmare'), b > a);
      break;
    case 'stretch':
      same(y, c);
      same(x * b, y * a);
      same(help[0], c / b);
      break;
    case 'highJump':
      same(answer.startsWith('Mio'), a > b);
      same(x, Math.round(100 * Math.abs(a - b)));
      same(Math.round(100 * help[0]), Math.round(100 * sum(help.slice(1, 4))));
      break;
    case 'ticketOrder':
      same(results, [a * b + c, a * (b + c)]);
      same(answer[0], words.includes('hela köpet') ? 'A' : 'B');
      break;
    case 'parcel':
      same(Math.round(100 * x), Math.round(100 * (b + c)));
      same(answer.startsWith('Ja'), x <= a);
      if (x === a) assert.match(words, /högst/);
      same(help[0], Math.round(b) + Math.round(c));
      same(tip.includes('Samma'), x <= a === help[0] <= a);
      break;
    case 'cloth':
      same(x * b * d, (a * d + b * c) * y);
      same(answer.startsWith('Ja'), x <= y);
      break;
    case 'testStar':
      same(a + x, b);
      same(answer.startsWith('Ja'), a + c === b);
      break;
    case 'jumps':
      same(results, [(a + b) / 2, (b + c) / 2, (c - a) / 4]);
      assert.notEqual(help[0], results[2]);
      same(
        help.slice(1),
        Array.from({ length: d }, (_, i) => a + i * help[0]),
      );
      break;
    case 'stamp': {
      const [first, missing, last] = words.split(' ');
      same(first, last);
      same(missing.replace('_', answer), first);
      assert.ok(tip.includes([...first].reverse().join('').repeat(2)));
      break;
    }
    case 'bridgeRoute': {
      const [[sx, sy]] = points(body);
      const [[bx, by], [tx, ty]] = [...body.matchAll(/<text x="(\d+)" y="(\d+)"[^>]*>[BX]</g)].map(
        ([, u, v]) => [+u, v - 5],
      );
      for (const u of [sx, bx, tx]) same(u % 20, 0);
      for (const v of [sy, by, ty]) same(v % 20, 2);
      same(help, [(bx - sx) / 20, (sy - by) / 20, (tx - bx) / 20, (ty - by) / 20]);
      same(x, sum(help));
      break;
    }
    case 'savings':
      same(results, [a, b, c, (c - a) / b]);
      break;
    case 'frame':
      same(results, [2, 2 * a, 2 * (a + b), 2 * (a + c)]);
      break;
    case 'codeArea': {
      const blocks = [...answer.matchAll(/([→↑←↓])\s*(\d+)/g)].map(([, arrow, n]) => ({ arrow, count: +n }));
      same([tool.w, tool.h, tool.area], [a, b / a, b]);
      same(results, [a, b / a, a, b / a]);
      assert.match(Workshop.run(blocks, tool).message, /^Rätt!/);
      break;
    }
    case 'shelves':
      same(boxes(body).length, 9);
      same(answer.includes('ovanför'), level ? words.includes('ovanför') : words.includes('under'));
      if (level) same(answer.includes('höger'), words.includes('höger'));
      same(tip.includes('höger'), words.includes('vänster'));
      same(tip.includes('upp'), words.includes('under'));
      break;
    case 'shapeClue': {
      const expected = [
        ['tre raka', 'triangel', 'tre'],
        ['fyra lika', 'kvadrat', 'fyra'],
        ['rund ring', 'cirkel', 'inga'],
        ['två längre', 'rektangel', 'fyra'],
        ['fem raka', 'femhörning', 'fem'],
        ['sex raka', 'sexhörning', 'sex'],
      ].find(([clue]) => words.includes(clue));
      same(answer, `En ${expected[1]} har ${expected[2]} hörn.`);
      break;
    }
    case 'towers': {
      const valid = words
        .split(' Det behövs')[0]
        .split(' · ')
        .filter((t) => t === 'cylinder' || t === 'rätblock');
      same(answer, valid.join(' och ') || 'Ingen av dem.');
      break;
    }
    case 'brokenRuler': {
      const [, , width] = boxes(body)[0].size;
      const scale = [...body.matchAll(/M(\d+) 30v12/g)].map(([, u]) => +u);
      same(x, values[scale.indexOf(width + scale[0])] - values[0]);
      break;
    }
    case 'weights':
      same(x, sum(values));
      same(boxes(body).length, values.length + 1);
      break;
    case 'refill': {
      const water = boxes(body)[0].size[1],
        goal = Number(body.match(/M55 (\d+)h78/)[1]);
      const marks = [...body.matchAll(/M144 (\d+)h16/g)].map(([, v]) => +v);
      same(x, values[marks.indexOf(goal)] - values[marks.indexOf(water)]);
      assert.ok(x > 0);
      break;
    }
    case 'lap':
      same(a, 0);
      same(x, b < c - b ? 1 : 2);
      same(y, Math.min(b, c - b));
      same(help.at(-1), c - b);
      break;
    case 'paces':
      same(x, body.match(/v44"/g).length - 1);
      same(y, body.match(/v(44|18)"/g).length - 1);
      same(y, x * a);
      break;
    case 'stair':
      same(results, [2 * a, 2 * b]);
      assert.ok(body.match(/v\d+"/g).length > 2 * (a + x));
      assert.ok(body.match(/h\d+"/g).length > 2 * y);
      break;
    case 'kite': {
      const [, cx, cy] = body.match(/M108 5L(\d+) (\d+)L108 125/);
      same(results, [(108 - cx) / 24, (cy - 5) / 24]);
      same(body.match(/M108 5v120/g).length, 1);
      break;
    }
    case 'tent':
      same(results, [2, 3, a, b]);
      break;
    case 'twoRays': {
      const angles = [...body.matchAll(/M125 112l([^ ]+) ([^"]+)/g)].map(([, u, v]) =>
        Math.round((Math.atan2(-v, u) * 180) / Math.PI),
      );
      same(angles.length, 2);
      same(x, Math.abs(angles[1] - angles[0]));
      assert.ok(x > 0 && x < 180);
      assert.ok(answer.includes(x === 90 ? 'Rät' : x > 90 ? 'Trubbig' : 'Spetsig'));
      break;
    }
    case 'floorTiles': {
      const cells = boxes(body),
        [, , w, h] = cells.pop().size;
      same(x, cells.length);
      same(y, (w * h) / (cells[0].size[2] * cells[0].size[3]));
      break;
    }
    case 'joined':
      same(b, c);
      same(x, (4 * a) / b + 2 * b);
      break;
    case 'corners': {
      // Prova de fyra speglingarna mot de faktiskt utskrivna punkterna.
      const count = (origin) => {
        const local = points(body)
          .map(([u, v]) => [u - origin, v - 55])
          .filter(([u]) => Math.abs(u) < 45);
        const transforms = [(u, v) => [u, -v], (u, v) => [-u, v], (u, v) => [v, u], (u, v) => [-v, -u]];
        return transforms.filter((f) =>
          local.every((pt) => {
            const [i, j] = f(...pt);
            return local.some(([u, v]) => u === i && v === j);
          }),
        ).length;
      };
      same(results, [count(61), count(195)]);
      break;
    }
    case 'mapTrail':
      same(results, [b / a, c / a, (b + c) / a]);
      assert.ok(x <= 7 && y <= 5);
      break;
    case 'removeBall': {
      const diff = a - b + (words.includes('en vit kula') ? -1 : 1);
      same(answer, diff === 0 ? 'Lika stor chans.' : diff > 0 ? 'Vit.' : 'Svart.');
      if (diff === 0) assert.match(words, /lika stor/);
      break;
    }
    case 'dicePath':
      same(answer.includes('hoppet'), a + c === b);
      if (a + c === b) assert.match(prompt, /störst chans/);
      same(tip.includes('missar'), a + values.at(-1) !== b);
      assert.ok(b - a <= 6);
      break;
    case 'voteBars': {
      const entries = plain(body.split('</div>')[0]).split(' ');
      same(tool.n, entries.length);
      same(boxes(body).length, 2 * tool.n);
      same(
        [x, y],
        ['S', 'P'].map((v) => entries.filter((e) => e === v).length),
      );
      same(results[2] ?? 0, Math.abs(x - y));
      break;
    }
    case 'borrow':
      same(x, a + b + c);
      same(
        help.slice(0, 3),
        [a, b, c].map((v) => v / values.at(-1)),
      );
      assert.ok(help.slice(0, 3).every((n) => Number.isInteger(n) && n <= 7));
      break;
    case 'diceAudit': {
      same([tool.left, tool.right], [a, b]);
      const rolls = [...words.matchAll(/[AB] ([1-6 ]+) → (\d+) förlust/g)];
      const counts = rolls.map(([, row], i) => numbers(row).filter((n) => n <= [a, b][i]).length);
      same(results, counts);
      same(
        rolls.map(([, row, given], i) => counts[i] !== +given),
        [answer.includes('Rätta A'), answer.includes('Rätta B')],
      );
      same(tip[0], a < b ? 'A' : 'B');
      break;
    }
    case 'routes':
      same(results, [a * b, a * (b - 1)]);
      break;
    case 'newFriend': {
      const pairs = (n) =>
        Array.from({ length: n }, (_, i) => i).flatMap((i) => Array.from({ length: i }, (_, j) => [i, j]))
          .length;
      same(results, [pairs(a + 1) - pairs(a), pairs(a), pairs(a + 1)]);
      break;
    }
    case 'missingScore':
      same(values.length - 2, a - 1);
      same((sum(values.slice(2)) + x) / a, b);
      break;
    case 'scoreBoard': {
      const repeated = values.filter((v, i) => values.indexOf(v) !== i);
      same(repeated, [y]);
      same(x, sorted(values)[Math.floor(values.length / 2)]);
      assert.ok(x !== y && Math.min(...values) > 0);
      break;
    }
    case 'ownDots':
      same(boxes(body).length, help[0]);
      same(help[0], help[1]);
      same(help[0] % 2, 1);
      assert.match(answer, /Flera svar/);
      break;
    case 'pencils':
      same(results, [2 * b, b / 2]);
      same(help.at(-1), b / a);
      break;
    case 'mixture':
      same(words.includes('1 svart.'), b === 1);
      same(x * a, b * c);
      same(help, [b, a, x, c, (100 * b) / a, b / a, c / a]);
      break;
    case 'movePoint': {
      const [[cx, cy]] = points(body);
      const axis = [...body.matchAll(/<text x="(\d+)" y="(\d+)"[^>]*>(\d+)</g)].map((m) =>
        m.slice(1).map(Number),
      );
      const xs = axis.filter((t) => t[1] === 142),
        ys = axis.filter((t) => t[0] === 15);
      const col = xs.findIndex((t) => t[0] === cx),
        row = ys.findIndex((t) => t[1] - 5 === cy);
      same(results, [xs[col][2], ys[row][2], xs[col + values.at(-2)][2], ys[row + values.at(-1)][2]]);
      break;
    }
    case 'candle':
      same(results, [6, (6 * b) / a]);
      same(help.slice(0, 4), [0, 0, x, y]);
      break;
    case 'transfer': {
      const added = words.includes('lägger');
      same(answer.startsWith('Ja'), added);
      same(results, [a + b, a + b + (added ? (c ?? 1) : 0)]);
      same(help[0] + help[1], y);
      if (!level) assert.ok(y <= 10);
      break;
    }
    case 'ownTrip':
      same(help.slice(0, 4), [a, b, c, a - b + c]);
      if (level === 2) same(help[4], a - b);
      break;
    default:
      assert.fail('Saknar facitkontroll för ' + id);
  }
}

for (const type of Matte.library) {
  test(type.name + ' – jämför elevbladet med facit', () => {
    for (let grade = type.first; grade <= 6; grade++)
      for (const level of [0, 1, 2]) {
        const ctx = { grade, level, ...Matte.random([type.id, grade, level]) };
        for (let i = 0; i < 20; i++) check(type.id, type.make(ctx), level);
      }
  });
}
