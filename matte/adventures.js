'use strict';
// Hela aktiviteter är egna sidmodeller. Elevbladet och facit läser samma modell.
globalThis.Adventures = (() => {
  const { random } = Matte;
  const themes = {
    space: {
      name: 'Rymden',
      site: 'Rymdstationen',
      call: 'LYFT',
      place: 'på rymdstationen',
      areas: ['Landningsplats', 'Labbet', 'Hangaren'],
      object: 'månkartan',
      people: ['Nova', 'Orion', 'Luna', 'Astro'],
      words: ['MÅNEN', 'RAKET', 'LYFT MOT MARS', 'STJÄRNOR'],
      goal: 'Hjälp Nova till raketen.',
      shop: ['en stjärna', 'en måne', 'en planet'],
      pixel: [
        '....1....',
        '...111...',
        '...111...',
        '..22222..',
        '..23332..',
        '..23332..',
        '..22222..',
        '.1222221.',
        '112222211',
        '11.333.11',
        '...313...',
      ],
    },
    dino: {
      name: 'Dinosaurier',
      site: 'Dinodalen',
      call: 'VRÅL',
      place: 'i Dinodalen',
      areas: ['Ägg', 'Ormbunkar', 'Fossil'],
      object: 'dinoägget',
      people: ['Rex', 'Dina', 'Tagg', 'Pax'],
      words: ['DINO', 'ÄGGET', 'STORA SPÅR', 'HITTA BOET'],
      goal: 'Led den lilla dinosaurien hem till boet.',
      shop: ['ett löv', 'ett ägg', 'ett fossil'],
      pixel: [
        '.....11111.',
        '....1121111',
        '....1111111',
        '....111....',
        '....11111..',
        '1..1111....',
        '11111111...',
        '.111111....',
        '..11.11....',
        '..1...1....',
        '..33..33...',
      ],
    },
    pirate: {
      name: 'Pirater',
      site: 'Skattön',
      call: 'SKEPP OHOJ',
      place: 'på Skattön',
      areas: ['Hamnen', 'Grottan', 'Skatten'],
      object: 'skattkartan',
      people: ['Lo', 'Krok', 'Storm', 'Mira'],
      words: ['GULD', 'KARTA', 'HISSA SEGEL', 'SKEPP OHOJ'],
      goal: 'Hjälp kapten Lo att hitta skatten.',
      shop: ['en pärla', 'en nyckel', 'en karta'],
      pixel: [
        '....1....',
        '...21....',
        '..2213...',
        '.222133..',
        '22221333.',
        '....1....',
        '111111111',
        '.1111111.',
        '..11111..',
      ],
    },
    horse: {
      name: 'Hästar',
      site: 'Hästgården',
      call: 'GALOPP',
      place: 'på hästgården',
      areas: ['Stallet', 'Hagen', 'Ridbanan'],
      object: 'guldpokalen',
      people: ['Bus', 'Bläs', 'Bella', 'Freja'],
      words: ['PONNY', 'FÖLET', 'FULL GALOPP', 'I STALLET'],
      goal: 'Visa fölet vägen till stallet.',
      shop: ['ett äpple', 'en morot', 'en höbal'],
      pixel: [
        '....1.1..',
        '...11221.',
        '..111122.',
        '.1112122.',
        '11111122.',
        '33111122.',
        '331.11122',
        '....11112',
        '...111112',
      ],
    },
    robot: {
      name: 'Robotar',
      site: 'Robotfabriken',
      call: 'BIP BIP',
      place: 'i robotfabriken',
      areas: ['Laddning', 'Verkstad', 'Lager'],
      object: 'batteriet',
      people: ['Pip', 'Bult', 'Max', 'Pix'],
      words: ['BIP BIP', 'ROBOT', 'FULL FART', 'NY KOD'],
      goal: 'Hjälp roboten Pip till laddaren.',
      shop: ['en mutter', 'en skruv', 'ett hjul'],
      pixel: [
        '....3....',
        '....2....',
        '.1111111.',
        '.1211121.',
        '211111112',
        '211333112',
        '.1111111.',
        '...222...',
        '..11111..',
      ],
    },
    ice: {
      name: 'Glass',
      site: 'Glasskiosken',
      call: 'GLASS',
      place: 'vid glasskiosken',
      areas: ['Kiosken', 'Frysen', 'Uteplatsen'],
      object: 'glassreceptet',
      people: ['Liv', 'Milo', 'Sam', 'Tove'],
      words: ['GLASS', 'KULA', 'MERA GLASS', 'VANILJ'],
      goal: 'Visa vägen till glasskiosken innan glassen smälter.',
      shop: ['en isglass', 'en strut', 'en pinnglass'],
      pixel: [
        '...111...',
        '..11111..',
        '.1111111.',
        '.2222222.',
        '222222222',
        '.3333333.',
        '..33333..',
        '..33333..',
        '...333...',
        '...333...',
        '....3....',
      ],
    },
  };
  // De små motiven är ritade i sin egen upplösning för att behålla silhuetten.
  const motifs = {
    space: ['..1.. .121. .111. 11111 .3.3.', '...1... ..111.. ..121.. ..111.. .21112. .21.12. ..333..'],
    dino: ['..111 ..121 1.11. 1111. .3.3.', '...1111 ...1121 ...11.. 1..111. 11111.. .1111.. .3..3..'],
    pirate: ['..1.. .213. 22133 11111 .111.', '...1... ..21... .2213.. 222133. ...1... 1111111 .11111.'],
    horse: ['.1.1. .1211 31112 ...12 ..112', '..1.1.. ..1112. .11212. 3111112 33.1112 ....112 ...1112'],
    robot: ['..3.. 11111 12121 13331 .2.2.', '...3... ...2... .11111. 2121212 .11111. .13331. ..222..'],
    ice: ['.111. 11111 22222 .333. ..3..', '..111.. .11111. 2222222 .33333. ..333.. ..333.. ...3...'],
  };
  for (const [id, patterns] of Object.entries(motifs))
    themes[id].sizes = patterns.map((pattern) => pattern.split(' '));

  const activities = {
    maze: 'Labyrint',
    pixel: 'Pixelbild',
    code: 'Hemligt meddelande',
    mystery: 'Detektivgåta',
    machine: 'Hemliga maskinen',
    bingo: 'Mattebingo',
    drill: 'Räknerunda',
    error: 'Rätta roboten',
    scales: 'Balansvågar',
    odd: 'Vilken ska bort?',
    explore: 'Upptäck mönstret',
    shop: 'Butiksäventyret',
    design: 'Bygg en park',
    race: 'Först till 20',
    dice: 'Största talet',
  };
  const sampler = ['maze', 'pixel', 'mystery', 'machine', 'bingo', 'explore'];
  // Dessa aktiviteter har ett eget matematiskt mål.
  const independent = {
    shop: 'Handla, betala och få växel',
    design: 'Rita, jämför och mät',
    race: 'Addition och strategi',
    dice: 'Talsorter och strategi',
  };
  const topics = {
    plus6: 'Addition till 6',
    minus6: 'Subtraktion inom 6',
    double: 'Dubbelt',
    half: 'Hälften',
    quarter: 'En fjärdedel',
    hundred: 'Hundrakamrater',
    plus10: 'Addition till 10',
    minus10: 'Subtraktion inom 10',
    friends: 'Tiokamrater',
    plus20: 'Addition till 20',
    minus20: 'Subtraktion inom 20',
    plus100: 'Addition till 100',
    minus100: 'Subtraktion inom 100',
  };
  for (let n = 1; n <= 10; n++) topics['times' + n] = n + ':ans tabell';
  for (let n = 2; n <= 10; n++) topics['divide' + n] = 'Division med ' + n;
  const recommendations = [
    ['plus6', 'plus10', 'friends'],
    ['plus10', 'plus20', 'times2'],
    ['times2', 'times5', 'divide2'],
    ['times6', 'divide6', 'quarter'],
    ['times7', 'times8', 'divide8'],
    ['times9', 'divide9', 'divide7'],
  ];
  const gradeTopics = [
    ['plus6', 'minus6', 'plus10', 'minus10', 'friends', 'double'],
    ['plus10', 'minus10', 'plus20', 'minus20', 'friends', 'double', 'half', 'times2', 'times5', 'times10'],
    [
      'plus100',
      'minus100',
      'hundred',
      'times2',
      'times5',
      'times10',
      'divide2',
      'divide5',
      'half',
      'quarter',
    ],
    [
      'plus100',
      'minus100',
      'hundred',
      'times6',
      'times7',
      'times8',
      'times9',
      'divide6',
      'divide7',
      'divide8',
      'quarter',
    ],
    ['times7', 'times8', 'times9', 'divide6', 'divide7', 'divide8', 'divide9', 'quarter', 'hundred'],
    ['times7', 'times8', 'times9', 'divide7', 'divide8', 'divide9', 'divide10', 'quarter', 'hundred'],
  ];
  function profile(grade, level = 0) {
    const stage = Math.min(5, grade - 1 + level);
    return {
      grade,
      level,
      stage,
      short: grade === 1 || (grade === 2 && level === 0),
      guide: level === 0 || (grade <= 2 && level === 1),
      count: level === 0 && grade >= 5 ? 8 : [4, 6, 6, 8, 8, 10][stage],
      pixelSize: [
        [0, 1, 1],
        [1, 1, 1],
        [1, 2, 2],
        [1, 2, 2],
        [1, 2, 2],
        [1, 2, 2],
      ][grade - 1][level],
      clues: [
        [1, 2, 2],
        [2, 2, 3],
        [2, 3, 3],
        [2, 3, 3],
        [2, 3, 3],
        [2, 3, 3],
      ][grade - 1][level],
      topic: recommendations[grade - 1][level],
    };
  }

  // Välj först svaret. På så sätt går det att göra en färgnyckel, en väg
  // och en bingobricka också när endast en tabell är tillåten.
  function domain(topic) {
    const [, op, raw] = topic.match(/^([a-z]+)(\d*)$/);
    const n = { double: 2, half: 2, quarter: 4, hundred: 100 }[op] || Number(raw) || 10;
    const table = ['times', 'divide', 'double', 'half', 'quarter', 'hundred'].includes(op);
    const length = table ? 10 : n;
    const unit = op === 'hundred' ? 10 : ['times', 'double'].includes(op) ? n : 1;
    const values = Array.from({ length }, (_, i) => (i + 1) * unit);
    function fact(value, other) {
      let a, b, sign;
      if (op === 'times') {
        a = value / n;
        b = n;
        sign = '×';
      }
      if (op === 'divide') {
        a = n * value;
        b = n;
        sign = '÷';
      }
      if (op === 'plus') {
        a = value - other;
        b = other;
        sign = '+';
      }
      if (op === 'minus') {
        a = value + other;
        b = other;
        sign = '−';
      }
      if (op === 'double')
        return { a: value / 2, b: 2, sign: '×', expr: `${value / 2} + ${value / 2}`, value };
      if (op === 'half' || op === 'quarter') {
        const fraction = op === 'half' ? '½' : '¼';
        return { a: value * n, b: n, sign: '÷', expr: `${fraction} av ${value * n}`, value };
      }
      if (op === 'hundred' || op === 'friends')
        return { a: n - value, b: value, sign: '+', expr: `${n - value} + □ = ${n}`, value };
      const expr = `${a} ${sign} ${b}`;
      return { a, b, sign, expr, value };
    }
    function variants(value) {
      if (table || op === 'friends') return [fact(value)];
      // Behåll 0 + 1 så att även 1 kan vara svar, men undvik onödiga nollor.
      const max = op === 'plus' ? Math.max(1, value - 1) : n - value;
      return max === 0 ? [fact(value, 0)] : Array.from({ length: max }, (_, i) => fact(value, i + 1));
    }
    const pool = values.flatMap(variants);
    return { op, n, values, fact, variants, pool, unit, complement: op === 'friends' || op === 'hundred' };
  }

  // Varje tillåten ruta på vägen får bara gränsa till sin föregångare
  // och efterföljare. Det förhindrar genvägar och alternativa lösningar.
  const routes = new Map();
  function paths(size) {
    if (routes.has(size)) return routes.get(size);
    const found = [],
      route = [0],
      goal = size * size - 1;
    const near = (a, b) =>
      Math.abs((a % size) - (b % size)) + Math.abs(Math.floor(a / size) - Math.floor(b / size)) === 1;
    function walk(at) {
      if (at === goal) {
        found.push([...route]);
        return;
      }
      if (route.length >= 2 * size + 3) return;
      for (const to of [at - 1, at + 1, at - size, at + size]) {
        if (to < 0 || to > goal || !near(at, to) || route.includes(to)) continue;
        if (route.some((v) => v !== at && near(v, to))) continue;
        route.push(to);
        walk(to);
        route.pop();
      }
    }
    walk(0);
    routes.set(size, found);
    return found;
  }
  function maze({ d, r, plan }) {
    // Minska hellre brädet än att upprepa räknetal eller höja nivån.
    const wanted = plan.stage <= 1 ? 3 : plan.stage <= 3 ? 4 : 5;
    const n = d.values.length;
    const middle = plan.grade >= 3 && plan.level === 2;
    const first = Math.floor(n / 4);
    const start = plan.stage === 0 && d.op === 'plus' && n === 6 ? 4 : n / 2;
    const ranges = middle
      ? [[d.values[first], d.values[first + n / 2 - 1]]]
      : [
          [d.values[0], d.values[start - 1]],
          [d.values[start], d.values.at(-1)],
        ];
    const choices = plan.stage === 0 ? ranges : r.shuffle(ranges);
    for (let size = wanted; size >= 3; size--) {
      if (d.pool.length < size * size) continue;
      for (const [from, to] of choices) {
        const valid = (f) => f.value >= from && f.value <= to;
        const yes = d.pool.filter(valid),
          no = d.pool.filter((f) => !valid(f));
        const possible = paths(size).filter(
          (p) => p.length <= yes.length && size * size - p.length <= no.length,
        );
        if (!possible.length) continue;
        const path = r.pick(possible);
        const good = r.shuffle(yes),
          bad = r.shuffle(no);
        const cells = Array.from({ length: size * size }, (_, i) =>
          path.includes(i) ? good.pop() : bad.pop(),
        );
        return { cells, size, path, from, to, middle, low: from === d.values[0] };
      }
    }
    throw Error('Talen räcker inte till en unik labyrint');
  }
  function different(d, r, count) {
    return r
      .shuffle(d.values)
      .slice(0, count)
      .map((v) => r.pick(d.variants(v)));
  }
  function pixel({ d, r, theme, plan }) {
    const colors = r.shuffle(['Blå', 'Röd', r.pick(['Grön', 'Gul']), 'Lila', 'Orange']).slice(0, 3);
    const picture = theme.sizes[plan.pixelSize] ?? theme.pixel;
    const rows = r.pick([picture, picture.map((s) => [...s].reverse().join(''))]);
    // Vid nivåbyte växer först bilden, sedan färgnyckeln. En färg
    // som förekommer bara en gång får alltid ett enda räknetal.
    const perColor = plan.level === 2 && d.values.length >= 8 ? 2 : 1;
    const symbols = ['.', '1', '2', '3'];
    const counts = symbols.map((c) => rows.join('').split(c).length - 1);
    const facts = different(
      d,
      r,
      counts.reduce((sum, n) => sum + Math.min(n, perColor), 0),
    );
    let offset = 0;
    const legend = counts.map((n) => {
      const group = facts.slice(offset, offset + Math.min(n, perColor));
      offset += group.length;
      return group;
    });
    const bags = legend.map((group, i) =>
      r.shuffle(Array.from({ length: counts[i] }, (_, j) => group[j % group.length])),
    );
    const cells = rows.map((s) => [...s].map((c) => bags[symbols.indexOf(c)].pop()));
    return { colors, cells, facts, legend, perColor };
  }
  const cleanMessage = (s) => s.trim().replace(/\s+/gu, ' ').toUpperCase();
  // En kodnyckel per blad, högst tio bokstäver. Bryt helst vid ett ord.
  function chunks(message, capacity, width) {
    let rest = message;
    const pages = [];
    while (rest) {
      let end = 0;
      const letters = new Set();
      while (end < rest.length && end < width) {
        if (rest[end] !== ' ') letters.add(rest[end]);
        if (letters.size > capacity) break;
        end++;
      }
      if (end < rest.length && rest[end] !== ' ') {
        const boundary = rest.lastIndexOf(' ', end);
        if (boundary > 0) end = boundary;
      }
      pages.push({ text: rest.slice(0, end).trim(), continues: end < rest.length && rest[end] !== ' ' });
      rest = rest.slice(end).trim();
    }
    return pages;
  }
  function code({ d, r, theme, plan, message }) {
    const choices = theme.words.slice(0, plan.stage < 2 ? 2 : 4);
    const capacity = Math.min(d.values.length, [5, 6, 8, 10, 10, 10][plan.stage]);
    const width = plan.short ? 8 : plan.level === 0 ? 16 : 24;
    const single = choices.filter(
      (word) => new Set(word.replaceAll(' ', '')).size <= capacity && word.length <= width,
    );
    const longest = Math.max(...single.map((word) => word.length));
    const chosen =
      message || r.pick(plan.level === 2 ? single.filter((word) => word.length === longest) : single);
    return chunks(chosen, capacity, width).map(({ text: part, continues }, i, parts) => {
      const letters = r.shuffle([...new Set(part.replaceAll(' ', ''))]);
      const facts = different(d, r, letters.length);
      const key = letters.map((letter, j) => ({ letter, fact: facts[j] }));
      const cipher = [...part].map((ch) => (ch === ' ' ? null : key.find((e) => e.letter === ch).fact.value));
      return { key, part, cipher, continues, index: i + 1, total: parts.length };
    });
  }
  function mystery({ d, r, plan, theme }) {
    const fields = ['Stjärnor', 'Poäng', 'Steg'].slice(0, plan.clues);
    const names = r
      .shuffle(plan.clues === 3 ? [...theme.people, 'Kim'] : theme.people)
      .slice(0, plan.clues === 1 ? 2 : 5);
    // Två ledtrådar ger alla fyra kombinationer. Med tre ledtrådar
    // missar person 1–3 exakt ett villkor var och person 4 missar två.
    // Då räcker det inte att ta bort kolumnens minsta eller största tal.
    const clues = [],
      relations = [];
    const pairs = fields.length < 3 ? different(d, r, 2 * fields.length) : [];
    const columns = fields.map((_, j) => {
      if (fields.length < 3) {
        const [fact, other] = pairs.slice(2 * j, 2 * j + 2);
        clues.push(fact);
        relations.push('=');
        return names.map((_, i) => (i & (1 << j) ? other.value : fact.value));
      }
      const op = j === 2 && plan.level === 2 && plan.grade >= 3 ? '≠' : r.pick(['<', '>']);
      const pool = d.values.filter((v) => !clues.some((f) => f.value === v));
      const valid = (n, v) => (op === '<' ? n < v : op === '>' ? n > v : n !== v);
      const failCount = j < 2 ? 2 : 1;
      const threshold = r.pick(
        pool.filter((v) => {
          const count = d.values.filter((n) => !valid(n, v)).length;
          return count >= failCount && d.values.length - count >= names.length - failCount;
        }),
      );
      clues.push(r.pick(d.variants(threshold)));
      relations.push(op);
      const allowed = r.shuffle(d.values.filter((n) => valid(n, threshold)));
      const rejected = r.shuffle(d.values.filter((n) => !valid(n, threshold)));
      return names.map((_, i) => (i === j + 1 || (i === 4 && j < 2) ? rejected.pop() : allowed.pop()));
    });
    const rows = r.shuffle(names.map((name, i) => ({ name, values: columns.map((column) => column[i]) })));
    return { fields, clues, relations, rows, who: names[0] };
  }
  function machine({ d, r, plan }, sequence = false) {
    const count = Math.min(6, Math.max(sequence ? 4 : 5, plan.stage + 4), d.values.length - 1);
    // Tillåt även noll i maskinen så att t.ex. både +1 och +2 ryms inom 6.
    const shift = r.int(1, Math.min(9, Math.max(1, d.n - count + (sequence ? 0 : 1))));
    const fromPool = d.op === 'plus' || d.op === 'minus';
    const pool = fromPool
      ? d.pool.filter((f) => f.b === shift).sort((a, b) => a.a - b.a)
      : [...d.pool].sort((a, b) => a.a - b.a);
    if (sequence) {
      const start = r.int(0, pool.length - count);
      const facts = pool.slice(start, start + count);
      if (plan.level === 2) facts.reverse();
      return { facts };
    }
    if (fromPool && pool.length < count) pool.unshift(d.fact(d.op === 'plus' ? shift : 0, shift));

    // Två närliggande exempel visar hur utvärdet ändras. Blanda resten
    // så att man behöver använda regeln även när talen kommer i ny ordning.
    const { sign, b } = pool[0];
    const twoSteps = plan.grade >= 3 && plan.level === 2 && (sign === '×' || sign === '÷') && b > 1;
    const extra = twoSteps ? r.int(1, 3) : 0;
    const choices = pool.filter((f) => f.value + extra <= 100);
    const examples = choices.splice(r.int(0, 2), 2);
    const facts = [...examples, ...r.shuffle(choices).slice(0, count - 2)];
    const first = d.complement ? `${d.n} − in` : `in ${sign} ${b}`;
    const rule = extra ? `(${first}) + ${extra}` : first;
    return { facts, rule, extra };
  }
  const create = {
    maze,
    pixel,
    code,
    mystery,
    machine,
    explore: (ctx) => machine(ctx, true),
    drill: ({ r, d, plan }) => ({ facts: different(d, r, plan.count) }),
    error: ({ r, d, plan }) => {
      const facts = different(d, r, Math.min(6, 3 + plan.stage));
      // Alla fel följer samma regel. För en tabell motsvarar ett steg en hel grupp.
      const offset = (d.values[1] - d.values[0]) * r.pick([-1, 1]);
      const possible = facts
        .map((f, i) => i)
        .filter((i) => !(plan.guide && i === 0) && d.values.includes(facts[i].value + offset));
      const wrong = r
        .shuffle(possible)
        .slice(
          0,
          r.int(
            plan.short && plan.level < 2 ? 1 : 2,
            Math.min(4, possible.length, facts.length - (plan.guide ? 2 : 1)),
          ),
        );
      const guesses = facts.map((f, i) => (wrong.includes(i) ? f.value + offset : f.value));
      return { facts, guesses, offset };
    },
    bingo: ({ r, d, plan }) => {
      const count = Math.min(plan.stage === 0 ? 4 : plan.stage === 1 ? 6 : 9, d.values.length);
      const facts = different(d, r, count),
        left = r.shuffle(facts.map((f) => f.value));
      const arrangement = { 4: [0, 3, 2, 1], 6: [0, 3, 5, 4, 1, 2], 9: [8, 6, 1, 2, 3, 5, 0, 7, 4] }[count];
      return { facts, left, right: arrangement.map((i) => left[i]) };
    },
    scales: ({ r, d, plan }) => {
      const facts = different(d, r, plan.stage === 0 ? 2 : 3);
      const stars = facts.map((f, i) => (plan.level === 2 && i > 0 && f.value >= 2 ? 2 : 1));
      const weights = facts.map((f, i) => {
        if (plan.stage === 0 || (!i && plan.guide)) return 0;
        const max = Math.min(f.value, plan.short ? 4 : f.value);
        if (stars[i] === 2) return f.value - 2 * r.int(1, Math.floor(max / 2));
        return r.int(0, max - 1);
      });
      return { facts, weights, stars };
    },
    odd: ({ r, d, plan }) => {
      const n = plan.short || d.values.length < 8 ? 3 : 4;
      const pool = different(d, r, 2 * n);
      const groups = [0, 1].map((i) => {
        const facts = pool.slice(i * n, (i + 1) * n);
        const values = facts.map((f) => f.value);
        return { facts, least: Math.min(...values), most: Math.max(...values) };
      });
      return { groups };
    },
    shop: ({ plan, r }) => {
      const cash = [10, 10, 20, 50, 100, 200][plan.stage];
      // Låt även den sista frågan gå att lösa med högst tio upprepade köp.
      // Lika prissteg gör två av den mellersta varan till en alternativ lösning.
      const base = r.int(Math.ceil(cash / 10), Math.floor(cash / 4));
      const step = r.int(1, Math.max(1, Math.floor(base / 2)));
      return { cash, prices: [base, base + step, base + 2 * step] };
    },
    design: ({ plan, r }) => {
      const sizes = r
        .shuffle(plan.stage < 2 ? [2, 3, 4, 5] : [4, 6, 8, 10, 12])
        .slice(0, plan.stage === 0 ? 2 : 3);
      const blocks = sizes.map((n, i) => {
        const width = plan.stage >= 2 ? n / 2 : n;
        return { width, height: n / width, x: i === 1 ? 12 - width : 0, y: i === 2 ? 5 : 0 };
      });
      return { sizes, blocks };
    },
    race: ({ plan }) => ({ limit: plan.stage < 2 ? 2 : plan.stage < 4 ? 3 : 4 }),
    dice: ({ plan, r }) => {
      const digits = plan.twoDigits || plan.grade === 1 || plan.stage < 2 ? 2 : plan.stage < 4 ? 3 : 4;
      const rounds = Array.from({ length: plan.level + 1 }, () => {
        const values = Array.from({ length: digits }, () => r.int(1, 6));
        // Minst två olika siffror behövs för att kunna jämföra placeringarna.
        if (values.every((v) => v === values[0])) values[digits - 1] = (values[0] % 6) + 1;
        return values;
      });
      return { digits, rounds };
    },
  };
  function book({
    grade,
    level = 0,
    topic,
    theme,
    activity,
    seed,
    message = '',
    selected = [],
    smallPixel = false,
    twoDigits = false,
  }) {
    const plan = profile(grade, level);
    if (smallPixel) plan.pixelSize = 0;
    plan.twoDigits = twoDigits;
    topic ??= plan.topic;
    const ids = activity === 'mix' ? sampler : activity === 'custom' ? selected : [activity];
    const custom = ids.includes('code') ? cleanMessage(message) : '';
    if (custom && !/^[A-ZÅÄÖ ]{1,60}$/.test(custom))
      return { pages: [], warnings: ['Använd högst 60 tecken, bara bokstäverna A–Ö och mellanslag.'] };
    const d = domain(topic);
    const pages = ids.flatMap((id) => {
      const data = create[id]({
        plan,
        d,
        theme: themes[theme],
        r: random(`${seed}:${id}`),
        message: custom,
      });
      return [data].flat().map((model) => ({ id, model, theme, topic, grade, plan }));
    });
    return { pages, warnings: [] };
  }
  return { themes, topics, activities, sampler, independent, domain, book, profile, gradeTopics };
})();
