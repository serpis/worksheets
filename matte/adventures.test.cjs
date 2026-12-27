'use strict';
const assert = require('node:assert/strict');
const test = require('node:test');
require('./core');
require('./adventures');
require('./adventure-view');
const { book, sheet, activities, topics, themes, sampler } = Adventures;
const ids = Object.keys(activities);
const settings = { grade: 1, theme: 'space', topic: 'plus10', activity: 'custom', selected: ids, seed: 1 };
const base = (extra) => book({ ...settings, ...extra });
const unique = (arr) => assert.equal(new Set(arr).size, arr.length);
const values = (facts) => facts.map((f) => f.value);

function checkFact(topic, f) {
  const n = Number(topic.match(/\d+/)?.[0] || 10);
  const { a, b, value: v, sign } = f;
  assert.ok([a, b, v].every((x) => Number.isInteger(x) && x >= 0));
  if (topic === 'friends' || topic === 'hundred') {
    const target = topic === 'friends' ? 10 : 100;
    assert.equal(a + v, target);
    assert.equal(v % (target / 10), 0);
    assert.equal(f.expr, `${a} + □ = ${target}`);
    return;
  }
  if (topic === 'double') {
    assert.equal(f.expr, `${a} + ${a}`);
    assert.equal(v, 2 * a);
    assert.equal(b, 2);
    return;
  }
  if (topic === 'half' || topic === 'quarter') {
    assert.equal(b, topic === 'half' ? 2 : 4);
    assert.equal(a, v * b);
    assert.equal(f.expr, `${topic === 'half' ? '½' : '¼'} av ${a}`);
    return;
  }
  assert.equal(f.expr, `${a} ${sign} ${b}`);
  if (topic.startsWith('times')) {
    assert.equal(b, n);
    assert.equal(sign, '×');
    assert.equal(a * b, v);
    assert.ok(a <= 10);
  } else if (topic.startsWith('divide')) {
    assert.equal(b, n);
    assert.equal(sign, '÷');
    assert.equal(v * b, a);
    assert.ok(v <= 10);
  } else {
    assert.ok(Math.max(a, b, v) <= n);
    assert.equal(sign, topic.startsWith('plus') ? '+' : '−');
    assert.equal(v, sign === '+' ? a + b : a - b);
  }
}

// Lös från rutorna, utan tillgång till generatorns valda väg.
function solve({ cells, size, from, to }) {
  const answers = [];
  function walk(i, route) {
    if (route.includes(i) || cells[i].value < from || cells[i].value > to) return;
    const next = [...route, i];
    if (i === size * size - 1) {
      answers.push(next);
      return;
    }
    if (i % size > 0) walk(i - 1, next);
    if (i % size < size - 1) walk(i + 1, next);
    if (i >= size) walk(i - size, next);
    if (i + size < cells.length) walk(i + size, next);
  }
  walk(0, []);
  return answers;
}
const matches = (m, skip = -1) =>
  m.rows.filter((r) =>
    m.clues.every((c, i) => {
      const v = r.values[i];
      return (
        i === skip ||
        { '=': v === c.value, '<': v < c.value, '>': v > c.value, '≠': v !== c.value }[m.relations[i]]
      );
    }),
  );
const lines = (board) =>
  ['012', '345', '678', '036', '147', '258', '048', '246'].map((line) =>
    [...line]
      .map((i) => board[i])
      .sort()
      .join(','),
  );

