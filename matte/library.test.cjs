'use strict';
const assert = require('node:assert/strict');
const test = require('node:test');
for (const file of [
  'core',
  'paper',
  'numbers',
  'patterns',
  'everyday',
  'investigations',
  'practice',
  'variations',
])
  require('./' + file + '.js');
const { sample, available, library, build, random, gap, lookup } = Matte;

test('Alla sorter går att nå. Ett eller två lugna exempel per sort, med stabilt facit', () => {
  assert.equal(new Set(library.map((t) => t.id)).size, library.length);
  for (const grade of [1, 2, 3, 4, 5, 6]) {
    const ids = available(grade).map((t) => t.id);
    for (let seed = 0; seed < 20; seed++) {
      const short = sample(grade, false, seed),
        all = sample(grade, true, seed);
      assert.deepEqual(short, all.slice(0, 6));
      assert.equal(new Set(short).size, 6);
      assert.deepEqual([...all].sort(), [...ids].sort());
      for (const count of [1, 2]) {
        const counts = Object.fromEntries(all.map((id) => [id, count]));
        const args = { grade, counts, seed, trial: true };
        const { tasks, pages, warnings } = build(args);
        assert.deepEqual(warnings, []);
        assert.deepEqual(
          tasks.map((t) => t.type.id),
          count === 1 ? all : [...all, ...all],
        );
        assert.equal(pages.length, Math.ceil((all.length * count) / 6));
        assert.deepEqual(tasks, build({ ...args, level: 2 }).tasks);
        assert.equal(new Set(tasks.map((t) => t.prompt + t.body)).size, tasks.length);
        for (const page of pages) assert.equal(new Set(page.map((t) => t.type.id)).size, page.length);
      }
    }
  }
});

test('Urval följer årskurs. Få möjligheter ger varning utan att höja nivån.', () => {
  const result = build({ grade: 1, level: 0, seed: 'a', counts: { dots: 24, plus: 5, decimal: 10 } });
  assert.equal(result.tasks.length, 11);
  assert.equal(result.warnings.length, 1);
  assert.deepEqual(
    result.tasks
      .slice(0, 6)
      .map((t) => t.answer)
      .sort(),
    ['1', '2', '3', '4', '5', '6'],
  );
  assert.deepEqual(
    result.tasks.slice(6).map((t) => t.body),
    build({ grade: 1, level: 0, seed: 'a', counts: { plus: 5 } }).tasks.map((t) => t.body),
  );
});

test('Blandade höjder, oberoende antal, inga uppgifter utanför rutnätet', () => {
  const { int } = random('sidor');
  for (let i = 0; i < 80; i++) {
    const counts =
      i === 0
        ? { plus: 1, clock: 4, minus: 1, mirror: 1 }
        : { plus: int(1, 14), mirror: int(1, 15), minus: int(1, 15), coins: int(1, 8), clock: int(1, 4) };
    const { pages, tasks } = build({ grade: 4, level: 1, seed: i, counts });
    if (i === 0) assert.equal(pages.length, 2);
    assert.deepEqual(tasks, pages.flat());
    tasks.forEach((q, i) => assert.equal(q.number, i + 1));
    for (const page of pages) {
      const grid = Array(12).fill(false);
      for (const t of page) {
        const at = grid.indexOf(false);
        assert.ok(at >= 0);
        grid[at] = true;
        if (!t.small) {
          assert.ok(at + 2 < 12);
          grid[at + 2] = true;
        }
      }
    }
  }
});

test('Börja med bildstöd, undvik sedan prova-på-exemplen om urvalet räcker', () => {
  const base = { seed: 1, grade: 1, counts: { plus: 2, dots: 2 } };
  const probe = build({ ...base, trial: true });
  assert.match(probe.tasks[0].body, /<svg/);
  assert.doesNotMatch(probe.tasks[2].body, /<svg/);
  const avoid = new Set(probe.tasks.map((t) => t.key));
  const training = build({ ...base, avoid, counts: { plus: 4, dots: 6 } });
  assert.equal(training.tasks.length, 10);
  assert.ok(training.tasks.slice(0, 8).every((t) => !avoid.has(t.key)));
});

