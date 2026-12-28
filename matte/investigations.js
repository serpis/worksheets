'use strict';
// Praktiska uppgifter, öppna frågor och fördjupning för de två stadierna.
// Alla elevkort ska gå att ta med på papper. För digitala moment anger
// tool vilket frivilligt redskap som hör till uppgiften.
(() => {
  const { register, question: q, line, text, eq, num, svg, label, repeat, dot, path, rect } = Matte;
  const { grid, measure: readScale, oldUnit, degrees, observations, risk } = Matte.paper;
  const add =
    (group) =>
    (id, name, first, make, keywords = '') => {
      const type = register(group)(id, name, first, make);
      Object.assign(type, { investigation: true, keywords });
    };
  const number = add(0),
    calc = add(1),
    algebra = add(2),
    geometry = add(3),
    measure = add(4),
    data = add(5);
  const tool = (task, kind, config = {}) => ({ ...task, tool: { kind, ...config } });
  const names = ['Lo', 'Ali', 'Mio', 'Kim', 'Isa', 'Sam', 'Liv', 'Noa'];
  const drawGrid = (w, h, s, ink = '') => {
    const lines =
      repeat(w + 1, (i) => path(`M${i * s} 0v${h * s}`)) + repeat(h + 1, (i) => path(`M0 ${i * s}h${w * s}`));
    return `<g stroke="#8794a8" stroke-width="0.85">${lines}</g>${ink}`;
  };
  const board = (w, h, s, ink) =>
    svg(
      w * s + 8,
      h * s + 8,
      `<g transform="translate(4 4)">${drawGrid(w, h, s, ink)}</g>`,
      'Rutnät att rita i',
    );

  number(
    'queue',
    'Plats i kön',
    1,
    ({ level, shuffle, int }) => {
      const row = shuffle(names).slice(0, 4 + level),
        i = int(1, row.length - 1);
      const ordinal = ['första', 'andra', 'tredje', 'fjärde', 'femte', 'sjätte'][i];
      return q(
        `Vem står på ${ordinal} plats${level === 2 ? ' bakifrån' : ' i kön'}?`,
        text(`${row[0]} står först.`) + text(row.join(' · ')) + line,
        row[level === 2 ? row.length - 1 - i : i],
        level === 2 ? 'Börja räkna från höger.' : 'Räkna från vänster.',
      );
    },
    'ordningstal',
  );

  number(
    'numerals',
    'Läs tal från förr',
    3,
    ({ int, level, grade }) => {
      // Förenklade egyptiska hieroglyfer. Endast additiva exempel i båda systemen.
      const tens = int(1, level + 1),
        ones = int(1, 3) + ((level > 0 || grade >= 4) && int(0, 1) ? 5 : 0);
      const n = tens * 10 + ones;
      const egypt =
        repeat(tens, (i) => path(`M${98 + i * 17} 31v-12a6 6 0 0 1 12 0v12`)) +
        repeat(ones, (i) => path(`M${99 + tens * 17 + i * 8} 31V13`));
      const roman = 'X'.repeat(tens) + (ones >= 5 ? 'V' : '') + 'I'.repeat(ones % 5);
      return q(
        'Båda raderna visar samma tal. Skriv det med dagens siffror.',
        svg(
          260,
          72,
          label(43, 27, 'Egypten') + egypt + label(43, 61, 'Rom') + label(151, 61, roman, 21),
          'Samma tal i två äldre skrivsätt',
        ) +
          text(
            'Både ∩ och X betyder tio. V är fem. Varje streck eller I är ett. Hur visar vi tiotal i dag?',
          ) +
          line,
        n,
        `Egypten och Rom hade egna tecken för tio. I dag visar platsen att siffran ${tens} står för ${tens * 10}.`,
      );
    },
    'historia talsystem romerska egyptiska kulturer',
  );

  number('fractionLine', 'Bråk mellan heltal', 3, ({ int, level, pick }) => {
    const d = pick(
        [
          [2, 4],
          [3, 4],
          [5, 6],
        ][level],
      ),
      a = int(1, d - 1) + (level ? d : 0);
    const unit = ['', '', 'halv', 'tredje', 'fjärde', 'femte', 'sjätte'][d];
    const name =
      d === 2
        ? a === 1
          ? 'en halv'
          : a + ' halvor'
        : (a === 1 ? 'en ' : a + ' ') + unit + 'del' + (a === 1 ? '' : 'ar');
    return q(
      'Läs bråket högt. Fyll i närmaste heltal på båda sidor om bråket.',
      svg(
        260,
        82,
        path('M10 40H250') +
          repeat(d * 2 + 1, (i) => path(`M${10 + (120 * i) / d} 33v14`)) +
          repeat(3, (i) => label(10 + 120 * i, 69, i)) +
          dot(10 + (a * 120) / d, 40, 5),
        'En markerad punkt på tallinjen',
      ) + eq(`___ &lt; ${a}/${d} &lt; ___`),
      `${name}, mellan ${Math.floor(a / d)} och ${Math.floor(a / d) + 1}`,
      `En hel är ${d} lika stora steg.`,
    );
  });

  calc(
    'kitchen',
    'Anpassa receptet',
    2,
    ({ level, grade, int }) => {
      const den = level === 0 ? 2 : level === 1 ? 4 : grade < 4 ? 3 : 4,
        a = level === 2 && grade >= 4 ? 3 : 1;
      const batches = int(2, grade < 4 ? 4 : 6);
      const part =
        den === 2 ? 'hälften' : a === 3 ? 'tre fjärdedelar' : den === 3 ? 'en tredjedel' : 'en fjärdedel';
      return q(
        'Hur många dl mjöl behövs?',
        text(`Till en hel sats bröd går det åt ${batches * den} dl mjöl. Du bakar ${part} av en sats.`) +
          line,
        `${batches * a} dl`,
        `${batches * den} ÷ ${den} = ${batches}.${a > 1 ? ' Ta tre sådana delar.' : ''}`,
      );
    },
    'bråk recept vardagsproblem',
  );

  calc(
    'checkCalc',
    'Överslag och exakt svar',
    3,
    ({ level, int }) => {
      const a = int(12, 39 + 30 * level),
        b = int(11, a - 1),
        sign = level === 1 ? '−' : '+';
      const estimate = (Math.round(a / 10) + (sign === '+' ? 1 : -1) * Math.round(b / 10)) * 10;
      return tool(
        q(
          'Avrunda båda talen till närmaste tiotal och räkna på ett ungefär.',
          eq(`${a} ${sign} ${b}`) +
            text('Överslag ______') +
            text('Räkna ut det exakta svaret. Jämför med överslaget.') +
            line,
          sign === '+' ? a + b : a - b,
          `Avrunda båda talen först. Då får du ungefär ${estimate}.`,
        ),
        'calculator',
      );
    },
    'digitala verktyg miniräknare överslag',
  );

  calc(
    'plausible',
    'Är vikten rimlig?',
    2,
    ({ int, level, pick }) => {
      const k = int(2, level + 4),
        a = pick([5, 10, level === 0 ? 5 : 20]),
        total = k * a;
      const guess = pick([total, total * 10]);
      return q(
        'Verkar gissningen rimlig? Förklara.',
        text(
          `En påse väger ${a} g. Lo gissar att ${k} likadana påsar väger ungefär ${guess} g tillsammans.`,
        ) + line,
        `${total === guess ? 'Ja' : 'Nej'}, ${total} g`,
        `Lägg ihop ${a} g ${k} gånger. Jämför med ${guess} g.`,
      );
    },
    'rimlighet uppskatta',
  );

  number(
    'splitDecimal',
    'Dela upp ett decimaltal',
    4,
    ({ int, level, grade }) => {
      const a = int(1, [9, 59, 99][level]),
        b = level === 2 ? 0 : int(1, 9),
        c = level || grade > 4 ? int(1, 9) : 0;
      const value = num((a * 100 + 10 * b + c) / 100);
      return q(
        'Dela upp talet i talsorter.',
        eq(value) +
          text(
            level === 0
              ? 'Skriv en summa med en term per siffra.'
              : 'Skriv en summa med en term för varje siffra som inte är noll.',
          ) +
          line,
        [Math.floor(a / 10) * 10, a % 10, b / 10, c / 100].filter(Boolean).map(num).join(' + '),
        'Första platsen efter kommat visar tiondelar. Nästa visar hundradelar.',
      );
    },
    'positionssystemet platsvärde decimaler',
  );

  number(
    'negativeParts',
    'Addera från ett negativt tal',
    6,
    ({ int, level }) => {
      const a = int(1, 5 + level * 3),
        b = level ? int(1, 9) : 5,
        step = int(1, 3);
      const distance = 10 * (a + step) + b;
      return q(
        'Vilket tal ska stå i luckan?',
        eq(`−${num(a + b / 10)} + ___ = ${step}`) +
          text(
            level === 0
              ? 'Gå först till noll och sedan vidare. Visa båda stegen.'
              : level === 1
                ? 'Dela upp hoppet i två steg via noll.'
                : 'Visa stegen till och från noll. Kontrollera med subtraktion.',
          ) +
          line,
        num(distance / 10),
        `Till noll är det ${num(a + b / 10)}. Lägg till ${step}.`,
      );
    },
    'negativa rationella tal decimaler',
  );

  number(
    'percentLink',
    'Bråk, decimaltal och procent',
    5,
    ({ level, int, pick }) => {
      const d = pick(
          [
            [2, 4],
            [5, 10],
            [20, 25],
          ][level],
        ),
        n = int(1, d - 1),
        price = 100 / d;
      return q(
        'Hur stor andel av lotterna ger vinst? Svara med bråk, decimaltal och procent.',
        text(`${n === 1 ? 'En' : n} av ${d} lotter ger vinst.`) +
          (level === 0 ? text('Hur många av 100 är lika stor andel?') : '') +
          line +
          line,
        `${n}/${d} = ${num(n / d)} = ${price * n} %`,
        `Multiplicera täljare och nämnare med ${price}.`,
      );
    },
    'bråk procent decimalform proportioner',
  );

  calc(
    'pieces',
    'Addera bråk',
    5,
    ({ int, level, pick }) => {
      const d = pick(
        [
          [4, 6],
          [8, 10],
          [6, 12],
        ][level],
      );
      const e = level ? d / 2 : d,
        a = int(1, d - 1),
        b = int(1, e - 1),
        sum = a + (b * d) / e;
      return q(
        'Addera bråken. Visa hur du räknar.',
        eq(`${a}/${d} + ${b}/${e}`) +
          text(
            level === 0
              ? 'Delarna är lika stora. Addera täljarna.'
              : 'Skriv bråken med samma nämnare. Är summan mindre än, lika med eller större än 1?',
          ) +
          line,
        `${sum}/${d}${level ? (sum > d ? ' > 1' : sum === d ? ' = 1' : ' < 1') : ''}`,
        `${a}/${d} + ${(b * d) / e}/${d}. Godta likvärdiga bråk.`,
      );
    },
    'bråkräkning addition',
  );

  calc(
    'trip',
    'Räkna med kilometer',
    4,
    ({ int, level, grade }) => {
      const unit = grade >= 5 && level ? 100 : 10,
        a = int(2, 6) * unit + int(1, unit - 1),
        b = int(1, unit - 1);
      const diff = level === 1,
        answer = diff ? a - b : a + b;
      return q(
        diff ? 'Hur långt är det kvar? Visa din beräkning.' : 'Hur långt går du totalt? Visa din beräkning.',
        text(
          diff
            ? `Du har gått ${num(b / unit)} km på en led som är ${num(a / unit)} km lång.`
            : `Du går ${num(a / unit)} km före lunch och ${num(b / unit)} km efter lunch.`,
        ) +
          (level === 2 ? text('Svara också i meter.') : '') +
          line,
        `${num(answer / unit)} km${level === 2 ? ' = ' + answer * (1000 / unit) + ' m' : ''}`,
        'Skriv kommatecknen under varandra.',
      );
    },
    'decimaler enhetsbyte längd',
  );

  calc(
    'decimalCheck',
    'Uppskatta volym med bråk',
    5,
    ({ int, level, pick }) => {
      const d = level ? 4 : 2,
        a = level === 2 ? 3 : 1,
        whole = int(1, 5) * d;
      const amount = whole * 10 + pick([-4, -2, 2, 4]),
        result = (amount * a) / (10 * d);
      return tool(
        q(
          'Avrunda dunkens volym till hela liter och gör ett överslag. Räkna sedan exakt.',
          text(
            `Du fyller ${a}/${d} av en dunk som rymmer ${num(amount / 10)} liter. Hur många liter blir det? Varför är svaret rimligt?`,
          ) + line,
          `${num(result)} liter`,
          `Avrunda till ${whole} liter. Då blir delen ${(whole * a) / d} liter. Dela det exakta talet med ${d}${a > 1 ? ' och multiplicera med ' + a : ''}.`,
        ),
        'calculator',
      );
    },
    'bråk decimaler digitala verktyg miniräknare rimlighet',
  );

  algebra(
    'ownPattern',
    'Mitt eget mönster',
    1,
    ({ shuffle, level }) => {
      const symbols = shuffle(['○', '△', '□', '☆']),
        [a, b, c] = symbols,
        block = [a + b, a + b + c, a + a + b + c][level];
      return q(
        'Skapa ett mönster. Berätta hur det upprepas.',
        text(
          `Börja med ${a}. Använd också ${b}${level ? ' och ' + c : ''}.${level === 2 ? ' Upprepa en form två gånger i följd.' : ''} Rita tre likadana grupper.`,
        ) +
          line +
          line,
        `Till exempel ${block.repeat(3)}`,
        'Be barnet peka ut den del som upprepas. Andra regler kan också fungera.',
      );
    },
    'geometriska mönster',
  );

  algebra(
    'arrows',
    'Visa vägen med pilar',
    2,
    ({ int, level }) => {
      const w = int(2, 4 + level),
        h = int(1, 2 + level),
        s = 21;
      const grid = board(
        7,
        5,
        s,
        dot(0.5 * s, 4.5 * s, 5) + label((w + 0.5) * s, (4.5 - h) * s + 5, '×', 20),
      );
      return q(
        'Rita pilar från pricken till krysset. Testa vägen.',
        text(
          'Varje pil visar en ruta åt höger eller uppåt. ' +
            ['Gå först alla steg åt höger.', 'Förklara varje steg.', 'Visa två olika vägar.'][level],
        ) +
          grid +
          line,
        'Exempel ' + '→'.repeat(w) + '↑'.repeat(h),
        level === 2
          ? 'En annan väg är ' + '↑'.repeat(h) + '→'.repeat(w) + '.'
          : 'Låt någon annan följa pilarna. Går det att tolka dem på olika sätt?',
      );
    },
    'programmering instruktioner algoritm',
  );

  algebra(
    'model',
    'Skriv en ekvation om kulorna',
    5,
    ({ int, level }) => {
      const n = int(2, level + 4),
        x = int(2, 8 + level * 4),
        extra = level ? int(1, 8) : 0;
      const total = n * x + extra;
      return q(
        'Låt x vara antalet kulor i en påse. Skriv och lös en ekvation.',
        text(
          `Det finns ${n} påsar med lika många kulor i varje.${extra ? ` Dessutom finns ${extra} ${extra === 1 ? 'lös kula' : 'lösa kulor'}.` : ''} Totalt finns ${total} kulor.`,
        ) +
          line +
          line,
        `${n}x${extra ? ' + ' + extra : ''} = ${total}, x = ${x}`,
        `${extra === 1 ? 'Ta bort den lösa kulan. ' : extra ? 'Ta bort de lösa kulorna. ' : ''}Dela ${n * x} lika på ${n} påsar.`,
      );
    },
    'ekvationer algebra obekant',
  );

  algebra(
    'variable',
    'Skriv priset med en variabel',
    5,
    ({ int, level }) => {
      const a = int(2, 6 + level * 3),
        fee = level ? int(5, 15) : 0,
        n = int(2, 5);
      return q(
        'Skriv ett uttryck för vad ett besök med x åk kostar.',
        text(
          `Ett åk kostar ${a} kr.${fee ? ' Du betalar också ' + fee + ' kr i inträde en gång per besök.' : ''} Räkna ut priset för ${n} åk och för ${n + 3} åk.`,
        ) +
          line +
          line,
        `(${a}x${fee ? ' + ' + fee : ''}) kr`,
        `${n} åk kostar ${n * a + fee} kr. ${n + 3} åk kostar ${(n + 3) * a + fee} kr.`,
      );
    },
    'algebra uttryck variabler',
  );

  algebra(
    'steps',
    'Lös en ekvation steg för steg',
    6,
    ({ int, level }) => {
      const x = int(2, 10),
        a = level ? int(2, 6) : 1,
        b = int(1, level === 2 ? Math.min(a * x - 1, 12) : 9),
        sign = level === 2 ? '−' : '+';
      const right = a * x + (level === 2 ? -b : b),
        left = (a === 1 ? '' : a) + 'x';
      return q(
        'Lös ekvationen. Visa vad du gör på båda sidor i varje steg.',
        eq(`${left} ${sign} ${b} = ${right}`) +
          (level === 0 ? text('Hur får du x ensamt?') : '') +
          line +
          line,
        `x = ${x}`,
        `${level === 2 ? 'Addera' : 'Subtrahera'} ${b} på båda sidor. Då blir ${left} = ${a * x}.${a > 1 ? ' Dela båda sidor med ' + a + '.' : ''}`,
      );
    },
    'ekvationer algebra balansmetod',
  );

  geometry(
    'describe',
    'Beskriv läget',
    1,
    ({ shuffle, level }) => {
      const places = shuffle([
        [0, -1, 'ovanför'],
        [1, 0, 'till höger om'],
        [-1, 0, 'till vänster om'],
        [0, 1, 'under'],
      ]);
      const shapes = ['●', '▲', '★'].slice(0, level + 1);
      return q(
        `Var är ${['pricken', 'pricken och triangeln', 'de tre svarta figurerna'][level]} jämfört med kvadraten? Berätta.`,
        svg(
          230,
          136,
          rect(97, 50, 36, 36) +
            shapes.map((v, i) => label(115 + places[i][0] * 64, 77 + places[i][1] * 50, v, 25)).join(''),
          'Figurer runt en kvadrat',
        ),
        shapes.map((v, i) => v + ' ' + places[i][2] + ' kvadraten').join(', '),
        'Låt barnet beskriva bilden för någon som ska rita den.',
      );
    },
    'lägesord',
  );

  // Bilderna är skisser i perspektiv. En cirkel i horisontalplanet avbildas som en ellips.
  const bodies = [
    [
      'klot',
      dot(42, 43, 32, 'none') + '<ellipse cx="42" cy="43" rx="32" ry="9" stroke-dasharray="4 4"/>',
      0,
      'bara rundad yta',
    ],
    ['kon', path('M12 66L42 7 72 66') + '<ellipse cx="42" cy="66" rx="30" ry="9"/>', 1, 'en cirkel som bas'],
    [
      'cylinder',
      path('M15 17V65M69 17V65') +
        '<ellipse cx="42" cy="17" rx="27" ry="9"/><ellipse cx="42" cy="65" rx="27" ry="9"/>',
      2,
      'två cirklar som baser',
    ],
    [
      'rätblock',
      rect(9, 27, 48, 48) + path('M9 27l19-17h48v48L57 75M57 27l19-17'),
      6,
      'sex rektangulära sidoytor',
    ],
  ];
  geometry(
    'bodies',
    'Klot, kon och andra kroppar',
    2,
    ({ level, shuffle }) => {
      const pair = shuffle(bodies).slice(0, 2);
      return q(
        'Vad heter kropparna?',
        svg(
          240,
          84,
          pair.map((b, i) => `<g transform="translate(${16 + 120 * i} 0)">${b[1]}</g>`).join(''),
          'Två geometriska kroppar',
        ) +
          text(
            [
              'Vilken har flest platta ytor?',
              'Hur många plana ytor har var och en?',
              'Beskriv de plana ytorna. Rita en av dem.',
            ][level],
          ) +
          line,
        pair.map((b) => b[0]).join(' och '),
        pair.map(([name, , count, desc]) => `${name} (${count}) – ${desc}`).join('. ') + '.',
      );
    },
    'rätblock cylinder geometri plana ytor tredimensionella objekt',
  );

  geometry(
    'boxFaces',
    'Lådans vikmönster',
    5,
    ({ int, level }) => {
      const a = int(2, 4),
        b = level ? int(a + 1, a + 2) : a,
        h = int(1, a - 1);
      return q(
        'Rita ett vikmönster för en stängd låda med sex sidoytor.',
        text(`Lådans mått är ${a} × ${b} × ${h} cm. En ruta är 1 cm².`) +
          text(
            [
              'Vilka sidoytor är kvadrater?',
              'Vilka sidoytor är lika stora?',
              'Hur stor area har alla sex sidoytor tillsammans?',
            ][level],
          ) +
          grid(2 * (b + h), a + 2 * h),
        a === b ? 'Två kvadrater och fyra lika rektanglar' : 'Tre par lika stora sidoytor',
        `${a === b ? 'Sidan är ' + a + ' cm. Övriga mått är ' + a + ' × ' + h + ' cm.' : a + ' × ' + b + ', ' + a + ' × ' + h + ' och ' + b + ' × ' + h + ' cm, två av varje.'}${level === 2 ? ' Totalt ' + 2 * (a * b + a * h + b * h) + ' cm².' : ''} Rita fyra sidoytor i rad, ${a} rutor höga. Lägg till lock och botten.`,
      );
    },
    'geometri rätblock utvikning yta',
  );

  geometry(
    'shrink',
    'Förminskning',
    3,
    ({ int, level }) => {
      const k = level === 2 ? 3 : 2,
        w = int(2, level === 1 ? 5 : 3),
        h = int(1, 2),
        s = 13;
      return q(
        `Förminska rektangeln i skala 1∶${k}.`,
        text(`Dela båda sidlängderna med ${k}. Rita i det tomma rutnätet.`) +
          svg(
            252,
            88,
            `<g transform="translate(4 4)">${drawGrid(10, 6, s, rect(0, 0, w * k * s, h * k * s, '#60729a26'))}</g><g transform="translate(161 4)">${drawGrid(6, 6, s)}</g>`,
            'Rektangel i rutnät till vänster och ett tomt rutnät till höger',
          ),
        `${w} rutor bred och ${h} ${h === 1 ? 'ruta' : 'rutor'} hög`,
        `Bredden blir ${w * k} ÷ ${k} = ${w} och höjden ${h * k} ÷ ${k} = ${h}.`,
      );
    },
    'skala geometri',
  );

  geometry(
    'symmetryHome',
    'Symmetri hemma',
    2,
    ({ pick, level }) => {
      const item = pick(['ett fönster', 'en dörr', 'ett glas', 'en sked', 'en bok', 'en stol']);
      return q(
        'Undersök om din bild har en symmetrilinje.',
        text(`Rita ${item}. Kan du dra en linje så att halvorna blir spegelbilder av varandra?`) +
          text(
            [
              'Visa hur halvorna passar ihop.',
              'Jämför detaljerna på var sida om linjen.',
              'Visa hur du kan lägga till eller ta bort en symmetrilinje.',
            ][level],
          ) +
          line,
        'Det beror på bilden.',
        'Vik gärna längs linjen. Stämmer även små detaljer? Ett handtag kan bryta symmetrin.',
      );
    },
    'vardag spegling',
  );

  geometry(
    'symmetryLines',
    'Jämför symmetrilinjer',
    4,
    ({ level, shuffle }) => {
      const forms = [
        [rect(7, 14, 66, 50), 2],
        [rect(9, 8, 62, 62), 4],
        [path('M40 4L4 70H76Z'), 1],
        [path('M10 12H76L64 64H-2Z'), 0],
      ];
      const selected = shuffle(forms.slice(0, level === 0 ? 3 : 4)).slice(0, level === 2 ? 3 : 2);
      return q(
        'Rita alla symmetrilinjer. Vilken figur har flest?',
        svg(
          264,
          86,
          selected.map(([form], i) => `<g transform="translate(${6 + 90 * i} 4)">${form}</g>`).join(''),
          'Figurer att jämföra',
        ) + text(level === 0 ? 'Skulle sidorna passa ihop om du vek där?' : 'Säg antalet för varje figur.'),
        selected.map((f) => f[1]).join(', ') + ' från vänster',
        'En spegling ska få hela figuren att passa exakt.',
      );
    },
    'geometri symmetri',
  );

  geometry(
    'cutArea',
    'Area och omkrets av en L-form',
    5,
    ({ level, int }) => {
      const a = int(3, 5),
        h = int(3, 4),
        w = int(1, a - 2),
        b = level ? int(2, h - 1) : 1,
        s = 20;
      const cut = path(`M0 0H${(a - w) * s}V${b * s}H${a * s}V${h * s}H0Z`);
      return q(
        'Uppskatta L-figurens area och omkrets. Räkna sedan ut båda.',
        text(
          'Varje ruta är 1 cm².' +
            (level === 2 ? ' Hur ändras båda måtten om du fyller i det saknade hörnet?' : ''),
        ) +
          board(a, h, s, `<g stroke-width="2.6" fill="#657da52b">${cut}</g>`) +
          line,
        `${a * h - w * b} cm² och ${2 * (a + h)} cm`,
        `Ta ${a} × ${h} rutor minus ${w} × ${b}. Jämför med hela rektangeln. Omkretsen är densamma.`,
      );
    },
    'geometri L-form jämförelse',
  );

  geometry(
    'map',
    'Skala på kartan',
    5,
    ({ int, pick, level }) => {
      const m = pick(
          [
            [10, 20],
            [50, 100],
            [200, 500],
          ][level],
        ),
        a = int(2, 7);
      return q(
        'Hur lång är stigen i verkligheten?',
        text(`På en karta i skala 1∶${m * 100} är stigen ${a} cm lång.`) +
          text(
            ['1 cm på kartan motsvarar ' + m + ' m.', 'Svara i meter.', 'Svara i både meter och kilometer.'][
              level
            ],
          ) +
          line,
        `${a * m} m${level === 2 ? ' = ' + num((a * m) / 1000) + ' km' : ''}`,
        `${a} × ${m * 100} cm. Det går 100 cm på en meter.`,
      );
    },
    'förminskning kartor enhetsbyte',
  );

  algebra(
    'program',
    'Programmera en rektangel',
    4,
    ({ level, int }) => {
      const w = int(2, 4 + level),
        h = int(1, 2 + level),
        limit = level === 2 ? 4 : undefined;
      return tool(
        q(
          'Visa vägen runt rektangeln med pilar. Skriv antal steg vid varje pil.',
          text(
            `Rita den ${w} rutor bred och ${h === 1 ? 'en ruta' : h + ' rutor'} hög. Börja och sluta på pricken. ${limit ? 'Högst fyra pilar.' : '→&nbsp;2 betyder två steg åt höger.'}`,
          ) +
            grid(7, 5, true) +
            line,
          `→ ${w}   ↑ ${h}   ← ${w}   ↓ ${h}`,
          'Även motsatt riktning går bra. Kontrollera alla fyra sidor och slutpunkten.',
        ),
        'program',
        { w, h, limit },
      );
    },
    'algoritm visuell programmering digital konstruktion geometri',
  );

  // Den praktiska övningen är en frivillig fortsättning i förhandsvisningen.
  const measurements = [
    [
      'lengthLab',
      'Mät remsan på skalan',
      2,
      'längden på',
      'en penna|en sked|en bok|en sko|en nyckel',
      'linjal',
      'cm',
      'mm',
      10,
    ],
    [
      'massLab',
      'Läs av vågen',
      3,
      'massan hos',
      'en bok|ett äpple|en kopp|en potatis|en sked',
      'köksvåg',
      'g',
      'kg',
      0.001,
    ],
    [
      'volumeLab',
      'Läs av volymen',
      3,
      'volymen i',
      'en kopp|en skål|ett glas|en flaska',
      'decilitermått och vatten',
      'dl',
      'ml',
      100,
    ],
    [
      'timeLab',
      'Läs av tiden för loppet',
      2,
      'tiden för att',
      'skriva ditt namn|rita tio ringar|räkna till 30|vända tio sidor',
      'tidtagarur',
      's',
      'min',
      1 / 60,
    ],
    [
      'surfaceLab',
      'Mät area med rutor',
      5,
      'arean av',
      'ett vykort|ett bokomslag|ett pappersark|ett foto',
      'linjal',
      'cm²',
      'mm²',
      100,
    ],
  ];
  for (const [id, name, first, what, items, device, unit, next, factor] of measurements)
    measure(
      id,
      name,
      first,
      (ctx) => {
        const { level, pick, grade } = ctx;
        const obj = pick(items.split('|'));
        const compare =
          level === 0
            ? 'Jämför med din gissning.'
            : level === 1
              ? 'Hur stor blev skillnaden?'
              : grade <= 3
                ? 'Gissa igen. Pröva en gång till.'
                : `Skriv också måttet i ${next}.`;
        const help =
          unit === 'cm²'
            ? 'Mät längd och bredd i cm och multiplicera.'
            : 'Skriv enhet och jämför med gissningen.';
        const conversion =
          factor < 1 ? `${Math.round(1 / factor)} ${unit} = 1 ${next}.` : `1 ${unit} = ${factor} ${next}.`;
        return readScale(
          id.replace('Lab', ''),
          false,
          ctx,
          q(
            id === 'timeLab'
              ? `Hur många sekunder tar det att ${obj}? Gissa först.`
              : id === 'volumeLab'
                ? `Hur många deciliter ryms i ${obj}? Gissa först.`
                : `Uppskatta ${what} ${obj} i ${unit}.`,
            text(`Mät med ${device}. ${compare}`) + text('Gissning ______   Mått ______') + line,
            'Eget mätresultat',
            help + (grade > 3 && level === 2 ? ' ' + conversion : ''),
          ),
        );
      },
      'mäta uppskatta enheter ' + what + ' ' + device,
    );

  measure(
    'angleLab',
    'Mät vinkeln',
    5,
    ({ level, int }) => {
      const angle =
        (level === 0 ? 30 : level === 1 ? 10 : 5) * int(1, level === 0 ? 5 : level === 1 ? 17 : 35);
      const x = 125 + 91 * Math.cos((angle * Math.PI) / 180),
        y = 112 - 91 * Math.sin((angle * Math.PI) / 180);
      return q(
        'Gissa vinkeln. Läs sedan av skalan från 0° till höger.',
        svg(
          250,
          123,
          degrees(false) + path(`M220 112H125L${x} ${y}`) + dot(125, 112, 3),
          'Vinkel med ena benet åt höger',
        ) +
          text(
            ['Jämför med 90°.', 'Hur långt ifrån var din gissning?', 'Hur mycket fattas till 180°?'][level],
          ) +
          line,
        `${angle}°`,
        level === 2
          ? `180° − ${angle}° = ${180 - angle}°.`
          : `Varje litet steg är 5°. Vinkeln är ${angle === 90 ? 'rät' : angle < 90 ? 'spetsig' : 'trubbig'}.`,
      );
    },
    'grader geometri uppskatta',
  );

  measure(
    'span',
    'Mät i spann',
    2,
    (ctx) => {
      const { level, pick } = ctx;
      const obj = pick(['ett bord', 'en säng', 'en matta', 'en soffa', 'en dörr']);
      return oldUnit(
        false,
        ctx,
        q(
          'Mät i spann.',
          text(
            `Ett litet spann går från tumme till pekfinger när du spretar. Mät längden på ${obj} i spann.`,
          ) +
            text(
              [
                'Jämför med en vuxens spann.',
                'Mät också i cm. Hur långt är ditt spann?',
                'Hur många av dina spann blir ungefär en meter?',
              ][level],
            ) +
            line,
          'Jämför era mått.',
          'Olika händer ger olika resultat. Mät ett eget spann i cm för att kontrollera.',
        ),
      );
    },
    'äldre måttenheter längd',
  );

  data(
    'ask',
    'En egen fråga om frukt',
    1,
    ({ int, grade, level }) => {
      const a = int(2, grade < 3 ? 5 : 12),
        b = int(2, grade < 3 ? 5 : 15);
      const story =
        grade <= 3
          ? `I en korg ligger ${a} päron och ${b} äpplen.`
          : `Ett päron kostar ${a} kr och ett äpple ${b} kr.`;
      return q(
        'Hitta på en fråga som går att besvara med hjälp av texten.',
        text(story) +
          text(
            [
              'Svara på din fråga. Hur kan du kontrollera svaret?',
              'Använd båda talen. Besvara frågan och kontrollera ditt svar.',
              'Frågan ska kräva två steg. Kan du lösa den på två sätt?',
            ][level],
          ) +
          line +
          line,
        'Ett exempel',
        grade <= 3
          ? level === 2
            ? `Alla utom två äts upp. Hur många äts? ${a + b} − 2 = ${a + b - 2}.`
            : `Hur många frukter finns det? ${a} + ${b} = ${a + b}.`
          : `Vad kostar ${level === 2 ? 'två päron' : 'ett päron'} och ett äpple? ${level === 2 ? 2 * a : a} + ${b} = ${(level === 2 ? 2 : 1) * a + b} kr.`,
      );
    },
    'formulera problem egen frågeställning vardag',
  );

  data(
    'reply',
    'Har Sam fler kulor?',
    3,
    ({ int, level, pick }) => {
      const a = int(2, level + 4),
        b = int(2, level + 4),
        moved = pick([true, false]);
      const old = a + b,
        newTotal = old + (moved ? 0 : 1);
      return q(
        'Har Sam fler kulor totalt än förut? Förklara.',
        text(
          `Sam har ${a} röda och ${b} blå kulor. ”Jag ${moved ? 'målar en blå kula röd' : 'får en ny röd kula'}. Nu har jag fler röda än förut. Då har jag fler kulor totalt.”`,
        ) +
          text(
            [
              'Rita före och efter.',
              'Jämför antalen före och efter.',
              `Hur kan Sam få fler röda kulor ${moved ? 'och fler kulor totalt' : 'utan att få fler kulor totalt'}?`,
            ][level],
          ) +
          line,
        moved ? 'Nej, lika många.' : 'Ja, en till.',
        `Röda ökar till ${a + 1}. Blå ${moved ? 'minskar till ' + (b - 1) : 'är kvar på ' + b}. Totalt ${old} före och ${newTotal} efter.${level === 2 ? (moved ? ' En ny kula ökar antalet.' : ' Att måla om ändrar inte antalet.') : ''}`,
      );
    },
    'resonemang argument rimlighet',
  );

  data(
    'survey',
    'Udda och jämna tärningskast',
    2,
    (ctx) => observations(ctx, false),
    'data digital statistik tabell stapeldiagram sortera',
  );

  data(
    'risk',
    'Jämför risken att förlora',
    5,
    (ctx) => risk(ctx, false),
    'sannolikhet slump simulera tärning',
  );

  data(
    'mode',
    'Typvärde',
    5,
    ({ level, int, shuffle }) => {
      const m = int(1, 7),
        others = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9].filter((v) => v !== m));
      const list = shuffle([m, m, ...others.slice(0, 3 + level), ...(level ? [m, others[0]] : [])]);
      return q(
        'Vilket är typvärdet i listan?',
        text(list.join(' · ')) +
          text(
            [
              'Välj det tal som finns flest gånger.',
              'Hur många gånger finns det?',
              'Byt sedan ut ett tal så att listan får exakt två typvärden. Visa ditt byte.',
            ][level],
          ) +
          line,
        m,
        `${m} finns ${level ? 3 : 2} gånger.${level === 2 ? ' Byt till exempel ' + others[1] + ' mot ' + others[0] + '.' : ''}`,
      );
    },
    'statistik lägesmått',
  );

  data(
    'study',
    'Välj lägesmått',
    6,
    ({ level, pick }) => {
      const n = [5, 7, 9][level],
        topic = pick(['djur', 'saker i ett kök', 'sporter', 'namn', 'länder', 'färger']);
      return q(
        'Vilket lägesmått beskriver ordens längd bäst?',
        text(
          `Välj ${n} ord på temat ”${topic}”. Räkna bokstäverna i varje ord. Välj medelvärde, median eller typvärde. Räkna ut det och förklara valet.`,
        ) +
          line +
          line,
        'Motivera med egna data.',
        'Medelvärdet fördelar lika. Medianen är mitten i storleksordning. Ett typvärde är vanligast. Finns det ett tydligt sådant?',
      );
    },
    'statistik egen undersökning',
  );

  data(
    'graph',
    'Priset som graf',
    6,
    ({ int, level }) => {
      const price = int(2, [5, 9, 15][level]);
      return q(
        'Rita en graf med meter på x-axeln och kronor på y-axeln.',
        text(
          `Band kostar ${price} kr/m. Visa priset från 0 till 4 m. Läs av priset för ${['2', '3', '2,5'][level]} m.`,
        ) + board(7, 6, 19, ''),
        `${num(price * [2, 3, 2.5][level])} kr`,
        `Till exempel 1 m per ruta åt höger och ${price} kr per ruta upp. Dra en linje från (0, 0) till (4, ${4 * price}).`,
      );
    },
    'proportionalitet koordinatsystem gradering',
  );

  data(
    'readGraph',
    'Läs av vattenmängden i en graf',
    5,
    ({ int, level }) => {
      const unit = int(2, [4, 7, 10][level]),
        minutes = [int(1, 3), int(2, 4), int(5, 7)][level];
      const grid = drawGrid(
        4,
        4,
        26,
        path('M0 104L104 0') +
          repeat(5, (i) => label(i * 26, 121, i, 14) + label(-16, 109 - i * 26, unit * i, 14)),
      );
      return q(
        `Grafen visar hur mycket vatten som runnit ut. Flödet är jämnt. Hur många liter har runnit ut efter ${minutes} min?`,
        svg(
          260,
          146,
          `<g transform="translate(78 19)">${grid}</g>` +
            label(35, 15, 'liter', 14) +
            label(220, 140, 'minuter', 14),
          'Vattenmängd som funktion av tid',
        ) + line,
        `${unit * minutes} liter`,
        `Det rinner ut ${unit} liter per minut. ${minutes} × ${unit} = ${unit * minutes}.`,
      );
    },
    'proportionella samband koordinatsystem',
  );

  calc(
    'discount',
    'Rea i butiken',
    6,
    ({ level, int, pick }) => {
      const pc = pick(
          [
            [50, 25],
            [20, 10],
            [15, 35],
          ][level],
        ),
        price = int(2, 15) * 20;
      const saved = (price * pc) / 100;
      return q(
        'Hur många kronor sparar du? Vad betalar du?',
        text(`Ordinarie pris är ${price} kr. Du får ${pc} % rabatt.`) +
          text(
            level === 0
              ? '50 % är hälften och 25 % är en fjärdedel.'
              : level === 1
                ? 'Börja med 10 %.'
                : 'Visa två sätt att räkna.',
          ) +
          line,
        `Sparar ${saved} kr, betalar ${price - saved} kr`,
        `${pc} % av ${price} kr är ${num(pc / 100)} × ${price} kr. Dra av rabatten en gång.`,
      );
    },
    'procent vardagsproblem pengar',
  );

  number(
    'proportion',
    'Saft i samma proportion',
    6,
    ({ level, int, pick }) => {
      const d = pick(
          [
            [2, 4],
            [5, 10],
            [20, 25],
          ][level],
        ),
        n = int(1, d - 1),
        k = int(2, 4);
      return q(
        'Ange andelen koncentrat som bråk, decimaltal och procent.',
        text(
          `Blanda ${n} dl koncentrat och ${d - n} dl vatten. Hur mycket koncentrat behövs till ${k * d} dl lika stark blandning?`,
        ) +
          line +
          line,
        `${n}/${d} = ${num(n / d)} = ${(100 * n) / d} %`,
        `${k * d} dl är ${k} gånger så mycket som ${d} dl. Det behövs ${k * n} dl koncentrat.`,
      );
    },
    'förhållande procent decimaler bråk',
  );

  data(
    'outlier',
    'Vilken varvtid är typisk?',
    6,
    ({ level, int }) => {
      const a = int(2, 8),
        step = level + 1,
        values = [a, a + step, a + step, a + 2 * step, a + 1 + step * 6 + 4];
      // Den femte löptiden ligger 5 × (steg + 1) över mitten.
      const mean = a + step + (step + 1);
      return q(
        'Vad är en typisk varvtid? Välj medelvärde eller median. Motivera.',
        text(
          `Varven tog ${values.slice(0, -1).join(', ')} och ${values.at(-1)} minuter. Löparen pausade på sista varvet.`,
        ) +
          (level === 0
            ? ''
            : text(
                level === 1
                  ? 'Räkna ut båda måtten.'
                  : 'Hur ändras båda måtten om pausen blir fem minuter längre?',
              )) +
          line,
        `Medianen är ${a + step} min.`,
        `Medelvärdet är ${mean} min. Pausen höjer medelvärdet men flyttar inte mitten.${level === 2 ? ' Fem minuter till höjer medelvärdet med en minut.' : ''}`,
      );
    },
    'statistik lägesmått resonera',
  );

  geometry(
    'triangleArea',
    'Triangelns area i en rektangel',
    6,
    ({ int, level }) => {
      const w = int(3, 5 + level),
        h = level === 0 ? 2 : level === 1 ? 4 : 3,
        s = 19;
      return q(
        'Jämför den skuggade triangeln med hela rektangeln.',
        text('Varje ruta är 1 cm². Uppskatta först. Räkna sedan ut triangelns area.') +
          board(w, h, s, `<path d="M0 0V${h * s}H${w * s}Z" fill="#b9c9e6"/>`) +
          line,
        `${num((w * h) / 2)} cm²`,
        `Diagonalen delar ${w * h} cm² i två lika stora delar. Varje del är hälften.`,
      );
    },
    'geometri area',
  );

  data(
    'diceCards',
    'Välj ett tärningskort',
    2,
    ({ level, shuffle, int }) => {
      const numbers = shuffle([1, 2, 3, 4, 5, 6]);
      const split = level === 0 ? 1 : level === 1 ? 2 : 3;
      const a = numbers.slice(0, split),
        b = numbers.slice(split, level === 1 ? 5 : 6);
      const roll = int(1, 6);
      const cards = int(0, 1) ? [a, b] : [b, a],
        diff = cards[0].length - cards[1].length;
      return q(
        'Vilket kort ger störst chans till poäng? Kan det vara lika?',
        text('Du får poäng om talet på tärningen finns på kortet. Förklara ditt val.') +
          text(`A　${cards[0].join(' · ')}`) +
          text(`B　${cards[1].join(' · ')}`) +
          text(`Kastet blev ${roll}. Fick A, B eller inget kort poäng?`) +
          line,
        diff ? (diff > 0 ? 'Kort A' : 'Kort B') : 'Lika stor chans',
        `A ger poäng på ${cards[0].length} av 6 möjliga kast, B på ${cards[1].length} av 6. Vid ${roll} får ${cards[0].includes(roll) ? 'A' : cards[1].includes(roll) ? 'B' : 'inget kort'} poäng.`,
      );
    },
    'sannolikhet slump strategi tärning',
  );

  geometry(
    'garden',
    'Planera en odling',
    5,
    ({ level, pick }) => {
      const area = pick(
        [
          [6, 8, 10],
          [12, 16, 18],
          [24, 30, 36],
        ][level],
      );
      const pairs = [];
      for (let i = 1; i * i <= area; i++) if (area % i === 0) pairs.push([i, area / i]);
      const [x, y] = pairs.at(-1),
        [a, b] = pairs.at(-2);
      return q(
        'Rita två rektangulära odlingar med olika mått.',
        text(`Varje odling ska vara ${area} m². Följ rutornas kanter. En ruta är 1 m².`) +
          text(
            [
              'Vilken av dina odlingar behöver minst staket runt om?',
              'Vilken av dina odlingar har kortast omkrets? Visa hur du räknar.',
              'Hitta den kortaste möjliga omkretsen bland alla rektanglar med den arean.',
            ][level],
          ) +
          grid(18, 9),
        `${level === 2 ? 'Kortast' : 'Exempel'} · ${x} × ${y} m ger ${2 * (x + y)} m staket.`,
        `Jämför med ${a} × ${b} m som kräver ${2 * (a + b)} m.${level === 2 ? ' Pröva alla faktorpar. Ju närmare varandra sidlängderna är, desto kortare blir staketet.' : ' Bedöm de två odlingar barnet har ritat.'}`,
      );
    },
    'geometri area omkrets problemlösning',
  );

  number(
    'oldSigns',
    'Skriv som i Egypten',
    3,
    ({ int, level }) => {
      const tens = int(1, level + 2),
        units = int(1, level + 3),
        n = tens * 10 + units;
      return q(
        `Hur skrev man ${n} i det gamla Egypten?`,
        text('Rita en båge för varje tiotal och ett streck för varje ental.') +
          text(
            [
              'Vilka tecken visar tiotalen i de två skrivsätten?',
              'Räkna tecknen i båda skrivsätten. Hur många behövs i varje?',
              'Vad händer med värdet om du byter plats på våra siffror?',
            ][level],
          ) +
          line,
        '∩'.repeat(tens) + ' I'.repeat(units),
        `Då användes ${tens + units} tecken, i dag två siffror. I dag spelar platsen roll.${level === 2 ? ' Omvänt blir det ' + (10 * units + tens) + '.' : ''}`,
      );
    },
    'historiska taltecken kulturer',
  );

  data(
    'askTime',
    'Hitta på en fråga om tid',
    3,
    ({ level, int }) => {
      const h = int(9, 15),
        minutes = level === 0 ? 0 : level === 1 ? 15 : 35,
        duration = int(1, 3) * 10 + 20;
      const time = (m) => h + Math.floor(m / 60) + '.' + String(m % 60).padStart(2, '0');
      return q(
        'Hitta på en fråga som använder båda klockslagen. Besvara den.',
        text(`Badet öppnar kl. ${time(minutes)}. Simskolan börjar kl. ${time(minutes + duration)}.`) +
          text('Rita gärna en tidslinje för att kontrollera svaret.') +
          line +
          line,
        'Till exempel',
        `Hur länge har badet varit öppet när simskolan börjar? ${duration} minuter. Kontrollera genom att gå bakåt på tidslinjen.`,
      );
    },
    'formulera egna frågor vardag problem',
  );

  data(
    'pairsTeam',
    'Hitta alla möjliga par',
    5,
    ({ level, shuffle }) => {
      const n = level + 3,
        players = shuffle(names).slice(0, n);
      return q(
        'Hur många olika par kan du bilda av personerna i listan?',
        text(players.join(' · ')) +
          text('Skriv alla par. En person kan ingå i flera par. Räkna varje par en gång, oavsett ordning.') +
          line +
          line,
        `${(n * (n - 1)) / 2} lag`,
        `Börja med ${players[0]}. Det finns ${n - 1} lagkamrater att välja på. Fortsätt utan att ta med samma par igen. ` +
          Array.from({ length: n - 1 }, (_, i) => n - 1 - i).join(' + ') +
          '.',
      );
    },
    'kombinatorik par möjligheter',
  );

  algebra(
    'debugProgram',
    'Felsök ett program',
    5,
    ({ level, int }) => {
      const w = int(2, 5),
        h = int(2, 4);
      const blocks = [
        { arrow: '→', count: w },
        { arrow: '↑', count: h },
        { arrow: '←', count: w },
        { arrow: '↓', count: h },
      ];
      const broken = 3 - level,
        correct = blocks[broken].count;
      blocks[broken].count = correct - 1;
      const sequence = blocks.map((b) => b.arrow + ' ' + b.count).join('　');
      return tool(
        q(
          'En pil har fel antal steg. Rätta felet och rita vägen.',
          text(`Rektangeln ska vara ${w} rutor bred och ${h} rutor hög. Börja och sluta på pricken.`) +
            text(sequence) +
            grid(7, 5, true),
          `Block ${broken + 1} ska gå ${correct} steg.`,
          'Jämför motstående sidor. De ska ha lika många steg. Följ pilarna från pricken.',
        ),
        'program',
        { w, h, blocks, limit: 4 },
      );
    },
    'programmering algoritmer digital felsökning',
  );
})();
