'use strict';
(() => {
  const { themes, topics, activities, independent } = Adventures;
  const { repeat } = Matte;
  const pictures = {
    space:
      '<g transform="rotate(32 40 40)"><path fill="#fa987a" d="M27 37 15 49v14l14-7h22l14 7V49L53 37"/><path fill="#ffbf52" d="M32 57Q31 67 40 76Q50 65 48 57Z"/><path fill="#cfe5ff" d="M28 56Q19 27 40 4Q61 27 52 56Z"/><path fill="#ff8678" d="M30 20Q34 10 40 4Q47 11 50 20Z"/><circle cx="40" cy="33" r="7" fill="#6b78df"/><path d="M28 49h24"/></g>',
    dino: '<path fill="#ffcb57" d="M13 57 4 44l11-3-7-13 13-1-3-14 17 4 5-13 10 15"/><path fill="#75d9a1" d="M11 70q-1-58 27-58 16 0 18 18 21 0 19 15c-1 16-23 13-32 13v12Z"/><circle cx="40" cy="30" r="3" fill="currentColor"/><path d="M65 39v2M46 46q7 8 14 2"/><path d="M18 45h5m-6 10h8" stroke="#367b66" stroke-width="5"/>',
    pirate:
      '<path fill="#ffca55" d="M39 7 61 14 39 21Z"/><path d="M39 7v49"/><path fill="#9ad7e7" d="M34 19 11 48h23Z"/><path fill="#ff9987" d="M44 23q18 5 25 25H44Z"/><path fill="#ffcf85" d="M5 54h70L61 68H19Z"/><path d="M8 71q8 6 16 0 8 6 16 0 8 6 16 0 8 6 16 0"/>',
    horse:
      '<path fill="#85543e" d="M40 11q32 0 33 46l-10-3 1 11-27-13Z"/><path fill="#ffca93" d="M39 69 36 49 23 58Q2 57 8 42L26 19 26 6l12 9L46 4v14q18 10 12 51Z"/><path fill="#89503b" d="M23 18q-6 5-7 14 13-2 23-16Z"/><path d="m14 36 12 18" stroke="#b84253" stroke-width="5"/><path d="M32 29v3m-17 13v1m6 5q8-1 10-7"/>',
    robot:
      '<path d="M40 24V9"/><circle cx="40" cy="10" r="6" fill="#ff9879"/><rect x="4" y="34" width="72" height="19" rx="6" fill="#ffce58"/><rect x="11" y="20" width="58" height="47" rx="10" fill="#91dcd3"/><rect x="19" y="29" width="42" height="23" rx="8" fill="#fff"/><path d="M30 37v6m20-6v6m-15 15q5 6 10 0" stroke-width="4"/>',
    ice: '<path fill="#ffce7e" d="M19 36h42L40 76Z"/><path d="M29 43l18 17m3-17L33 59"/><circle cx="40" cy="26" r="21" fill="#ffa8b9"/><path fill="#9adccb" d="M13 37q1-18 17-11 13-13 22 0 17-4 16 11-6 12-18 6-10 8-20 0-13 7-17-6Z"/><path d="M32 33v2m16-2v2m-11 2q3 4 6 0"/>',
  };
  function picture(theme) {
    return `<svg aria-hidden="true" viewBox="0 0 80 80" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">${pictures[theme]}</svg>`;
  }
  const colors = {
    Blå: '#80b9fc',
    Röd: '#ff8070',
    Gul: '#ffd353',
    Grön: '#83ce8b',
    Lila: '#c19bed',
    Orange: '#ffaf5d',
    Vit: '#fff',
  };
  const blank = '<span class="spaceLine"></span>';
  const ruled = '<div class="ruled"></div>';
  const note = (s) => `<p class="mission">${s}</p>`;
  const explain = (s) => `<div class="debrief">${s}</div>`;
  const grid = (cols, html, extra = '') =>
    `<div class="puzzleGrid ${extra}" style="--cols:${cols}">${html}</div>`;
  const item = (n, s) => `<div class="taskRow"><span class="badge">${n}</span><div>${s}</div></div>`;
  const write = (f, key) =>
    f.expr.includes('□')
      ? f.expr.replace('□', key ? `<b>${f.value}</b>` : blank)
      : `${f.expr} = ${key ? `<b>${f.value}</b>` : blank}`;
  const paragraphs = (items) =>
    `<div class="tasksLong">${items.map((s, i) => item(i + 1, s)).join('')}</div>`;
  const row = (arr) => `<tr>${arr.map((s) => `<td>${s}</td>`).join('')}</tr>`;
  const table = (headers, rows) =>
    `<table><thead><tr>${headers.map((h) => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map(row).join('')}</tbody></table>`;
  const modeNote = (friends) => (friends ? 'Svaret är talet som saknas. ' : '');
  const machineIcon = `<svg class="machineIcon" aria-hidden="true" viewBox="0 0 96 32" fill="none" stroke="currentColor"
    stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
    <path d="M4 16h19m-6-6 6 6-6 6M73 16h19m-6-6 6 6-6 6"/>
    <path d="M45 2h6l1 4 3 1 4-2 4 5-3 3v6l3 3-4 5-4-2-3 1-1 4h-6l-1-4-3-1-4 2-4-5 3-3v-6l-3-3 4-5 4 2 3-1Z"/>
    <circle cx="48" cy="16" r="4.5"/>
  </svg>`;
  function dots(f) {
    // Mörka och tomma prickar visar olika delar även vid svartvit utskrift.
    const add = f.sign === '+',
      sub = f.sign === '−';
    const group = f.sign === '×' || f.sign === '÷';
    const total = add ? f.a + f.b : f.sign === '×' ? f.a * f.b : f.a;
    if ((!group && total > 20) || (group && f.b > 4)) return '';
    const columns = group ? total / f.b : Math.min(total, 10);
    const rows = Math.ceil(total / columns);
    const marks = repeat(total, (i) => {
      const x = 12 + 22 * (i % columns),
        y = 12 + 24 * Math.floor(i / columns);
      const crossed = sub && i >= f.value;
      const hollow = (add && i >= f.a) || crossed || (group && i >= columns);
      return `<circle cx="${x}" cy="${y}" r="7" fill="${hollow ? 'none' : 'currentColor'}"/>${crossed ? `<path d="M${x - 8} ${y + 8}l16-16"/>` : ''}`;
    });
    return `<svg aria-hidden="true" viewBox="0 0 ${columns * 22 + 2} ${rows * 24}" width="${columns * 22 + 2}" height="${rows * 24}" stroke="currentColor" stroke-width="2">${marks}</svg>`;
  }
  function example(f, label = '1 · Exempel') {
    return `<div class="worked"><span>${label}</span><strong>${write(f, true)}</strong>${dots(f)}</div>`;
  }
  const views = {
    maze({ model: m, t, key, friends, plan }) {
      const { size, path, cells, low, from, to, middle } = m;
      const rule = middle
        ? `minst ${from} och högst ${to}`
        : low
          ? `${to} eller mindre`
          : `${from} eller större`;
      const order = middle ? ' Svaren får komma i valfri ordning.' : '';
      const content = cells
        .map((f, i) => {
          const step = path.indexOf(i),
            start = !i && plan.guide;
          return `<div class="mazeCell ${(key && step >= 0) || start ? 'route' : ''}">
          ${key && step >= 0 ? `<span class="step">${step + 1}</span>` : ''}
          ${key ? f.value : f.expr}<small>${key ? f.expr : start ? `<b>${f.value}</b>` : blank}</small>
          ${!key && plan.stage === 0 ? dots(f) : ''}</div>`;
        })
        .join('');
      const instruction = 'Gå en ruta i taget, uppåt, nedåt eller åt sidan.';
      const avoid = cells.find((f) => f.value < from || f.value > to);
      const reason =
        size === 3 && plan.stage > 0
          ? ` Till exempel är ${avoid.value} för ${avoid.value < from ? 'litet' : 'stort'}.`
          : '';
      return (
        note(
          `<strong>${t.goal}</strong> ${modeNote(friends)}Välj bara rutor där svaret är <strong>${rule}</strong>.${order} ${instruction}`,
        ) +
        `<div class="mazeBlock"><div>START ↓</div>${grid(size, content, 'maze')}<div>↑ MÅL</div></div>` +
        explain(
          key
            ? `Följ siffrorna i hörnen. Vägen går genom ${path.length} rutor med start och mål.${reason}`
            : plan.stage === 0
              ? 'Dra ett streck från start till mål.'
              : size === 3
                ? 'Rita vägen från start till mål. Visa en förbjuden ruta och förklara varför.'
                : 'Rita vägen från start till mål utan att gå på samma ruta två gånger. Hur många rutor, med start och mål? ' +
                  blank,
        )
      );
    },
    pixel({ model: m, key, friends, plan }) {
      const palette = ['Vit', ...m.colors];
      const legend = palette
        .map(
          (color, i) => `<div><strong><i style="background:${colors[color]}"></i>${color}</strong>
        ${m.legend[i]
          .map((f, j) => `<div>${write(f, key || (plan.guide && i === 1 && !j))}</div>`)
          .join('')}</div>`,
        )
        .join('');
      const tiles = m.cells.flat(),
        worked = plan.guide ? tiles.indexOf(m.legend[1][0]) : -1;
      const cells = tiles
        .map((f, i) => {
          const color = palette[m.legend.findIndex((group) => group.includes(f))];
          const show = key || i === worked;
          return `<div style="background:${show ? colors[color] : 'white'}">${key ? color[0] : f.value}</div>`;
        })
        .join('');
      const prompt =
        'Räkna ut vilka tal som hör till varje färg. Måla rutorna med de talen eller skriv färgens första bokstav.';
      return (
        note(modeNote(friends) + prompt + ' Låt rutor för vitt vara omålade.') +
        grid(4, legend, 'legend') +
        grid(m.cells[0].length, cells, `pixels mosaic${plan.pixelSize}`) +
        explain(
          key
            ? 'Varje bokstav visar färgens första bokstav. V betyder att rutan ska vara omålad.'
            : plan.guide
              ? `Talet ${m.legend[1][0].value} hör till färgen ${m.colors[0].toLowerCase()}. Hittar du fler rutor med samma tal?`
              : 'Vad föreställer bilden? ' + ruled,
        )
      );
    },
    code({ model: m, key, friends, plan }) {
      const part = m.total > 1 ? `Del ${m.index} av ${m.total}. ` : '';
      const first = plan.guide && m.key.length > 1;
      const legend = m.key
        .map(
          (e) =>
            `<div><strong>${e.letter}</strong>${write(e.fact, key || (first && e.letter === m.part[0]))}</div>`,
        )
        .join('');
      const cipher = m.cipher
        .map((v, i) =>
          v === null
            ? '<div class="wordGap"><b>•</b></div>'
            : `<div><b>${key || (first && i === 0) ? m.part[i] : '&nbsp;'}</b>${v}</div>`,
        )
        .join('');
      const next =
        m.index === m.total
          ? ''
          : m.continues
            ? ' Ordet fortsätter på nästa blad. Använd nyckeln där.'
            : ' Nästa blad har ett nytt ord och en egen nyckel.';
      const gap = m.cipher.includes(null) ? ' Punkten betyder mellanslag.' : '';
      const check = plan.level === 2 ? ' Välj en bokstav och visa vilket tal den hör till.' : '';
      const guide = first ? `${m.cipher[0]} betyder ${m.part[0]}. ` : '';
      return (
        note(
          `<strong>${part}Knäck koden!</strong> ${modeNote(friends)}Räkna ut talet för varje bokstav. Skriv bokstaven ovanför samma tal i koden.${gap}`,
        ) +
        grid(2, legend, 'letters') +
        grid(Math.min(8, m.cipher.length), cipher, 'cipher') +
        explain(
          (key
            ? `${m.total > 1 ? 'På det här bladet står det' : 'Meddelandet är'} <strong>${m.part}</strong>.`
            : guide + 'Läs från vänster till höger.' + check) + next,
        )
      );
    },
    mystery({ model: m, t, key, friends, plan }) {
      const simple = plan.clues === 1;
      const stars = simple && m.rows.every((r) => r.values[0] <= 10);
      const rows = m.rows.map((r) => [r.name, ...r.values.map((v) => (stars ? '★'.repeat(v) : v))]);
      const relation = {
        '≠': 'Inte lika många som svaret',
        '<': 'Färre än svaret',
        '>': 'Fler än svaret',
      };
      const clue = (f, i) => {
        const calculation = write(f, key || (plan.guide && i === 0 && !simple));
        const compare = m.clues.length === 3 ? `<b>${relation[m.relations[i]]}</b>` : '';
        return `<span class="clueField">${m.fields[i]}</span><span>${calculation}</span>${compare}`;
      };
      const solution = m.rows.find((row) => row.name === m.who).values;
      const proof = solution.map((v, i) => `${v} ${m.relations[i]} ${m.clues[i].value}`).join(', ');
      const reason = simple
        ? `${solution[0]} ${solution[0] === 1 ? 'stjärna' : 'stjärnor'}.`
        : m.clues.length === 2
          ? 'Båda talen stämmer.'
          : `Alla tre ledtrådarna stämmer. ${proof}.`;
      const question = `Vem hittade <strong>${t.object}</strong>? ${modeNote(friends)}`;
      return (
        note(
          question +
            (simple
              ? 'Räkna ut svaret på ledtråden. Vem har så många stjärnor?'
              : m.clues.length === 2
                ? 'Hitta raden där både stjärnorna och poängen stämmer med dina svar.'
                : 'Jämför talen i varje kolumn med svaret på ledtråden. Alla tre villkor ska stämma.'),
        ) +
        table(['Namn', ...m.fields], rows) +
        paragraphs(m.clues.map(clue)) +
        (simple && !key ? `<div class="clueDots">${dots(m.clues[0])}</div>` : '') +
        explain(
          key
            ? `Det var <strong>${m.who}</strong>. ${reason}`
            : plan.short
              ? 'Ringa in rätt namn.'
              : 'Vem är det? ' + ruled + 'Vilken ledtråd hjälpte dig mest? ' + ruled,
        )
      );
    },
    machine({ model: m, key, friends, plan }) {
      const { rule, facts, extra } = m;
      const examples = plan.level === 2 ? 2 : 3;
      const { a, b, sign, value } = facts[0];
      const actions = { '+': 'Lägg till', '−': 'Ta bort', '×': 'Multiplicera med', '÷': 'Dela med' };
      const action = friends ? `Ta ${a + value} minus talet som går in` : `${actions[sign]} ${b}`;
      const clue = extra
        ? 'Maskinen gör samma två steg på varje rad.'
        : 'Maskinen gör samma beräkning på varje rad.';
      const cell = (n, missing) => (missing ? (key ? `<b>${n}</b>` : blank) : n);
      return (
        note(
          key
            ? `<strong>${action}${extra ? ` och lägg sedan till ${extra}` : ''}.</strong> Så får du talet som kommer ut.`
            : `${clue} Jämför In och Ut på de färdiga raderna. Fyll i talen som saknas.`,
        ) +
        table(
          ['In', 'Maskin', 'Ut'],
          facts.map((f, i) => {
            const back = i >= facts.length - plan.level;
            return [
              cell(f.a, back),
              key ? rule.replace('in', f.a) : machineIcon,
              cell(f.value + extra, i >= examples && !back),
            ];
          }),
        ) +
        explain(
          key
            ? `<strong>Ut = ${rule}</strong>. De fetstilta talen fyller luckorna.`
            : 'Vad gör maskinen med talet? Berätta eller skriv.' +
                ruled +
                (plan.level === 2 ? 'Gör en ny rad som följer regeln. In ' + blank + '　 Ut ' + blank : ''),
        )
      );
    },
    bingo({ model: m, key, t, friends, plan }) {
      const n = m.facts.length,
        cols = n === 4 ? 2 : 3;
      const boards = [m.left, m.right]
        .map(
          (nums, i) =>
            `<div><h3>Spelare ${i + 1}</h3>${grid(cols, nums.map((v) => `<div>${v}</div>`).join(''), 'board')}</div>`,
        )
        .join('');
      const win =
        n === 9
          ? 'Tre kryss i rad ger bingo, även på snedden.'
          : n === 6
            ? 'Tre kryss i samma vågräta rad ger bingo.'
            : 'Två kryss i rad ger bingo, åt sidan eller uppifrån och ner.';
      const start =
        plan.guide && !key
          ? `Börja med den lösta uppgiften. Kryssa ${m.facts[0].value} på båda brickorna. `
          : '';
      return (
        note(
          `${modeNote(friends)}Välj en ny uppgift under brickorna. Räkna och kryssa svaret på båda brickorna. Fortsätt tills det blir bingo. Spelar ni två? Ta varsin bricka och turas om att välja. ${win} Ropa <strong>”${t.call}!”</strong>`,
        ) +
        grid(2, boards, 'players') +
        grid(
          cols,
          m.facts.map((f, i) => `<div>${write(f, key || (plan.guide && i === 0))}</div>`).join(''),
          'bingoCalls',
        ) +
        explain(
          start +
            'Vilken bricka får bingo först? Båda kan vinna samtidigt.' +
            (plan.level === 2 && !key ? ' Förklara ett av kryssen.' : ''),
        )
      );
    },
    drill({ model: m, t, key, friends, plan }) {
      const support = plan.guide && !key;
      return (
        note(`Hjälp ${t.people[0]} att räkna. ${modeNote(friends)}Skriv svaren.`) +
        (support ? example(m.facts[0]) : '') +
        grid(
          2,
          m.facts
            .slice(support ? 1 : 0)
            .map((f, i) =>
              item(i + 1 + Number(support), write(f, key) + (plan.stage === 0 && !key ? dots(f) : '')),
            )
            .join(''),
          'drills',
        ) +
        explain(
          key
            ? 'Låt barnet visa hur bilden eller uträkningen hör ihop med den valda uppgiften.'
            : plan.short
              ? 'Välj en uppgift. Visa med prickar eller en bild hur du räknar.' + ruled + ruled
              : plan.level === 2
                ? 'Välj en uppgift. Visa två olika sätt att lösa den.' + ruled + ruled
                : 'Välj en uppgift. Visa hur du räknade.' + ruled,
        )
      );
    },
    error({ model: m, key, friends, plan }) {
      const rows = m.facts.map((f, i) => {
        const guess = m.guesses[i];
        const shown = f.expr.includes('□') ? f.expr.replace('□', `<u>${guess}</u>`) : `${f.expr} = ${guess}`;
        const show = key || (plan.guide && !i);
        const row = [shown, show ? (guess === f.value ? 'Ja' : 'Nej') : 'Ja　/　Nej'];
        if (plan.stage > 0) row.push(show ? (guess === f.value ? '–' : f.value) : blank);
        return row;
      });
      const n = m.facts.filter((f, i) => f.value === m.guesses[i]).length;
      const fix =
        plan.stage === 0
          ? ''
          : friends
            ? ' Rätta det understrukna talet om det är fel.'
            : ' Skriv rätt svar på de rader där roboten har fel.';
      const example = plan.guide && !key ? ' Första raden är ett exempel.' : '';
      return (
        note(`Har roboten räknat rätt? Ringa in ja eller nej på varje rad.${fix}${example}`) +
        table(['Robotens svar', 'Stämmer det?', 'Rätta här'].slice(0, rows[0].length), rows) +
        explain(
          key
            ? `${n} rätt. När roboten räknar fel är svaret ${Math.abs(m.offset)} för ${m.offset > 0 ? 'stort' : 'litet'}.`
            : `Hur många rätt fick roboten? ${blank}${plan.guide ? ' Räkna med exemplet.' : ''}${plan.short ? '' : (plan.level === 2 ? '<br>Välj ett fel. Visa hur du kan kontrollera svaret.' : '<br>Vad har alla felsvar gemensamt?') + ruled}`,
        )
      );
    },
    scales({ model: m, key, friends, plan }) {
      const scales = m.facts
        .map((f, i) => {
          const w = m.weights[i],
            value = (f.value - w) / m.stars[i],
            solved = key || (plan.guide && !i);
          return `<div class="scalePuzzle">${friends ? `<p>${write(f, solved)}</p>` : ''}<div><span>${friends ? (solved ? f.value : blank) : key ? f.value : f.expr}</span><span>${w ? w + ' + ' : ''}${m.stars[i] === 2 ? '★ + ★' : '★'}</span></div>
        <svg viewBox="0 0 540 74" aria-hidden="true" stroke="currentColor" stroke-linejoin="round" stroke-width="3" fill="#b9e8d8">
        <path d="M10 5h235l-24 23H34zM295 5h235l-24 23H319z"/><path d="M123 28v10h294V28" fill="none"/><path d="m270 38 24 30h-48z" fill="#ffce68"/></svg>
        <b>★ = ${solved ? value : blank}</b></div>`;
        })
        .join('');
      const transfer = friends ? 'Fyll i luckan ovanför vågen. Skriv samma tal på vänster skål. ' : '';
      const pair = m.stars.includes(2) ? ' Två stjärnor på samma våg väger lika mycket.' : '';
      return (
        note(
          `${transfer}Varje våg är en ny gåta. Båda sidor väger lika mycket.${pair} Vad väger en stjärna?`,
        ) + scales
      );
    },
    odd({ model: m, key, friends, plan }) {
      // Sök en egenskap som bara ett svar har. Det finns fler rimliga val.
      const reason = (group, i) => {
        const values = group.facts.map((f) => f.value);
        for (const [test, label] of [
          [(v) => v % 2 === 0, 'jämnt'],
          [(v) => v % 2 === 1, 'udda'],
          [(v) => v < 10, 'ensiffrigt'],
          [(v) => v % 10 === 0, 'ett helt tiotal'],
        ]) {
          const matching = values.filter(test);
          if (matching.length === 1) return `Bara ${matching[0]} är ${label}.`;
        }
        return i === 0 ? `${group.least} är minst.` : `${group.most} är störst.`;
      };
      return (
        note(
          `${modeNote(friends)}Skriv svaren. Välj ett svar i varje rad som skiljer sig från de andra. Ringa in det och förklara varför. Flera val går bra!`,
        ) +
        m.groups
          .map((g, i) => {
            const tiles = g.facts.map((f) => `<div>${f.expr}<b>${key ? f.value : blank}</b></div>`).join('');
            const prompt = key
              ? `Ett förslag. ${reason(g, i)}`
              : plan.short
                ? ''
                : 'Jag väljer ' + blank + ' för att …' + ruled;
            return `<div class="oddGroup">${grid(g.facts.length, tiles, 'compareTiles')}${prompt}</div>`;
          })
          .join('') +
        explain(
          key
            ? 'Andra förslag går bra om barnet kan förklara vad som skiljer rutan från de andra.'
            : plan.guide || plan.short || plan.level === 2
              ? 'Kan du välja en annan ruta att ta bort? Förklara varför.' + (plan.short ? '' : ruled)
              : 'Skriv fyra egna tal. Välj ett som skiljer sig från de andra och förklara varför.' + ruled,
        )
      );
    },
    explore({ model: m, key, friends, plan }) {
      const change = m.facts[1].value - m.facts[0].value;
      const rows = m.facts.map((f, i) => [
        !key && i === m.facts.length - 1 ? 'Nästa tal i mönstret' : f.expr,
        key || i < (plan.guide ? 2 : 1) ? f.value : blank,
      ]);
      const step = change > 0 ? 'ökar' : 'minskar';
      const last = m.facts.at(-1).value;
      return (
        note(
          modeNote(friends) +
            'Räkna ut svaren. De ökar eller minskar med samma steg hela tiden. Fortsätt mönstret i den sista svarsrutan.',
        ) +
        table(['Uppgift', 'Svar'], rows) +
        explain(
          key
            ? `Svaren ${step} med ${Math.abs(change)} varje gång. Sista steget blir ${last - change} ${change > 0 ? '+' : '−'} ${Math.abs(change)} = ${last}.`
            : plan.short
              ? 'Ringa in rätt ord. Svaren blir större / mindre.'
              : 'Hur ändras svaren från rad till rad? Visa hur du hittade sista talet.' + ruled + ruled,
        )
      );
    },
    shop({ model: m, key, t, plan }) {
      const [a, b, c] = m.prices,
        cost = a + c;
      const ask = (s, ans) => s + (key ? ` <b>${ans}</b>` : ruled);
      const tasks = [
        ask(
          `Vad kostar ${t.shop[0]} och ${t.shop[2]} ihop?${plan.guide ? `　${a} + ${c}` : ''}`,
          `${cost} kr`,
        ),
        ask(
          `Du köper varorna i fråga 1 och betalar med ${m.cash} kr. Hur mycket får du tillbaka?`,
          `${m.cash - cost} kr`,
        ),
      ];
      if (plan.stage >= 1)
        tasks.push(
          ask(
            'Köp två varor för samma summa som i fråga 1. Välj en annan kombination. Du får ta två av samma sort.',
            `Köp ${t.shop[1]} två gånger. ${b} + ${b} = ${cost} kr.`,
          ),
        );
      if (plan.stage >= 2)
        tasks.push(
          plan.level === 2 && plan.grade >= 3
            ? ask(
                `Du har ${m.cash} kr igen. Köp så många du kan av den billigaste varan. Hur många får du? Hur mycket blir över?`,
                `${Math.floor(m.cash / a)} stycken, ${m.cash % a} kr över.`,
              )
            : ask('Hitta på en ny vara. Rita den och skriv priset.', 'Eget förslag med pris.') +
                (key ? '' : ruled),
        );
      return (
        note(`${t.people[0]} öppnar butik. Du får köpa flera av samma sort.`) +
        grid(
          3,
          t.shop
            .map(
              (name, i) =>
                `<div>${name}<b>${m.prices[i]} kr</b>${plan.stage === 0 ? dots({ sign: '+', a: m.prices[i], b: 0 }) : ''}</div>`,
            )
            .join(''),
          'prices',
        ) +
        paragraphs(tasks)
      );
    },
    design({ model: m, key, plan, t }) {
      const { blocks, sizes } = m;
      const lengths = blocks.map((r) => 2 * (r.width + r.height));
      const total = sizes.reduce((a, b) => a + b);
      const fence = plan.grade >= 3 && plan.stage >= 3;
      const cells = repeat(120, (i) => {
        const k = blocks.findIndex(
          (r) =>
            i % 12 >= r.x &&
            i % 12 < r.x + r.width &&
            Math.floor(i / 12) >= r.y &&
            Math.floor(i / 12) < r.y + r.height,
        );
        return `<div>${k >= 0 && (key || (!k && plan.guide)) ? 'ABC'[k] : ''}</div>`;
      });
      const labels = sizes.length === 2 ? 'A och B' : 'A, B och C';
      const extra =
        plan.level === 2
          ? key
            ? ` ${sizes[0]} rutor kan också bilda en enda rad.`
            : ' Kan du beskriva en annan form för A med lika många rutor?'
          : '';
      const fenceQuestion = fence
        ? '<br>Extra om du vill. En rutsida är 1 m. Hur många meter staket behövs totalt om varje rektangel får ett eget staket?' +
          ruled
        : '';
      return (
        note(
          `Rita en rektangel för varje område. Skriv rätt bokstav i rutorna. Lämna minst en tom rad eller kolumn mellan rektanglarna.${plan.guide ? ' Område A är redan ritat.' : ''}`,
        ) +
        `<h3>${sizes.map((n, i) => `${'ABC'[i]} · ${t.areas[i]}: ${n} rutor`).join('　')}</h3>` +
        grid(12, cells, 'plot') +
        explain(
          key
            ? `Ett exempel. ${sizes.join(' + ')} = ${total} rutor.${extra}${fence ? ` Staket på bilden. ${lengths.join(' + ')} = ${lengths.reduce((sum, n) => sum + n, 0)} m. Andra former kan ge en annan längd.` : ''}`
            : `Hur många rutor täcker ${labels} tillsammans? ${blank}${extra}${fenceQuestion}`,
        )
      );
    },
    race({ model: m, key, plan }) {
      const k = m.limit;
      const moves = ['1 eller 2', '1, 2 eller 3', '1, 2, 3 eller 4'][k - 2];
      return (
        note(
          `Starta på 0. Gå ${moves} steg längs pilarna. Ringa in talet du landar på. Spelar du själv? Nå exakt 20 på så få drag som möjligt. Spelar ni två? Turas om på samma bana. Fortsätt där den andra stannade. Den som når exakt 20 vinner!`,
        ) +
        repeat(
          plan.level + 1,
          (i) =>
            `<div class="raceTrack"><h3>Omgång ${i + 1}</h3>${grid(
              7,
              repeat(21, (i) => {
                const j = i >= 7 && i < 14 ? 20 - i : i;
                const arrow = j === 20 ? '' : j === 6 || j === 13 ? '↓' : j >= 7 && j < 13 ? '←' : '→';
                return `<div>${key && (20 - j) % (k + 1) === 0 ? `<b>${j}</b>` : j}<small>${arrow}</small></div>`;
              }),
              'track',
            )}</div>`,
        ) +
        explain(
          key
            ? `Spelar du själv behövs minst ${Math.ceil(20 / k)} drag. Spelar ni två? ${k === 2 ? 'Börja med 2.' : 'Låt den andra börja.'} Svara så att två drag ihop blir ${k + 1}. Sikta på de markerade talen.`
            : plan.guide
              ? 'Om du står på 3 och går två steg hamnar du på 5.'
              : 'Vilka tal är bra att stå på? Varför?',
        )
      );
    },
    dice({ model: m, key, plan }) {
      const labels = ['Tusental', 'Hundratal', 'Tiotal', 'Ental'].slice(-m.digits);
      return (
        note(
          'Använd varje kast en gång per rad. Spelar du själv? Skriv största möjliga tal på rad 1 och minsta på rad 2. Spelar ni två? Ta varsin rad. Dölj kasten och visa ett i taget. Båda skriver siffran i en tom ruta på sin rad. Flytta inga siffror. Störst tal vinner!',
        ) +
        m.rounds
          .map((rolls, i) => {
            const sorted = [...rolls].sort((a, b) => a - b);
            return table(
              ['Omgång ' + (i + 1), ...labels],
              [
                ['Kast', ...rolls],
                ['Rad 1', ...(key ? [...sorted].reverse() : labels.map(() => blank))],
                ['Rad 2', ...(key ? sorted : labels.map(() => blank))],
              ],
            );
          })
          .join('') +
        explain(
          key
            ? 'Facit visar största och minsta tal. Vid spel vinner det större talet. Vid lika vinner båda.'
            : plan.guide
              ? `En sexa längst till vänster är värd ${6 * 10 ** (m.digits - 1)}.`
              : 'Var vill du helst lägga en sexa? Varför?',
        )
      );
    },
  };

  function sheet(page, index, count, key) {
    const { id, theme, topic } = page,
      t = themes[theme],
      title = activities[id];
    const main = views[id]({ ...page, t, key, friends: topic === 'friends' || topic === 'hundred' });
    const help = {
      half: '½ betyder hälften. Dela i två lika stora delar.',
      quarter: '¼ betyder en fjärdedel. Dela i fyra lika stora delar.',
      double: 'Dubbelt så många får du om du lägger ihop två lika stora grupper.',
    };
    // Även momentets namn och ordinarie bildstöd kan avslöja maskinens regel.
    const secret = id === 'machine' && !key;
    const heading = secret ? t.site : `${t.site} · ${independent[id] || topics[topic]}`;
    const hint = !key && !secret && !independent[id] && page.plan.guide && help[topic];
    return `<section class="paper adventurePaper level${page.plan.level} ${key ? 'key' : ''}" data-activity="${id}">
      <div class="questHead"><div><span>${heading}</span>
      <h2>${title}</h2><div class="sub">${key ? 'Facit · Matteverkstan' : 'Namn <span></span>'}</div></div>${picture(theme)}</div>
      <div class="questBody">${hint ? `<div class="mathHint">${hint}</div>` : ''}${main}</div>
      <div class="paperFoot"><span>${key ? 'Hur kändes det?　 □ Själv　 □ Med hjälp　 □ En annan dag' : 'Vill du göra det här igen?　 □ Ja　 □ Kanske　 □ Prova något annat'}</span><span>${index + 1} / ${count}</span></div>
    </section>`;
  }
  Object.assign(Adventures, { sheet, picture });
})();
