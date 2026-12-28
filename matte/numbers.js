'use strict';
(() => {
  const {
    register,
    question: q,
    gap: b,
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
  } = Matte;
  const tal = register(0),
    calc = register(1);
  const ceiling = [6, 10, 20, 50, 100, 1000];
  const ranges = [10, 20, 50, 100, 1000, 10000];
  const forms = ['<', '>', '='];
  const relation = (x, y) => forms[x < y ? 0 : x > y ? 1 : 2];

  function frame(n, slots) {
    return svg(
      260,
      slots > 10 ? 102 : 62,
      repeat(slots, (i) => {
        const x = 75 + (i % 5) * 22,
          y = (slots > 10 ? 5 : 9) + Math.floor(i / 5) * 22 + (i >= 10 ? 5 : 0);
        return rect(x, y, 22, 22) + (i < n ? dot(x + 11, y + 11, 6.6) : '');
      }),
      'Rutor med prickar i grupper om fem',
    );
  }

  tal('dots', 'Räkna prickar', 1, ({ p, int }) => {
    const n = int(1, [6, 10, 15, 20, 25, 30][p]);
    const art = svg(
      260,
      84,
      repeat(n, (i) => {
        const size = n > 20 ? 13 : n > 10 ? 17 : 24,
          top = 42 - ((Math.ceil(n / 5) - 1) * size) / 2;
        return dot(130 + ((i % 5) - 2) * size, top + Math.floor(i / 5) * size, size * 0.31, '#28645f');
      }),
      'Prickar i rader om högst fem',
    );
    return q('Hur många prickar?', row(art + eq(b)), n, 'Räkna en rad i taget.');
  });
  tal('ten', 'Fyll tiorutan', 1, ({ int }) => {
    const n = int(1, 9);
    return q(
      'Rita en prick i varje tom ruta. Skriv hur många du lade till.',
      frame(n, 10) + eq(`${n} + ${b} = 10`),
      10 - n,
      'En prick i varje tom ruta.',
    );
  });
  tal(
    'pairs',
    'Talkamrater',
    1,
    ({ p, int, pick }) => {
      const sum = pick([[5, 10], [10], [10, 20], [20, 50], [100], [100, 1000]][p]);
      const a = int(1, sum - 1);
      return q(
        'Vilket tal saknas?',
        eq(pick([`${a} + ${b} = ${sum}`, `${sum} = ${b} + ${a}`])),
        sum - a,
        `${sum} − ${a} = ${sum - a}`,
        `pair:${sum}:${a}`,
      );
    },
    true,
  );
  tal(
    'neighbors',
    'Talen före och efter',
    1,
    ({ p, int }) => {
      const n = int(1, ranges[p] - 1);
      return q(
        'Skriv talen precis före och efter talet i mitten.',
        eq(`${b}   ${n}   ${b}`),
        `${n - 1} och ${n + 1}`,
        'Ett mindre och ett större.',
      );
    },
    true,
  );
  tal(
    'compare',
    'Jämför tal',
    1,
    ({ p, int, pick }) => {
      const a = int(1, ranges[p]),
        c = pick([a, int(0, ranges[p]), int(0, ranges[p]), a - 1]);
      return q(
        'Skriv &lt;, &gt; eller =.',
        eq(`${a}   ${b}   ${c}`),
        `${a} ${relation(a, c)} ${c}`,
        a === c ? 'Båda talen är lika stora.' : 'Den öppna sidan pekar mot det större talet.',
      );
    },
    true,
  );
  tal('order', 'Storleksordning', 1, ({ p, shuffle }) => {
    const ns = shuffle(Array.from({ length: Math.min(ranges[p], 10000) }, (_, i) => i + 1)).slice(
      0,
      p < 2 ? 3 : 4,
    );
    if (ns.every((x, i) => !i || ns[i - 1] < x)) ns.reverse();
    return q(
      'Skriv talen i storleksordning.',
      text('Börja med det minsta.') + eq(ns.join('   ')) + line,
      ns.sort((a, b) => a - b).join(', '),
    );
  });
  tal('line', 'Tallinjen', 1, ({ p, int, pick }) => {
    const step = pick([[1], [1, 2], [2, 5], [2, 5, 10], [5, 10, 100], [10, 100, 1000]][p]);
    const start = int(0, Math.min(5, Math.floor(ranges[p] / step) - 5)) * step,
      k = int(1, 4);
    const art = svg(
      280,
      70,
      path('M20 30H260') +
        repeat(6, (i) => {
          const x = 20 + i * 48;
          return path(`M${x} 23v14`) + label(x, 57, i === k ? '?' : start + step * i, 15);
        }),
      'Sex jämnt fördelade markeringar',
    );
    return q('Vilket tal saknas?', art + eq(b), start + step * k, `Varje steg är ${step}.`);
  });
  tal('place', 'Siffrans plats i talet', 1, ({ p, int, pick }) => {
    const n = int(11, [19, 39, 99, 499, 999, 9999][p]);

    const k = pick(p === 0 ? [0] : p === 1 ? [0, 1] : Array.from(String(n), (_, i) => i));
    const digit = Math.floor(n / 10 ** k) % 10;
    const boxes =
      n <= 39
        ? svg(
            260,
            60,
            repeat(Math.floor(n / 10), (i) =>
              repeat(10, (j) => rect(44 + j * 11, 6 + i * 15, 11, 11, '#c7e6db')),
            ) +
              repeat(n % 10, (i) => rect(171 + (i % 5) * 15, 6 + Math.floor(i / 5) * 17, 11, 11, '#c7e6db')),
            'Tiostavar och lösa ental',
          )
        : '';
    const where = ['entalsplatsen', 'tiotalsplatsen', 'hundratalsplatsen', 'tusentalsplatsen'][k];
    return q(
      `Vilken siffra står på ${where}?`,
      boxes + eq(`${n} → ${b}`),
      `Siffran är ${digit}.`,
      `Siffrans värde är ${digit * 10 ** k}.`,
    );
  });
  tal(
    'double',
    'Dubbelt och hälften',
    1,
    ({ p, int, pick }) => {
      const n = int(1, [5, 10, 15, 25, 50, 100][p]),
        twice = pick([true, false]);
      return q(
        twice ? 'Vilket tal är dubbelt så stort?' : 'Vilket tal är hälften så stort?',
        eq(`${twice ? n : n * 2} → ${b}`),
        twice ? 2 * n : n,
        `${n} + ${n} = ${n * 2}`,
        undefined,
        n <= 10
          ? svg(
              260,
              50,
              repeat(2 * n, (i) =>
                dot(
                  130 + ((i % n) - (n - 1) / 2) * 18,
                  14 + 22 * Math.floor(i / n),
                  6,
                  i < n ? 'currentColor' : 'none',
                ),
              ),
              'Två lika stora grupper',
            )
          : '',
      );
    },
    true,
  );
  tal(
    'odd',
    'Jämnt och udda',
    2,
    ({ p, int, pick, shuffle }) => {
      const n = int(2, Math.min(4996, ranges[p] - 3)),
        target = pick([0, 1]);
      const nums = shuffle([n, n + 1, n + 2, n + 3, n + 4]).slice(0, 4);
      return q(
        `Ringa in alla ${target ? 'udda' : 'jämna'} tal.`,
        eq(nums.join('   ')),
        nums.filter((x) => x % 2 === target).join(', '),
        'Jämna antal går att dela i par.',
      );
    },
    true,
  );
  tal('fraction', 'Bråk i bild', 2, ({ p, pick, int }) => {
    const d = pick(
        p === 1 ? [2, 3, 4] : p === 2 ? [2, 3, 4, 5, 6] : p < 5 ? [3, 4, 5, 6, 8, 10] : [6, 8, 10, 12],
      ),
      a = int(1, p === 1 ? Math.min(2, d - 1) : d - 1);
    const missingTotal = p >= 2 && pick([true, false]);
    const width = 192 / d;
    const fig = svg(
      260,
      62,
      repeat(d, (i) => rect(34 + i * width, 6, width, 50, i < a ? '#426a82' : 'none')),
      'Lika stora delar av en rektangel',
    );
    return q(
      'Hur stor del är färgad? Skriv ett bråk.',
      fig + eq(p >= 4 ? `${b} / ${b}` : missingTotal ? `${a} / ${b}` : `${b} / ${d}`),
      `${a}/${d}`,
      `${a} av ${d} lika stora delar.`,
    );
  });
  tal('part', 'Bråk av ett antal', 3, ({ p, pick, int }) => {
    const d = pick(p === 2 ? [2, 3, 4] : [2, 3, 4, 5, 6]),
      n = int(2, [4, 5, 6, 8][p - 2]);
    const a = p <= 3 ? 1 : int(1, d - 1);
    const dots = svg(
      260,
      90,
      repeat(d * n, (i) =>
        dot(130 + ((i % n) - (n - 1) / 2) * 17, 45 + (Math.floor(i / n) - (d - 1) / 2) * 14, 4.2, 'none'),
      ),
      'Prickar i lika långa rader',
    );
    return q(`Ringa in ${a}/${d} av de ${d * n} prickarna.`, dots, `${a * n} prickar`, `En rad är 1/${d}.`);
  });
  tal(
    'equivalent',
    'Likvärdiga bråk',
    4,
    ({ p, pick, int }) => {
      const d = pick([2, 3, 4, 5]),
        a = p === 3 ? 1 : int(1, d - 1),
        m = int(2, p === 3 ? 3 : p === 4 ? 4 : 6);
      const strips = svg(
        260,
        64,
        [d, d * m]
          .map((den, i) =>
            repeat(den, (j) =>
              rect(22 + (j * 216) / den, 4 + i * 31, 216 / den, 24, j < a * (i ? m : 1) ? '#7acaba' : 'none'),
            ),
          )
          .join(''),
        'Samma andel av två lika långa remsor',
      );
      return q(
        'Fyll i så att bråken är lika stora.',
        eq(`${a}/${d} = ${b}/${d * m}`),
        a * m,
        `Multiplicera täljare och nämnare med ${m}.`,
        undefined,
        strips,
      );
    },
    true,
  );
  tal(
    'decimal',
    'Jämför decimaltal',
    4,
    ({ p, int, pick }) => {
      const a = int(1, 9),
        c = p === 3 ? int(0, 9) * 10 : p === 4 ? pick([10 * a, int(1, 99)]) : 10 * a + int(-5, 5),
        whole = int(0, 4);
      const left = `${whole},${a}`,
        right = `${whole},${String(c)
          .padStart(2, '0')
          .slice(0, p === 3 ? 1 : 2)}`;
      return q(
        'Skriv &lt;, &gt; eller =.',
        eq(`${left}   ${b}   ${right}`),
        `${left} ${relation(10 * a, c)} ${right}`,
        'Jämför tiondelarna först.',
      );
    },
    true,
  );
  tal(
    'round',
    'Avrundning',
    4,
    ({ p, pick, int }) => {
      const m = pick(p === 3 ? [10] : p === 4 ? [10, 100] : [100, 1000]),
        n = m * int(1, 9) + int(1, m - 1);
      return q(
        `Avrunda till närmaste ${{ 10: 'tiotal', 100: 'hundratal', 1000: 'tusental' }[m]}.${n % m === m / 2 ? ' Mitt emellan? Avrunda uppåt.' : ''}`,
        eq(`${n} ≈ ${b}`),
        Math.round(n / m) * m,
        'Mitt emellan avrundas uppåt.',
      );
    },
    true,
  );
  tal('roman', 'Romerska tal', 4, ({ p, int }) => {
    const n = int(p === 3 ? 1 : p === 4 ? 6 : 11, p === 3 ? 8 : p === 4 ? 19 : 39);
    const roman =
      'X'.repeat(Math.floor(n / 10)) + ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX'][n % 10];
    return q(
      'Vilket tal visar de romerska siffrorna?',
      text(
        p === 3
          ? 'I = 1, V = 5. Lägg ihop värdena. I direkt före V dras av i stället.'
          : 'I = 1, V = 5, X = 10. Lägg ihop värdena. I direkt före V eller X dras av i stället.',
      ) + eq(`${roman} = ${b}`),
      n,
      'Jämför IV och VI på en urtavla med romerska siffror.',
    );
  });

  for (const plus of [true, false]) {
    calc(
      plus ? 'plus' : 'minus',
      plus ? 'Addition' : 'Subtraktion',
      1,
      ({ p, int, grade = 4 }) => {
        const sum = int(2, ceiling[p] * 10 ** Math.max(0, grade - 4)),
          a = int(1, sum - 1);
        const x = plus ? sum - a : sum;
        // Första exemplet har räknestöd. Räkna ihop grupperna eller stryk över.
        const support =
          p > 1
            ? ''
            : svg(
                260,
                60,
                repeat(sum, (i) => {
                  const gap = plus && i >= x ? 16 : 0;
                  const cx = 130 + (i - (sum - 1) / 2) * 21 + gap - (plus ? 8 : 0);
                  const crossed = !plus && i >= x - a;
                  return (
                    dot(cx, 30, 7, (plus && i >= x) || crossed ? 'none' : '#426a82') +
                    (crossed ? path(`M${cx - 8} 39l16-18`) : '')
                  );
                }),
                plus ? 'Två grupper av prickar' : 'Några prickar är överstrukna',
              );
        return q(
          'Räkna ut.',
          eq(`${x} ${plus ? '+' : '−'} ${a} = ${b}`),
          plus ? sum : sum - a,
          '',
          undefined,
          support,
        );
      },
      true,
    );
  }
  calc('bridge', 'Addera via ett helt tiotal', 2, ({ p, int }) => {
    const tens = p === 1 ? 10 : 10 * int(1, [1, 1, 3, 6, 9, 20][p]),
      first = int(1, 4),
      last = int(1, 9 - first);
    const x = tens - first;
    return q(
      `Dela upp talet du lägger till. Räkna först till ${tens}.`,
      eq(`${x} + ${first + last}`) + eq(`${x} + ${b} + ${b} = ${b}`),
      `${x} + ${first} + ${last} = ${tens + last}`,
      `Dela upp ${first + last} i ${first} och ${last}.`,
      undefined,
      text(`Lägg till ${first} i första steget.`),
    );
  });
  const factors = ({ p, int, pick }) => [
    pick([[2], [2, 5], [2, 5, 10], [2, 3, 4, 5, 10], [3, 4, 5, 6, 7, 8, 9], [6, 7, 8, 9, 12]][p]),
    int(1, p <= 1 ? 5 : 10),
  ];
  calc('times', 'Multiplikation', 2, (ctx) => {
    const [a, c] = factors(ctx);
    const pic =
      ctx.p === 1
        ? svg(
            240,
            78,
            repeat(c * a, (i) =>
              dot(120 + ((i % a) - (a - 1) / 2) * 16, 39 + (Math.floor(i / a) - (c - 1) / 2) * 15, 4.6),
            ),
            'Lika många prickar i varje rad',
          )
        : '';
    return q(
      'Räkna ut.',
      pic + eq(`${c} × ${a} = ${b}`),
      a * c,
      c === 1 ? `En grupp med ${a}.` : `${c} grupper med ${a} i varje.`,
    );
  });
  calc(
    'divide',
    'Division',
    2,
    (ctx) => {
      const [a, c] = factors(ctx);
      // Visa hela mängden och tomma grupper. Barnet fördelar själv
      // genom att stryka en prick i taget och rita i rutorna nedanför.
      const support =
        ctx.p === 1
          ? svg(
              260,
              104,
              repeat(a * c, (i) =>
                dot(130 + ((i % 10) - (Math.min(10, a * c) - 1) / 2) * 21, 8 + 17 * Math.floor(i / 10), 5),
              ) + repeat(a, (i) => rect(130 + (i - a / 2) * 50 + 3, 57, 44, 43)),
              `Prickar att dela i ${a} tomma rutor`,
            )
          : '';
      return q(
        'Dela lika.',
        eq(`${a * c} ÷ ${a} = ${b}`),
        c,
        `${a} grupper med ${c} i varje. ${a} × ${c} = ${a * c}`,
        undefined,
        support
          ? text('Dela alla prickar lika mellan rutorna. Hur många blir det i varje ruta?') + support
          : '',
      );
    },
    true,
  );
  calc('repeat', 'Från addition till multiplikation', 2, ({ p, int }) => {
    const a = int(2, [3, 5, 5, 7, 9, 12][p]),
      n = int(2, p <= 1 ? 3 : 5);
    return q(
      'Skriv summan som en multiplikation. Räkna ut svaret.',
      eq(Array(n).fill(a).join(' + ')) + eq(`${b} × ${a} = ${b}`),
      `${n} × ${a} = ${a * n}`,
      `Hur många gånger står talet ${a} i summan?`,
    );
  });
  calc('family', 'Räknesätt som hör ihop', 1, (ctx) => {
    const mult = ctx.p >= 2 && ctx.pick([true, false]);
    const [a, c] = mult ? factors(ctx) : [ctx.int(1, ctx.p ? 9 : 5), ctx.int(1, ctx.p ? 9 : 5)];
    const total = mult ? a * c : a + c;
    return q(
      'Räkna ut första raden. Skriv svaret i nästa lucka och räkna vidare.',
      eq(`${a} ${mult ? '×' : '+'} ${c} = ${b}`) + eq(`${b} ${mult ? '÷' : '−'} ${a} = ${b}`),
      `${total}, ${total} och ${c}`,
      mult ? 'Multiplikation och division hör ihop.' : 'Addition och subtraktion hör ihop.',
    );
  });
  calc('stack', 'Uppställning', 2, ({ p, int, pick, stackSign }) => {
    const plus = stackSign ? stackSign === '+' : pick([true, false]);
    // Starta utan växling, gå sedan till en enda tiotalsövergång.
    const carry = p >= 3,
      h = p >= 4 ? int(1, p === 5 ? 8 : 4) * 100 : 0;
    const x = int(2, p === 1 ? 4 : 6) * 10 + int(carry ? 5 : 1, 8) + h;
    const y = int(1, 2) * 10 + int(carry ? 10 - (x % 10) : 1, carry ? 9 : 9 - (x % 10));
    const top = plus ? x : x + y;
    return q(
      p >= 3 ? 'Räkna ut. Visa växlingen ovanför talen.' : 'Räkna i uppställningen.',
      `<div class="stack"><div>${top}</div><div><span>${plus ? '+' : '−'}</span>${y}</div></div>`,
      plus ? x + y : x,
      'Börja med entalen till höger.',
    );
  });
  calc('rest', 'Division med rest', 3, ({ p, int, pick }) => {
    const d = pick(p === 2 ? [2, 3, 5] : p === 3 ? [3, 4, 5] : p === 4 ? [4, 5, 6, 7] : [6, 7, 8, 9]),
      n = p === 2 && d === 2 ? pick([1, 3, 4]) : int(1, p === 2 ? 4 : 9),
      r = int(1, d - 1);
    const amount = n * d + r;
    const example = '<strong>Exempel</strong> 5 ÷ 2 ger 2, rest 1.';
    return q(
      `Dela ${amount} i grupper om ${d}.`,
      (p === 2 ? text(example) : '') + eq(`Grupper ${b}`) + eq(`Rest ${b}`),
      `${n} rest ${r}`,
      `${n} × ${d} + ${r} = ${n * d + r}`,
    );
  });
  calc('estimate', 'Överslagsräkning', 3, ({ p, int }) => {
    const m = p === 2 ? 10 : 100,
      variation = [3, 9, 38, 49][p - 2],
      a = int(1, p === 5 ? 9 : 5) * m + int(-variation, variation),
      c = int(1, 4) * m + int(1, variation);
    return q(
      'Ungefär hur stor är summan?',
      text(`Avrunda båda talen till närmaste ${m === 10 ? 'tiotal' : 'hundratal'} först.`) +
        eq(`${a} + ${c} ≈ ${b}`),
      Math.round(a / m) * m + Math.round(c / m) * m,
      `Räkna ${Math.round(a / m) * m} + ${Math.round(c / m) * m}.`,
    );
  });
  calc('chain', 'Räknekedjor', 1, ({ int, p }) => {
    const a = int(1, (ceiling[p] / 2) | 0),
      c = int(1, p ? 5 : 3),
      d = int(1, Math.min(a + c, 5));
    return q(
      'Räkna från vänster. Skriv svaret efter varje pil.',
      eq(`${a} <span class="arrow">+${c}<br>→</span> ${b} <span class="arrow">−${d}<br>→</span> ${b}`),
      `${a + c}, sedan ${a + c - d}`,
      'Utgå från det nya talet vid nästa pil.',
    );
  });
  calc('priority', 'Räkneordning', 4, ({ p, int }) => {
    const a = int(1, 9),
      c = int(2, 5),
      d = int(2, [4, 6, 9][p - 3]);
    const product = `${c} × ${d}`;
    return q(
      'Räkna ut.',
      (p === 3 ? text('Börja med multiplikationen.') : '') +
        eq(int(0, 1) ? `${a} + ${product} = ${b}` : `${product} + ${a} = ${b}`),
      a + c * d,
      `${c} × ${d} = ${c * d}. Lägg till ${a}.`,
    );
  });
  calc('larger', 'Multiplicera och dividera större tal', 4, ({ p, int, pick, grade = 4 }) => {
    const f = int(2, p === 3 ? 3 : p === 4 ? 5 : 8),
      a = int(1, (p === 3 ? 2 : 9) * (grade === 6 ? 10 : grade === 5 ? 2 : 1)) * 10 + int(1, p === 3 ? 3 : 9),
      mult = pick([true, false]);
    return q(
      'Räkna ut. Visa hur du tänker.',
      eq(mult ? `${a} × ${f} = ${b}` : `${a * f} ÷ ${f} = ${b}`) + line + line,
      mult ? a * f : a,
      `${a} × ${f} = ${a * f}`,
    );
  });
  calc(
    'decimalPlus',
    'Addera decimaltal i huvudet',
    4,
    ({ p, int }) => {
      const unit = p === 5 ? 100 : 10;
      const a = unit * int(0, 3) + int(1, p === 3 ? 7 : unit - 1);
      const c = int(1, p === 3 ? unit - 1 - (a % unit) : unit - 1);
      return q(
        'Addera i huvudet.',
        eq(`${num(a / unit)} + ${num(c / unit)} = ${b}`),
        num((a + c) / unit),
        'Lägg ihop samma talsorter.',
      );
    },
    true,
  );
  tal(
    'expand',
    'Dela upp tal',
    2,
    ({ p, int }) => {
      const parts = [
        ...(p >= 5 ? [int(1, 5) * 1000] : []),
        ...(p >= 3 ? [int(1, p === 3 ? 4 : 9) * 100] : []),
        int(p >= 3 ? 0 : 1, p === 1 ? 4 : 9) * 10,
        int(p >= 2 ? 0 : 1, 9),
      ];
      const total = parts.reduce((s, n) => s + n);
      const slot = p === 1 ? 0 : int(0, parts.length - 1);
      const missing = parts[slot];
      parts[slot] = b;
      return q(
        'Fyll i talet som saknas i summan.',
        `<div class="eq${p === 5 ? ' longSum' : ''}">${total} = ${parts.join(' + ')} </div>`,
        missing,
        `Fyll i värdet av ${['entalen', 'tiotalen', 'hundratalen', 'tusentalen'][parts.length - slot - 1]}.`,
      );
    },
    true,
  );
  tal('binary', 'Binära tal', 4, ({ p, int }) => {
    const len = p === 3 ? 3 : p === 4 ? 4 : 5;
    const n = int(1, 2 ** len - 1),
      bits = n.toString(2).padStart(len, '0');
    const chart = svg(
      260,
      66,
      repeat(len, (i) => {
        const x = 130 + (i - (len - 1) / 2) * 42;
        return (
          rect(x - 21, 2, 42, 30) +
          label(x, 23, 2 ** (len - i - 1)) +
          rect(x - 21, 32, 42, 30, bits[i] === '1' ? '#cae9dd' : 'none') +
          label(x, 53, bits[i])
        );
      }),
      'Platsvärden i övre raden och binära siffror i undre raden',
    );
    return q(
      'Vilket tal visar den undre raden?',
      text(
        p === 3
          ? 'Lägg ihop talen ovanför ettorna.'
          : 'Varje plats åt vänster är värd dubbelt. Addera ettornas värden.',
      ) +
        chart +
        line,
      n,
      [...bits].flatMap((v, i) => (v === '1' ? [2 ** (len - i - 1)] : [])).join(' + '),
    );
  });
  tal('percent', 'Procent i bild', 4, ({ p, int }) => {
    const n = p === 3 ? 4 : p === 4 ? 5 : 10,
      a = int(1, n);
    const art = svg(
      260,
      56,
      repeat(n, (i) => rect(10 + (i * 240) / n, 5, 240 / n, 46, i < a ? '#547592' : 'none')),
      'En indelad stapel med färgade delar',
    );
    return q(
      p === 3 ? 'Hur många procent av stapeln är färgade?' : 'Skriv den färgade delen som bråk och procent.',
      text(`Varje ruta är ${100 / n} %.`) + art + eq((p === 3 ? '' : `${b} / ${n} = `) + b + ' %'),
      `${(a * 100) / n} %`,
      `${a}/${n} = ${num(a / n)} = ${(a * 100) / n} %`,
    );
  });
  calc('back', 'Subtrahera via ett helt tiotal', 2, ({ p, int }) => {
    const target = p === 1 ? 10 : 10 * int(1, [1, 1, 3, 6, 9, 20][p]),
      first = int(1, 4),
      last = int(1, 9 - first);
    const x = target + first;
    return q(
      `Dela upp talet du drar bort. Räkna först ner till ${target}.`,
      eq(`${x} − ${first + last}`) + eq(`${x} − ${b} − ${b} = ${b}`),
      `${x} − ${first} − ${last} = ${target - last}`,
      `Dela upp ${first + last} i ${first} och ${last}.`,
    );
  });
  calc(
    'operator',
    'Vilket räknesätt saknas?',
    1,
    ({ p, int, pick }) => {
      const x = int(2, [5, 9, 10, 10, 12, 20][p]),
        y = int(1, x - 1);
      const options = [
        ['+', x + y],
        ['−', x - y],
      ];
      if (p >= 2) options.push(['×', x * y], ['÷', x / y]);
      const [sign, r] = pick(
        options.filter(
          ([, v]) =>
            Number.isInteger(v) &&
            v <= Math.max(10, 2 * x, p >= 3 ? 50 : 0) &&
            options.filter((a) => a[1] === v).length === 1,
        ),
      );
      return q(
        p < 2 ? 'Skriv + eller − i luckan.' : 'Skriv +, −, × eller ÷ i luckan.',
        eq(`${x} ${b} ${y} = ${r}`),
        sign,
        `${x} ${sign} ${y} = ${r}`,
      );
    },
    true,
  );
})();