function verify({ id, model: m, topic, theme, plan }) {
  if (m.facts) m.facts.forEach((f) => checkFact(topic, f));
  switch (id) {
    case 'maze':
      m.cells.forEach((f) => checkFact(topic, f));
      unique(m.cells.map((f) => f.expr));
      assert.deepEqual(solve(m), [m.path]);
      assert.equal(m.middle, plan.level === 2 && plan.grade >= 3);
      if (!m.middle)
        assert.ok(
          m.cells.every(
            (f) => (m.low ? f.value <= m.to : f.value >= m.from) === (f.value >= m.from && f.value <= m.to),
          ),
        );
      break;
    case 'mystery':
      assert.equal(m.clues.length, plan.clues);
      unique(values(m.clues));
      assert.equal(m.relations.indexOf('≠'), plan.level === 2 && plan.grade >= 3 ? 2 : -1);
      for (const [j] of m.clues.entries()) {
        const col = m.rows.map((r) => r.values[j]);
        for (const v of col) assert.ok(col.filter((n) => n === v).length <= col.length / 2);
      }
      m.clues.forEach((f) => checkFact(topic, f));
      assert.deepEqual(
        matches(m).map((r) => r.name),
        [m.who],
      );
      m.clues.forEach((_, i) => assert.ok(matches(m, i).length > 1));
      break;
    case 'pixel': {
      unique(values(m.facts));
      unique(m.colors);
      unique(m.colors.map((s) => s[0]));
      const picture = m.cells.map((row) =>
        row
          .map((f) => {
            const i = values(m.facts).indexOf(f.value);
            assert.ok(i >= 0);
            const color = m.legend.findIndex((group) => group.includes(f));
            assert.ok(color >= 0);
            return color === 0 ? '.' : String(color);
          })
          .join(''),
      );
      assert.ok(picture.every((s) => s.length === picture[0].length));
      const reference = themes[theme].sizes[plan.pixelSize] ?? themes[theme].pixel;
      assert.ok([1, 2].includes(m.perColor));
      assert.deepEqual(m.legend.flat(), m.facts);
      assert.equal(new Set(m.cells.flat()).size, m.facts.length);
      assert.ok(m.legend.every((group) => group.length > 0 && group.length <= m.perColor));
      if (plan.pixelSize < 2) assert.equal(picture.length, [5, 7][plan.pixelSize]);
      if (picture.join() !== reference.join())
        assert.deepEqual(
          picture,
          reference.map((s) => [...s].reverse().join('')),
        );
      break;
    }
    case 'code': {
      m.key.forEach((e) => checkFact(topic, e.fact));
      assert.ok(m.cipher.length <= 24 && m.key.length <= 10);
      unique(m.key.map((e) => e.letter));
      unique(m.key.map((e) => e.fact.value));
      assert.equal(
        m.cipher.map((n) => (n === null ? ' ' : m.key.find((e) => e.fact.value === n).letter)).join(''),
        m.part,
      );
      break;
    }
    case 'machine':
    case 'explore': {
      unique(m.facts.map((f) => f.a));
      assert.ok(m.facts.length >= 4 && m.facts.length <= 6);
      if (id === 'explore') assert.equal(m.facts[0].a > m.facts.at(-1).a, plan.level === 2);
      if (topic !== 'friends' && topic !== 'hundred') assert.equal(new Set(m.facts.map((f) => f.b)).size, 1);
      if (id === 'explore') {
        const ns = values(m.facts);
        assert.equal(new Set(ns.slice(1).map((v, i) => v - ns[i])).size, 1);
      }
      break;
    }
    case 'bingo':
      unique(values(m.facts));
      assert.ok([4, 6, 9].includes(m.facts.length));
      for (const board of [m.left, m.right]) assert.deepEqual([...board].sort(), values(m.facts).sort());
      if (m.facts.length === 9) assert.ok(!lines(m.left).some((l) => lines(m.right).includes(l)));
      break;
    case 'error': {
      const k = m.guesses.filter((v, i) => v !== m.facts[i].value).length;
      assert.ok(k >= (plan.short && plan.level < 2 ? 1 : 2) && k <= 4);
      if (plan.guide) assert.equal(m.guesses[0], m.facts[0].value);
      assert.ok(m.facts.slice(+plan.guide).some((f, i) => f.value === m.guesses[i + Number(plan.guide)]));
      m.guesses.forEach((g, i) => assert.ok(g === m.facts[i].value || g === m.facts[i].value + m.offset));
      break;
    }
    case 'scales':
      m.weights.forEach((w, i) => {
        assert.ok(w >= 0 && m.facts[i].value > w);
        assert.ok([1, 2].includes(m.stars[i]));
        assert.equal((m.facts[i].value - w) % m.stars[i], 0);
      });
      break;
    case 'drill':
      unique(values(m.facts));
      break;
    case 'odd':
      unique(m.groups.flatMap((g) => values(g.facts)));
      for (const g of m.groups) {
        g.facts.forEach((f) => checkFact(topic, f));
        assert.equal(g.least, Math.min(...values(g.facts)));
        assert.equal(g.most, Math.max(...values(g.facts)));
      }
      break;
    case 'design': {
      const occupied = [];
      m.blocks.forEach(({ x, y, width, height }, i) => {
        assert.equal(m.sizes[i], width * height);
        assert.ok(x >= 0 && y >= 0 && x + width <= 12 && y + height <= 10);
        for (let a = x; a < x + width; a++)
          for (let b = y; b < y + height; b++) {
            assert.ok(!occupied.some(([u, v, k]) => k !== i && Math.abs(u - a) + Math.abs(v - b) <= 1));
            occupied.push([a, b, i]);
          }
      });
      break;
    }
    case 'shop':
      unique(m.prices);
      assert.deepEqual(
        m.prices,
        [...m.prices].sort((a, b) => a - b),
      );
      assert.ok(Math.floor(m.cash / m.prices[0]) <= 10);
      assert.equal(m.prices[0] + m.prices[2], m.prices[1] * 2);
      assert.ok(m.prices.every((x) => x > 0) && m.cash >= m.prices[1] * 2);
      break;
    case 'race':
      assert.ok([2, 3, 4].includes(m.limit));
      break;
    case 'dice':
      assert.ok([2, 3, 4].includes(m.digits));
      assert.equal(m.rounds.length, plan.level + 1);
      for (const rolls of m.rounds) {
        assert.equal(rolls.length, m.digits);
        assert.ok(rolls.every((n) => Number.isInteger(n) && n >= 1 && n <= 6));
        assert.ok(new Set(rolls).size > 1);
      }
      break;
    default:
      assert.fail('Otestad aktivitet ' + id);
  }
}

