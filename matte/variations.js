'use strict';
// Varje sort ger ett självständigt papperskort. Verktygen är frivilliga.
(() => {
  const { register, question: q, text, line, eq, svg, repeat, dot, rect, label, path, num } = Matte;
  const { grid, degrees } = Matte.paper;
  const add =
    (group) =>
    (id, name, first, make, keywords = '') => {
      const t = register(group)(id, name, first, make);
      Object.assign(t, { investigation: true, keywords });
    };
  const number = add(0),
    calc = add(1),
    algebra = add(2),
    shape = add(3),
    measure = add(4),
    data = add(5);
  const list = (n, f) => Array.from({ length: n }, (_, i) => f(i));
  const squares = (n) => (n === 1 ? '1 ruta' : n + ' rutor');
  const row = (values) => text(values.join(' · '));
  const extra = (task, kind, config = {}) => ({ ...task, tool: { kind, ...config } });
  const ink = '#819bad';

  // Tal, talsystem och beräkningar
  number(
    'doors',
    'Udda och jämna husnummer',
    2,
    ({ level, int, pick, shuffle }) => {
      const a = int(1, [6, 19, 65][level]),
        b = a + 5 + level;
      const odd = pick([true, false]);
      const cards = shuffle(list(b - a + 1, (i) => a + i));
      const valid = cards.filter((n) => n > a && n < b && n % 2 === Number(odd)).sort((x, y) => x - y);
      return q(
        'Ringa in alla husnummer som passar båda ledtrådarna.',
        text(`Numret ska vara ${odd ? 'udda' : 'jämnt'}. Det ska vara större än ${a} och mindre än ${b}.`) +
          row(cards) +
          line,
        valid.join(', '),
        `Ta bort gränserna först. ${odd ? 'Udda' : 'Jämna'} tal slutar på ${odd ? '1, 3, 5, 7 eller 9' : '0, 2, 4, 6 eller 8'}.`,
      );
    },
    'jämföra gränser udda jämna',
  );

  number(
    'calendar',
    'Vilken dag på lägret?',
    1,
    ({ level, int }) => {
      const start = int(1, [4, 10, 20][level]),
        n = 5 + level,
        k = int(2, n);
      const ordinal = ['första', 'andra', 'tredje', 'fjärde', 'femte', 'sjätte', 'sjunde'][k - 1];
      return q(
        `Ringa in lägrets ${ordinal} dag.`,
        text('Rutorna visar datumen för lägret. Första dagen står längst till vänster.') +
          svg(
            n * 36 + 10,
            58,
            repeat(n, (i) => rect(5 + i * 36, 9, 36, 38) + label(23 + i * 36, 34, start + i, 18)),
            'Lägerdagar i datumordning',
          ) +
          text('Hur många lägerdagar är kvar efter dagen du ringat in?') +
          line,
        `Den ${start + k - 1} i månaden. ${n - k} kvar.`,
        `Räkna datumet ${start} som dag ett. Efter dag ${k} återstår ${n} − ${k} dagar.`,
      );
    },
    'ordningstal datum',
  );

  number(
    'swapDigits',
    'Siffror som byter plats',
    2,
    ({ int, level, pick }) => {
      const a = int(1, 6),
        b = int(a + 1, 9),
        base = level ? pick(list(level === 1 ? 4 : 9, (i) => i + 1).filter((digit) => digit !== a)) * 100 : 0;
      const n = base + 10 * a + b,
        m = base + 10 * b + a;
      return q(
        'Byt plats på tiotalssiffran och entalssiffran.',
        eq(n) +
          text(`Vad är siffran ${a} värd före och efter bytet? Dela upp det nya talet i talsorter.`) +
          line +
          line,
        `${a * 10} blir ${a}.`,
        `${m} = ${base ? base + ' + ' : ''}${b * 10} + ${a}. Siffran ${a} flyttas till entalsplatsen.`,
      );
    },
    'platsvärde positionssystem',
  );

  number(
    'museum',
    'Romerska och egyptiska tal',
    3,
    ({ level, int, pick }) => {
      const t = int(1, level + 1),
        u = int(1, 3) + (level && pick([true, false]) ? 5 : 0);
      const roman = 'X'.repeat(t) + (u >= 5 ? 'V' : '') + 'I'.repeat(u % 5);
      return q(
        'Från romerska till egyptiska tal.',
        eq(roman) +
          text(
            'X betyder tio, V fem och I ett. Skriv talet med dagens siffror. Rita en båge (∩) för varje tiotal och ett streck för varje ental.',
          ) +
          line,
        `${10 * t + u} = ${'∩'.repeat(t)} ${'I'.repeat(u)}`,
        `${t} tiotal och ${u} ental. Romarnas V motsvarar fem streck i det egyptiska talet.`,
      );
    },
    'historiska talsystem romerska egyptiska',
  );

  number(
    'berries',
    'Bären på tårtan',
    2,
    ({ int, level }) => {
      const d = [2, 3, 4][level],
        n = int(2, 4 + level),
        k = level === 2 ? int(1, 3) : 1;
      return q(
        'Varje rad visar bären på en tårtbit. Ringa in din del.',
        text(
          `${d * n} bär delas lika på ${d} tårtbitar. Du får ${k} ${k === 1 ? 'bit' : 'bitar'}. Hur många bär får du totalt?`,
        ) +
          svg(
            230,
            110,
            repeat(d, (j) =>
              repeat(n, (i) => dot(115 + (i - (n - 1) / 2) * 28, 55 + (j - (d - 1) / 2) * 25, 8, 'none')),
            ),
            'Bär i lika långa rader',
          ) +
          line,
        `${k * n} bär`,
        `En bit får ${d * n} ÷ ${d} = ${n} bär. Du får ${k}/${d} av alla bär.`,
      );
    },
    'andel bråk av antal',
  );

  number(
    'ribbon',
    'Från bråkband till tallinje',
    3,
    ({ int, level }) => {
      const d = [2, 4, 6][level],
        k = int(1, d - 1),
        start = level === 0 ? int(0, 1) : int(0, level + 1);
      const band = repeat(d, (i) => rect(21 + (i * 210) / d, 5, 210 / d, 22, i < k ? ink : 'none'));
      return q(
        'Hur stor del av bandet är skuggad?',
        svg(
          248,
          94,
          band +
            path('M21 57H231') +
            repeat(d + 1, (i) => path(`M${21 + (i * 210) / d} 51v12`)) +
            label(21, 83, start) +
            label(231, 83, start + 1),
          'Band och graderad tallinje',
        ) +
          text(
            `Säg och skriv bråket. Börja vid ${start} och gå ett steg åt höger per skuggad del. Markera punkten. Mellan vilka heltal hamnar du?`,
          ) +
          line,
        `${k}/${d}. Streck nummer ${k} efter ${start}.`,
        `${k} ${d === 2 ? 'halv' : d === 4 ? 'fjärdedel' : 'sjättedel'}${k > 1 ? 'ar' : ''}. Punkten ligger mellan ${start} och ${start + 1}.`,
      );
    },
    'bråk på tallinjen',
  );

  calc(
    'lostChange',
    'Rätta växeln',
    3,
    ({ level, int, pick }) => {
      const cash = [50, 100, 200][level],
        price = int(12, cash - 12),
        change = cash - price;
      const given = change + pick([-10, -1, 1, 10]);
      return extra(
        q(
          'Butiken gav fel växel. Rätta felet.',
          text(
            `Du betalar med ${cash} kr för en bok som kostar ${price} kr. Du får ${given} kr tillbaka. Ställ upp subtraktionen. Fick du för mycket eller för lite?`,
          ) +
            line +
            line,
          `${change} kr i växel. Du fick ${Math.abs(given - change)} kr för ${given > change ? 'mycket' : 'lite'}.`,
          `Kontrollera med addition. ${price} + ${change} = ${cash}.`,
        ),
        'calculator',
      );
    },
    'uppställning subtraktion miniräknare rimlighet',
  );

  calc(
    'stepSize',
    'Hur långt går roboten?',
    2,
    ({ int, level, pick }) => {
      const step = [2, 5, 10][level],
        n = int(3, 5 + level),
        value = n * step,
        close = pick([true, false]);
      const guess = value + (close ? pick([-1, 1]) : step * 3);
      return q(
        'Hur långt går roboten?',
        text(
          `En robot går ${n} steg på ${step} cm var. Lo gissar att den går ${guess} cm totalt. Hur många cm skiljer det mellan gissningen och rätt svar? Är det mindre än ett steg?`,
        ) +
          line +
          line,
        `Roboten går ${value} cm. Felet är ${Math.abs(guess - value)} cm.`,
        `${n} × ${step} = ${value}. Felet är ${close ? 'mindre' : 'större'} än ett steg på ${step} cm.`,
      );
    },
    'uppskatta rimlighet',
  );

  number(
    'thaw',
    'Temperaturen passerar noll',
    4,
    ({ int, level, pick }) => {
      const from = int(1, level * 5 + 4),
        to = int(1, level * 4 + 5),
        warm = pick([true, false]);
      const a = warm ? -from : from,
        b = warm ? to : -to;
      return q(
        'Hur många grader ändrades temperaturen?',
        text(
          `Först var det ${a} °C, sedan ${b} °C. Markera båda temperaturerna. Rita en pil från den första till den andra. Blev det varmare eller kallare?`,
        ) +
          svg(260, 50, path('M8 16H252M130 9v14') + label(130, 42, 0), 'Tallinje med noll i mitten') +
          line,
        `${from + to} grader ${warm ? 'varmare' : 'kallare'}.`,
        `Räkna först ${from} steg till noll och sedan ${to} steg till.`,
      );
    },
    'temperatur negativa tal',
  );

  number(
    'stretch',
    'Hitta den saknade täljaren',
    4,
    ({ int, level }) => {
      const d = int(2, level * 2 + 4),
        n = int(1, d - 1),
        m = int(2, level + 3);
      return q(
        'Fyll i täljaren så att bråken blir lika stora.',
        eq(`${n}/${d} = ___/${m * d}`) +
          text(
            'Hur många delar i bråket till höger motsvarar en del i bråket till vänster? Visa med en bild eller en beräkning.',
          ) +
          line,
        `${n * m}/${d * m}`,
        `Varje del blir ${m} nya. Multiplicera både ${n} och ${d} med ${m}.`,
      );
    },
    'likvärdiga bråk förlänga',
  );

  number(
    'highJump',
    'Längsta hoppet',
    4,
    ({ int, level, pick }) => {
      const a = int(1, 3 + level),
        t = int(1, 8),
        u = int(1, 9);
      const mark = a * 100 + 10 * t + u,
        other = a * 100 + 10 * (t + (level === 2 ? 1 : 0));
      const first = pick([true, false]),
        fmt = (n) => num(n / 100);
      return q(
        'Vem hoppade längst?',
        text(
          `Mio hoppade ${fmt(first ? mark : other)} m och Lo ${fmt(first ? other : mark)} m. Dela upp båda längderna i hela meter, tiondelar och hundradelar.`,
        ) +
          text(level ? 'Hur många cm skiljer det?' : 'Skriv också båda längderna med två decimaler.') +
          line,
        `${first === mark > other ? 'Mio' : 'Lo'}. ${Math.abs(mark - other)} cm skiljer.`,
        `${fmt(mark)} = ${a} + 0,${t} + 0,0${u}. ${fmt(other)}0 har noll hundradelar.`,
      );
    },
    'decimaler jämföra platsvärde',
  );

  number(
    'seats',
    'Andelen bokade platser',
    5,
    ({ int, level }) => {
      const d = [4, 5, 10][level],
        k = int(1, d - 1),
        total = int(2, 5 + 2 * level) * d;
      return q(
        'Hur många platser är bokade?',
        text(`Bussen har ${total} platser, lika många per ruta. Mörka rutor visar bokade platser.`) +
          svg(
            244,
            45,
            repeat(d, (i) => rect(12 + (i * 220) / d, 4, 220 / d, 37, i < k ? ink : 'none')),
            'Andel bokade platser',
          ) +
          text('Skriv andelen i bråkform, decimalform och procentform.') +
          line,
        `${(k * total) / d} platser.`,
        `${k}/${d} = ${num(k / d)} = ${(100 * k) / d} %. En ruta står för ${total / d} platser.`,
      );
    },
    'procent bråk decimalform andel',
  );

  calc(
    'ticketOrder',
    'Biljetter och avgift',
    4,
    ({ int, level, pick }) => {
      const n = int(2, 4 + level),
        price = int(3, 8 + level * 5),
        fee = int(2, level * 3 + 5);
      const right = `${n} × ${price} + ${fee}`,
        wrong = `${n} × (${price} + ${fee})`,
        once = pick([true, false]);
      return q(
        'Vilket uttryck visar hela priset med avgift? Räkna ut både A och B.',
        text(
          `${n} biljetter kostar ${price} kr styck. Avgiften är ${fee} kr ${once ? 'för hela köpet' : 'per biljett'}.`,
        ) +
          text(`A　${right}`) +
          text(`B　${wrong}`) +
          line,
        `${once ? 'A' : 'B'} passar. A ger ${n * price + fee} kr, B ger ${n * (price + fee)} kr.`,
        'I A räknar du gånger först. I B räknar du parentesen först. Där blir det en avgift för varje biljett.',
      );
    },
    'prioriteringsregler parenteser',
  );

  calc(
    'parcel',
    'Klarar paketet viktgränsen?',
    5,
    ({ int, level }) => {
      const a = 10 * int(1, 4) + int(1, 9),
        b = 10 * int(1, 3) + int(1, 9);
      const limit = Math.floor((a + b) / 10) + int(0, 1);
      const precision = level === 2 ? 100 : 10;
      const x = level === 2 ? a * 10 + int(1, 9) : a,
        y = level === 2 ? b * 10 + int(1, 9) : b;
      const total = (x + y) / precision;
      const guess = Math.round(x / precision) + Math.round(y / precision);
      return extra(
        q(
          'Kan sakerna skickas ihop? Räkna bara deras vikt.',
          text(
            `Paketet får väga högst ${limit} kg. Vikterna är ${num(x / precision)} kg och ${num(y / precision)} kg. Avrunda varje vikt till hela kg och addera. Visa sedan den exakta summan.`,
          ) +
            (level ? text('Ger överslaget samma beslut?') : '') +
            line,
          `${total <= limit ? 'Ja' : 'Nej'}, ${num(total)} kg.`,
          `Överslaget ger ${guess} kg. ${guess <= limit === total <= limit ? 'Samma beslut.' : 'Olika beslut.'} Jämför det exakta svaret med ${limit} kg.`,
        ),
        'calculator',
      );
    },
    'decimaltal överslag miniräknare',
  );

  calc(
    'cloth',
    'Räcker tyget till två flaggor?',
    5,
    ({ level, int }) => {
      const d = [4, 8, 10][level],
        n = int(1, d - 1),
        part = int(1, d / 2);
      return q(
        'Räcker en meter tyg?',
        text(
          `Till två flaggor behövs ${n}/${d} m och ${part}/${d} m. Jämför först varje bit med en halv meter. Skriv summan som bråk. Jämför med 1 m.`,
        ) +
          line +
          line,
        `${n + part <= d ? 'Ja' : 'Nej'}, ${n + part}/${d} m.`,
        `En halv är ${d / 2}/${d}. Lägg ihop täljarna. En hel är ${d}/${d}.`,
      );
    },
    'bråk överslag skriftlig addition',
  );

  // Algebra, mönster och stegvisa instruktioner
  algebra(
    'testStar',
    'Pröva stjärnans värde',
    2,
    ({ level, int, pick }) => {
      const a = int(1, 5 + level * 6),
        v = int(2, 6 + level * 4),
        delta = pick([-1, 0, 1]),
        guess = v + delta;
      const right = a + v;
      return q(
        'Stämmer förslaget? Rätta om det behövs.',
        eq(`${a} + ☆ = ${right}`) +
          text(
            `Lo föreslår att ☆ är ${guess}. Sätt in talet i stället för ☆. Blir båda sidor lika mycket värda?`,
          ) +
          line,
        `${delta ? 'Nej' : 'Ja'}, ☆ = ${v}.`,
        delta
          ? `Förslaget ger ${a + guess}. ${delta > 0 ? 'Minska' : 'Öka'} med 1 så blir båda sidor ${right}.`
          : `Båda sidor är ${right}. Inget behöver ändras.`,
      );
    },
    'likhet okänt tal symbol',
  );

  algebra(
    'jumps',
    'Hitta steget i talföljden',
    2,
    ({ level, int }) => {
      const step = int(1, level + 3),
        a = int(1, 6 + level * 5),
        b = a + step * 4;
      return q(
        'Talen ökar lika mycket varje gång. Fyll i luckorna.',
        text(`${a}　___　${a + step * 2}　___　${b}`) +
          text(
            `Hur stora är hoppen? Skriv en ny följd med totalt ${5 + level} tal. Börja med ${a}. Välj en annan hopplängd och skriv din regel.`,
          ) +
          line +
          line,
        `${a + step} och ${a + step * 3}. Steget är ${step}.`,
        `Exempel med steg ${step + 1} blir ${list(5 + level, (i) => a + (step + 1) * i).join(', ')}. Andra följder går bra.`,
      );
    },
    'talföljd mönster',
  );

  algebra(
    'stamp',
    'Stämpelns mönster',
    1,
    ({ level, shuffle, int }) => {
      const shapes = shuffle(['○', '△', '□', '☆']).slice(0, 2 + level),
        pattern = shapes.join('');
      const lost = int(0, shapes.length - 1);
      return q(
        'Samma stämpel används tre gånger.',
        eq(pattern + '　' + shapes.map((v, i) => (i === lost ? '_' : v)).join('') + '　' + pattern) +
          text(
            'Rita det som fattas. Gör en annan stämpel med samma former. Rita den två gånger och beskriv regeln.',
          ) +
          line,
        shapes[lost],
        `Stämpeln är ${pattern}. Ett annat förslag är ${[...shapes].reverse().join('').repeat(2)}.`,
      );
    },
    'geometriskt mönster figurer',
  );

  algebra(
    'bridgeRoute',
    'Kortaste vägen över bron',
    2,
    ({ int, level }) => {
      const x = int(2, 3 + level),
        y = int(1, 2 + level);
      const sx = 20,
        sy = 102,
        tx = sx + 40 * x,
        ty = sy - 20 * y;
      const shown = svg(
        268,
        118,
        repeat(13, (i) => path(`M${10 + 20 * i} 12v100`)) +
          repeat(6, (i) => path(`M10 ${12 + 20 * i}h240`)) +
          dot(sx, sy, 6) +
          label(sx + 20 * x, ty + 5, 'B', 14) +
          label(tx, sy + 5, 'X', 14),
        'Startprick, bron B och målet X',
      );
      return q(
        'Gå från pricken via B till X.',
        text(
          'Skriv en pil per ruta. Gå bara uppåt, nedåt eller åt höger. Prova din väg. Använd så få steg som möjligt.',
        ) +
          shown +
          line,
        `${2 * (x + y)} steg.`,
        `En väg är ${x} höger, ${y} upp, ${x} höger och ${y} ner. Visa var du passerar bron.`,
      );
    },
    'programmering instruktioner pilar',
  );

  algebra(
    'savings',
    'Hur mycket sparar Lo?',
    4,
    ({ level, int }) => {
      const start = int(2, 9 + 10 * level),
        n = int(2, 3 + level),
        v = int(2, 6 + level * 3),
        total = start + n * v;
      return q(
        'Skriv en ekvation. Lös den steg för steg.',
        text(
          `Lo har ${start} kr. Efter ${n} veckor har Lo ${total} kr. Varje vecka sparar Lo lika mycket, x kr. Vad är x? Visa varje steg på båda sidor.`,
        ) +
          line +
          line,
        `${start} + ${n}x = ${total}. x = ${v} kr.`,
        `Dra bort ${start} på båda sidor. Då är ${n}x = ${n * v}. Dela båda sidor med ${n}.`,
      );
    },
    'ekvation algebra okänd',
  );

  algebra(
    'frame',
    'Hur ändras ramens omkrets?',
    5,
    ({ level, int }) => {
      const h = int(2, 4 + level * 3),
        a = int(h + 1, h + 4),
        b = a + level + 1;
      return q(
        'Skriv ett uttryck med x för ramens omkrets.',
        text(
          `En rektangulär ram är ${h} cm hög och x cm bred. Skissa ramen. Vad blir omkretsen när x är ${a} cm? Och när x är ${b} cm?`,
        ) +
          line +
          line,
        `(2x + ${2 * h}) cm. ${2 * (a + h)} cm och ${2 * (b + h)} cm.`,
        `Lägg ihop två bredder och två höjder. Varje extra cm på bredden ökar omkretsen med 2 cm.`,
      );
    },
    'variabel uttryck rektangel',
  );

  algebra(
    'codeArea',
    'Pilprogram med given area',
    5,
    ({ level, int }) => {
      const w = int(2, 4 + level),
        h = int(2, 3 + level);
      return extra(
        q(
          'Visa vägen med fyra pilar. Skriv antalet steg vid varje pil.',
          text(
            `Rita en rektangel med bredd ${w} rutor och area ${w * h} rutor. Börja och sluta på pricken. Testa pilarna.`,
          ) +
            grid(7, 5, true) +
            line,
          `→ ${w}　↑ ${h}　← ${w}　↓ ${h}`,
          `Höjden är ${w * h} ÷ ${w} = ${h}. Även omvänd väg fungerar.`,
        ),
        'program',
        { w, h, area: w * h, limit: 4 },
      );
    },
    'pilblock algoritm programmering area',
  );

  // Geometri och mätning
  shape(
    'shelves',
    'Rita runt stjärnan',
    1,
    ({ level, pick }) => {
      const side = pick(['vänster', 'höger']),
        v = pick(['ovanför', 'under']),
        symbol = pick(['triangel', 'kvadrat', 'cirkel']);
      return q(
        'Börja vid stjärnan.',
        text(
          `Rita en ${symbol} direkt till ${side} om stjärnan. Rita en prick i rutan ${v} din figur. ${level ? 'Var är pricken jämfört med stjärnan?' : 'Var är figuren jämfört med pricken?'}`,
        ) +
          svg(
            160,
            94,
            repeat(3, (j) => repeat(3, (i) => rect(35 + i * 30, 2 + j * 30, 30, 30))) +
              label(80, 54, '★', 18),
            'Stjärna i mitten av nio rutor',
          ) +
          (level === 2 ? text('Beskriv vägen från pricken tillbaka till stjärnan.') : line),
        level
          ? `Pricken är ${v} och till ${side} om stjärnan.`
          : `Figuren är ${v === 'under' ? 'ovanför' : 'under'} pricken.`,
        `Tillbaka går du ett steg ${v === 'under' ? 'upp' : 'ner'} och ett åt ${side === 'höger' ? 'vänster' : 'höger'}.`,
      );
    },
    'lägesord figurer',
  );

  shape(
    'shapeClue',
    'Gissa figuren från ledtrådarna',
    1,
    ({ pick, level }) => {
      const options = [
        ['triangel', 'tre raka sidor', 'tre hörn'],
        ['kvadrat', 'fyra lika långa sidor och fyra räta vinklar', 'fyra hörn'],
        ['cirkel', 'formen av en helt rund ring', 'inga hörn'],
        ['rektangel', 'fyra räta vinklar och två längre sidor', 'fyra hörn'],
        ['femhörning', 'fem raka sidor', 'fem hörn'],
        ['sexhörning', 'sex raka sidor', 'sex hörn'],
      ];
      const [name, clue, corners] = pick(options.slice(0, 4 + level));
      return q(
        'Vad heter figuren? Rita den.',
        text(`Jag har ${clue}. Hur många hörn har jag?`) +
          (level
            ? text(
                level === 1
                  ? 'Rita en större figur av samma sort.'
                  : name === 'cirkel'
                    ? 'Kan en månghörning ha bara ett hörn?'
                    : 'Rita en månghörning med ett hörn till.',
              )
            : '') +
          grid(10, 5),
        `En ${name} har ${corners}.`,
        level === 2 && name === 'cirkel'
          ? 'En månghörning kan inte ha bara ett hörn.'
          : 'Kontrollera att alla ledtrådar passar bilden.',
      );
    },
    'geometri tvådimensionell form',
  );

  shape(
    'towers',
    'Vilka kroppar kan staplas?',
    2,
    ({ level, shuffle }) => {
      const things = shuffle(['klot', 'cylinder', 'kon', 'rätblock']).slice(0, 2 + level);
      const valid = things.filter((v) => ['cylinder', 'rätblock'].includes(v));
      return q(
        'Vilka kan stå mitt i ett torn?',
        row(things) +
          text(
            'Det behövs en plan yta både upptill och nedtill. Ringa in alla som passar. Skriv ”ingen” om ingen passar. Förklara ditt val.',
          ) +
          line,
        valid.join(' och ') || 'Ingen av dem.',
        'Ett rätblock och en stående cylinder har plana, parallella ytor. Konen har en spets och klotet har inga plana ytor.',
      );
    },
    'kroppar klot kon cylinder rätblock',
  );

  // Utgå från två avläsningar, en balans eller en starttid. Att pröva med egna redskap är frivilligt.
  function practical(task, prompt, body, tip) {
    return { ...task, practical: q(prompt, text(body), 'Eget mätresultat', tip) };
  }
  measure(
    'brokenRuler',
    'Den trasiga linjalen',
    2,
    ({ int, level }) => {
      const start = int(2, 5 + level * 4),
        length = int(2, 6 + level * 2);
      const ruler = svg(
        268,
        72,
        rect(14, 4, length * 23, 18, ink) +
          path('M14 30h230') +
          repeat(11, (i) => path(`M${14 + 23 * i} 30v12`) + label(14 + 23 * i, 59, start + i, 13)) +
          label(254, 16, 'cm', 13),
        'En bit över en skala som inte börjar vid noll',
      );
      return practical(
        q(
          'Nollan saknas. Hur lång är biten?',
          text('Gissa först. Läs av båda ändarna och räkna skillnaden.') + ruler + line,
          `${length} cm`,
          `${start + length} − ${start} = ${length}. Räkna mellanrummen mellan strecken.`,
        ),
        'Prova med ett sudd.',
        'Gissa längden. Mät först från noll och sedan från ett annat streck på en linjal.',
        'Jämför skillnaderna.',
      );
    },
    'längd uppskatta linjal',
  );

  measure(
    'weights',
    'Vikterna på vågen',
    3,
    ({ level, int }) => {
      const a = 10 * int(1, 4 + level * 3),
        b = 5 * int(1, 4 + level),
        extra = level === 2 ? int(1, 4) : 0;
      const weights = [a, b, ...(extra ? [extra] : [])];
      const balance = svg(
        266,
        108,
        path('M14 66H252M133 66l-20 35h40Z') +
          rect(22, 14, 81, 52) +
          label(62, 47, 'Paket') +
          weights
            .map(
              (v, i) =>
                rect(205 + (i - weights.length / 2) * 40, 30, 40, 36) +
                label(205 + (i - (weights.length - 1) / 2) * 40, 53, v + ' g', 12),
            )
            .join(''),
        'Våg i balans med paket till vänster och vikter till höger',
      );
      return practical(
        q(
          'Vågen är i balans. Vad väger paketet?',
          text('Gissa först. Räkna sedan ut paketets vikt i gram.') + balance + line,
          `${a + b + extra} g`,
          `Båda sidor väger lika mycket. Lägg ihop ${weights.join(' + ')} gram.`,
        ),
        'Väg flera saker tillsammans.',
        'Gissa vad två frukter väger. Väg var och en och sedan båda på en köksvåg.',
        'Jämför summan med den sista vägningen.',
      );
    },
    'massa gram jämvikt',
  );

  measure(
    'refill',
    'Fyll kannan till strecket',
    3,
    ({ level, int }) => {
      const step = level === 2 ? 2 : 1,
        fill = int(1, 4 + level),
        target = int(fill + 1, 8);
      const jug = svg(
        250,
        148,
        rect(68, 138 - 16 * fill, 92, 16 * fill, '#adc7da') +
          path('M68 4v134h92V4') +
          repeat(9, (i) => path(`M144 ${138 - 16 * i}h16`) + label(182, 142 - 16 * i, i * step, 13)) +
          label(217, 16, 'dl') +
          label(37, 142 - 16 * target, 'Mål', 14) +
          path(`M55 ${138 - 16 * target}h78`),
        'Kanna med vatten och en mållinje',
      );
      return practical(
        q(
          'Hur många dl behöver du hälla i för att nå målstrecket?',
          text('Gissa först. Läs av vattenytan och målet.') + jug + line,
          `${step * (target - fill)} dl`,
          `Målet är ${target * step} dl. Nu finns ${fill * step} dl. Ta skillnaden.`,
        ),
        'Mät upp vatten.',
        'Gissa vad som ryms i en mugg. Fyll den och mät med ett decilitermått.',
        'Jämför resultatet med din gissning.',
      );
    },
    'volym mått',
  );

  measure(
    'lap',
    'Jämför två varvtider',
    2,
    ({ level, int }) => {
      const a = int(6, 12 + level * 8),
        b = a + int(1, 4 + level * 2),
        first = int(0, 1) ? a : b;
      return practical(
        q(
          'Vilket varv gick snabbast?',
          text('Klockan går utan att nollställas. Gissa först. Räkna sedan ut tiden för varje varv.') +
            svg(
              264,
              68,
              ['Start', 'Ett varv', 'Två varv']
                .map(
                  (title, i) =>
                    label(44 + 88 * i, 15, title, 14) +
                    rect(6 + 88 * i, 23, 76, 37) +
                    label(44 + 88 * i, 48, [0, first, a + b][i] + ' s', 18),
                )
                .join(''),
              'Tidtagning i sekunder',
            ) +
            line,
          `Varv ${first === a ? 1 : 2}. Det tog ${a} sekunder.`,
          `Andra varvet tog ${a + b} − ${first} = ${a + b - first} sekunder. Kortast tid vinner.`,
        ),
        'Ta tid på två försök.',
        'Gissa tiden för att skriva ditt namn två gånger. Läs av tidtagaruret efter varje gång utan att stoppa det.',
        'Dra bort första tiden för att få den andra.',
      );
    },
    'tid sekunder uppskatta',
  );

  measure(
    'paces',
    'Mät i steg och fotlängder',
    3,
    ({ level, int }) => {
      const n = int(2, 4 + level),
        ratio = level === 2 ? 3 : 2;
      return q(
        'Hur lång är hela sträckan i steg och i fotlängder?',
        text(`Ett steg för Kim är ${ratio} fotlängder. Mellan två långa streck är det ett steg.`) +
          svg(
            260,
            62,
            path('M10 31H250') +
              repeat(n * ratio + 1, (i) =>
                path(`M${10 + (i * 240) / (n * ratio)} ${i % ratio ? 22 : 9}v${i % ratio ? 18 : 44}`),
              ),
            'Sträcka med långa och korta streck',
          ) +
          text('Räkna mellanrummen från första till sista strecket.') +
          line,
        `${n} steg och ${n * ratio} fotlängder.`,
        `Räkna mellanrummen. Ett steg motsvarar ${ratio} små mellanrum. Fötter kan vara olika långa.`,
      );
    },
    'äldre längdmått',
  );

  shape(
    'stair',
    'Förstora en trappa',
    3,
    ({ level, int }) => {
      const a = int(1, level === 0 ? 2 : 3),
        b = int(1, level === 0 ? 2 : 3);
      return q(
        'Rita trappan i två storlekar.',
        text(
          `Börja nedtill. Rita två trappsteg, vart och ett ${squares(a)} åt höger och ${b} uppåt. Rita sedan två steg med dubbel bredd och höjd.${level === 2 ? ' Hur halverar du tillbaka?' : ''}`,
        ) + grid(6 * a + 2, 4 * b + 1),
        `Stora steg går ${2 * a} åt höger och ${2 * b} upp.`,
        'Börja nedtill. Dubbla varje längd i båda riktningarna. Dela alla längder med två för att få ursprunget.',
      );
    },
    'förstora förminska skala',
  );

  shape(
    'kite',
    'Spegla halva flygdraken',
    2,
    ({ level, int }) => {
      const left = int(1, 3),
        high = int(1, 2 + level);
      const field =
        repeat(9, (i) => (i === 4 ? '' : path(`M${12 + i * 24} 5v120`))) +
        repeat(6, (i) => path(`M12 ${5 + 24 * i}h192`));
      return q(
        'Gör draken symmetrisk.',
        text('Den streckade linjen är spegellinjen. Rita den andra halvan till höger.') +
          svg(
            216,
            130,
            `<g stroke="#98a4b7" stroke-width="1">${field}</g><path stroke-dasharray="5 4" d="M108 5v120"/><path stroke-width="3" d="M108 5L${108 - left * 24} ${5 + high * 24}L108 125"/>`,
            'Halv flygdrake med lodrät spegellinje',
          ),
        `Högra hörnet hamnar ${left} steg till höger, ${high} steg ner från toppen.`,
        'Dra linjer till toppen och botten. Drakens pinne i mitten är en spegellinje.',
      );
    },
    'spegling symmetri vardag',
  );

  shape(
    'tent',
    'Tältets vikmönster',
    5,
    ({ level, int }) => {
      const side = level + 2,
        len = int(side + 1, 8 + level);
      return q(
        'Skissa ett vikmönster för hela tältet.',
        text(
          `Gavlarna är två liksidiga trianglar med sidan ${side} m. Tältet är ${len} m långt och har golv. Ta med alla ytor och skriv deras mått. Skissen behöver inte vara skalenlig.`,
        ) + grid(13, 7),
        `2 trianglar och 3 rektanglar på ${side} × ${len} m.`,
        'Lägg rektanglarna sida vid sida längs långsidorna. Rita en triangel vid varje kortsida av den mittersta.',
      );
    },
    'prisma konstruktion tredimensionell geometri',
  );

  measure(
    'twoRays',
    'Vinkeln mellan strålarna',
    5,
    ({ level, int }) => {
      const step = [30, 15, 5][level],
        a = step * int(1, 60 / step),
        b = step * int(Math.ceil(75 / step), 150 / step);
      const ray = (v) =>
        path(`M125 112l${91 * Math.cos((v * Math.PI) / 180)} ${-91 * Math.sin((v * Math.PI) / 180)}`);
      return q(
        'Är vinkeln mindre än, lika med eller större än 90°?',
        text(
          'Gissa först. Läs av båda strålarna på samma skala. Räkna ut vinkeln mellan dem. Ett steg är 5°.',
        ) +
          svg(250, 123, degrees(false) + ray(a) + ray(b) + dot(125, 112, 3), 'Två strålar och en gradskala') +
          line,
        `${b - a}°. ${b - a === 90 ? 'Rät' : b - a > 90 ? 'Trubbig' : 'Spetsig'} vinkel.`,
        `Dra bort det lägre gradtalet. ${b}° − ${a}° = ${b - a}°.`,
      );
    },
    'grader mäta vinkel',
  );

  measure(
    'floorTiles',
    'Golvet under mattan',
    5,
    ({ level, int }) => {
      const w = int(4, 6 + level),
        h = int(3, 4 + level);
      const floor =
        repeat(h, (j) => repeat(w, (i) => rect(7 + 20 * i, 6 + 20 * j, 20, 20))) +
        rect(27, 26, (w - 2) * 20, (h - 2) * 20, ink);
      return practical(
        q(
          'Hur stor är hela golvytan?',
          text('Gissa först. Varje platta är 1 m². En matta döljer några plattor. Hur många döljs?') +
            svg(w * 20 + 14, h * 20 + 12, floor, 'Rutgolv med en matta över mitten') +
            line,
          `${w * h} m². ${(w - 2) * (h - 2)} plattor döljs.`,
          `Antalet plattor på golvet är ${w} × ${h}. Under mattan är det ${w - 2} × ${h - 2}.`,
        ),
        'Jämför två ytor i cm².',
        'Gissa arean av ett bokomslag och ett vykort. Mät längd och bredd på båda.',
        'Multiplicera längd och bredd. Hur stor är skillnaden?',
      );
    },
    'mäta area',
  );

  shape(
    'joined',
    'Staket runt två parker',
    4,
    ({ level, int }) => {
      const h = int(2, 3 + level),
        w = h + int(1, 2 + level);
      return q(
        'Hur långt staket behövs runt båda parkerna tillsammans?',
        text(
          `Två rektangulära parker är ${w * h} m² var och ${h} m breda. De delar en sida på ${h} m. Rita dem. En ruta är 1 m². Uppskatta och beräkna bara ytterkanten.`,
        ) + grid(2 * w + 2, h + 2),
        `${2 * (2 * w + h)} m.`,
        `Varje park är ${w} m lång. Hela rektangeln är ${2 * w} × ${h} m. Räkna inte skarven i mitten.`,
      );
    },
    'omkrets planering area',
  );

  shape(
    'corners',
    'Symmetri med prickar i hörnen',
    4,
    ({ level, pick, shuffle }) => {
      const n = level + 1;
      const points = [
        [0, 0],
        [1, 0],
        [1, 1],
        [0, 1],
      ];
      const corner = pick([0, 1, 2, 3]);
      const second = pick([true, false]) ? [corner, (corner + 2) % 4] : shuffle([0, 1, 2, 3]).slice(0, n);
      const sets = [shuffle([0, 1, 2, 3]).slice(0, n), second];
      const draw = (s, i) =>
        rect(16 + 134 * i, 10, 90, 90) +
        s.map((j) => dot(26 + 134 * i + 70 * points[j][0], 20 + 70 * points[j][1], 5)).join('');
      const count = (s) => (s.length === 2 && Math.abs(s[1] - s[0]) === 2 ? 2 : 1);
      return q(
        'Rita alla symmetrilinjer.',
        svg(256, 112, sets.map(draw).join(''), 'Två kvadrater med markerade hörn') +
          text('Speglingen ska passa både kvadraten och prickarna. Har figurerna lika många symmetrilinjer?'),
        `${count(sets[0])} till vänster och ${count(sets[1])} till höger.`,
        'Pröva lodrätt, vågrätt och båda diagonalerna. En prick på linjen speglas i sig själv.',
      );
    },
    'symmetri spegelbild',
  );

  shape(
    'mapTrail',
    'Karta över en stig',
    3,
    ({ level, int }) => {
      const unit = [2, 5, 10][level],
        x = int(2, 7),
        y = int(1, 4);
      return q(
        'Rita stigen i mindre skala.',
        text(
          `En sida på en ruta motsvarar ${unit} m i verkligheten. Stigen går ${x * unit} m åt höger och ${y * unit} m uppåt. Börja vid pricken. Hur många rutor lång är hela stigen?`,
        ) + grid(7, 5, true),
        `${x} åt höger, ${y} uppåt. Totalt ${x + y} rutor.`,
        `Dela varje verklig längd med ${unit} för att få längden på kartan.`,
      );
    },
    'förminska skala',
  );

  // Slump, undersökningar och kombinationer
  data(
    'removeBall',
    'En kula tas ur påsen',
    2,
    ({ level, int, pick }) => {
      const a = int(3, 5 + level),
        b = a + int(-1, 1),
        c = pick(['vit', 'svart']);
      const w = a - Number(c === 'vit'),
        k = b - Number(c === 'svart');
      return q(
        'Jämför chanserna efter att en kula tagits bort.',
        text(
          `I en påse finns ${a} vita och ${b} svarta kulor. Ta bort en ${c} kula. Rita det som är kvar. Du drar utan att titta. Är vit eller svart troligast, eller är chansen lika stor?`,
        ) +
          line +
          line,
        w === k ? 'Lika stor chans.' : w > k ? 'Vit.' : 'Svart.',
        `Vita kvar ${w}. Svarta kvar ${k}. Jämför antalen efter att kulan tagits bort.`,
      );
    },
    'sannolikhet slump',
  );

  data(
    'dicePath',
    'Nå målet med ett enda drag',
    3,
    ({ level, int, pick }) => {
      const here = int(2, 8 + level * 5),
        target = here + int(2, 5),
        bonus = int(1, 3),
        roll = int(1, 6);
      const fixed = here + bonus === target;
      return q(
        'Vilket drag ger störst chans att landa exakt på målet?',
        text(
          `Du står på ${here}. Målet är ${target}. Välj ett säkert hopp på ${bonus} steg eller ett tärningskast med 1 till 6 steg. Förklara ditt val. Träffar du målet om du slår ${roll}?`,
        ) + line,
        fixed ? 'Välj det säkra hoppet.' : 'Välj tärningen.',
        `Det behövs ${target - here} steg. ${fixed ? 'Hoppet träffar säkert.' : 'Bara ett kast av sex träffar.'} Kastet ${roll} ${here + roll === target ? 'träffar' : 'missar'} målet.`,
      );
    },
    'strategi sannolikhet problemlösning',
  );

  data(
    'voteBars',
    'Röster om en utflykt',
    2,
    ({ level, int, shuffle }) => {
      const n = [7, 10, 12][level],
        a = int(2, n - 2),
        b = n - a;
      const entries = shuffle([...Array(a).fill('S'), ...Array(b).fill('P')]);
      const labels = ['Skog', 'Park'];
      const bars = labels
        .map(
          (v, j) => label(27, 23 + j * 33, v, 14) + repeat(n, (i) => rect(55 + i * 18, 5 + j * 33, 18, 24)),
        )
        .join('');
      return extra(
        q(
          'Skog eller park? Visa rösterna.',
          text(entries.join('  ')) +
            text('S är skog. P är park. Fyll en ruta per röst från vänster. Hur många röster skiljer det?') +
            svg(280, 70, bars, 'Två rader för staplar'),
          `Skog ${a}, park ${b}. ${a === b ? 'Oavgjort.' : `${a > b ? 'Skog' : 'Park'} fick ${Math.abs(a - b)} ${Math.abs(a - b) === 1 ? 'röst' : 'röster'} fler.`}`,
          `Kontrollera att det blir ${n} röster. Jämför staplarnas längd.`,
        ),
        'chart',
        { labels, n },
      );
    },
    'statistik observationer diagram',
  );

  data(
    'borrow',
    'Rita ett diagram över boklån',
    3,
    ({ level, grade, int }) => {
      const unit = grade < 4 ? 1 : [2, 5, 10][level];
      const counts = [int(1, 2 + level), int(2, 4 + level), int(1, 4 + level)];
      const table = counts
        .map(
          (v, i) =>
            rect(5 + i * 80, 3, 80, 64) +
            label(45 + i * 80, 25, ['Mån', 'Tis', 'Ons'][i], 18) +
            label(45 + i * 80, 58, v * unit, 20),
        )
        .join('');
      return q(
        'Rita en stapel per dag.',
        svg(250, 71, table + path('M5 34H245'), 'Antal lån per dag') +
          text(`1 ruta = ${unit} lån. Hur många lån totalt?`) +
          grid(10, 7),
        `${counts.reduce((s, n) => s + n, 0) * unit} lån.`,
        `Från vänster blir stapelhöjderna ${counts.map(squares).join(', ')}.${unit === 1 ? '' : ' Dela varje antal med ' + unit + '.'}`,
      );
    },
    'tolka tabell diagram skala',
  );

  data(
    'diceAudit',
    'Räkna förluster i två spel',
    5,
    ({ level, int, pick, shuffle }) => {
      const [left, right] = shuffle([int(1, 3), int(4, 5)]),
        n = [12, 24, 36][level];
      const run = () => list(5 + level, () => int(1, 6)),
        a = run(),
        b = run();
      const x = a.filter((v) => v <= left).length,
        y = b.filter((v) => v <= right).length;
      const bad = pick(['A', 'B']);
      const report = (game, v) => {
        const shown = bad === game ? (v === 0 ? 1 : v - 1) : v;
        return shown + (shown === 1 ? ' förlust' : ' förluster');
      };
      return extra(
        q(
          'Antalet förluster är fel i ett av spelen. Rätta felet.',
          text(
            `Tärningen har sex sidor. Högst ${left} i A och högst ${right} i B ger förlust. I vilket spel är risken att förlora minst per kast?`,
          ) +
            text(`A　${a.join(' ')}　→ ${report('A', x)}`) +
            text(`B　${b.join(' ')}　→ ${report('B', y)}`) +
            line,
          `Rätta ${bad}. A har ${x}, B har ${y}.`,
          `${left < right ? 'A' : 'B'} är säkrast. Risken är ${left}/6 i A och ${right}/6 i B per kast även om en kort serie kan visa annat.`,
        ),
        'dice',
        { left, right, n },
      );
    },
    'jämföra risk sannolikhet tärning',
  );

  data(
    'routes',
    'Kombinera buss och tåg',
    4,
    ({ level, int }) => {
      const n = int(2, 3 + level),
        m = int(2, 3 + level);
      return q(
        'Rita ett träddiagram med en gren för varje buss och sedan en för varje tåg.',
        text(
          `Till torget går ${n} olika bussar. Därifrån går ${m} olika tåg. Para varje buss med varje tåg. Hur många resvägar finns? Ett tåg ställs in. Hur många resvägar finns kvar?`,
        ) +
          line +
          line,
        `${n * m} vägar. Sedan ${n * (m - 1)}.`,
        `Varje buss har ${m} grenar. Stryk en gren för varje buss. Då försvinner ${n} vägar.`,
      );
    },
    'kombinatorik träddiagram',
  );

  data(
    'newFriend',
    'Nya par i klubben',
    5,
    ({ int, level }) => {
      const n = int(3, 4 + level);
      return q(
        'Hur många nya par får klubben?',
        text(
          `I klubben finns ${n} barn. Ett nytt barn börjar. Ge varje barn en bokstav. Lista de nya paren. Hur många olika par kan bildas före och efter? Räkna varje par en gång.`,
        ) +
          line +
          line,
        `${n} nya. Från ${(n * (n - 1)) / 2} till ${(n * (n + 1)) / 2} par.`,
        `Det nya barnet kan bilda ett par med var och en. Före fanns ${n} × ${n - 1} ÷ 2 par.`,
      );
    },
    'kombinatorik par',
  );

  data(
    'missingScore',
    'Räkna ut poängen som saknas',
    5,
    ({ level, int, shuffle }) => {
      const n = 3 + level,
        mean = int(3, 6 + level * 3),
        offset = int(1, mean - 1);
      const values = shuffle([mean - offset, ...Array(n - 2).fill(mean)]);
      return q(
        'Vilken poäng saknas?',
        text(
          `Efter ${n} rundor var medelvärdet ${mean} poäng. Poängen från sista rundan går inte att läsa.`,
        ) +
          row([...values, '?']) +
          text('Räkna ut summan som behövs. Kontrollera medelvärdet.') +
          line,
        `${mean + offset} poäng.`,
        `Totalt behövs ${n} × ${mean} = ${n * mean}. De synliga poängen ger ${n * mean - mean - offset}.`,
      );
    },
    'medelvärde statistik',
  );

  data(
    'scoreBoard',
    'Median och typvärde i bowling',
    6,
    ({ int, level, shuffle }) => {
      const delta = int(1, level + 2),
        n = int(delta + 1, 6 + level * 4);
      const mode = n + (int(0, 1) ? 0 : 4) * delta,
        median = n + 2 * delta;
      const values = shuffle([
        n,
        n + delta,
        median,
        n + 3 * delta,
        n + 4 * delta,
        mode,
        mode === n ? n + 5 * delta : n - delta,
      ]);
      return q(
        'Vilka två tal ska stå på skyltarna?',
        row(values) +
          text(
            'En skylt visar medianen och en visar typvärdet. Sortera poängen. Skriv rätt tal på varje skylt. Förklara hur du hittade de två talen.',
          ) +
          line +
          line,
        `Median ${median}, typvärde ${mode}.`,
        `${values
          .slice()
          .sort((a, b) => a - b)
          .join(', ')}. Det fjärde talet står i mitten. Bara ${mode} finns två gånger.`,
      );
    },
    'median typvärde sortera',
  );

  data(
    'ownDots',
    'Välj lägesmått för antal prickar',
    6,
    ({ level, int }) => {
      const n = 5 + level * 2,
        cap = int(4, 6 + level * 2);
      return q(
        'Samla egna data.',
        text(
          `Rita minst 1 och högst ${cap} prickar i varje ruta. Skriv antalet för varje ruta. Välj median, typvärde eller medelvärde. Räkna ut det. Varför passar ditt mått?`,
        ) +
          svg(
            280,
            48,
            repeat(n, (i) => rect(4 + (i * 270) / n, 2, 270 / n, 44)),
            'Tomma rutor för observationer',
          ) +
          line,
        'Flera svar är möjliga.',
        `Det ska finnas ${n} värden. Sortera för median, jämför antal för typvärde eller dela summan med ${n} för medelvärde. Be om en motivering.`,
      );
    },
    'statistik eget lägesmått',
  );

  // Samband, förändring och egna problem
  data(
    'pencils',
    'Vad kostar pennorna?',
    2,
    ({ level, int }) => {
      const n = 2 * int(1, 2 + level),
        price = int(2, 3 + level),
        cost = n * price;
      return q(
        'Alla pennor kostar lika mycket styck.',
        text(
          `Kim köper ${n} pennor för ${cost} kr. Lo köper dubbelt så många som Kim. Sam köper hälften så många som Kim. Vad betalar Lo och Sam var för sig?`,
        ) +
          line +
          line,
        `Lo betalar ${2 * cost} kr och Sam ${cost / 2} kr.`,
        `Lo köper ${2 * n} pennor och Sam ${n / 2}. Priset är ${price} kr per penna.`,
      );
    },
    'dubbelt hälften proportionellt samband',
  );

  data(
    'mixture',
    'Andelen svarta pärlor',
    5,
    ({ level, int }) => {
      const d = [4, 5, 10][level],
        n = int(1, d - 1),
        k = int(2, 4 + level);
      return q(
        'Behåll andelen svarta pärlor.',
        text(
          `Av ${d} pärlor är ${n} ${n === 1 ? 'svart' : 'svarta'}. Hur många svarta behövs i en rad med ${k * d} pärlor? Visa andelen som bråk, procent och decimaltal.`,
        ) +
          line +
          line,
        `${n * k} svarta pärlor.`,
        `${n}/${d} = ${n * k}/${d * k} = ${(n * 100) / d} % = ${num(n / d)}. Antalet pärlor är ${k} gånger så stort.`,
      );
    },
    'proportionalitet andel procent',
  );

  data(
    'movePoint',
    'Flytta en punkt i ett koordinatsystem',
    5,
    ({ level, int }) => {
      const step = [1, 2, 5][level],
        x = int(1, 4),
        y = int(1, 3),
        dx = int(1, 2),
        dy = int(1, 2);
      const picture =
        repeat(7, (i) => path(`M${31 + i * 30} 6v120`) + label(31 + i * 30, 142, i * step, 13)) +
        repeat(6, (j) => path(`M31 ${126 - j * 24}h180`) + label(15, 131 - j * 24, j * step, 13)) +
        dot(31 + 30 * x, 126 - 24 * y, 4) +
        label(227, 130, 'x', 15) +
        label(31, -3, 'y', 13);
      return q(
        'Läs av punkten och skriv koordinaterna.',
        svg(245, 168, '<g transform="translate(0 18)">' + picture + '</g>', 'Punkt på graderade axlar') +
          text(
            `Från punkten går du ${squares(dx)} åt höger och ${dy} uppåt. Markera och skriv de nya koordinaterna.`,
          ),
        `(${x * step}, ${y * step}) blir (${(x + dx) * step}, ${(y + dy) * step}).`,
        `Varje ruta motsvarar ${step} steg på båda axlarna. Läs först x och sedan y.`,
      );
    },
    'koordinatsystem gradering',
  );

  data(
    'candle',
    'Rita en graf över hur ljuset brinner',
    6,
    ({ int, level }) => {
      const speed = int(1, 3 + level),
        t = int(2, 3 + level);
      return q(
        'Rita en graf över hur många centimeter som brunnit upp.',
        text(
          `Efter ${t} timmar har ${t * speed} cm brunnit upp. Ljuset brinner lika fort i 6 timmar. Visa 0 till 6 timmar på x-axeln och antal cm på y-axeln. Välj skala.`,
        ) + grid(10, 8),
        `Efter 6 timmar har ${speed * 6} cm brunnit upp.`,
        `En linje från (0, 0) till (6, ${6 * speed}). En ruta kan visa 1 timme åt höger och ${speed} cm uppåt.`,
      );
    },
    'proportionellt samband graf axlar',
  );

  data(
    'transfer',
    'Blir det fler kulor i påsarna?',
    1,
    ({ int, level, pick }) => {
      const a = int(3, 5 + level * 3),
        b = int(2, level ? 5 + level * 3 : 4),
        c = int(1, level ? a - 1 : Math.min(a - 1, 10 - a - b)),
        add = pick([true, false]);
      return q(
        'Har Lo rätt? Visa med prickar.',
        text(
          `Lo har ${a} kulor i en påse och ${b} i en annan. ${add ? `Lo lägger ${c === 1 ? 'en ny kula' : c + ' nya kulor'} i den andra påsen.` : `Lo flyttar ${c === 1 ? 'en kula' : c + ' kulor'} från första till andra påsen.`} Lo säger att det nu finns fler kulor totalt.`,
        ) + line,
        `${add ? 'Ja' : 'Nej'}. Först ${a + b}, sedan ${a + b + (add ? c : 0)}.`,
        `${add ? a : a - c} + ${b + c} = ${a + b + (add ? c : 0)}. ${add ? 'Nya kulor kom till.' : 'En flytt ändrar inte antalet.'}`,
      );
    },
    'resonemang mängd',
  );

  data(
    'ownTrip',
    'Egna frågor om bussresan',
    2,
    ({ level, int }) => {
      const start = int(4, 8 + level * 5),
        off = int(1, start - 1),
        on = int(2, 4 + level * 3);
      return q(
        level === 2 ? 'Skriv två olika frågor om bussresan.' : 'Skriv en egen fråga om bussresan.',
        text(`En buss har ${start} passagerare. Vid hållplatsen stiger ${off} av och ${on} på.`) +
          text(
            [
              'Använd minst två av talen. Svara på din fråga.',
              'Använd alla tre talen. Svara på din fråga.',
              'Svara på båda frågorna. Visa hur du räknar.',
            ][level],
          ) +
          line +
          line,
        'Exempel på lösning',
        `Hur många åker vidare? ${start} − ${off} + ${on} = ${start - off + on}.${level === 2 ? ' Hur många satt kvar? ' + (start - off) + '.' : ''} Kontrollera att frågan går att besvara.`,
      );
    },
    'formulera problem vardag',
  );
})();
