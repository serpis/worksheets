'use strict';
// Alternativa arbetssätt för samma kursplaneinnehåll. Använd egna mätningar
// där utfallet inte kan bestämmas i förväg. Facit anger då hur man kan kontrollera.
(() => {
  const { register, question: q, text, eq, line, svg, repeat, label, rect, dot, path, num } = Matte;
  function add(group, id, name, first, make, keywords = '') {
    const type = register(group)(id, name, first, make);
    Object.assign(type, { investigation: true, keywords });
  }
  const { grid, measure, oldUnit, degrees, observations, risk } = Matte.paper;
  const lab = (task, kind, config) => ({ ...task, tool: { kind, ...config } });
  const names = ['Sam', 'Lea', 'Noa', 'Isa', 'Ari', 'Tim', 'Liv', 'Mio'];
  const list = (n, f) => Array.from({ length: n }, (_, i) => f(i));

  add(
    0,
    'podium',
    'Vem kom på vilken plats?',
    1,
    ({ int, shuffle, level }) => {
      const row = shuffle(names).slice(0, 4 + level),
        i = int(0, row.length - 2);
      const word = ['första', 'andra', 'tredje', 'fjärde', 'femte', 'sjätte'][i + 1];
      return q(
        `Vilken plats fick ${row[i + 1]}?`,
        text(`${row[i]} kom på plats ${i + 1} i loppet. ${row[i + 1]} kom i mål direkt efter ${row[i]}.`) +
          text(
            level === 0
              ? 'Säg platsen med ord.'
              : `${row.length} barn var med. Hur många kom efter ${row[i + 1]}?`,
          ) +
          line,
        `På ${word} plats`,
        `${i + 1} + 1 = ${i + 2}.${level ? ' Efter kom ' + (row.length - i - 2) + ' barn.' : ''}`,
      );
    },
    'ordningstal',
  );

  add(
    0,
    'bundles',
    'Bunta pinnar i tiotal',
    2,
    ({ level, int }) => {
      const t = int(1, [6, 9, 15][level]),
        singles = int(10, level === 0 ? 13 : 19);
      return q(
        'Hur många pinnar finns det? Dela upp talet i talsorter.',
        text(
          `Du har ${t} ${t === 1 ? 'bunt' : 'buntar'} med tio pinnar i varje och ${singles} lösa pinnar. Gör en ny bunt av tio lösa pinnar.`,
        ) +
          line +
          line,
        `${10 * t + singles} = ${t >= 9 ? '100 + ' : ''}${10 * ((t + 1) % 10)} + ${singles - 10}`,
        `Efter växlingen har du ${t + 1} tiotal och ${singles - 10} ental. Tio tiotal är ett hundratal.`,
      );
    },
    'positionssystem',
  );

  add(
    0,
    'zeroSigns',
    'Varför behövs nollan?',
    3,
    ({ level, int }) => {
      const n = int(level === 2 ? 2 : 1, level === 0 ? 2 : 3);
      return q(
        `Skriv ${10 * n} på två äldre sätt.`,
        text(
          'Rita en båge för varje tiotal som i Egypten. Skriv sedan ett X för varje tiotal som i Rom. Varför behövs en nolla när vi skriver med våra siffror?',
        ) + line,
        '∩'.repeat(n) + ' och ' + 'X'.repeat(n),
        `Tecknen står själva för tio. I ${n * 10} visar nollan att entalen saknas. Utan den blir det ${n}.`,
      );
    },
    'talsystem historia romerska siffror Egypten',
  );

  add(
    0,
    'measuringCup',
    'Hur full är kannan?',
    3,
    ({ level, int }) => {
      const d = [4, 3, 5][level],
        n = int(1, d - 1);
      const cup = svg(
        260,
        104,
        rect(18, 6, 56, 90) +
          rect(18, 96 - (90 * n) / d, 56, (90 * n) / d, '#a5cbda') +
          repeat(d - 1, (i) => path(`M18 ${6 + (90 * (i + 1)) / d}h56`)) +
          path('M103 54H240M103 49v10M240 49v10') +
          label(103, 79, '0') +
          label(240, 79, '1'),
        'Graderad kanna och en tallinje från noll till ett',
      );
      const names = ['', '', '', 'tredjedel', 'fjärdedel', 'femtedel'];
      return q(
        'Hur stor del är fylld? Säg bråket och markera det på tallinjen.',
        cup + text('Kannan rymmer 1 liter. Hur många liter behöver du hälla i för att fylla den?'),
        `${n}/${d} liter`,
        `${n === 1 ? 'En' : n} ${names[d]}${n > 1 ? 'ar' : ''}. Dela sträckan i ${d} delar och gå ${n} steg från noll. Det fattas ${d - n}/${d} liter.`,
      );
    },
    'bråk i vardagen tallinje',
  );

  add(
    1,
    'fruit',
    'Frukt till laget',
    2,
    ({ level, int }) => {
      const cost = int(2, level + 4),
        count = int(2, 3 + level),
        total = cost * count;
      return q(
        'Vad kostar alla äpplen du köper?',
        text(
          `${count} äpplen kostar ${total} kr. Du köper dubbelt så många till samma pris per äpple. Hur många äpplen är det?`,
        ) + line,
        `${2 * count} äpplen för ${2 * total} kr`,
        `När antalet fördubblas blir också priset dubbelt. Ett äpple kostar ${cost} kr.`,
      );
    },
    'samband proportionalitet dubbelt',
  );

  add(
    1,
    'receipt',
    'Kontrollera kvittot',
    3,
    ({ level, int, pick }) => {
      const a = int(14, 48 + level * 21),
        b = int(12, 37 + level * 20),
        sum = a + b,
        given = sum + pick([0, 10, -10]);
      return lab(
        q(
          'Stämmer summan?',
          text(
            `Du köper ett spel för ${a} kr och en boll för ${b} kr. På kvittot står det ${given} kr. Ställ upp additionen. Jämför med kvittot.`,
          ) +
            line +
            line,
          `${given === sum ? 'Ja' : 'Nej'}, ${sum} kr`,
          `Ställ entalen över varandra. Jämför ${a} + ${b} med ${given}.`,
        ),
        'calculator',
      );
    },
    'uppställning digitala verktyg miniräknare',
  );

  add(
    1,
    'exchange',
    'Kan talen byta plats?',
    2,
    ({ level, int }) => {
      const a = int(2, 4 + level),
        b = int(a + 1, 7 + level * 3),
        product = level === 2;
      const op = product ? '×' : '+',
        v = product ? a * b : a + b;
      return q(
        'Är båda sidor om likhetstecknet lika mycket värda? Rita eller räkna.',
        eq(`${a} ${op} ${b} = ${b} ${op} ${a}`) +
          text(
            `Liv säger att svaret alltid blir samma om talen byter plats. Gäller det också för ${b} − ${a}? Förklara.`,
          ) +
          line,
        `Ja, båda sidor blir ${v}. Nej, Liv har inte alltid rätt.`,
        `Det går att byta plats vid ${product ? 'multiplikation' : 'addition'}. Men ${b} − ${a} är ${b - a}. Börjar du med ${a} kulor räcker de inte för att ta bort ${b}.`,
      );
    },
    'likhet räknesätt egenskaper argument',
  );
  add(
    1,
    'grouping',
    'Räkna kulor på två sätt',
    3,
    ({ int, level }) => {
      const a = int(2, level + 4),
        b = int(2, 5),
        c = int(1, level + 2);
      return q(
        'Hur många kulor finns det totalt? Visa med en bild.',
        text(
          `Det finns ${a} påsar. Varje påse har ${b} röda kulor och ${c} ${c === 1 ? 'blå kula' : 'blå kulor'}. Räkna först påse för påse, sedan färg för färg. Får du samma antal?`,
        ) + line,
        `Ja, ${a * (b + c)} kulor.`,
        `${a} × ${b + c} = ${a * b} + ${a * c}. Att sortera kulorna ändrar inte antalet.`,
      );
    },
    'räkneregler multiplikation',
  );

  add(
    2,
    'necklace',
    'En egen pärlrad',
    1,
    ({ level, shuffle }) => {
      const [a, b, c] = shuffle(['○', '△', '□', '☆']),
        block = [a + b, a + a + b, a + b + c + b][level];
      const other = block.split('').reverse().join('') + a;
      return q(
        'Samma grupp upprepas tre gånger. Rita formen som saknas.',
        eq(`${block} ${block} ${block.slice(0, -1)}_`) +
          text('Gör ett eget mönster med samma former. Visa vilken grupp du upprepar.') +
          line,
        block.at(-1),
        `Den första gruppen är ${block}. Ett annat mönster kan vara ${other.repeat(2)}. Visa vad som upprepas.`,
      );
    },
    'geometriska mönster',
  );

  add(
    2,
    'ownSeries',
    'Gör en talföljd',
    2,
    ({ level, int }) => {
      const first = int(1, level * 8 + 5),
        step = int(2, level + 4);
      return q(
        `Börja på ${first}. Gör en egen talföljd.`,
        text(
          `Skriv totalt ${4 + level} tal med starttalet medräknat. Beskriv regeln. Skriv sedan nästa tal.`,
        ) +
          line +
          line,
        'Till exempel',
        `${list(4 + level, (i) => first + i * step).join(', ')}. Lägg till ${step} varje gång. Nästa tal är ${first + (4 + level) * step}. Fler regler går bra.`,
      );
    },
    'konstruera talmönster',
  );
  add(
    2,
    'grow',
    'Växande figurer',
    3,
    ({ level, int }) => {
      const start = int(1, 4),
        step = level + 1;
      const pic = svg(
        260,
        69,
        repeat(3, (i) =>
          repeat(start + i * step, (j) => dot(19 + i * 85 + (j % 4) * 16, 23 + Math.floor(j / 4) * 19, 5)),
        ),
        'Tre växande grupper med prickar',
      );
      return q(
        'Antalet prickar ökar lika mycket varje gång.',
        pic +
          text('Rita nästa grupp. Skriv sedan en egen talföljd med en annan ökning. Beskriv regeln.') +
          line,
        `${start + step * 3} prickar`,
        `Lägg till ${step} varje gång. En annan följd kan börja på ${start} och öka med ${step + 1}.`,
      );
    },
    'talföljder mönster',
  );

  add(
    3,
    'treasure',
    'Visa vägen till skatten',
    2,
    ({ level, int, pick }) => {
      const x = int(1, level + 2),
        y = int(1, level + 2),
        side = pick(['höger', 'vänster']);
      return q(
        'Visa vägen till skatten med en pil per ruta.',
        text(
          `Starta i mittrutan längst ner. Rita ett hus där. Gå ${x} ${x === 1 ? 'ruta' : 'rutor'} åt ${side} och ${y} uppåt. Kryssa skattrutan. Var är den jämfört med huset?`,
        ) +
          grid(9, 5) +
          line,
        (side === 'höger' ? '→' : '←').repeat(x) + '↑'.repeat(y),
        `Krysset är ovanför och till ${side} om huset. Följ pilarna från huset.`,
      );
    },
    'lägesord stegvisa instruktioner algoritm',
  );

  add(
    3,
    'printFaces',
    'Avtryck av geometriska kroppar',
    2,
    ({ level, shuffle }) => {
      const solids = shuffle([
        ['klot', 'ingen plan yta'],
        ['kon', 'en cirkel'],
        ['cylinder', 'två cirklar'],
        ['rätblock', 'sex rektanglar'],
      ]).slice(0, level === 2 ? 3 : 2);
      return q(
        'Vilka avtryck kan kropparnas plana ytor ge?',
        text(solids.map((s) => s[0]).join(' · ')) +
          text(
            [
              'Rita ett avtryck för varje kropp. Skriv ”inget” om det inte går.',
              'Rita de plana ytorna och skriv hur många varje kropp har.',
              'Beskriv vad som är lika och olika. Räkna de plana ytorna.',
            ][level],
          ) +
          line,
        solids.map((s) => s[1]).join(', '),
        'Pröva med föremål på ett papper. En böjd yta är inte en plan sida. En kvadrat är också en rektangel.',
      );
    },
    'geometri kroppar klot kon cylinder rätblock',
  );

  const pairs = [
    [
      'compareLength',
      'Jämför två längder',
      2,
      ['en sko', 'en bok', 'en sked', 'en penna'],
      'längd',
      'linjal',
      'cm',
      'längst',
    ],
    [
      'compareMass',
      'Jämför två vikter',
      3,
      ['en bok', 'ett glas', 'en sko', 'ett äpple'],
      'massa',
      'köksvåg',
      'g',
      'tyngst',
    ],
    [
      'compareVolume',
      'Jämför två volymer',
      3,
      ['en kopp', 'en skål', 'en flaska', 'ett glas'],
      'volym',
      'måttkärl och vatten',
      'dl',
      'rymligast',
    ],
    [
      'compareTime',
      'Jämför två tider',
      2,
      ['rita fem hus', 'skriva ditt namn', 'räkna till 30', 'rita tio cirklar'],
      'tid',
      'tidtagarur',
      's',
      'långsammast',
    ],
    [
      'compareArea',
      'Jämför två areor',
      5,
      ['ett A4-ark', 'ett bokomslag', 'en dörr', 'en bordsskiva'],
      'area',
      'måttband',
      'cm²',
      'störst',
    ],
  ];
  for (const [id, name, first, items, quantity, device, unit, most] of pairs)
    add(
      4,
      id,
      name,
      first,
      (ctx) => {
        const { level, shuffle } = ctx;
        const [a, b] = shuffle(items),
          action = id === 'compareTime';
        const kind = id === 'compareArea' ? 'surface' : id.slice(7).toLowerCase();
        return measure(
          kind,
          true,
          ctx,
          q(
            action ? 'Vad tar längst tid?' : `Vilket är ${most}?`,
            text(
              `${a[0].toUpperCase() + a.slice(1)} eller ${b}? Gissa båda måtten i ${unit}. Mät med ${device}.`,
            ) +
              text(
                [
                  'Jämför dina mått.',
                  'Hur stor är skillnaden?',
                  'Vilken gissning var närmast? Hur stort var felet?',
                ][level],
              ) +
              line,
            'Jämför de två måtten.',
            (id === 'compareArea' ? 'Mät rektangelns sidor i cm och multiplicera. ' : '') +
              `Använd ${unit} för båda. Räkna skillnaden från det mindre till det större värdet.`,
          ),
        );
      },
      'uppskatta mäta jämföra ' + quantity,
    );

  add(
    4,
    'fathom',
    'Mät i famnar',
    3,
    (ctx) => {
      const { level, pick } = ctx;
      const ref = pick(['en matta', 'ett bord', 'ett rum', 'en soffa']);
      return oldUnit(
        true,
        ctx,
        q(
          'Prova ett äldre mått.',
          text(
            `Sträck ut armarna åt sidorna. Mät en famn från fingertopp till fingertopp. Gissa längden på ${ref} i famnar. Mät sedan.`,
          ) +
            text(
              [
                'Jämför med en vuxens famn.',
                'Jämför med måttband i cm.',
                'Varför är det bra att ha ett gemensamt mått?',
              ][level],
            ) +
            line,
          'Det beror på era famnar.',
          'Pröva med ett snöre lika långt som din famn. Olika långa armar ger olika resultat.',
        ),
      );
    },
    'äldre längdmått',
  );

  add(
    3,
    'resize',
    'En rektangel i två skalor',
    3,
    ({ level, int }) => {
      const w = 2 * int(2, level + 3),
        h = 2 * int(1, 2 + level);
      return q(
        'Rita rektangeln i två olika storlekar.',
        text(
          `Originalet är ${w} × ${h} rutor. Dubbla båda sidlängderna i en kopia. Halvera båda i den andra.`,
        ) +
          text(level === 2 ? 'Jämför areorna med originalets.' : 'Skriv måtten på båda.') +
          grid(2 * w + w / 2 + 2, 2 * h + 1),
        `I rutor blir måtten ${2 * w} × ${2 * h} och ${w / 2} × ${h / 2}`,
        `Utgå från originalet båda gångerna.${level === 2 ? ' Arean blir fyra gånger så stor respektive en fjärdedel.' : ''}`,
      );
    },
    'skala förstoring förminskning',
  );

  add(
    3,
    'fold',
    'Spegla en bild',
    2,
    ({ level, pick }) => {
      const item = pick(['en fjäril', 'ett blad', 'ett hjärta', 'en vas', 'en blomma']);
      return q(
        'Rita en symmetrisk bild.',
        text(
          `Tänk dig ${item}. Dra en lodrät linje mitt i nätet. Rita halva bilden till vänster. Spegla den till höger.`,
        ) +
          text(['Kontrollera rutorna.', 'Jämför halvorna.', 'Finns fler symmetrilinjer?'][level]) +
          grid(12, 6),
        'Halvorna ska vara spegelbilder.',
        'När du viker längs linjen ska halvorna passa ihop, även de små detaljerna.',
      );
    },
    'spegling vardag',
  );

  add(
    3,
    'tileLines',
    'Symmetri i kvadrat och rektangel',
    4,
    ({ level, int }) => {
      const w = int(2, level + 4),
        h = int(1, w - 1);
      return q(
        'Hur många symmetrilinjer har varje figur?',
        text(
          `Rita en kvadrat med sidan ${w} rutor och en rektangel med måtten ${w} × ${h}. Dra alla symmetrilinjer. Sätt en prick bredvid en linje och rita spegelbilden.`,
        ) + grid(2 * w + 3, w + 2),
        'Kvadraten har 4, rektangeln har 2.',
        'Båda har två linjer genom sidornas mittpunkter. I kvadraten fungerar också diagonalerna.',
      );
    },
    'symmetri konstruktion',
  );

  add(
    5,
    'drawBag',
    'Jämför chanserna i kulpåsen',
    2,
    ({ level, int, shuffle }) => {
      const n = int(2, level + 4),
        m = int(1, n - 1);
      const [white, black] = shuffle([n, m]),
        more = white > black ? 'svarta' : 'vita';
      return q(
        'Vilken färg är troligast om du drar en kula utan att titta?',
        text(
          `I påsen finns ${white} ${white === 1 ? 'vit kula' : 'vita kulor'} och ${black} ${black === 1 ? 'svart' : 'svarta'}. Hur många ${more} kulor behöver du lägga till i den ursprungliga påsen för att chansen ska bli lika stor?`,
        ) + line,
        `${white > black ? 'Vit' : 'Svart'}. Lägg till ${n - m} ${n - m === 1 ? (white > black ? 'svart' : 'vit') : more}.`,
        `Börja med den ursprungliga påsen. Med ${n} av varje färg är chanserna lika.`,
      );
    },
    'sannolikhet slump',
  );

  add(
    5,
    'observe',
    'Sortera korta och långa ord',
    2,
    (ctx) => observations(ctx, true),
    'statistik observationer samla sortera diagram',
  );

  add(
    5,
    'goals',
    'Diagram över mål',
    2,
    ({ grade, level, int }) => {
      const unit = grade < 4 ? 1 : [2, 5, 10][level],
        a = int(1, 3 + level),
        b = int(2, 4 + level);
      return q(
        'Rita två staplar.',
        text(
          `Lag A gjorde ${a * unit} mål och lag B ${b * unit}. Låt en ruta visa ${unit} mål. Börja vid noll. Skriv lagens namn under staplarna.`,
        ) + grid(9, 7),
        `Stapel A är ${a} ${a === 1 ? 'ruta' : 'rutor'} hög och stapel B är ${b} rutor hög.`,
        `Dela varje antal med ${unit}. Kontrollera att båda staplarna börjar på samma höjd.`,
      );
    },
    'diagram statistik',
  );

  add(
    5,
    'argument',
    'Blir det fler knappar?',
    3,
    ({ level, int }) => {
      const rows = int(2, level + 4),
        count = int(2, level + 4);
      return q(
        'Blir det fler knappar totalt när Lo delar upp högarna? Förklara.',
        text(
          `Lo har ${rows} högar med ${count} knappar i varje. ”Jag delar varje hög i två. Då blir det dubbelt så många högar, alltså dubbelt så många knappar.”`,
        ) + line,
        `Nej, fortfarande ${rows * count} knappar.`,
        `Antalet grupper fördubblas till ${rows * 2}. Ingen knapp har tillkommit. Visa med knappar eller rita en bild.`,
      );
    },
    'matematiska argument problemlösning resonemang',
  );

  add(
    0,
    'cool',
    'Från plusgrader till minusgrader',
    4,
    ({ level, int }) => {
      const a = int(1, level * 5 + 5),
        b = int(1, level * 7 + 6);
      return q(
        'Hur många grader sjönk temperaturen?',
        text(`Mitt på dagen var det ${a} °C. På kvällen var det −${b} °C.`) +
          text(
            [
              'Räkna först ner till noll och sedan vidare till kvällens temperatur.',
              'Rita en tallinje som visar ändringen.',
              'Hur många grader måste temperaturen stiga på kvällen för att nå +2 °C?',
            ][level],
          ) +
          line,
        `${a + b} °C`,
        `Räkna ${a} steg ner till noll och sedan ${b} steg till.${level === 2 ? ' Till +2 °C är det ' + (b + 2) + ' grader.' : ''}`,
      );
    },
    'negativa tal temperatur',
  );

  add(
    0,
    'raceTimes',
    'Jämför tider i sekunder',
    5,
    ({ level, int }) => {
      const a = int(1, level + 6),
        b = int(1, level + 5),
        diff = int(1, level * 3 + 2) * (int(0, 1) ? 1 : -1);
      const value = a * 100 + b * 10 + diff,
        t = num(value / 100);
      return q(
        'Vem sprang snabbast?',
        text(
          `Lo och Sam sprang samma sträcka. Lo sprang på ${a},${b} s och Sam på ${t} s. Dela upp Sams tid i hela sekunder, tiondelar och hundradelar.`,
        ) +
          line +
          line,
        diff < 0 ? 'Sam' : 'Lo',
        `${t} = ${a} + ${num(Math.floor((value % 100) / 10) / 10)} + ${num((value % 10) / 100)}. Kortast tid vinner.`,
      );
    },
    'decimaltal positionssystem jämföra',
  );

  add(
    0,
    'samePiece',
    'Jämför två bråk',
    4,
    ({ level, int }) => {
      const d = int(2, level + 4),
        a = int(1, d - 1),
        m = level + 2,
        b = a * m + int(0, 1);
      return q(
        'Är bråken lika stora?',
        eq(`${a}/${d}　och　${b}/${d * m}`) +
          text('Rita två lika långa remsor eller förläng det första bråket. Visa hur du vet.') +
          line,
        a * m === b ? 'Ja.' : 'Nej.',
        `${a}/${d} = ${a * m}/${d * m}. Jämför täljarna när nämnaren är samma.`,
      );
    },
    'likvärdiga bråk',
  );

  add(
    0,
    'battery',
    'Hur länge räcker batteriet?',
    5,
    ({ level, int }) => {
      const parts = [4, 5, 10][level],
        n = int(1, parts - 1),
        hours = int(1, 3);
      const w = 210 / parts;
      return q(
        'Hur stor del är kvar? Svara i bråk och procent.',
        svg(
          260,
          42,
          repeat(parts, (i) => rect(17 + w * i, 5, w, 32, i < n ? '#648693' : 'none')) + rect(227, 14, 7, 14),
          'Ett delvis fyllt batteri',
        ) +
          text(
            `Ett fullt batteri räcker ${parts * hours} timmar. Lika mycket går åt varje timme. Hur länge räcker den mörka delen?`,
          ) +
          line,
        `${n}/${parts} = ${(100 * n) / parts} %, ${n * hours} h`,
        `Varje ruta motsvarar ${100 / parts} % och räcker ${hours} h.`,
      );
    },
    'bråk procent proportionalitet',
  );

  add(
    1,
    'brackets',
    'Vad ändrar parentesen?',
    4,
    ({ int, level }) => {
      const a = int(1, level + 6),
        b = int(2, level + 4),
        c = int(2, level + 3);
      return q(
        'Räkna ut båda uttrycken. Hur påverkar parentesen svaret?',
        eq(`${a} + ${b} × ${c}`) + eq(`(${a} + ${b}) × ${c}`) + line,
        `${a + b * c} och ${(a + b) * c}`,
        'På första raden görs multiplikationen först. På andra raden multipliceras hela summan.',
      );
    },
    'prioriteringsregler räkneordning',
  );

  add(
    1,
    'subtractParts',
    'Hur mycket finns kvar i flaskan?',
    5,
    ({ level, int }) => {
      const d = [4, 8, 12][level],
        a = int(d / 2 + 1, d);
      return q(
        'Gör ett överslag. Visa sedan beräkningen i bråkform.',
        text(`En flaska innehåller ${a}/${d} liter. Du häller ut 0,5 liter. Hur mycket blir kvar?`) + line,
        `${a - d / 2}/${d} liter`,
        `En halv är ${d / 2}/${d}. Det blir högst en halv liter kvar. Omkring ${num(Math.round((a / d - 0.5) * 10) / 10)} liter är ett rimligt överslag.`,
      );
    },
    'decimaler överslag subtraktion bråk',
  );

  add(
    1,
    'headStart',
    'Bråk och decimaltal i huvudet',
    5,
    ({ int, level }) => {
      const d = level ? 4 : 2,
        a = int(1, level + 4),
        b = level === 2 ? 3 : 1;
      return q(
        'Räkna ut båda summorna i huvudet. Blir de lika?',
        eq(`${a} + ${b}/${d}`) + eq(`${a} + ${num(b / d)}`) + text('Berätta hur du tänkte.') + line,
        `Båda blir ${num(a + b / d)}.`,
        `${b}/${d} och ${num(b / d)} är samma del av en hel.`,
      );
    },
    'huvudräkning bråk decimaler',
  );

  add(
    1,
    'change',
    'Kronor och ören på kortet',
    4,
    ({ int, level }) => {
      const a = int(2, 9) * 100,
        b = int(1, level + 4) * 10 + (level === 2 ? int(1, 9) : 0);
      return q(
        'Räkna först i huvudet. Visa sedan skriftligt.',
        text(
          `Du har ${a / 100} kr på ett kort. Du betalar ${num(b / 100)} kr. Hur många kronor har du kvar?`,
        ) +
          text('Ställ upp talen med kommatecknen under varandra.') +
          line,
        `${num((a - b) / 100)} kr`,
        `${a} öre minus ${b} öre blir ${a - b} öre. Det går 100 öre på en krona.`,
      );
    },
    'decimaltal huvudräkning uppställning',
  );

  add(
    2,
    'hire',
    'Vad kostar det att hyra cykeln?',
    5,
    ({ int, level }) => {
      const a = int(2, level * 3 + 5),
        fee = int(3, level * 5 + 7),
        x = int(2, level + 5),
        total = fee + a * x;
      return q(
        'Hyr cykeln i x timmar. Skriv ett uttryck för priset.',
        text(
          `Du betalar ${fee} kr i startavgift och ${a} kr per timme. Vad kostar 2 timmar? Hur många timmar får du för ${total} kr? Visa med en ekvation.`,
        ) + line,
        `${fee} + ${a}x. Två timmar kostar ${fee + 2 * a} kr.`,
        `${fee} + ${a}x = ${total}. Dra av avgiften och dela med ${a}. Då är x = ${x}.`,
      );
    },
    'variabel algebra uttryck',
  );

  add(
    2,
    'undo',
    'Lös och kontrollera ekvationen',
    5,
    ({ int, level }) => {
      const a = int(2, level + 4),
        x = int(2, level * 4 + 5),
        k = int(1, level + 4);
      return q(
        'Lös ekvationen. Gör samma sak på båda sidor i varje steg.',
        eq(`${a}x + ${k} = ${x * a + k}`) + text('Visa stegen. Testa ditt svar i ekvationen.') + line + line,
        `x = ${x}`,
        `Ta bort ${k} på båda sidor. Då blir ${a}x = ${a * x}. Dela båda sidor med ${a}. Kontrollera att ${a} × ${x} + ${k} = ${x * a + k}.`,
      );
    },
    'algebra ekvationer balansmetoden',
  );

  add(
    3,
    'cubeNet',
    'Vikmönster för en kub',
    5,
    ({ level, int, pick }) => {
      const side = int(2, level + 2),
        cell = 24,
        mark = pick([0, 1, 2, 3]);
      const diagram = svg(
        180,
        82,
        repeat(4, (i) => rect(42 + i * cell, 29, cell, cell)) +
          rect(66, 5, cell, cell) +
          rect(66, 53, cell, cell) +
          dot(54 + mark * cell, 41, 4),
        'Vikmönster med en markerad ruta',
      );
      return q(
        'Vik kuben i tanken.',
        diagram +
          text(`Rita av mönstret med ${side} rutor per kant. Kryssa sidan som hamnar mitt emot pricken.`) +
          grid(side * 4 + 1, side * 3 + 1),
        `Ruta ${((mark + 2) % 4) + 1} från vänster`,
        'Räkna i raden med fyra rutor. Sidorna mitt emot varandra har en annan sida mellan sig.',
      );
    },
    'geometri konstruktion kroppar vikmönster',
  );

  add(
    4,
    'clockAngle',
    'Vinkeln mellan visarna',
    5,
    ({ int, level }) => {
      const hour = int(1, 5),
        minute = level * 10;
      const time = `${hour}.${minute || '00'}`;
      const angles = [30 * hour + minute / 2, minute * 6];
      const hand = (angle, size) =>
        path(
          `M100 66l${size * Math.sin((angle * Math.PI) / 180)} ${-size * Math.cos((angle * Math.PI) / 180)}`,
        );
      const diagram = svg(
        200,
        132,
        dot(100, 66, 61, 'none') +
          degrees(true) +
          hand(angles[0], 45) +
          hand(angles[1], 55) +
          dot(100, 66, 3),
        'Två visare med olika längd',
      );
      return q(
        `Klockan är ${time}. Gissa först den mindre vinkeln mellan visarna.`,
        diagram + text('Räkna sedan ut vinkeln. Varje litet steg är 5°.') + line,
        `${Math.abs(angles[0] - angles[1])}°`,
        'Följ den kortaste vägen. Sex små steg är 30°.',
      );
    },
    'geometri grader vinklar',
  );

  add(
    5,
    'testRule',
    'Förlorar man alltid färre gånger?',
    5,
    (ctx) => risk(ctx, true),
    'sannolikhet slump simulera tärning',
  );

  add(
    5,
    'lunch',
    'Kombinera mat och dryck',
    4,
    ({ level, int }) => {
      const n = int(2, level + 4),
        m = int(2, level + 3);
      return q(
        'Hur många olika luncher kan du välja?',
        text(
          `Välj en av ${n} rätter och en av ${m} drycker. En dryck tar slut. Räkna antalet kombinationer både före och efter.`,
        ) +
          line +
          line,
        `${n * m} före, ${n * (m - 1)} efter`,
        `Stryk en dryck för varje rätt. Antalet minskar med ${n}.`,
      );
    },
    'kombinatorik',
  );

  add(
    5,
    'league',
    'Alla möter alla',
    4,
    ({ level, int }) => {
      const n = int(3, level + 5);
      return q(
        'Hur många matcher blir det?',
        text(
          `${n} lag möts i en turnering. Varje lag spelar en match mot varje annat lag. Gör en lista utan dubbletter.`,
        ) +
          line +
          line,
        `${(n * (n - 1)) / 2} matcher`,
        `Varje lag spelar ${n - 1} matcher. I ${n} × ${n - 1} räknas varje match två gånger, en för varje lag.`,
      );
    },
    'kombinatorik bilda par',
  );

  add(
    5,
    'typical',
    'Lägesmått för restider',
    6,
    ({ int, level, shuffle }) => {
      const a = int(4, level * 5 + 9),
        b = level + 1;
      const values = shuffle([a - b, a, a, a + b, a + 10 * b]);
      return q(
        'Räkna ut medelvärde, typvärde och median.',
        text(
          `Restider i minuter är ${values.join(', ')}. Vilka mått ändras om den längsta resan tar fem minuter till?`,
        ) +
          line +
          line,
        `${a + 2 * b}, ${a} och ${a} minuter`,
        `Bara medelvärdet ökar, med 1 minut. Dela de fem extra minuterna lika. Mitten och vanligaste värdet är kvar.`,
      );
    },
    'statistik lägesmått',
  );

  add(
    5,
    'letters',
    'Undersök ordens längd',
    6,
    ({ level, int }) => {
      const n = 5 + level * 2,
        extra = int(2, level + 5);
      return q(
        'Hur långa är dina ord?',
        text(
          `Skriv ${n} ord. Räkna bokstäverna i varje ord. Beräkna median och medelvärde. Vilket mått passar bäst? Varför? Förläng ett av de längsta orden med ${extra} bokstäver. Hur ändras båda måtten?`,
        ) + line,
        'Medianen ändras inte.',
        `Mitten ligger kvar. Medelvärdet ökar med ${extra}/${n}. Visa med egna värden hur ändringen påverkar ditt val.`,
      );
    },
    'lägesmått egen undersökning statistik',
  );

  add(
    4,
    'blend',
    'Blanda färg',
    5,
    ({ int, level }) => {
      const d = [4, 5, 10][level],
        a = int(1, d - 1),
        k = int(2, level + 6);
      return q(
        'Ange andelen blått som bråk, decimaltal och procent.',
        text(
          `Du blandar ${a} dl blå färg med ${d - a} dl vit. Hur många dl blått behövs för ${k * d} dl av samma nyans?`,
        ) +
          line +
          line,
        `${a}/${d} = ${num(a / d)} = ${(100 * a) / d} %`,
        `Du gör ${k} gånger så mycket färg. Då behöver du ${k * a} dl blått.`,
      );
    },
    'andel proportionella samband',
  );

  add(
    5,
    'distanceGraph',
    'Graf över en promenad',
    5,
    ({ int, level }) => {
      const speed = int(30, 60 + 20 * level),
        minutes = level + 3;
      return q(
        'Rita en graf. Välj skala och skriv enheter.',
        text(
          `Du går ${speed} m varje minut. Visa tiden från 0 till ${minutes} min åt höger och sträckan uppåt. Läs av sträckan efter 2 min.`,
        ) + grid(9, 7),
        `${2 * speed} m`,
        `Dra linjen från origo till (${minutes}, ${minutes * speed}). En ruta kan vara 1 min åt höger och ${speed} m uppåt.`,
      );
    },
    'proportionalitet koordinataxlar gradering',
  );

  add(
    2,
    'restore',
    'Vilket tal döljer figuren?',
    2,
    ({ level, int, pick }) => {
      const a = int(1, level * 5 + 5),
        b = int(1, level * 4 + 5),
        symbol = pick(['★', '△', '●']);
      return q(
        `Vilket tal ska ${symbol} stå för?`,
        eq(`${symbol} + ${a} = ${a + b}`) +
          text(
            'Rita prickar som visar antalet på varje sida. Kontrollera genom att sätta in ditt tal i stället för figuren.',
          ) +
          line,
        b,
        `${a + b} − ${a} = ${b}. Båda sidor blir ${a + b}.`,
      );
    },
    'obekant tal likhet',
  );

  add(
    5,
    'rollChoice',
    'Välj tärningsspel',
    2,
    ({ int, level }) => {
      const n = int(1, level + 2),
        target = int(1, n),
        big = int(0, 1) ? 'A' : 'B',
        small = big === 'A' ? 'B' : 'A';
      const rolls = list(3, () => int(1, 6));
      return q(
        'Vilket spel ger störst chans till poäng per kast? Varför?',
        text(
          `Använd kasten nedan med en vanlig tärning. ${small} ger en poäng om du slår ${target}. ${big} ger en poäng om du slår mer än ${n}. Hur många poäng ger kasten ${rolls.join(' · ')} i varje spel?`,
        ) + line,
        `Spel ${big}.`,
        `Spel ${small} har ett vinsttal. ${big} har ${6 - n}. Här får ${small} ${rolls.filter((v) => v === target).length} poäng och ${big} ${rolls.filter((v) => v > n).length} poäng.`,
      );
    },
    'sannolikhet slump strategi',
  );
  add(
    3,
    'patch',
    'Staket runt en hage',
    5,
    ({ level, pick }) => {
      const n = pick(
        [
          [6, 8, 10],
          [12, 16, 20],
          [24, 28, 30],
        ][level],
      );
      return q(
        'Rita en hage med en grind.',
        text(
          `Rita en rektangel med arean ${n} m² längs rutornas kanter. Varje ruta är 1 m². Lämna 1 m av kanten för en grind. Hur långt staket behövs runt resten?`,
        ) + grid(16, 8),
        `Exempel med sidorna 2 och ${n / 2} m`,
        `Omkretsen blir ${n + 4} m. Dra av grinden. Då behövs ${n + 3} m staket. Andra former kan ge andra längder.`,
      );
    },
    'planera omkrets area',
  );

  add(
    4,
    'share',
    'Dubbelt så många kulor',
    1,
    ({ level, int }) => {
      const n = int(2, level * 4 + 4);
      return q(
        'Visa med prickar.',
        text(
          `Lo har ${n} kulor. Kim har dubbelt så många. Hur många har Kim? Dela Kims kulor i två lika stora grupper. Hur många i varje?`,
        ) + line,
        `Kim har ${n * 2}. Varje grupp har ${n}.`,
        `Dubbla först ${n}. Ta sedan hälften av ${2 * n}.`,
      );
    },
    'proportionalitet',
  );
})();