for (const topic of Object.keys(topics)) {
  test(`Alla aktiviteter, årskurser, nivåer och teman med ${topics[topic]}`, () => {
    for (const grade of [1, 2, 3, 4, 5, 6])
      for (const level of [0, 1, 2])
        for (const [i, theme] of Object.keys(themes).entries()) {
          const { pages, warnings } = base({
            topic,
            grade,
            level,
            theme,
            seed: level * 100 + i * 10 + grade,
          });
          assert.deepEqual(warnings, []);
          assert.deepEqual(
            pages.map((p) => p.id),
            ids,
          );
          pages.forEach((p, j) => {
            verify(p);
            for (const key of [true, false]) {
              const html = sheet(p, j, pages.length, key);
              assert.doesNotMatch(html, /undefined|NaN|Infinity|<script|Åk [1-4]|Lugn|Lagom|Knepig/);
              assert.equal(html.includes('Facit · Matteverkstan'), key);
              if (p.id === 'maze' && p.model.middle) {
                assert.ok(html.includes(`minst ${p.model.from} och högst ${p.model.to}`));
                assert.match(html, /Svaren får komma i valfri ordning/);
              }
            }
          });
        }
  });
}
test('Upptäck mönstret kräver ett sista steg utan ett färdigt räkneuttryck', () => {
  for (const topic of Object.keys(topics))
    for (const level of [0, 1, 2]) {
      const [page] = base({ topic, level, activity: 'explore' }).pages;
      const { facts } = page.model;
      const [a, b, last] = facts.slice(-3);
      const student = sheet(page, 0, 1, false);
      const key = sheet(page, 0, 1, true);
      assert.match(student, /Nästa tal i mönstret<\/td><td><span class="spaceLine"/);
      assert.ok(!student.includes(`<td>${last.expr}</td>`));
      assert.ok(key.includes(`<td>${last.expr}</td><td>${2 * b.value - a.value}</td>`));
      assert.ok(key.includes(b.value > a.value ? 'ökar' : 'minskar'));
    }
});

