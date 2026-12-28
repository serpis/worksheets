'use strict';
(() => {
  const { register, question: q, gap: b, eq, line, text, svg, label, repeat, dot, path, rect } = Matte;
  const life = register(4),
    puzzle = register(5);
  const hhmm = (h, m) => `${h}.${String(m).padStart(2, '0')}`;
  function clock(h, m, show) {
    const hand = (angle, length, width) =>
      `<path stroke-width="${width}" d="M130 67v-${length}" transform="rotate(${angle} 130 67)"/>`;
    const dial =
      dot(130, 67, 62, 'none') +
      repeat(12, (i) => {
        const a = (i * Math.PI) / 6;
        return label(130 + 49 * Math.sin(a), 72 - 49 * Math.cos(a), i || 12, 14);
      });
    const minutes = repeat(
      60,
      (i) => `<path d="M130 5v${i % 5 ? 2 : 5}" stroke-width="1" transform="rotate(${i * 6} 130 67)"/>`,
    );
    return svg(
      260,
      134,
      dial +
        minutes +
        (show ? hand((h % 12) * 30 + m / 2, 27, 5) + hand(m * 6, 39, 2.4) : '') +
        dot(130, 67, 2.5),
      show ? 'Klocka med tim- och minutvisare' : 'Klocka utan visare',
    );
  }
  for (const draw of [false, true]) {
    life(
      draw ? 'drawClock' : 'clock',
      draw ? 'Rita visare' : 'Läs klockan',
      draw ? 2 : 1,
      ({ p, int, pick }) => {
        const h = int(1, 12),
          m =
            p === 0
              ? 0
              : p === 1
                ? pick([0, 30])
                : p === 2
                  ? pick([0, 15, 30, 45])
                  : p === 3
                    ? int(0, 11) * 5
                    : p === 4
                      ? int(0, 29) * 2
                      : int(0, 59);
        const time = hhmm(h, m);
        return q(
          draw ? `Klockan är ${time}. Rita timvisaren och minutvisaren.` : 'Hur mycket är klockan?',
          clock(h, m, !draw) + (draw ? '' : line),
          draw ? clock(h, m, true) : time,
          draw
            ? m === 30
              ? `Timvisaren står mitt mellan ${h} och ${(h % 12) + 1}.`
              : 'Den korta visaren visar timmar.'
            : `Även ${hhmm(h === 12 ? 0 : h + 12, m)} går bra.`,
        );
      },
    );
  }
  life('duration', 'Filmens sluttid', 3, ({ p, int, pick }) => {
    const h = int(8, 16),
      m = p === 2 ? 0 : p === 3 ? pick([0, 15, 30, 45]) : p === 4 ? int(0, 11) * 5 : int(0, 59),
      d = pick(p === 2 ? [15, 30, 45, 60] : [15, 30, 45, 60, 75, 90]);
    const end = hhmm(h + Math.floor((m + d) / 60), (m + d) % 60);
    return q(
      'När är filmen slut?',
      text(`Filmen börjar kl. ${hhmm(h, m)} och är ${d} minuter lång.`) + line,
      end,
      'En timme är 60 minuter.',
    );
  });
  life('money', 'Handla och få växel', 1, ({ p, int, pick }) => {
    const cash = pick(
        [
          [5, 10],
          [10, 20],
          [20, 50],
          [50, 100],
          [100, 200],
          [200, 500],
        ][p],
      ),
      price = int(1, cash - 1);
    const item = price < 11 ? 'ett kort' : price < 40 ? 'en penna' : price < 151 ? 'en bok' : 'en ryggsäck';
    return q(
      'Hur mycket får du tillbaka?',
      text(`Du köper ${item} för ${price} kr. Du betalar med ${cash} kr.`) + eq(b + ' kr'),
      `${cash - price} kr`,
      `${cash} − ${price} = ${cash - price}`,
      `cash:${price}:${cash}`,
    );
  });
  life('measure', 'Läs linjalen', 1, ({ p, int }) => {
    const a = p === 0 ? 0 : int(p === 1 ? 0 : 1, p + 1),
      c = int(a + 1, 10);
    const ruler = svg(
      260,
      100,
      rect(11, 28, 238, 54) +
        repeat(11, (i) => path(`M${20 + i * 22} 28v21`) + label(20 + i * 22, 70, i, 14)) +
        rect(20 + 22 * a, 10, 22 * (c - a), 16, '#679b8b') +
        label(226, 97, 'cm', 13),
      'En list ovanför en ritad linjal i centimeter',
    );
    return q(
      'Läs av linjalen på bilden. Hur lång är biten?',
      ruler + eq(b + ' cm'),
      `${c - a} cm`,
      `Från ${a} till ${c} cm.`,
    );
  });
  life('units', 'Byt enhet', 2, ({ p, int, pick }) => {
    const length = [
      ['dm', 'cm', 10],
      ['m', 'cm', 100],
    ];
    const choices =
      p === 1
        ? [length[0]]
        : p === 2
          ? [...length, ['l', 'dl', 10]]
          : [...length, ['kg', 'g', 1000], ['l', 'dl', 10], ['h', 'min', 60]];
    const [from, to, m] = pick(choices);
    const n = int(1, p === 1 ? 5 : p === 2 ? 3 : p === 3 ? 5 : 9);
    const inv = p === 5 || (p >= 3 && pick([true, false]));
    const head = inv ? `${n * m} ${to}` : `${n} ${from}`;
    return q(
      'Byt enhet.',
      (p <= 2 ? text(`1 ${from} = ${m} ${to}`) : '') + eq(`${head} = ${b} ${inv ? from : to}`),
      inv ? `${n} ${from}` : `${n * m} ${to}`,
      `1 ${from} = ${m} ${to}`,
    );
  });
  life('temperature', 'Temperatur från morgon till lunch', 4, ({ p, int }) => {
    const first = p === 3 ? -int(1, 4) : int(-9, 6);
    const next = int(p === 3 ? 1 : first + 1, p === 3 ? 4 : 9);
    const start = p === 5 && int(0, 1) ? next : first;
    const end = start === first ? next : first;
    const mark = (n) => (n < 0 ? '−' : n > 0 ? '+' : '') + Math.abs(n);
    const thermometer = svg(
      260,
      48,
      path('M20 20H240') +
        repeat(
          21,
          (i) => path(`M${20 + i * 11} 16v8`) + (i % 5 === 0 ? label(20 + i * 11, 42, mark(i - 10), 12) : ''),
        ) +
        dot(130 + start * 11, 20, 4) +
        dot(130 + end * 11, 20, 4, 'white'),
      'Temperaturer med nollstreck',
    );
    return q(
      end > start ? 'Hur många grader varmare blev det?' : 'Hur många grader kallare blev det?',
      text(`På morgonen var det ${mark(start)} °C. Vid lunch var det ${mark(end)} °C.`) +
        (p < 5 ? thermometer : '') +
        eq(b + ' °C'),
      `${next - first} °C`,
      `Räkna stegen från ${mark(start)} till ${mark(end)}.`,
    );
  });
  life('ratio', 'Vad kostar päronen?', 3, ({ p, int, pick }) => {
    const n = p === 2 ? 2 : pick([2, 3, 4, 5]),
      v = int(2, p <= 3 ? 5 : p === 4 ? 8 : 12),
      k = p === 2 ? 4 : n + int(1, 3);
    return q(
      'Varje päron har samma pris.',
      text(`${n} päron kostar ${n * v} kr. Hur mycket kostar ${k} päron?`) + eq(b + ' kr'),
      `${k * v} kr`,
      p === 2 ? `Dubbla ${n * v} kr. Ett päron kostar ${v} kr.` : `Ett päron kostar ${v} kr.`,
    );
  });

  puzzle('bars', 'Stapeldiagram', 1, ({ p, shuffle, pick }) => {
    const unit = p >= 3 ? 2 : 1;
    const values = shuffle([1, 2, 3, 4, 5]).slice(0, 3),
      names = ['Bo', 'Liv', 'Sam'],
      idx = pick([0, 1, 2]);
    const pic = svg(
      260,
      120,
      repeat(
        6,
        (i) =>
          label(30, 98 - i * 17, i * unit, 13) +
          `<path d="M44 ${94 - i * 17}h184" stroke-width=".8" stroke="#8596a7"/>`,
      ) +
        repeat(
          3,
          (i) =>
            rect(60 + i * 60, 94 - values[i] * 17, 28, values[i] * 17, '#a5cfcd') +
            label(74 + i * 60, 113, names[i], 14),
        ),
      'Antal mål för tre spelare',
    );
    const diff = p === 4;
    return q(
      p === 0
        ? 'Ringa in namnet på den som gjorde flest mål.'
        : p === 2
          ? 'Vem gjorde minst antal mål?'
          : p === 5
            ? 'Hur många mål gjorde de tillsammans?'
            : diff
              ? 'Hur många mål skiljer det mellan den högsta och den lägsta stapeln?'
              : `Hur många mål gjorde ${names[idx]}?`,
      pic + (p > 0 ? line : ''),
      p === 0
        ? names[values.indexOf(Math.max(...values))]
        : p === 2
          ? names[values.indexOf(Math.min(...values))]
          : p === 5
            ? unit * values.reduce((a, b) => a + b)
            : diff
              ? unit * (Math.max(...values) - Math.min(...values))
              : unit * values[idx],
      p === 0 ? 'Titta på den högsta stapeln.' : 'Läs av skalan till vänster.',
    );
  });
  puzzle('table', 'Rita staplar', 1, ({ p, int }) => {
    const unit = [1, 1, 1, 2, 5, 10][p];
    const ns = Array.from({ length: 3 }, (_, i) => int(p === 2 && i > 0 ? 0 : 1, p === 0 ? 4 : 5) * unit);
    const draw = (show) =>
      svg(
        260,
        118,
        repeat(
          3,
          (i) =>
            label(60 + 70 * i, 112, ['Katt', 'Hund', 'Fisk'][i], 15) +
            repeat(5, (j) =>
              rect(43 + 70 * i, 74 - j * 17, 34, 17, show && j * unit < ns[i] ? '#547592' : 'none'),
            ),
        ),
        'En kolumn per djur',
      );
    return q(
      `${ns[0]} ${ns[0] === 1 ? 'katt' : 'katter'}, ${ns[1]} ${ns[1] === 1 ? 'hund' : 'hundar'}, ${ns[2]} ${ns[2] === 1 ? 'fisk' : 'fiskar'}. ${unit === 1 ? 'Börja nerifrån. Måla en ruta per djur.' : `Måla nerifrån. Varje ruta står för ${unit} djur.`}`,
      draw(false),
      draw(true),
    );
  });
  puzzle('chance', 'Dra en kula ur påsen', 1, ({ p, int, shuffle }) => {
    const n = int(3, [5, 6, 7, 8, 9, 10][p]),
      a = int(1, n - 1);
    const contents = shuffle(Array.from({ length: n }, (_, i) => i < a));
    const pic = svg(
      260,
      64,
      repeat(n, (i) => dot(130 + 23 * (i - (n - 1) / 2), 32, 9, contents[i] ? 'currentColor' : 'none')),
      'Mörka och vita kulor',
    );
    return q(
      'Du drar en kula ur påsen utan att titta.',
      pic +
        text('Är det mest troligt att få en mörk eller en vit kula? Eller är det lika stor chans?') +
        line,
      a === n - a ? 'Lika stor chans' : a > n - a ? 'Mörk' : 'Vit',
      `${a} ${a === 1 ? 'mörk' : 'mörka'} och ${n - a} ${n - a === 1 ? 'vit' : 'vita'}.`,
    );
  });
  puzzle('story', 'Räknesagor', 1, ({ p, int, pick }) => {
    const a = int(2, [5, 9, 16, 30, 50, 100][p]),
      c = int(1, a - 1),
      n = int(2, p < 2 ? 3 : 6);
    const choices = [
      [`Liv har ${a} pärlor. Hon får ${c} till. Hur många har hon nu?`, a + c, `${a} + ${c}`],
      [`Bo har ${a} kort. Han ger bort ${c}. Hur många har han kvar?`, a - c, `${a} − ${c}`],
      [`Sam har ${a} bilar. Lo har ${c}. Hur många fler har Sam?`, a - c, `${a} − ${c}`],
    ];
    if (p >= 2 && c > 1 && c <= 10)
      choices.push([
        `${n} barn får ${c} kulor var. Hur många kulor får de tillsammans?`,
        n * c,
        `${n} × ${c}`,
      ]);
    if (p >= 3)
      choices.push([
        `Liv har ${a} kort. Hon ger bort ${c} och får ${n} nya. Hur många har hon sedan?`,
        a - c + n,
        `${a} − ${c} + ${n}`,
      ]);
    const [body, ans, tip] = pick(choices);
    return q('Rita eller räkna.', text(body) + line, ans, tip);
  });
  puzzle('secret', 'Hemliga talet', 2, ({ p, int, pick }) => {
    const x = int(2, [6, 9, 19, 49, 99, 199][p]);
    const [lo, hi] = pick([
      [x - 1, x + 2],
      [x - 2, x + 1],
      [x - 2, x + 2],
    ]);
    const even = x % 2 === 0;
    return q(
      'Vilket tal tänker jag på?',
      text(`Det är större än ${lo} men mindre än ${hi}. Det är ${even ? 'jämnt' : 'udda'}.`) + line,
      x,
      `Välj bland ${Array.from({ length: hi - lo - 1 }, (_, i) => lo + i + 1).join(', ')}.`,
    );
  });
  puzzle('error', 'Hitta felet', 2, ({ p, int, pick }) => {
    const a = int(2, p === 1 ? 5 : 9),
      c = int(1, p === 1 ? 5 : 9);
    const swap = p >= 2 && pick([true, false]);
    const tens = int(2, Math.min(9, p + 3)),
      diff = int(1, c),
      top = 10 * tens + c - diff,
      low = 10 + c;
    return swap
      ? q(
          'Hitta felet. Rätta svaret.',
          eq(`${top} − ${low} = ${(tens - 1) * 10 + diff}`) + line,
          top - low,
          `Växla ett tiotal. ${10 + c - diff} − ${c} = ${10 - diff} ental.`,
        )
      : q(
          'Hitta felet. Rätta svaret.',
          eq(`${a} + ${c} = ${a + c + pick([-1, 1])}`) + line,
          a + c,
          `Kontrollera med ${a + c} − ${c}.`,
        );
  });
  puzzle('many', 'Två sätt att få samma summa', 1, ({ p, int }) => {
    const a = int(3, [6, 10, 20, 50, 100, 200][p]);
    return q(
      `Skriv två olika sätt att få ${a}. Noll går bra. Att byta plats på samma två tal räknas bara en gång.`,
      eq(`${b} + ${b} = ${a}`) + eq(`${b} + ${b} = ${a}`),
      `Till exempel 0 + ${a} och 1 + ${a - 1}`,
      'Andra lösningar går också bra.',
    );
  });
  puzzle('combos', 'Kombinera tröjor och kepsar', 4, ({ p, int }) => {
    const a = int(2, p === 3 ? 3 : p === 4 ? 4 : 5),
      c = int(2, p === 3 ? 4 : 6);
    return q(
      'Hur många olika par med en tröja och en keps kan du bilda?',
      text(
        `Till vänster finns ${a} tröjor och till höger ${c} kepsar. Dra streck mellan varje tröja och alla kepsar.`,
      ) +
        svg(
          260,
          80,
          repeat(a, (i) => dot(42, 8 + i * 16, 5)) + repeat(c, (i) => rect(205, 3 + i * 13, 10, 10)),
          'Tröjor till vänster och kepsar till höger',
        ) +
        line,
      a * c,
      `Varje tröja passar med ${c} kepsar. ${a} × ${c} = ${a * c}.`,
    );
  });
  puzzle('facts', 'Medelvärde', 4, ({ p, int, shuffle, pick }) => {
    const n = int(3, [5, 7, 10][p - 3]);
    // Välj omfördelningar med summan noll. Medelvärdet behöver inte
    // vara ett av talen och ska kunna ligga på båda sidor om medianen.
    const shifts = pick([
      [1, 1, -2],
      [-1, -1, 2],
      [-2, 0, 2],
      ...(n >= 4
        ? [
            [-3, 1, 2],
            [3, -1, -2],
          ]
        : []),
    ]);
    const [a, c, d] = shuffle(shifts.map((x) => n + x));
    return q(
      'Hur många kulor får varje barn?',
      text(
        `Lo har ${a} ${a === 1 ? 'kula' : 'kulor'}, Kim har ${c} och Sam har ${d}. De lägger ihop kulorna och delar lika.`,
      ) + line,
      n,
      `Totalt ${n * 3} kulor delat på tre barn.`,
    );
  });
  life('coins', 'Räkna mynt', 1, ({ p, pick, int }) => {
    const ns = Array.from({ length: int(p >= 4 ? 3 : 2, p <= 1 ? 3 : 4) }, () =>
      pick(p === 0 ? [1, 2] : p === 1 ? [1, 2, 5] : p === 2 ? [1, 2, 5] : [1, 2, 5, 10]),
    );
    const fig = svg(
      260,
      76,
      ns
        .map((n, i) => {
          const x = 130 + (i - (ns.length - 1) / 2) * 62;
          return (
            dot(x, 38, 26, n >= 5 ? '#ffebbb' : '#edf1f7') + dot(x, 38, 21, 'none') + label(x, 45, n, 20)
          );
        })
        .join(''),
      'Mynt med värden i kronor',
    );
    const sum = ns.reduce((s, n) => s + n, 0);
    return p === 5
      ? q(
          'Hur mycket fattas till 50 kr?',
          fig + eq(b + ' kr'),
          50 - sum + ' kr',
          `Mynten är värda ${sum} kr.`,
        )
      : q('Hur många kronor?', fig + eq(b + ' kr'), sum + ' kr', ns.join(' + '));
  });
  puzzle('data', 'Lästa sidor i en tabell', 2, ({ p, int, pick }) => {
    const ns = Array.from({ length: 3 }, () => int(2, p === 1 ? 5 : 10)),
      days = ['Mån', 'Tis', 'Ons'],
      names = ['måndag', 'tisdag', 'onsdag'],
      day = int(0, 2);
    const fig = svg(
      260,
      72,
      repeat(
        3,
        (i) =>
          rect(10 + i * 80, 3, 80, 32, '#e2eeee') +
          label(50 + i * 80, 25, days[i]) +
          rect(10 + i * 80, 35, 80, 32) +
          label(50 + i * 80, 57, ns[i]),
      ),
      'Antal lästa sidor per dag',
    );
    const sum = p >= 3 && (p === 4 || pick([true, false]));
    if (p === 5)
      return q(
        'Lo vill läsa 30 sidor på en vecka. Hur många sidor är kvar efter onsdagen?',
        fig + line,
        30 - ns.reduce((a, b) => a + b),
        `Läs först av alla tre dagarna.`,
      );
    return q(
      sum ? 'Hur många sidor läste Lo under de tre dagarna?' : `Hur många sidor läste Lo i ${names[day]}s?`,
      fig + line,
      sum ? ns.reduce((s, n) => s + n, 0) : ns[day],
      sum ? ns.join(' + ') : 'Läs under rätt veckodag.',
    );
  });
  puzzle('median', 'Median', 4, ({ p, shuffle }) => {
    const ns = shuffle(Array.from({ length: 9 }, (_, i) => 1 + i * (p === 5 ? 3 : 1))).slice(
        0,
        p === 3 ? 3 : 5,
      ),
      sorted = [...ns].sort((a, b) => a - b);
    return q(
      'Vilket tal är medianen?',
      text('Ordna talen från minst till störst. Ta talet i mitten.') + eq(ns.join('   ')) + line,
      sorted[Math.floor(ns.length / 2)],
      sorted.join(', '),
    );
  });
})();
