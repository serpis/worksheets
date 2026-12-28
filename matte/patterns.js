'use strict';
(() => {
  const { register, question: q, gap: b, eq, line, text, svg, label, repeat, dot, path, rect } = Matte;
  const alg = register(2),
    space = register(3);
  const max = [3, 5, 9, 12, 25, 50];
  const shapes = ['cirkel', 'triangel', 'kvadrat', 'rektangel'];
  function shape(k, x, y, s = 12, color) {
    return [
      dot(x, y, s, color || '#d3ebe6'),
      `<path d="M${x} ${y - s}l${s} ${2 * s}h-${s * 2}Z" fill="${color || '#ffe2a3'}"/>`,
      rect(x - s, y - s, 2 * s, 2 * s, color || '#e1e2fa'),
      rect(x - s, y - s * 0.6, 2 * s, 1.2 * s, '#f8d7ce'),
    ][k];
  }
  alg('pattern', 'Figurmönster', 1, ({ p, shuffle, pick }) => {
    const [a, c, d] = shuffle([0, 1, 2]);
    const seq =
      p === 0
        ? [a, c]
        : pick([
            [a, c, d],
            [a, c, c],
            [a, a, c],
            [a, c],
          ]);
    // Visa en hel period först. Två eller tre figurer per period ger
    // tillräckligt med ledtrådar även när luckan flyttas in i raden.
    const length = pick(p === 0 ? [6, 7] : p >= 4 ? [7, 8, 9] : [7, 8]);
    const hole =
      p < 2
        ? length - 1
        : p === 2
          ? pick([length - 1, length - 2])
          : p === 5
            ? pick([3, 4, 5])
            : pick([length - 1, length - 2, length - 3]);
    const pic = svg(
      260,
      62,
      repeat(length, (i) => {
        const x = 130 + (i - (length - 1) / 2) * 28;
        return i === hole ? label(x, 37, '?', 21) : shape(seq[i % seq.length], x, 30, 11);
      }),
      'Upprepat mönster med en lucka',
    );
    return q(
      p === 0
        ? 'Två figurer upprepas. Rita nästa figur.'
        : 'En grupp med två eller tre figurer upprepas. Rita figuren som saknas.',
      pic + line,
      shapes[seq[hole % seq.length]],
      'Visa vilken del som upprepas.',
    );
  });
  alg(
    'sequence',
    'Talföljder',
    1,
    ({ p, pick, int }) => {
      const step = pick([[1], [1, 2], [2, 5], [2, 5, 10], [3, 4, 10], [6, 7, 9]][p]);
      const start = int(0, p === 0 ? 6 : max[p]);
      const ns = Array.from({ length: 5 }, (_, i) => start + i * step);
      if (p >= 2 && pick([true, false])) ns.reverse();
      return q(
        'Skriv nästa tal. Stegen är lika stora.',
        eq(ns.slice(0, 4).join('   ') + '   ' + b),
        ns[4],
        `${ns[0] < ns[1] ? 'Öka' : 'Minska'} med ${step}.`,
      );
    },
    true,
  );
  alg(
    'balance',
    'Likheter',
    1,
    ({ p, int }) => {
      const a = int(1, max[p]),
        c = int(1, max[p]),
        k = p === 0 ? 0 : int(1, a + c - 1);
      return q(
        'Fyll i så att båda sidor blir lika.',
        eq(k ? `${a} + ${c} = ${k} + ${b}` : `${a + c} = ${a} + ${b}`),
        k ? a + c - k : c,
        `Båda sidor ska vara ${a + c}.`,
      );
    },
    true,
  );
  alg('truth', 'Är likheten sann?', 1, ({ p, int, pick }) => {
    const a = int(1, max[p]),
      c = int(1, max[p]),
      r = a + c + pick([-1, 0, 0, 1]);
    return q(
      'Är båda sidor lika mycket värda? Ringa in Sant eller Falskt.',
      eq(`${r} = ${a} + ${c}`) + text('Sant　　　Falskt'),
      r === a + c ? 'Sant' : 'Falskt',
      `${a} + ${c} = ${a + c}`,
    );
  });
  alg('pyramid', 'Talpyramider', 1, ({ p, int }) => {
    const rows = p < 2 ? 2 : 3;
    const ns = Array.from({ length: rows }, () => int(1, Math.min(30, max[p])));
    const l = ns[0] + ns[1],
      r = ns[1] + (ns[2] || 0);
    const fig = svg(
      260,
      103,
      repeat(rows, (i) =>
        repeat(rows - i, (j) => {
          const x = 130 + (j - (rows - i - 1) / 2) * 54,
            y = 84 - i * 32;
          return rect(x - 27, y - 16, 54, 32) + (i === 0 ? label(x, y + 6, ns[j]) : '');
        }),
      ),
      'Tomma rutor ovanför två tal var',
    );
    return q(
      'Börja nerifrån. I varje tom ruta skriver du summan av de två talen precis under.',
      fig,
      rows === 2 ? l : `${l} och ${r}. Överst ${l + r}.`,
      'Börja nerifrån.',
    );
  });
  alg('symbol', 'Figurer som står för tal', 2, ({ p, int }) => {
    const a = int(1, max[p]),
      c = int(1, max[p]);
    return q(
      p >= 3
        ? 'Vilka tal står cirkeln och triangeln för? Alla cirklar har samma värde.'
        : 'Båda cirklarna står för samma tal. Vilket?',
      eq(`○ + ○ = ${a * 2}`) + (p >= 3 ? eq(`○ + △ = ${a + c}`) + eq(`○ = ${b}　△ = ${b}`) : eq(`○ = ${b}`)),
      p >= 3 ? `○ = ${a}, △ = ${c}` : a,
      'Två lika stora delar. Börja med hälften.',
    );
  });
  alg('equation', 'Ekvationer', 4, ({ p, int, pick }) => {
    const x = int(1, max[p]),
      a = int(2, 10),
      mult = p > 3 && pick([true, false]);
    return q(
      p === 3 ? 'Vilket tal är x? Tänk på x som en tom ruta.' : 'Vilket tal är x?',
      eq(mult ? `${a} × x = ${a * x}` : `x + ${a} = ${a + x}`) + eq(`x = ${b}`),
      `x = ${x}`,
      mult ? `Dela ${a * x} med ${a}.` : `Ta bort ${a} från ${x + a}.`,
    );
  });
  space('forms', 'Geometriska former', 1, ({ pick, shuffle, p }) => {
    const target = pick([0, 1, 2]);
    const ns = shuffle([0, 1, 2, pick([0, 1, 2]), pick([0, 1, 2])]);
    const pic = svg(
      260,
      82,
      ns
        .map((k, i) => {
          const x = 30 + i * 50;
          const color = pick(['#e1e2fa', '#d3ebe6', '#ffe2a3']);
          const turn =
            p === 0
              ? 0
              : pick(
                  p === 1
                    ? [0, 45]
                    : p === 2
                      ? [0, 45, 90]
                      : p === 3
                        ? [15, 30, 45, 75, 120]
                        : [20, 40, 70, 100, 135],
                );
          const size = pick(p >= 3 ? [10, 12, 16] : [12, 15]);
          return (
            `<g transform="rotate(${turn} ${x} 30)">${shape(k, x, 30, size, color)}</g>` + label(x, 72, i + 1)
          );
        })
        .join(''),
      'Fem numrerade figurer',
    );
    return q(
      `Ringa in alla ${['cirklar', 'trianglar', 'kvadrater'][target]}.${p === 5 ? ' Hur känner du igen dem?' : ''}`,
      pic,
      'Figur ' +
        ns
          .map((k, i) => (k === target ? i + 1 : null))
          .filter(Boolean)
          .join(', '),
    );
  });
  space('pos', 'Lägesord', 1, ({ pick, shuffle }) => {
    const [a, c] = shuffle([0, 1, 2]),
      idx = pick([0, 1, 2, 3]),
      dir = ['ovanför', 'under', 'till vänster om', 'till höger om'][idx];
    const end = ['cirkeln', 'triangeln', 'kvadraten'][a];
    const fig = shape(a, 130, 55, 12),
      actual = shape(c, [130, 130, 72, 188][idx], [16, 94, 55, 55][idx], 11);
    return q(
      `Rita en ${shapes[c]} ${dir} ${end}.`,
      svg(260, 110, fig, 'En figur med plats runt omkring'),
      svg(260, 110, fig + actual, 'Exempel på placering'),
    );
  });
  space('mirror', 'Spegling', 1, ({ p, int, shuffle }) => {
    const w = p < 2 ? 3 : p < 4 ? 4 : 5,
      n = p === 0 ? 3 : 4,
      s = 24;
    const cells = shuffle(Array.from({ length: w * n }, (_, i) => i))
      .slice(0, p === 0 ? int(2, 3) : int(2 + p, 4 + p))
      .sort((a, b) => a - b);
    const draw = (answer) =>
      svg(
        260,
        108,
        repeat(2 * w * n, (i) => {
          const col = i % (2 * w),
            r = Math.floor(i / (2 * w)),
            other = col >= w;
          const filled = cells.includes(r * w + (other ? 2 * w - col - 1 : col)) && (!other || answer);
          return rect(130 + (col - w) * s, 54 + (r - n / 2) * s, s, s, filled ? '#426a82' : 'none');
        }) + `<path stroke-width="4" d="M130 2v104"/>`,
        'Rutnät med en lodrät spegellinje',
      );
    return q('Den tjocka linjen är en spegel. Måla spegelbilden på höger sida.', draw(false), draw(true));
  });
  space('robot', 'Robotens väg', 1, ({ p, int, shuffle }) => {
    const size = [3, 4, 4, 5, 5, 5][p],
      x = int(0, size - 2),
      y = int(1, size - 1);
    const dx = int(1, size - 1 - x),
      dy = int(1, y);
    const steps = shuffle([...Array(dx).fill('→'), ...Array(dy).fill('↑')]);
    const back = p >= 2 && dx + dy > 2;
    if (back) steps.push('←', '↓');
    if (p >= 4) steps.unshift(...(p === 4 ? ['→', '←'] : ['↑', '→', '↓', '←']));
    const endX = x + dx - Number(back),
      endY = y - dy + Number(back);
    const s = 100 / size;
    const draw = (answer) =>
      svg(
        260,
        110,
        repeat(size * size, (i) => rect(15 + (i % size) * s, 5 + Math.floor(i / size) * s, s, s)) +
          dot(15 + (x + 0.5) * s, 5 + (y + 0.5) * s, 5) +
          (answer ? label(15 + (endX + 0.5) * s, 10 + (endY + 0.5) * s, '×', 18) : '') +
          repeat(Math.ceil(steps.length / 4), (i) =>
            label(
              189,
              steps.length <= 4 ? 62 : 55 - (Math.ceil(steps.length / 4) - 1) * 12 + i * 24 + 5,
              (steps.length > 4 ? `${i + 1}. ` : '') + steps.slice(i * 4, i * 4 + 4).join(' '),
              18,
            ),
          ),
        'Rutnät och pilar. Läs en rad i taget.',
      );
    return q(
      `Börja vid pricken. Gå en ruta per pil.${steps.length > 4 ? ' Läs en rad i taget uppifrån.' : ''} Kryssa sista rutan.`,
      draw(false),
      draw(true),
    );
  });
  space('scale', 'Förstoring', 3, ({ p, int }) => {
    const w = int(p >= 4 ? 2 : 1, p === 2 ? 3 : 4),
      h = int(p === 5 ? 2 : 1, 3);
    const draw = (answer) =>
      svg(
        260,
        110,
        rect(18, 53 - h * 7, w * 14, h * 14) +
          repeat(w - 1, (i) => path(`M${18 + (i + 1) * 14} ${53 - h * 7}v${h * 14}`)) +
          repeat(h - 1, (i) => path(`M18 ${53 - h * 7 + (i + 1) * 14}h${w * 14}`)) +
          label(94, 59, '→', 22) +
          `<g stroke="#8895a4" stroke-width="1">${repeat(9, (i) => path(`M${120 + i * 14} 13v84`)) + repeat(7, (i) => path(`M120 ${13 + i * 14}h112`))}</g>` +
          (answer ? `<g stroke-width="3">${rect(120, 13, w * 28, h * 28)}</g>` : ''),
        'Rektangel och ett rutnät',
      );
    return q(
      'Rita rektangeln i rutnätet till höger. Gör den dubbelt så bred och dubbelt så hög.',
      draw(false),
      draw(true),
      `${2 * w} rutor bred, ${2 * h} rutor hög.`,
    );
  });
  for (const area of [false, true]) {
    space(area ? 'area' : 'perimeter', area ? 'Area' : 'Omkrets', 4, ({ p, int }) => {
      const w = int(2, p === 3 ? 5 : p === 4 ? 7 : 10),
        h = int(1, p === 3 ? 4 : 6),
        s = 84 / Math.max(w, h);
      const fig = svg(
        260,
        116,
        rect(130 - (w * s) / 2, 45 - (h * s) / 2, w * s, h * s) +
          (p === 3
            ? `<g stroke-width="0.8">${repeat(w - 1, (i) => path(`M${130 + (i + 1 - w / 2) * s} ${45 - (h * s) / 2}v${h * s}`)) + repeat(h - 1, (i) => path(`M${130 - (w * s) / 2} ${45 + (i + 1 - h / 2) * s}h${w * s}`))}</g>`
            : '') +
          label(130, 108, w + ' cm') +
          label(130 - (w * s) / 2 - 32, 51, h + ' cm'),
        'Rektangel med mått',
      );
      return q(
        `Uppskatta ${area ? 'arean i cm²' : 'omkretsen i cm'}. Räkna sedan ut den med måtten i bilden.`,
        fig + (p === 3 ? text(area ? 'Räkna rutorna.' : 'Lägg ihop de fyra sidlängderna.') : '') + line,
        area ? `${w * h} cm²` : `${2 * (w + h)} cm`,
        area ? `${w} × ${h}` : `${w} + ${h} + ${w} + ${h}`,
      );
    });
  }
  space('angle', 'Vinklar', 4, ({ pick, p }) => {
    const deg = pick(
      p === 3 ? [45, 60, 90, 120, 135] : p === 4 ? [30, 75, 90, 105, 150] : [60, 80, 90, 100, 120],
    );
    const turn = pick(p === 3 ? [0, 45, 90] : p === 4 ? [30, 60, 105, 180] : [15, 65, 125, 225, 250]);
    const fig = svg(
      260,
      130,
      `<g transform="rotate(${turn} 130 65)">${path('M130 65h61')}<path d="M130 65h61" transform="rotate(-${deg} 130 65)"/></g>`,
      'Två strålar möts i en vinkel',
    );
    return q(
      p === 3 ? 'Spetsig, rät eller trubbig? Prova med ett pappershörn.' : 'Spetsig, rät eller trubbig?',
      fig + line,
      deg === 90 ? 'Rät' : deg < 90 ? 'Spetsig' : 'Trubbig',
      'Jämför med hörnet på ett papper.',
    );
  });
  space('coords', 'Koordinater', 4, ({ int, p }) => {
    const x = int(p > 3 ? 0 : 1, 5),
      y = int(p > 3 ? 0 : 1, 5);
    const draw = (show) =>
      svg(
        260,
        136,
        repeat(
          6,
          (i) =>
            path(`M80 ${110 - i * 20}h100M${80 + i * 20} 10v100`) +
            label(80 + i * 20, 129, i, 14) +
            (i ? label(67, 115 - i * 20, i, 14) : ''),
        ) + (show ? dot(80 + x * 20, 110 - y * 20, 5) : ''),
        'Koordinatsystem från noll till fem',
      );
    if (p === 5)
      return q(
        'Skriv punktens koordinater som (x, y).',
        draw(true) + line,
        `(${x}, ${y})`,
        'Läs först längs den vågräta axeln.',
      );
    return q(
      `Markera (${x}, ${y}).` + (p === 3 ? ' Börja vid noll. Gå först åt höger och sedan uppåt.' : ''),
      draw(false),
      draw(true),
    );
  });
  alg('series', 'Jämför tre summor', 2, ({ p, int }) => {
    const x = int(1, [5, 5, 10, 15, 25, 40][p]),
      y = int(3, p === 1 ? 5 : 15);
    return q(
      'Räkna ut alla tre. Vad händer med summan från rad till rad?',
      repeat(3, (i) => eq(`${x + i} + ${y - i} = ${b}`)),
      `Alltid ${x + y}`,
      'Den ena termen ökar med ett och den andra minskar med ett.',
    );
  });
})();