test('Detektivgåtans jämförelser hör till rätt kolumn och facit visar varför personen passar', () => {
  for (const topic of ['friends', 'hundred', 'times6', 'quarter'])
    for (const level of [1, 2]) {
      const [page] = base({ activity: 'mystery', topic, grade: 4, level }).pages;
      const m = page.model;
      const answers = matches(m)[0].values;
      const clues = sheet(page, 0, 1, false).split('class="clueField">').slice(1);
      const key = sheet(page, 0, 1, true);
      assert.equal(clues.length, 3);
      m.relations.forEach((op, i) => {
        assert.ok(clues[i].startsWith(m.fields[i] + '</span>'));
        assert.ok(clues[i].includes({ '<': 'Färre än', '>': 'Fler än', '≠': 'Inte lika många som' }[op]));
        assert.ok(key.includes(`${answers[i]} ${op} ${m.clues[i].value}`));
      });
    }
});

test('Kodens mellanslag syns även vid radskifte och på blad med en egen nyckel', () => {
  const { pages } = base({ activity: 'code', grade: 4, level: 2, message: 'AABBCCDD AAAAA BBBBB CCDDAA' });
  assert.ok(pages.length > 1);
  assert.equal(pages[0].model.cipher[8], null);
  for (const [i, p] of pages.entries()) {
    const student = sheet(p, i, pages.length, false);
    const spaces = p.model.cipher.filter((v) => v === null).length;
    assert.equal(student.match(/class="wordGap"/g)?.length || 0, spaces);
    assert.equal(student.includes('Punkten betyder mellanslag'), spaces > 0);
    assert.ok(sheet(p, i, pages.length, true).includes(p.model.part));
  }
});

test('Butikens alternativa köp, växel och antal går att kontrollera med priserna på bladet', () => {
  for (const grade of [3, 4])
    for (let seed = 1; seed <= 100; seed++) {
      const [page] = base({ activity: 'shop', grade, level: 2, seed }).pages;
      const {
        prices: [a, b, c],
        cash,
      } = page.model;
      const key = sheet(page, 0, 1, true);
      let coins = cash,
        items = 0;
      while (coins >= a) {
        coins -= a;
        items++;
      }
      assert.ok(items <= 10);
      assert.ok(key.includes(`${cash - a - c} kr`));
      assert.ok(key.includes(`${b} + ${b} = ${a + c} kr`));
      assert.ok(key.includes(`${items} stycken, ${coins} kr över`));
    }
});

test('Hemliga maskinen håller regeln hemlig även i rubrik, hjälpruta och tabell', () => {
  const rows = (html) =>
    [...html.matchAll(/<tr><td>(.*?)<\/td><td>(.*?)<\/td><td>(.*?)<\/td><\/tr>/gs)].map((match) =>
      match.slice(1).map((cell) => cell.replace(/<[^>]+>/g, '').trim()),
    );
  for (const topic of Object.keys(topics))
    for (const grade of [1, 2, 3, 4, 5, 6])
      for (const level of [0, 1, 2]) {
        const [p] = base({ activity: 'machine', topic, grade, level }).pages;
        const student = sheet(p, 0, 1, false);
        const key = sheet(p, 0, 1, true);
        assert.ok(!student.includes(topics[topic]));
        assert.ok(!student.includes(p.model.rule));
        assert.doesNotMatch(student, /mathHint|Ut =|Lägg till|Ta bort|Dela med|Gånger|ihop/);
        assert.match(student, /Vad gör maskinen/);
        assert.ok(key.includes(topics[topic]));
        assert.ok(key.includes('Ut = ' + p.model.rule));
        const given = rows(student);
        const solved = rows(key);
        assert.equal(given.length, p.model.facts.length);
        assert.equal(solved.length, given.length);
        assert.equal(given.filter(([x, , y]) => x && y).length, level === 2 ? 2 : 3);
        assert.equal(given.filter(([x]) => !x).length, level);
        assert.ok(given.some(([, , y]) => !y));

        // Härled sambandet enbart från de två första synliga talparen.
        const [[x1, , y1], [x2, , y2]] = given.map((row) => row.map(Number));
        assert.notEqual(x1, x2);
        assert.notEqual(y1, y2);
        for (const [i, [x, middle, y]] of given.entries()) {
          assert.equal(middle, '');
          assert.ok(x || y);
          const [a, expression, b] = solved[i];
          assert.equal(expression, p.model.rule.replace('in', a));
          assert.equal(x || a, a);
          assert.equal(y || b, b);
          assert.ok((b - y1) * (x2 - x1) === (a - x1) * (y2 - y1));
          assert.equal(+a, p.model.facts[i].a);
          assert.equal(+b, p.model.facts[i].value + p.model.extra);
          assert.ok(+b >= 0 && +b <= 100);
        }
      }
});

