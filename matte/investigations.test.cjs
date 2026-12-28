'use strict';
const assert = require('node:assert/strict');
const test = require('node:test');
for (const file of ['core', 'paper', 'investigations', 'workshop']) require('./' + file);
const plain = (html) =>
  html
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
const numbers = (s) => [...s.matchAll(/\d+(?:,\d+)?/g)].map((m) => Number(m[0].replace(',', '.')));
const same = assert.deepEqual;
const near = (x, y) => assert.ok(Math.abs(x - y) < 1e-8, `${x} ≠ ${y}`);
const range = (n) => Array.from({ length: n }, (_, i) => i);
function verify(id, task, level, grade) {
  const { prompt, body, answer, tip, tool } = task;
  assert.ok(prompt && body && answer && tip);
  assert.doesNotMatch(
    [prompt, body, answer, tip].join(' '),
    /undefined|NaN|Infinity|\d+En av|\d+\.\d{7,}(?!\d)[^" ]* kr/,
  );
  const words = plain(body),
    ns = numbers(words.replace(/^En av /, '1 av ')),
    [a, b, c] = ns,
    [x, y, z] = numbers(answer);
  switch (id) {
    case 'queue': {
      const names = words.split('. ')[1].split(' · ');
      const index = ['första', 'andra', 'tredje', 'fjärde', 'femte', 'sjätte'].findIndex((v) =>
        prompt.includes(v),
      );
      same(answer, (prompt.includes('bakifrån') ? names.reverse() : names)[index]);
      break;
    }
    case 'numerals': {
      const roman = words.split('Rom ')[1].split(' ')[0];
      same(
        [...roman].reduce((n, c) => n + { I: 1, V: 5, X: 10 }[c], 0),
        x,
      );
      same((body.match(/a6 6/g) || []).length * 10 + (body.match(/31V13/g) || []).length, x);
      break;
    }
    case 'fractionLine': {
      const [n, d] = ns.slice(-2);
      near((Number(body.match(/cx="([^"]+)/)[1]) - 10) / 120, n / d);
      assert.ok(n / d > numbers(answer).at(-2) && n / d < numbers(answer).at(-1));
      break;
    }
    case 'kitchen':
      same(
        x,
        words.includes('hälften')
          ? a / 2
          : words.includes('tredjedel')
            ? a / 3
            : words.includes('tre fjärdedelar')
              ? (a * 3) / 4
              : a / 4,
      );
      break;
    case 'checkCalc':
      same(x, words.includes('−') ? a - b : a + b);
      same(tool.kind, 'calculator');
      break;
    case 'plausible':
      same(x, a * b);
      same(answer.startsWith('Ja'), x === c);
      break;
    case 'splitDecimal':
      near(
        numbers(answer).reduce((a, b) => a + b, 0),
        a,
      );
      break;
    case 'negativeParts':
      near(x - a, b);
      break;
    case 'percentLink':
      near(a / b, x / y);
      near(a / b, z);
      near(a / b, numbers(answer)[3] / 100);
      break;
    case 'proportion':
      near(a / (a + b), x / y);
      near(x / y, z);
      near(numbers(answer)[3], 100 * z);
      near(numbers(tip).at(-1), c * z);
      break;
    case 'pieces':
      near(x / y, a / b + c / ns[3]);
      break;
    case 'trip':
      near(x, level === 1 ? b - a : a + b);
      if (level === 2) near(y, 1000 * x);
      break;
    case 'decimalCheck':
      near(x, (a / b) * c);
      same(tool.kind, 'calculator');
      break;
    case 'ownPattern': {
      const sequence = answer.split(' ').pop(),
        n = sequence.length / 3;
      same(sequence.slice(0, n).repeat(3), sequence);
      for (const symbol of words.match(/[○△□☆]/g)) assert.ok(sequence.includes(symbol));
      break;
    }
    case 'arrows': {
      const [, x, y] = body.match(/<text x="([\d.]+)" y="([\d.]+)"/);
      const routes = [...(answer + ' ' + tip).matchAll(/[→↑←↓]+/g)].map(([path]) => path);
      same(routes.length, level === 2 ? 2 : 1);
      same(new Set(routes).size, routes.length);
      assert.match(words, /höger eller uppåt/);
      for (const path of routes) {
        assert.match(path, /^[→↑]+$/);
        same(10.5 + (path.match(/→/g) || []).length * 21, +x);
        same(94.5 - (path.match(/↑/g) || []).length * 21, +y - 5);
      }
      if (!level) assert.match(routes[0], /^→+↑+$/);
      break;
    }
    case 'model':
      same(x, a);
      same(a * numbers(answer).at(-1) + (level ? b : 0), level ? c : b);
      break;
    case 'variable':
      same(numbers(tip), level ? [c, c * a + b, ns[3], ns[3] * a + b] : [b, b * a, c, c * a]);
      break;
    case 'steps':
      if (!level) same(x + a, b);
      else same(x * a + (level === 2 ? -b : b), c);
      break;
    case 'describe': {
      for (const [, u, v, shape] of body.matchAll(/<text x="(\d+)" y="(\d+)"[^>]*>(.)<\/text>/g)) {
        const pos = +u < 115 ? 'till vänster om' : +u > 115 ? 'till höger om' : +v < 77 ? 'ovanför' : 'under';
        assert.ok(answer.includes(shape + ' ' + pos));
      }
      break;
    }
    case 'bodies': {
      const counts = answer.split(' och ').map((k) => ({ rätblock: 6, klot: 0, kon: 1, cylinder: 2 })[k]);
      same(counts, numbers(tip));
      same(new Set(counts).size, 2);
      break;
    }
    case 'boxFaces':
      if (level === 2) same(+tip.match(/Totalt (\d+) cm²/)[1], 2 * (a * b + b * c + c * a));
      else assert.ok(tip.includes(a + ' cm') || tip.includes(a + ' ×'));
      break;
    case 'shrink': {
      const [, w, h] = body.match(/<rect [^>]+width="(\d+)" height="(\d+)"/);
      same([+w, +h], [x * 13 * a, y * 13 * a]);
      break;
    }
    case 'symmetryHome':
      assert.match(words, /linje/);
      assert.match(tip, /Vik/);
      break;
    case 'symmetryLines': {
      const figures = body.split('transform="translate(').slice(1);
      const counts = figures.map((g) =>
        g.includes('width="62"') ? 4 : g.includes('width="66"') ? 2 : g.includes('M40 4') ? 1 : 0,
      );
      same(counts, numbers(answer));
      break;
    }
    case 'cutArea': {
      const [, w1, h1, w, h] = body.match(/M0 0H(\d+)V(\d+)H(\d+)V(\d+)H0Z/).map(Number);
      same(x, (h * w - (w - w1) * h1) / 400);
      same(y, (2 * (h + w)) / 20);
      break;
    }
    case 'map':
      same(x, (b * c) / 100);
      if (level === 2) near(y, x / 1000);
      break;
    case 'program': {
      const blocks = [...answer.matchAll(/([→↑←↓]) (\d+)/g)].map(([, arrow, n]) => ({ arrow, count: +n }));
      same([x, y], [tool.w, tool.h]);
      assert.match(Workshop.run(blocks, tool).message, /Rätt/);
      assert.match(Workshop.run(blocks.slice(1), tool).message, /^(?!Rätt)/);
      break;
    }
    case 'lengthLab':
    case 'massLab':
    case 'volumeLab':
    case 'timeLab':
    case 'surfaceLab':
      assert.match(words, /Gissa/);
      assert.match(body, /<svg/);
      assert.match(task.practical.body, /Mät med/);
      assert.match(task.practical.answer, /Eget/);
      if (grade > 3 && level === 2)
        near(y, x * { lengthLab: 10, massLab: 0.001, volumeLab: 100, timeLab: 1 / 60, surfaceLab: 100 }[id]);
      break;
    case 'angleLab': {
      const [, u, v] = body.match(/M220 112H125L([\d.]+) ([\d.]+)/);
      near((Math.atan2(112 - v, u - 125) * 180) / Math.PI, x);
      break;
    }
    case 'span':
      assert.match(words, /tumme/);
      same(x, (body.match(/<rect /g) || []).length - 1);
      if (level) same(y, x * b);
      break;
    case 'ask':
      same(numbers(tip).at(-1), grade <= 3 ? a + b - (level === 2 ? 2 : 0) : (level === 2 ? 2 : 1) * a + b);
      break;
    case 'reply':
      same(answer.startsWith('Ja'), words.includes('ny röd'));
      same(numbers(tip).at(-1), a + b + Number(answer.startsWith('Ja')));
      break;
    case 'survey':
      same(tool.n, numbers(prompt)[0]);
      for (const l of tool.labels) assert.ok(words.includes(l));
      break;
    case 'risk':
      same([tool.left, tool.right, tool.n], [a, b, [12, 30, 60][level]]);
      same(answer, a > b ? 'Spel A' : 'Spel B');
      break;
    case 'mode': {
      const list = numbers(plain(body.split('</div>')[0]));
      const f = (v) => list.filter((z) => z === v).length;
      assert.ok(list.filter((v) => v !== x).every((v) => f(v) < f(x)));
      if (level === 2) {
        const [from, to] = numbers(tip).slice(-2);
        same(f(from), 1);
        same(f(to) + 1, f(x));
      }
      break;
    }
    case 'study':
      assert.match(words, /median/);
      assert.match(tip, /Medianen/);
      break;
    case 'graph':
      near(a * ns.at(-1), x);
      same(numbers(tip).at(-1), 4 * a);
      break;
    case 'readGraph':
      same(x, ns[3] * numbers(prompt)[0]);
      for (let i = 0; i < 5; i++) same(ns[i * 2 + 1], ns[3] * i);
      break;
    case 'discount':
      same(x + y, a);
      same(x, (a * b) / 100);
      break;
    case 'outlier':
      same(x, c);
      same(numbers(tip)[0], ns.slice(0, 5).reduce((a, b) => a + b) / 5);
      break;
    case 'triangleArea': {
      const [, h, w] = body.match(/M0 0V(\d+)H(\d+)Z/);
      same(x, (h * w) / 19 / 19 / 2);
      break;
    }
    case 'diceCards': {
      const [, one, two] = words.match(/ A ([^B]+) B ([\d ·]+)/);
      const m = numbers(one),
        n = numbers(two);
      same(new Set([...m, ...n]).size, m.length + n.length);
      same(answer, m.length > n.length ? 'Kort A' : m.length < n.length ? 'Kort B' : 'Lika stor chans');
      if (m.length === n.length) assert.match(prompt, /lika/);
      const roll = ns.at(-1);
      const winner = m.includes(roll) ? 'A' : n.includes(roll) ? 'B' : 'inget kort';
      assert.ok(tip.includes(`Vid ${roll} får ${winner} poäng`));
      if (winner === 'inget kort') assert.match(words, /inget kort/);
      break;
    }
    case 'garden': {
      same(x * y, a);
      same(z, 2 * (x + y));
      if (level === 2) assert.match(words, /kortaste möjliga/);
      else {
        assert.match(words, /av dina odlingar/);
        assert.match(answer, /Exempel/);
      }
      for (let i = 1; i <= a; i++) if (!(a % i)) assert.ok(z <= 2 * (i + a / i));
      break;
    }
    case 'oldSigns':
      same((answer.match(/∩/g) || []).length * 10 + (answer.match(/I/g) || []).length, numbers(prompt)[0]);
      break;
    case 'askTime': {
      const minutes = [...words.matchAll(/(\d+)\.(\d+)/g)].map(([, h, m]) => 60 * h + Number(m));
      same(numbers(tip)[0], minutes[1] - minutes[0]);
      break;
    }
    case 'pairsTeam': {
      const names = plain(body.split('</div>')[0]).split(' · ');
      const pairs = names.flatMap((name, i) => names.slice(i + 1).map((next) => [name, next]));
      same(x, pairs.length);
      break;
    }
    case 'debugProgram': {
      const blocks = tool.blocks.map((b) => ({ ...b }));
      assert.doesNotMatch(Workshop.run(blocks, tool).message, /Rätt/);
      blocks[x - 1].count = y;
      assert.match(Workshop.run(blocks, tool).message, /Rätt/);
      break;
    }
    default:
      assert.fail('Ogranskad sort ' + id);
  }
}

