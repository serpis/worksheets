'use strict';
// Delas av webbläsaren och testerna. Klassiska skript fungerar även med file://.
globalThis.Matte = (() => {
  const groups = ['Tal', 'Räkna', 'Mönster & algebra', 'Form & rum', 'Tid & mått', 'Data & kluringar'];
  const library = [];
  const register =
    (group) =>
    (id, name, first, make, compact = false) => {
      const type = { id, name, first, group, make, compact };
      library.push(type);
      return type;
    };
  const lookup = (id) => library.find((t) => t.id === id);
  const available = (grade) => library.filter((t) => t.first <= grade);

  // Ett eget slumptal per sort. När ett antal ändras ligger övriga uppgifter kvar.
  function random(seed) {
    let n = 2166136261;
    for (const c of String(seed)) n = Math.imul(n ^ c.charCodeAt(0), 16777619);
    function next() {
      n = (n + 0x6d2b79f5) | 0;
      let t = Math.imul(n ^ (n >>> 15), 1 | n);
      t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    }
    const int = (a, b) => a + Math.floor(next() * (b - a + 1));
    const pick = (arr) => arr[int(0, arr.length - 1)];
    const shuffle = (arr) => {
      const copy = [...arr];
      for (let i = copy.length - 1; i > 0; i--) {
        const j = int(0, i);
        [copy[i], copy[j]] = [copy[j], copy[i]];
      }
      return copy;
    };
    return { next, int, pick, shuffle };
  }

  const starters = [
    ['dots', 'plus', 'pattern', 'clock', 'neighbors', 'mirror'],
    ['line', 'plus', 'sequence', 'clock', 'times', 'bars'],
    ['place', 'times', 'fraction', 'clock', 'minus', 'robot'],
    ['line', 'times', 'sequence', 'perimeter', 'clock', 'bars'],
    ['decimal', 'divide', 'balance', 'area', 'duration', 'mode'],
    ['percentLink', 'trip', 'equation', 'coords', 'temperature', 'median'],
  ];
  // Börja med välbekanta uppgifter. Blandning väljer sedan en sort per område.
  // Ett nytt kort provblad ska inte råka bli en introduktion till flera
  // nya begrepp. De här sorterna finns alltid kvar i Alla och Öva mer.
  const introductions = new Set([
    'binary',
    'percent',
    'median',
    'combos',
    'equation',
    'equivalent',
    'roman',
    'priority',
    'decimalPlus',
    'rest',
    'stack',
    'units',
    'angle',
    'larger',
  ]);
  // På mellanstadiet finns de tidiga övningarna kvar som repetition i Alla.
  // Kort mix ska fungera direkt med penna utan redskap eller förberedelser.
  const review = [
    ['decimal', 'fraction', 'place', 'part', 'order'],
    ['divide', 'times', 'trip', 'chain', 'minus'],
    ['balance', 'sequence', 'symbol', 'series'],
    ['coords', 'area', 'perimeter', 'mirror', 'robot'],
    ['duration', 'temperature', 'clock', 'measure'],
    ['mode', 'bars', 'data', 'chance', 'facts'],
  ];
  function sample(grade, all, round) {
    const pool = available(grade);
    const { shuffle } = random(round);
    const ids =
      round === 0
        ? [...starters[grade - 1]]
        : groups.map((_, g) => {
            if (grade >= 5) return shuffle(review[g])[0];
            return shuffle(
              pool.filter((t) => t.group === g && !t.investigation && !introductions.has(t.id)),
            )[0].id;
          });
    if (!all) return ids;
    const rest = pool.filter((t) => !ids.includes(t.id));
    const buckets = groups.map((_, g) => shuffle(rest.filter((t) => t.group === g)));
    while (buckets.some((b) => b.length)) {
      for (const b of buckets) if (b.length) ids.push(b.pop().id);
    }
    return ids;
  }

  function build({ grade, level = 0, seed, counts, trial = false, avoid = new Set(), stackSign = 'auto' }) {
    const seen = new Set(),
      warnings = [],
      batches = [];
    for (const [id, count] of Object.entries(counts)) {
      const type = lookup(id);
      if (!type || type.first > grade || count < 1) continue;
      // Äldre grundövningar har sex steg. Behåll tre övningsnivåer även vid repetition.
      const p = Math.min(grade - 1, 3) + (trial ? 0 : level);
      const ctx = { grade, p, level: trial ? 0 : level, trial, ...random(`${seed}:${id}`) };
      if (id === 'stack') ctx.stackSign = stackSign === 'auto' ? ctx.pick(['+', '−']) : stackSign;
      const batch = [],
        repeats = [];
      // Ett ändligt urval får aldrig leda till dubbletter eller svårare tal.
      for (let i = 0; i < 80 * count && batch.length < count; i++) {
        const q = type.make(ctx);
        const key = q.key ?? q.prompt + q.body;
        if (seen.has(key)) continue;
        seen.add(key);
        // Spara bekanta exempel sist om sorten har få varianter.
        const target = !trial && avoid.has(key) ? repeats : batch;
        target.push({ ...q, key, type, small: !trial && type.compact });
      }
      batch.push(...repeats.slice(0, count - batch.length));
      // När bekanta exempel flyttas sist ska bilden följa den första
      // uppgift barnet faktiskt ser, även vid övergång till Öva mer.
      if ((trial || level === 0) && batch[0]?.support) {
        batch[0].body = batch[0].support + batch[0].body;
        batch[0].small = false;
      }
      if (batch.length < count) warnings.push(`${type.name} – ${batch.length} av ${count} unika uppgifter.`);
      batches.push(batch);
    }
    const tasks = [];
    if (trial) {
      while (batches.some((b) => b.length)) for (const b of batches) if (b.length) tasks.push(b.shift());
    } else tasks.push(...batches.flat());

    // Två korta uppgifter ryms på höjden av en bild. Håll ihop grupper i övningsläget.
    const pages = [];
    let columns = [6, 6];
    tasks.forEach((q, i) => {
      const size = q.small ? 1 : 2;
      // Samma flöde som CSS Grid. En ensam ledig ruta i varje kolumn
      // kan inte ge plats åt en bild som behöver två rutor på höjden.
      if (Math.min(...columns) + size > 6) {
        pages.push([]);
        columns = [0, 0];
      }
      q.number = i + 1;
      pages[pages.length - 1].push(q);
      columns[columns[0] <= columns[1] ? 0 : 1] += size;
    });
    return { tasks, pages, warnings };
  }

  const question = (prompt, body, answer, tip = '', key, support = '') => ({
    prompt,
    body,
    answer: String(answer),
    tip,
    key,
    support,
  });
  const gap = '<span class="gap"></span>';
  const eq = (s) => `<div class="eq">${s}</div>`;
  const line = '<div class="writing"></div>';
  const text = (s) => `<div class="story">${s}</div>`;
  const num = (n) => String(n).replace('.', ',');
  const svg = (w, h, content, desc) =>
    `<svg class="art" role="img" aria-label="${desc}" viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${content}</svg>`;
  const label = (x, y, s, size = 16) =>
    `<text x="${x}" y="${y}" fill="currentColor" stroke="none" font-size="${size}" text-anchor="middle" font-weight="600">${s}</text>`;
  const repeat = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
  const dot = (x, y, r = 8, fill = 'currentColor') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;
  const path = (d) => `<path d="${d}"/>`;
  const rect = (x, y, w, h, fill = 'none') =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"/>`;
  const row = (s) => `<div class="row">${s}</div>`;
  return {
    groups,
    library,
    register,
    lookup,
    available,
    random,
    sample,
    build,
    question,
    gap,
    eq,
    line,
    text,
    num,
    svg,
    label,
    repeat,
    dot,
    path,
    rect,
    row,
  };
})();