// Läs de synliga talen och bilderna, oberoende av generatorns interna beräkning.
const plain = (s) =>
  s
    .replace(/<svg.*?<\/svg>/g, ' ')
    .replaceAll(gap, '?')
    .replace(/<[^>]+>/g, ' ')
    .trim();
const numbers = (s) => (s.match(/\d+/g) || []).map(Number);
const circles = (s) => [...s.matchAll(/<circle [^>]+>/g)];
const labels = (s) => [...s.matchAll(/<text [^>]+>(.*?)<\/text>/g)].map((m) => m[1]);
const fills = (s, color) => s.split('fill="' + color + '"').length - 1;
const same = assert.equal,
  equal = assert.deepEqual;
function validate(t, q, p) {
  const { body, answer: ans, prompt } = q;
  assert.ok(prompt && body && ans);
  assert.doesNotMatch([body, prompt, ans, q.tip].join(''), /undefined|NaN|Infinity|null/);
  const expr = plain(body),
    ns = numbers(expr),
    [a, b, c] = ns,
    [x, y, z] = numbers(ans);
  const tags = labels(body),
    fig = tags.map(Number);
  switch (t.id) {
    case 'dots':
      same(circles(body).length, x);
      break;
    case 'ten':
      same(circles(body).length + x, 10);
      break;
    case 'pairs':
      same(a + b - x, 2 * Math.min(a, b));
      break;
    case 'neighbors':
      equal([x, y], [a - 1, a + 1]);
      break;
    case 'decimal':
    case 'compare': {
      const [l, r] = expr.split('?').map((s) => Number(s.trim().replace(',', '.')));
      same(ans.match(/[<>=]/)[0], l < r ? '<' : l > r ? '>' : '=');
      break;
    }
    case 'order':
      equal(
        numbers(ans),
        ns.sort((l, r) => l - r),
      );
      break;
    case 'line':
      same(x, fig[0] + (tags.indexOf('?') * (fig[5] - fig[0])) / 5);
      break;
    case 'place': {
      const k = ['entalsplatsen', 'tiotalsplatsen', 'hundratalsplatsen', 'tusentalsplatsen'].findLastIndex(
        (s) => prompt.includes(s),
      );
      same(x, +String(a).at(-1 - k));
      break;
    }
    case 'double':
      same(x, prompt.includes('dubbelt') ? a * 2 : a / 2);
      break;
    case 'odd':
      equal(
        numbers(ans),
        ns.filter((v) => v % 2 === Number(prompt.includes('udda'))),
      );
      break;
    case 'fraction':
      same(x, fills(body, '#426a82'));
      same(y, (body.match(/<rect /g) || []).length);
      assert.ok(x > 0 && x < y);
      if (ns.length) same(a, expr.startsWith('?') ? y : x);
      break;
    case 'part': {
      const [k, n, total] = numbers(prompt);
      same(total, circles(body).length);
      same(x * n, total * k);
      break;
    }
    case 'equivalent':
      same(x * b, a * c);
      break;
    case 'round': {
      const m = prompt.includes('tusen') ? 1000 : prompt.includes('hundra') ? 100 : 10;
      same(x, Math.floor((a + m / 2) / m) * m);
      if (a % m === m / 2) assert.match(prompt, /avrunda uppåt/i);
      break;
    }
    case 'roman': {
      const roman = expr.split('= ?')[0].trim().split(/\s+/).pop();
      same(
        x,
        roman
          .replace('IV', 'IIII')
          .replace('IX', 'VIIII')
          .split('')
          .reduce((n, r) => n + { I: 1, V: 5, X: 10 }[r], 0),
      );
      break;
    }
    case 'plus':
    case 'minus':
      same(x, t.id === 'plus' ? a + b : a - b);
      if (p === 0) assert.ok(Math.max(a, b, x) <= 6);
      break;
    case 'bridge':
    case 'back': {
      const sign = t.id === 'bridge' ? 1 : -1;
      const [u, v] = numbers(q.tip).slice(-2);
      same(a + sign * u, numbers(prompt)[0]);
      same(u + v, b);
      same(numbers(ans).at(-1), a + sign * b);
      break;
    }
    case 'times':
      same(x, a * b);
      if (p === 1) same(x, circles(body).length);
      break;
    case 'divide':
      same(x * b, a);
      break;
    case 'repeat':
      same(x, ns.length - 1);
      same(z, x * y);
      break;
    case 'family':
      same(x, expr.includes('×') ? a * b : a + b);
      same(y, x);
      same(z, b);
      same(c, a);
      break;
    case 'stack':
      same(x, expr.includes('+') ? a + b : a - b);
      if (p < 3) same((a % 10) + (expr.includes('+') ? b % 10 : -b % 10), x % 10);
      break;
    case 'rest': {
      const [n, d] = numbers(prompt);
      if (ns.length) assert.notDeepEqual(ns.slice(0, 2), [n, d]);
      same(n, x * d + y);
      assert.ok(y > 0 && y < d);
      break;
    }
    case 'estimate': {
      const m = expr.includes('hundra') ? 100 : 10;
      same(x, (Math.round(a / m) + Math.round(b / m)) * m);
      break;
    }
    case 'chain':
      same(x, a + b);
      same(y, x - c);
      break;
    case 'priority':
      same(x, expr.indexOf('+') < expr.indexOf('×') ? a + b * c : a * b + c);
      break;
    case 'larger':
      same(x, expr.includes('×') ? a * b : a / b);
      break;
    case 'decimalPlus': {
      const cents = (s) => Math.round(Number(s.trim().replace(',', '.')) * 100);
      same(
        cents(ans),
        expr
          .split('=')[0]
          .split('+')
          .map(cents)
          .reduce((a, b) => a + b),
      );
      break;
    }
    case 'pattern': {
      const cells = [...body.matchAll(/<(circle|path|rect|text) /g)].map((m) => m[1]);
      const hole = cells.indexOf('text');
      const periods = [2, 3].filter((n) => cells.every((v, i) => i === hole || v === cells[i % n]));
      assert.equal(periods.length, 1);
      const missing = cells[hole % periods[0]];
      same(ans, { circle: 'cirkel', path: 'triangel', rect: 'kvadrat' }[missing]);
      break;
    }
    case 'sequence':
      same(x, ns.at(-1) + b - a);
      break;
    case 'balance':
      same(a + (c ? b : 0), x + (c || b));
      break;
    case 'truth':
      same(ans === 'Sant', a === b + c);
      break;
    case 'pyramid':
      same(x, fig[0] + fig[1]);
      if (fig.length === 3) {
        same(y, fig[1] + fig[2]);
        same(z, x + y);
      }
      break;
    case 'symbol':
      same(x * 2, a);
      if (b) same(x + y, b);
      break;
    case 'equation':
      same(expr.includes('×') ? a * x : x + a, b);
      break;
    case 'forms': {
      const name = prompt.includes('trianglar') ? 'path' : prompt.includes('cirklar') ? 'circle' : 'rect';
      const figures = [...body.matchAll(/<(circle|path|rect) /g)].map((m) => m[1]);
      equal(
        numbers(ans),
        figures.flatMap((f, i) => (f === name ? [i + 1] : [])),
      );
      break;
    }
    case 'pos':
      same([...ans.matchAll(/<(circle|rect|path) /g)].length, 2);
      break;
    case 'mirror': {
      const cells = (s) => [...s.matchAll(/<rect .*?fill="(.*?)"/g)].map((m) => m[1]);
      const w = cells(body).length === 40 ? 10 : cells(body).length === 32 ? 8 : 6;
      const result = cells(ans);
      result.forEach((v, i) => same(v, cells(body)[i % w < w / 2 ? i : i + w - 1 - 2 * (i % w)]));
      break;
    }
    case 'robot': {
      const n = Math.sqrt(body.match(/<rect /g).length),
        size = 100 / n;
      const [cx, cy] = body
        .match(/cx="([^"]+)" cy="([^"]+)"/)
        .slice(1)
        .map(Number);
      let i = Math.round((cx - 15) / size - 0.5),
        j = Math.round((cy - 5) / size - 0.5);
      for (const step of tags
        .map((s) => s.replace(/^\d+\. /, ''))
        .join('')
        .replaceAll(' ', '')) {
        i += Number(step === '→') - Number(step === '←');
        j += Number(step === '↓') - Number(step === '↑');
        assert.ok(i >= 0 && i < n && j >= 0 && j < n);
      }
      const [tx, ty] = ans
        .match(/<text x="([^"]+)" y="([^"]+)"/)
        .slice(1)
        .map(Number);
      same(tx, 15 + (i + 0.5) * size);
      same(ty, 10 + (j + 0.5) * size);
      break;
    }
    case 'scale': {
      const sizes = [...ans.matchAll(/<rect .*?width="(\d+)" height="(\d+)"/g)];
      for (const k of [1, 2]) same(+sizes[0][k] * 2, +sizes[1][k]);
      break;
    }
    case 'area':
    case 'perimeter': {
      const [w, h] = tags.map((s) => parseInt(s));
      same(x, t.id === 'area' ? w * h : 2 * (w + h));
      break;
    }
    case 'angle': {
      const degrees = +body.match(/rotate\(-(\d+)/)[1];
      same(ans, degrees === 90 ? 'Rät' : degrees < 90 ? 'Spetsig' : 'Trubbig');
      break;
    }
    case 'coords': {
      const [u, v] = numbers(p === 5 ? ans : prompt);
      assert.ok((p === 5 ? body : ans).includes(`cx="${80 + 20 * u}" cy="${110 - 20 * v}"`));
      break;
    }
    case 'clock':
    case 'drawClock': {
      const [h, m] = numbers(t.id === 'clock' ? ans : prompt),
        art = t.id === 'clock' ? body : ans;
      const rotations = [...art.matchAll(/rotate\(([\d.]+)/g)].map((m) => +m[1]);
      equal(rotations.slice(-2), [(h % 12) * 30 + m / 2, m * 6]);
      if (p === 0) same(m, 0);
      break;
    }
    case 'duration':
      same(x * 60 + y, a * 60 + b + c);
      break;
    case 'money':
      same(x, b - a);
      break;
    case 'measure': {
      const width = +body.match(/<rect [^>]+width="(\d+)" height="16"/)[1];
      same(width, 22 * x);
      break;
    }
    case 'units': {
      const factors = { m: 100, dm: 10, cm: 1, kg: 1000, g: 1, l: 10, dl: 1, h: 60, min: 1 };
      const [, n, from, to] = expr.match(/(\d+) (\w+) = \?\s*(\w+)/);
      same(+n * factors[from], x * factors[to]);
      break;
    }
    case 'temperature':
      {
        const [m, n] = expr.match(/[−+]?\d+/g).map((s) => Number(s.replace('−', '-')));
        same(x, Math.abs(n - m));
        same(prompt.includes('varmare'), n > m);
      }
      break;
    case 'ratio':
      same(a * x, b * c);
      break;
    case 'bars': {
      const vals = [...body.matchAll(/<rect .*?height="(\d+)"/g)].map((m) => +m[1] / 17);
      const names = tags.slice(-3);
      vals.forEach((v, i) => (vals[i] = v * fig[1]));
      if (p === 0) same(ans, names[vals.indexOf(Math.max(...vals))]);
      else if (p === 2) same(ans, names[vals.indexOf(Math.min(...vals))]);
      else if (p === 5)
        same(
          x,
          vals.reduce((a, b) => a + b),
        );
      else if (p >= 4) same(x, Math.max(...vals) - Math.min(...vals));
      else same(x, vals[names.findIndex((n) => prompt.includes(n))]);
      break;
    }
    case 'table':
      same(
        fills(ans, '#547592') * (numbers(prompt)[3] || 1),
        numbers(prompt)
          .slice(0, 3)
          .reduce((a, b) => a + b),
      );
      break;
    case 'chance': {
      const dark = fills(body, 'currentColor'),
        white = circles(body).length - dark;
      same(ans, dark === white ? 'Lika stor chans' : dark > white ? 'Mörk' : 'Vit');
      break;
    }
    case 'story':
      same(x, c ? a - b + c : expr.includes('till.') ? a + b : expr.includes('var.') ? a * b : a - b);
      break;
    case 'secret': {
      const even = expr.includes('jämnt');
      const possible = Array.from({ length: b - a - 1 }, (_, i) => a + i + 1).filter(
        (n) => (n % 2 === 0) === even,
      );
      equal(possible, [x]);
      break;
    }
    case 'error':
      same(x, expr.includes('+') ? a + b : a - b);
      assert.notEqual(x, c);
      break;
    case 'many': {
      const [u, v, w, k] = numbers(ans);
      same(u + v, a);
      same(w + k, a);
      assert.notEqual(Math.min(u, v), Math.min(w, k));
      if ([u, v, w, k].includes(0)) assert.match(prompt, /noll/i);
      assert.match(prompt, /byta plats.*en gång/);
      break;
    }
    case 'combos':
      same(x, a * b);
      break;
    case 'facts':
      same(3 * x, a + b + c);
      break;
    case 'expand':
      same(
        a,
        ns.slice(1).reduce((s, n) => s + n, x),
      );
      break;
    case 'binary':
      same(parseInt(tags.filter((_, i) => i % 2 === 1).join(''), 2), x);
      break;
    case 'percent':
      same(x, fills(body, '#547592') * a);
      break;
    case 'operator': {
      const ops = { '+': a + b, '−': a - b, '×': a * b, '÷': a / b };
      equal(
        Object.keys(ops).filter((k) => prompt.includes(k) && ops[k] === c),
        [ans],
      );
      break;
    }
    case 'series':
      same(x, a + b);
      same(x, ns[2] + ns[3]);
      same(x, ns[4] + ns[5]);
      break;
    case 'coins':
      same(x, p === 5 ? 50 - fig.reduce((a, b) => a + b) : fig.reduce((a, b) => a + b));
      break;
    case 'data': {
      const day = ['måndag', 'tisdag', 'onsdag'].findIndex((d) => prompt.includes(d));
      same(
        x,
        p === 5 ? 30 - fig[1] - fig[3] - fig[5] : day < 0 ? fig[1] + fig[3] + fig[5] : fig[day * 2 + 1],
      );
      break;
    }
    case 'median':
      same(x, ns.sort((a, b) => a - b)[Math.floor(ns.length / 2)]);
      break;
    default:
      assert.fail('Saknar test för ' + t.id);
  }
}
for (const t of library.filter((type) => !type.investigation)) {
  test(t.name + ' – jämför uppgift och facit på alla nivåer', () => {
    for (let p = t.first - 1; p <= 5; p++) {
      const ctx = { p, grade: Math.min(4, p + 1), ...random(t.id + p) };
      for (let i = 0; i < 100; i++) {
        const question = t.make(ctx);
        try {
          validate(t, question, p);
        } catch (e) {
          throw Error(
            `${t.id} / nivå ${p} / ${question.prompt} ${plain(question.body)} => ${question.answer.slice(0, 60)}`,
            { cause: e },
          );
        }
      }
    }
  });
}

test('Svarsmönster ger inte lösningen genom hela serien', () => {
  const results = {};
  for (let seed = 1; seed <= 100; seed++) {
    const get = (grade, id) => build({ grade, seed, counts: { [id]: 1 } }).tasks[0];
    const pattern = get(1, 'pattern');
    const first = { circle: 'cirkel', rect: 'kvadrat', path: 'triangel' }[
      pattern.body.match(/<(circle|rect|path) /)[1]
    ];
    const mean = get(4, 'facts'),
      amounts = numbers(plain(mean.body));
    const secret = get(2, 'secret'),
      [lo, hi] = numbers(plain(secret.body));
    const error = get(3, 'error');
    const seen = {
      pattern: first === pattern.answer,
      mean: amounts.includes(+mean.answer),
      fraction: get(2, 'fraction').answer.startsWith('1/'),
      secret: (lo + hi) / 2 === +secret.answer,
      subtraction: error.body.includes('−') ? !error.answer.endsWith('9') : undefined,
    };
    for (const [id, value] of Object.entries(seen))
      if (value !== undefined) (results[id] ??= new Set()).add(value);
  }
  for (const [id, values] of Object.entries(results)) equal(values, new Set([true, false]), id);
});

test('Kort mix behåller en försiktig start även efter omblandning', () => {
  for (const grade of [1, 2, 3, 4, 5, 6])
    for (let i = 1; i <= 100; i++) {
      const short = sample(grade, false, i);
      same(new Set(short.map((id) => lookup(id).group)).size, 6);
      for (const id of ['stack', 'units', 'percent', 'median', 'equivalent', 'combos', 'equation', 'binary'])
        assert.ok(!short.includes(id));
    }
});

test('Bildstöd följer med till första övningen efter byte från Prova på', () => {
  for (const [grade, id] of [
    [1, 'plus'],
    [1, 'minus'],
    [2, 'divide'],
    [4, 'equivalent'],
  ]) {
    const counts = { [id]: 3 };
    const args = { grade, seed: 87, counts };
    const avoid = new Set(build({ ...args, trial: true }).tasks.map((q) => q.key));
    const { tasks } = build({ ...args, avoid });
    same(tasks.length, 3);
    equal(
      tasks.map((t) => t.body.includes('<svg')),
      [true, false, false],
    );
    assert.ok(!tasks[0].small);
    assert.ok(tasks.slice(1).every((t) => t.small));
  }
});

test('En sammanhängande serie uppställningar använder ett räknesätt', () => {
  for (const stackSign of ['auto', '+', '−']) {
    const { tasks } = build({ grade: 2, seed: 42, counts: { stack: 8 }, stackSign });
    const signs = tasks.map((t) => plain(t.body).match(/[+−]/)[0]);
    same(new Set(signs).size, 1);
    if (stackSign !== 'auto') same(signs[0], stackSign);
  }
});

test('Lugn, Lagom och Knepig ger progression utom i kända grundövningar', () => {
  for (const grade of [1, 2, 3, 4, 5, 6]) {
    const ids = available(grade).map((t) => t.id);
    const counts = Object.fromEntries(ids.map((id) => [id, 4]));
    const fixed = [new Set(ids), new Set(ids)];
    for (let seed = 1; seed <= 20; seed++) {
      const versions = [0, 1, 2].map((level) => {
        const groups = Object.groupBy(build({ grade, level, seed, counts }).tasks, (t) => t.type.id);
        return Object.fromEntries(
          ids.map((id) => [id, JSON.stringify(groups[id].map((t) => [t.prompt, t.body]))]),
        );
      });
      fixed.forEach((set, i) => {
        for (const id of set) if (versions[i][id] !== versions[i + 1][id]) set.delete(id);
      });
    }
    for (const set of fixed)
      for (const id of set)
        assert.ok(['ten', 'pos'].includes(id), `Åk ${grade}, ${id}${JSON.stringify([...set])}`);
  }
});