for (const t of Matte.library)
  test(t.name + ' – jämför instruktioner, bild och svar', () => {
    for (let grade = t.first; grade <= 6; grade++)
      for (const level of [0, 1, 2]) {
        const ctx = { grade, level, ...Matte.random(t.id + grade + level) };
        for (let i = 0; i < 30; i++) {
          const task = t.make(ctx);
          try {
            verify(t.id, task, level, grade);
          } catch (e) {
            throw Error(`${t.id} ${grade}/${level} ${plain(task.body)} → ${task.answer} ${task.tip}`, {
              cause: e,
            });
          }
        }
      }
  });
test('Pilblock måste rita hela rektangeln. Vänd ordning, utanför nätet och blockgräns', () => {
  const size = { w: 3, h: 2 };
  const go = (s, opts = size) =>
    Workshop.run(
      [...s].map((arrow) => ({ arrow, count: 1 })),
      opts,
    ).message;
  assert.match(go('↑↑→→→↓↓←←←'), /Rätt/);
  assert.match(go('→→→↑↑←←←↓↓'), /Rätt/);
  assert.match(go('←'), /utanför/);
  assert.match(go('↑↑→→→↓↓←←←', { ...size, limit: 4 }), /fyra/);
  assert.doesNotMatch(go('→←'), /Rätt/);
  assert.doesNotMatch(go('→→→↑↑←←←↓↓→←'), /Rätt/);
});
test('Miniräknaren accepterar svenska tal och hanterar tomma och ogiltiga värden', () => {
  const calc = Workshop.calculate;
  same(calc('0,2', '+', '0.1'), '0,3');
  same(calc('2', '−', '5'), '-3');
  same(calc('1,5', '×', '3'), '4,5');
  same(calc('8', '÷', '4'), '2');
  assert.match(calc('1', '÷', '0'), /noll/);
  for (const s of ['', '1,2.4', '-', 'a']) assert.match(calc(s, '+', '0'), /Skriv/);
});
test('Gränsvärden för båda tärningsspelen räknas som förluster', () => {
  const rolls = [1, 2, 3, 4, 5, 6];
  for (const a of rolls)
    for (const b of rolls) {
      let idx = 0;
      same(
        Workshop.simulate({ left: a, right: b, n: 6 }, () => rolls[idx++ % 6]),
        [a, b],
      );
      same(idx, 12);
    }
});