test('Knepig kan lägga till ett andra steg från åk 3 utan att ändra Upptäck mönstret', () => {
  for (const grade of [1, 2, 3, 4, 5, 6])
    for (const level of [0, 1, 2])
      for (const topic of ['double', 'times2', 'times10', 'quarter', 'divide2', 'plus6', 'friends']) {
        const {
          pages: [machine, explore],
        } = base({ grade, level, topic, selected: ['machine', 'explore'] });
        const { extra, rule, facts } = machine.model;
        const compound = level === 2 && grade >= 3 && !['plus6', 'friends'].includes(topic);
        assert.equal(extra > 0, compound);
        if (compound) {
          assert.ok([1, 2, 3].includes(extra));
          assert.equal(rule, `(in ${facts[0].sign} ${facts[0].b}) + ${extra}`);
        }
        assert.equal(explore.model.extra, undefined);
        verify(explore);
      }
});

test('Långa egna meddelanden har avkodningsbara delar och giltiga sidnummer', () => {
  for (const message of [
    'TITTA UNDER SOFFAN',
    'abcdefghijklmnopqrstuvwxyzåäö',
    'GÅ  TILL  BLÅ   DÖRREN',
    'A'.repeat(60),
  ]) {
    const pages = base({ message, selected: ['maze', 'code', 'scales'] }).pages;
    const codes = pages.slice(1, -1);
    codes.forEach((p, i) => {
      verify(p);
      assert.equal(p.model.index, i + 1);
      assert.equal(p.model.total, codes.length);
    });
    assert.equal(
      codes
        .map((p) => p.model.part + (p.model.continues ? '' : ' '))
        .join('')
        .trim(),
      message.toUpperCase().replace(/ +/g, ' '),
    );
  }
  for (const message of ['<img onerror=alert()>', 'A'.repeat(61), '123']) {
    const b = base({ message, activity: 'code' });
    assert.equal(b.pages.length, 0);
    assert.equal(b.warnings.length, 1);
  }
});
test('Samma exempel i häfte och enskild vy, samma facit efter sidbyte', () => {
  const mixed = base({ activity: 'mix' }).pages;
  assert.equal(mixed.length, 6);
  assert.deepEqual(
    mixed.map((p) => p.id),
    sampler,
  );
  for (const p of mixed) assert.deepEqual(p, base({ activity: p.id }).pages[0]);
  assert.notDeepEqual(base({ activity: 'mix', seed: 42 }).pages, mixed);
});

