'use strict';
(() => {
  const { register, question: q, gap: b, eq, line, text, svg, label, repeat, dot, path, rect } = Matte;
  const alg = register(2),
    space = register(3);
  const max = [3, 5, 9, 12, 25, 50];
  const shapes = ['cirkel', 'triangel', 'kvadrat', 'rektangel'];
  function shape(k, x, y, s = 12) {
    return [
      dot(x, y, s, '#d3ebe6'),
      `<path d="M${x} ${y - s}l${s} ${2 * s}h-${s * 2}Z" fill="#ffe2a3"/>`,
      rect(x - s, y - s, 2 * s, 2 * s, '#e1e2fa'),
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
    const pic = svg(
      260,
      62,
      repeat(6, (i) => shape(seq[i % seq.length], 19 + i * 36, 30, 11)) + label(236, 37, '?', 21),
      'Ett upprepat mönster',
    );
    return q('Rita nästa figur.', pic + line, shapes[a], 'Hitta den del som upprepas.');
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
        'Fortsätt med lika stora steg.',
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
        'Gör båda sidor lika.',
        eq(k ? `${a} + ${c} = ${k} + ${b}` : `${a + c} = ${a} + ${b}`),
        k ? a + c - k : c,
        `Båda sidor ska vara ${a + c}.`,
      );
    },
    true,
  );
  alg('truth', 'Sant eller falskt', 1, ({ p, int, pick }) => {
    const a = int(1, max[p]),
      c = int(1, max[p]),
      r = a + c + pick([-1, 0, 0, 1]);
    return q(
      'Ringa in rätt ord.',
      eq(`${r} = ${a} + ${c}`) + text('Sant　　　Falskt'),
      r === a + c ? 'Sant' : 'Falskt',
      `${a} + ${c} = ${a + c}`,
    );
  });
  alg('pyramid', 'Talpyramider', 1, ({ p, int }) => {
    const rows = p < 2 ? 2 : 3;
    const ns = Array.from({ length: rows }, () => int(1, Math.min(16, max[p])));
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
      'Addera de två talen under varje ruta.',
      fig,
      rows === 2 ? l : `${l} och ${r}. Överst ${l + r}.`,
      'Börja nerifrån.',
    );
  });
  alg('symbol', 'Symboler', 2, ({ p, int }) => {
    const a = int(1, max[p]),
      c = int(1, max[p]);
    return q(
      p >= 3 ? 'Vad är figurerna värda?' : 'Vad är cirkeln värd?',
      eq(`○ + ○ = ${a * 2}`) + (p >= 3 ? eq(`○ + △ = ${a + c}`) + line : eq(`○ = ${b}`)),
      p >= 3 ? `○ = ${a}, △ = ${c}` : a,
      'Två lika stora delar. Börja med hälften.',
    );
  });
  alg('equation', 'Ekvationer', 4, ({ p, int, pick }) => {
    const x = int(1, max[p]),
      a = int(2, 10),
      mult = p > 3 && pick([true, false]);
    return q(
      'Vilket tal är x?',
      eq(mult ? `${a} × x = ${a * x}` : `x + ${a} = ${a + x}`) + eq(`x = ${b}`),
      `x = ${x}`,
      mult ? `Dela ${a * x} med ${a}.` : `Ta bort ${a} från ${x + a}.`,
    );
  });
  space('forms', 'Geometriska former', 1, ({ pick, shuffle, p }) => {
    const target = pick([0, 1, 2]);
    const ns = shuffle([0, 1, 2, target, p === 0 ? target : pick([0, 1, 2])]);
    const pic = svg(
      260,
      82,
      ns.map((k, i) => shape(k, 30 + i * 50, 30, 15) + label(30 + i * 50, 72, i + 1)).join(''),
      'Fem numrerade figurer',
    );
    return q(
      `Ringa in alla ${['cirklar', 'trianglar', 'kvadrater'][target]}.`,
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
    const w = p < 2 ? 3 : 4,
      n = p === 0 ? 3 : 4,
      s = 24;
    const cells = shuffle(Array.from({ length: w * n }, (_, i) => i))
      .slice(0, p === 0 ? int(2, 3) : int(3, 6))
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
    return q('Färglägg spegelbilden.', draw(false), draw(true));
  });
  space('robot', 'Robotens väg', 1, ({ p, int, shuffle }) => {
    const size = p <= 1 ? 3 : 5,
      x = int(0, size - 2),
      y = int(1, size - 1);
    const dx = int(1, size - 1 - x),
      dy = int(1, y);
    const steps = shuffle([...Array(dx).fill('→'), ...Array(dy).fill('↑')]);
    const back = p >= 2 && dx + dy > 2;
    if (back) steps.push('←', '↓');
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
            label(185, steps.length <= 4 ? 62 : 42 + 30 * i, steps.slice(i * 4, i * 4 + 4).join(' '), 20),
          ),
        'Rutnät och pilar. Läs en rad i taget.',
      );
    return q('Börja vid pricken. Gå en ruta per pil. Kryssa målet.', draw(false), draw(true));
  });
  space('scale', 'Förstoring', 3, ({ p, int }) => {
    const w = int(1, p === 2 ? 3 : 4),
      h = int(1, 3);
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
      'Rita dubbelt så brett och dubbelt så högt.',
      draw(false),
      draw(true),
      `${2 * w} rutor bred, ${2 * h} rutor hög.`,
    );
  });
  for (const area of [false, true]) {
    space(area ? 'area' : 'perimeter', area ? 'Area' : 'Omkrets', 4, ({ p, int }) => {
      const w = int(2, p === 3 ? 5 : 9),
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
        `Vad är ${area ? 'arean' : 'omkretsen'}?`,
        fig + (p === 3 ? text(area ? 'Räkna rutorna.' : 'Lägg ihop alla fyra sidor.') : '') + line,
        area ? `${w * h} cm²` : `${2 * (w + h)} cm`,
        area ? `${w} × ${h}` : `${w} + ${h} + ${w} + ${h}`,
      );
    });
  }
  space('angle', 'Vinklar', 4, ({ pick }) => {
    const deg = pick([30, 45, 60, 90, 120, 135, 150]);
    const fig = svg(
      260,
      90,
      path('M118 79h85') +
        `<path d="M118 79h70" transform="rotate(-${deg} 118 79)"/>` +
        (deg === 90 ? path('M118 64h15v15') : ''),
      'Två strålar möts i en vinkel',
    );
    return q(
      'Spetsig, rät eller trubbig?',
      fig + line,
      deg === 90 ? 'Rät' : deg < 90 ? 'Spetsig' : 'Trubbig',
      'Jämför med hörnet på ett papper.',
    );
  });
  space('coords', 'Koordinater', 4, ({ int }) => {
    const x = int(1, 5),
      y = int(1, 5);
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
    return q(`Markera (${x}, ${y}). Gå åt höger och sedan uppåt från noll.`, draw(false), draw(true));
  });
  alg('series', 'Samma summa', 2, ({ p, int }) => {
    const x = int(1, p === 1 ? 5 : 15),
      y = int(3, p === 1 ? 5 : 15);
    return q(
      'Hitta mönstret. Vad händer med summan?',
      repeat(3, (i) => eq(`${x + i} + ${y - i} = ${b}`)),
      `Alltid ${x + y}`,
      'Den ena termen ökar med ett och den andra minskar med ett.',
    );
  });
})();
