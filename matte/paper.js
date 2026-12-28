'use strict';
// Bildmåtten bygger på ritade skalor och rutor, oberoende av skrivarens förstoring.
Matte.paper = (() => {
  const { question, text, line, svg, repeat, rect, dot, label, path, num } = Matte;

  function grid(w, h, start = false) {
    const s = 16;
    const lines =
      repeat(w + 1, (i) => path(`M${4 + i * s} 4v${h * s}`)) +
      repeat(h + 1, (i) => path(`M4 ${4 + i * s}h${w * s}`));
    return svg(
      w * s + 8,
      h * s + 8,
      `<g stroke="#8895a4" stroke-width="1">${lines}</g>` + (start ? dot(4, 4 + h * s, 3.8) : ''),
      start ? 'Rutnät med startpunkt nere till vänster' : 'Rutnät att rita i',
    );
  }

  // Ett steg på den tryckta skalan. De längsta tiderna väljs som hela eller halva minuter.
  const scales = {
    length: ['cm', 'mm', 10, 'Hur lång är remsan?', 'Vilken remsa är längst?'],
    mass: ['g', 'kg', 0.001, 'Vad visar vågen?', 'Vilket paket väger mest?'],
    volume: ['dl', 'ml', 100, 'Hur mycket är det i kärlet?', 'Vilket kärl innehåller mest?'],
    time: ['s', 'min', 1 / 60, 'Hur lång tid tog loppet?', 'Vilket lopp tog längst tid?'],
    surface: ['cm²', 'mm²', 100, 'Hur stor är ytan?', 'Vilken yta är störst?'],
  };
  function instrument(kind, tick, step, unit, name) {
    const x = 30 + tick * 12;
    const ticks = repeat(21, (i) => {
      const px = 30 + i * 12;
      return path(`M${px} 30v${i % 5 ? 7 : 12}`) + (i % 5 ? '' : label(px, 57, i * step, 14));
    });
    let mark;
    if (kind === 'length') mark = rect(30, 7, tick * 12, 16, '#bfd2df');
    else if (kind === 'volume') mark = rect(30, 6, 240, 20) + rect(30, 6, tick * 12, 20, '#a3c2d5');
    else mark = `<path d="M${x} 28l-6 -10h12Z" fill="currentColor"/>` + path(`M${x} 4v15`);
    return label(11, 24, name, 16) + mark + path('M30 30h240') + ticks + label(292, 40, unit, 14);
  }

  function measure(kind, pair, { int, level, grade }, practical) {
    const [unit, next, factor, single, compare] = scales[kind];
    const convert = !pair && level === 2 && grade >= 4;
    const step = {
      length: level === 2 ? 2 : 1,
      mass: level === 2 ? 50 : 10,
      volume: 1,
      time: convert ? 10 : level ? 5 : 1,
    }[kind];
    const drawings = [],
      values = [];
    for (const name of pair ? ['A', 'B'] : ['']) {
      if (kind === 'surface') {
        const height = int(2, 4 + level),
          width = int(3, 7 + level);
        const w = height * width === values[0] ? width + 1 : width;
        values.push(w * height);
        drawings.push(
          `<g transform="translate(${(176 - w * 16) / 2} 6)">` +
            repeat(height, (j) => repeat(w, (i) => rect(16 * i, 16 * j, 16, 16))) +
            label(8 * w, height * 16 + 19, name) +
            '</g>',
        );
      } else {
        const tick = kind === 'time' && convert ? int(1, 6) * 3 : int(2, [10, 15, 19][level]);
        const t = tick * step === values[0] ? tick + 1 : tick;
        values.push(t * step);
        drawings.push(instrument(kind, t, step, unit, name));
      }
    }
    const area = kind === 'surface';
    const drawing = svg(
      area ? (pair ? 352 : 176) : 306,
      area ? 130 : pair ? 132 : 65,
      drawings
        .map((g, i) => `<g transform="translate(${area ? 176 * i : 0} ${area ? 0 : 67 * i})">${g}</g>`)
        .join(''),
      area ? 'Yta i kvadratrutor' : 'Graderad skala i ' + unit,
    );
    const [a, b] = values;
    const hint = area ? 'Varje ruta är 1 cm².' : 'Läs av skalan.';
    const help = area ? 'Multiplicera antal rader med antal rutor i en rad.' : `Ett steg är ${step} ${unit}.`;
    if (pair) {
      const diff = Math.abs(a - b);
      const description = {
        length: 'är längst',
        mass: 'väger mest',
        volume: 'innehåller mest',
        time: 'tog längst tid',
        surface: 'är störst',
      }[kind];
      return {
        ...question(
          compare,
          text(
            `Gissa först. ${hint} ${level ? 'Hur stor är skillnaden mellan A och B?' : 'Skriv båda måtten.'}`,
          ) +
            drawing +
            line,
          `${a > b ? 'A' : 'B'} ${description}. A = ${a} ${unit}, B = ${b} ${unit}.`,
          `${help} Skillnaden är ${diff} ${unit}.`,
        ),
        practical,
      };
    }
    const conversion =
      factor < 1 ? `${Math.round(1 / factor)} ${unit} = 1 ${next}.` : `1 ${unit} = ${factor} ${next}.`;
    return {
      ...question(
        single,
        text(
          `Gissa först. ${hint} ${convert ? 'Svara också i ' + next + '.' : level ? 'Hur nära var din gissning?' : 'Jämför med din gissning.'}`,
        ) +
          drawing +
          text('Gissning ______   Mått ______') +
          (convert ? line : ''),
        `${a} ${unit}` + (convert ? ` = ${num(+(a * factor).toFixed(4))} ${next}` : ''),
        help + (convert ? ' ' + conversion : ''),
      ),
      practical,
    };
  }

  // Båda typerna av äldre längdmått har en referens på samma bild som sträckan.
  function oldUnit(fathom, { int, level }, practical) {
    const unit = fathom ? 'famn' : 'spann',
      plural = fathom ? 'famnar' : 'spann';
    const n = int(2, level + 5),
      cm = fathom ? int(12, 16) * 10 : n > 5 ? 10 : int(1, 2) * 10;
    const def = fathom
      ? 'En famn går mellan fingertopparna på utsträckta armar.'
      : 'Ett litet spann går från tumme till pekfinger när du spretar.';
    const s = 238 / n;
    return {
      ...question(
        `Hur många ${plural} lång är den nedre raden?`,
        text(def) +
          svg(
            264,
            70,
            rect(13, 4, s, 21, '#c5d6e0') +
              label(13 + s + 44, 20, '1 ' + unit, 15) +
              repeat(n, (i) => rect(13 + s * i, 40, s, 21)),
            'Ett mått och en sträcka att mäta',
          ) +
          text(
            level
              ? `Räkna även i cm om varje ${unit} är ${cm} cm.`
              : `Har alla människor lika långa ${plural}?`,
          ) +
          line,
        `${n} ${plural}` + (level ? ` = ${n * cm} cm` : ''),
        level
          ? `${n} × ${cm} cm. Kroppsmått varierar mellan personer.`
          : 'Nej. Kroppsmått varierar mellan personer.',
      ),
      practical,
    };
  }

  // Halvcirkeln börjar åt höger. Klockans skala börjar uppåt och går medurs.
  function degrees(clock) {
    const [x, y, r] = clock ? [100, 66, 61] : [125, 112, 92];
    return `<g stroke-width="0.9">${repeat(clock ? 72 : 37, (i) => {
      const a = (i * 5 * Math.PI) / 180;
      const pos = (distance) =>
        clock
          ? [x + distance * Math.sin(a), y - distance * Math.cos(a)]
          : [x + distance * Math.cos(a), y - distance * Math.sin(a)];
      const line = path(`M${pos(r).join(' ')}L${pos(r - (i % 6 ? 4 : 9)).join(' ')}`);
      if (i % 6 || clock) return line;
      const [u, v] = pos(r + 13);
      return line + label(u, v + 5, i * 5, 13);
    })}</g>`;
  }

  function bars(labels, n) {
    const size = Math.min(24, 222 / n);
    return svg(
      300,
      66,
      labels
        .map(
          (s, i) =>
            label(33, 22 + 32 * i, s, 15) + repeat(n, (j) => rect(71 + j * size, 4 + i * 32, size, 25)),
        )
        .join(''),
      'Två rader för staplar',
    );
  }

  function observations({ level, int, shuffle }, words) {
    const labels = words ? ['Korta', 'Långa'] : ['Udda', 'Jämna'];
    const n = (words ? [6, 8, 12] : [6, 10, 15])[level];
    const data = words
      ? shuffle([
          'is',
          'boll',
          'äpple',
          'mus',
          'hund',
          'skola',
          'kanin',
          'matta',
          'bord',
          'penna',
          'sol',
          'banan',
          'båt',
          'tak',
          'fågel',
          'björn',
        ]).slice(0, n)
      : Array.from({ length: n }, () => int(1, 6));
    const a = data.filter((x) => (words ? x.length <= 4 : x % 2 === 1)).length;
    const noun = words ? 'ord' : 'tal';
    const winner =
      a * 2 === n ? 'Lika många.' : 'Flest ' + labels[a * 2 > n ? 0 : 1].toLowerCase() + ' ' + noun + '.';
    return {
      ...question(
        words
          ? `Sortera ${n} ord. Korta ord har högst fyra bokstäver.`
          : `Sortera de ${n} kasten i udda och jämna tal.`,
        text(data.join(' · ')) +
          text(
            `Fyll en ruta per ${words ? 'ord' : 'kast'}. Börja till vänster. Blir en rad längre? Vilken i så fall?`,
          ) +
          bars(labels, n),
        `${labels[0]} · ${a}. ${labels[1]} · ${n - a}.`,
        `${winner} Antalen ska bli ${n} tillsammans.`,
      ),
      tool: { kind: 'chart', labels, n },
    };
  }

  function risk({ int, level }, rule) {
    const a = int(1, 3),
      b = int(a + 1, 5),
      first = rule || int(0, 1);
    const left = first ? a : b,
      right = first ? b : a;
    const n = (rule ? [18, 36, 72] : [12, 30, 60])[level];
    const rolls = () => Array.from({ length: 5 + level }, () => int(1, 6));
    const A = rolls(),
      B = rolls();
    const losses = (values, max) => values.filter((v) => v <= max).length;
    const countA = losses(A, left),
      countB = losses(B, right);
    const result = rule ? 'Nej, lägre risk i A är ingen garanti.' : 'Spel ' + (left > right ? 'A' : 'B');
    return {
      ...question(
        rule
          ? 'Nora gör lika många kast i A och B. Blir det alltid färre förluster i A?'
          : 'I vilket spel är risken att förlora störst vid ett kast?',
        text(
          `Med en vanlig tärning förlorar du på högst ${left} i A och högst ${right} i B. Ringa in förlusterna i varje rad.`,
        ) +
          text(`A　${A.join(' · ')}`) +
          text(`B　${B.join(' · ')}`) +
          line,
        result,
        `Risken är ${left}/6 i A och ${right}/6 i B. Här blev antalet förluster ${countA} i A och ${countB} i B. ${rule ? 'Båda kan t.ex. få bara ettor.' : 'En kort serie kan ge en annan ordning.'}`,
      ),
      tool: { kind: 'dice', left, right, n },
    };
  }
  return { grid, measure, oldUnit, degrees, observations, risk };
})();