test('Varje årskurs börjar på Lugn med eget förslag, utan att låsa matematiken', () => {
  const expected = [
    ['plus6', 'plus10', 'friends'],
    ['plus10', 'plus20', 'times2'],
    ['times2', 'times5', 'divide2'],
    ['times6', 'divide6', 'quarter'],
    ['times7', 'times8', 'divide8'],
    ['times9', 'divide9', 'divide7'],
  ];
  for (const [i, row] of expected.entries()) {
    const grade = i + 1;
    const start = base({ grade, topic: undefined });
    assert.deepEqual(start, base({ grade, level: 0, topic: row[0] }));
    for (const [level, topic] of row.entries()) {
      assert.ok(Adventures.gradeTopics[i].includes(topic));
      const proposed = base({ grade, level, topic: undefined });
      assert.ok(proposed.pages.every((p) => p.topic === topic));
      const manual = base({ grade, level, topic: 'times6' });
      assert.ok(manual.pages.every((p) => p.topic === 'times6'));
    }
  }
});
test('Stöd, mängd och ledtrådar varierar även med samma matematikmoment', () => {
  const get = (grade, level) =>
    Object.fromEntries(base({ grade, level, topic: 'plus20' }).pages.map((p) => [p.id, p]));
  const easy = get(1, 0),
    medium = get(2, 1),
    hard = get(4, 2);
  const html = (p) => sheet(p, 0, 1, false);
  assert.equal(easy.maze.model.size, 3);
  assert.equal(easy.pixel.model.cells.length, 5);
  assert.equal(easy.drill.model.facts.length, 4);
  assert.equal(easy.mystery.model.rows.length, 2);
  assert.equal(easy.mystery.model.clues.length, 1);
  assert.match(html(easy.drill), /class="worked"/);
  assert.equal(medium.pixel.model.cells.length, 7);
  assert.equal(medium.maze.model.size, 4);
  assert.equal(medium.mystery.model.clues.length, 2);
  assert.equal(hard.maze.model.size, 5);
  assert.equal(hard.mystery.model.clues.length, 3);
  assert.equal(hard.mystery.model.relations[2], '≠');
  assert.equal(hard.drill.model.facts.length, 10);
  assert.doesNotMatch(html(hard.drill), /class="worked"/);
  assert.match(html(hard.mystery), /Inte lika många som svaret/);
  assert.ok(hard.scales.model.stars.includes(2));
});
test('Korta kodnycklar kan dela ett ord över flera blad med olika svårighetsgrad', () => {
  const message = 'ABCDEF GHIJ ÅÄÖ';
  for (const grade of [1, 2, 3, 4, 5, 6])
    for (const level of [0, 1, 2]) {
      const { pages } = base({ activity: 'code', grade, level, message, topic: 'plus6' });
      pages.forEach((p) => {
        verify(p);
        assert.ok(p.model.key.length <= (grade === 1 && level === 0 ? 5 : 6));
      });
      assert.equal(
        pages
          .map((p) => p.model.part + (p.model.continues ? '' : ' '))
          .join('')
          .trim(),
        message,
      );
    }
});

test('Liten pixelbild använder varje svar även för färger med en enda ruta', () => {
  for (const theme of Object.keys(themes))
    for (const topic of ['plus6', 'plus20', 'times6']) {
      const [page] = base({ activity: 'pixel', grade: 4, level: 2, theme, topic, smallPixel: true }).pages;
      verify(page);
      assert.equal(page.model.cells.flat().length, 25);
      for (const f of page.model.facts) assert.ok(page.model.cells.flat().includes(f));
    }
});
test('Största talet och Bygg en park har försiktiga inställningar för yngre barn', () => {
  const dice = (extra) => base({ activity: 'dice', level: 2, ...extra }).pages[0].model.digits;
  assert.equal(dice({ grade: 1 }), 2);
  assert.equal(dice({ grade: 4 }), 4);
  assert.equal(dice({ grade: 4, twoDigits: true }), 2);
  const design = (grade) => sheet(base({ grade, level: 2, activity: 'design' }).pages[0], 0, 1, false);
  assert.doesNotMatch(design(2), /staket/);
  assert.match(design(4), /Extra om du vill/);
});
test('Tre ledtrådar kan inte avläsas som tre ensamma avvikare', () => {
  for (const topic of Object.keys(topics))
    for (const grade of [2, 3, 4]) {
      for (let seed = 1; seed <= 12; seed++) {
        const [page] = base({ grade, level: 2, activity: 'mystery', topic, seed }).pages;
        const m = page.model;
        verify(page);
        assert.equal(m.rows.length, 5);
        assert.equal(new Set(m.rows.map((r) => r.name)).size, 5);
        for (const [j] of m.clues.entries()) unique(m.rows.map((r) => r.values[j]));
      }
    }
});
