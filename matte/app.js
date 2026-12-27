'use strict';
(() => {
  const { groups, available, sample, lookup, build } = Matte;
  const $ = (id) => document.getElementById(id);
  const icons = {
    book: 'M12 6Q7 3 2 5v15q5-2 10 1 5-3 10-1V5q-5-2-10 1v15',
    help: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20M9 9a3 3 0 1 1 5 2.2Q12 12 12 14m0 3h.01',
    print: 'M6 8V3h12v5M6 18H3V8h18v10h-3M6 14h12v7H6zM17 11h1',
    paper: 'M5 3h9l5 5v13H5zM14 3v6h5M9 13h6m-6 4h6',
    check: 'M9 12l2 2 5-5M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0',
    spark: 'M10 4Q10 13 2 13Q10 13 10 22Q10 13 18 13Q10 13 10 4ZM19 2v6m-3-3h6',
    pencil: 'M4 16 17 3Q18 2 19 3l2 2q1 1 0 2L8 20l-5 1zM14 6l4 4',
    grid: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
    refresh: 'M20 5v5h-5M4 19v-5h5M4.6 9A8 8 0 0 1 20 10M4 14a8 8 0 0 0 15.4 1',
    shuffle: 'M3 6h2c6 0 7 12 13 12h3m-3-3 3 3-3 3M3 18h3q2 0 4-3m4-6q2-3 4-3h3m-3-3 3 3-3 3',
    left: 'M15 6l-6 6 6 6',
    right: 'M9 6l6 6-6 6',
    x: 'M6 6l12 12M6 18 18 6',
    compass: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M16 8l-2.5 5.5L8 16l2.5-5.5z',
    tal: 'M5 8l3-3v14m6-11a3 3 0 1 1 6 1l-6 10h7',
    calc: 'M3 7h8M7 3v8m8-4h6M4 15l6 6m-6 0 6-6m5 1h6m-6 4h6',
    pattern: 'M8 3l5 8H3zM13 18a4 4 0 1 1 8 0 4 4 0 0 1-8 0M3 15h6v6H3z',
    space: 'M3 18 12 3l9 15zM12 3v15',
    clock: 'M12 6v6l4 2M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0',
    bars: 'M4 21V10h4v11m2 0V4h4v17m2 0V14h4v7M2 21h20',
  };
  const icon = (id) =>
    `<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="${icons[id]}"/></svg>`;
  const tile = (t) =>
    `<span class="tile g${t.group}">${icon(['tal', 'calc', 'pattern', 'space', 'clock', 'bars'][t.group])}</span>`;
  document.querySelectorAll('[data-icon]').forEach((i) => (i.outerHTML = icon(i.dataset.icon)));

  const pencil = `<svg class="mascot" viewBox="0 0 166 82" aria-hidden="true" stroke="#262b49" stroke-width="2.3" stroke-linejoin="round" stroke-linecap="round" fill="none">
    <path d="M4 64q7-11 20-8c12 3 0 15-3 6s16-15 24-7q13 13 27 9" stroke-dasharray="3 5"/>
    <path d="M50 14q0 11-10 11 10 0 10 11 0-11 10-11-10 0-10-11Z" fill="#ffc352"/>
    <path d="m123 65 6 5m9-14 8 1m-28 15 1 6" stroke="#6354c5" stroke-width="3"/>
    <g transform="translate(69 66) rotate(-35)">
      <path d="M0 0 22-14h68a6 6 0 0 1 6 6V8a6 6 0 0 1-6 6H22Z" fill="#ffcf54"/>
      <path d="M0 0 22-14q-1 6 4 7-5 7 0 14-5 1-4 7Z" fill="#ffedd0"/>
      <path d="M0 0 9-5v10Z" fill="#262b49"/>
      <path d="M29-8h36" stroke="#fff1a9" stroke-width="4"/>
      <path d="M77-14h13q6 0 6 6V8q0 6-6 6H77Z" fill="#ff9388"/>
      <path d="M70-14h9v28h-9z" fill="#96dfd4"/>
      <path d="M38-2v3m17-3v3" stroke-width="3.3"/>
      <path d="M43 4q3 6 7 0"/>
    </g>
    <path d="m78 10 2 7m-12-3 4 5m-8 4 6 1" stroke="#379685" stroke-width="3"/>
  </svg>`;
  let grade = 1,
    trial = true,
    adventure = false,
    range = 0,
    per = 1,
    level = 0,
    round = 0,
    page = 0,
    answers = false;
  let seed = Date.now(),
    result,
    draft,
    printing = false,
    avoid = new Set();
  const selected = new Map();
  let theme = 'space';
  const custom = new Set(Adventures.sampler);
  const options = (entries) =>
    entries.map(([value, name]) => `<option value="${value}">${name}</option>`).join('');
  const activityEntries = Object.entries(Adventures.activities);
  const general = activityEntries.filter(([id]) => !Adventures.independent[id]);
  $('activity').innerHTML += `<optgroup label="En aktivitet">${options(general)}</optgroup>
    <optgroup label="Egna matematikmoment">${options(activityEntries.filter(([id]) => Adventures.independent[id]))}</optgroup>`;
  let questLevel = 0,
    chosenTopic = null;
  function showTopics() {
    const suggested = Adventures.profile(grade, questLevel).topic;
    const recommended = Adventures.gradeTopics[grade - 1];
    const rest = Object.entries(Adventures.topics).filter(([id]) => !recommended.includes(id));
    $('topic').innerHTML =
      `<optgroup label="Passar åk ${grade}">${options(recommended.map((id) => [id, Adventures.topics[id]]))}</optgroup>
      <optgroup label="Alla övriga moment">${options(rest)}</optgroup>`;
    $('topic').value = chosenTopic || suggested;
    $('suggestTopic').checked = chosenTopic === null;
    $('suggestLabel').textContent = chosenTopic
      ? `Följ nivåns förslag (${Adventures.topics[suggested]})`
      : 'Följ nivåns förslag';
    pressed('questLevels', 'questLevel', questLevel);
    $('levelHint').textContent = [
      'Börja tillsammans med exempel och korta steg.',
      'Lite mer att lösa själv, med färre ledtrådar.',
      'Flera steg och egna förklaringar. Prova när det känns lätt.',
    ][questLevel];
  }
  $('themes').innerHTML = Object.entries(Adventures.themes)
    .map(([id, t]) => `<button data-theme="${id}">${Adventures.picture(id)}${t.name}</button>`)
    .join('');
  function adventureBook() {
    const activity = $('activity').value;
    showTopics();
    $('pixelOption').hidden = !(
      activity === 'pixel' ||
      activity === 'mix' ||
      (activity === 'custom' && custom.has('pixel'))
    );
    $('diceOption').hidden = activity !== 'dice' || grade === 1;
    $('topicBox').hidden = !!Adventures.independent[activity];
    $('letterBox').hidden = activity !== 'code' && !(activity === 'custom' && custom.has('code'));
    $('itinerary').hidden = !['mix', 'custom'].includes(activity);
    pressed('themes', 'theme', theme);
    return Adventures.book({
      grade,
      level: questLevel,
      smallPixel: $('smallPixel').checked,
      twoDigits: $('twoDigits').checked,
      topic: $('topic').value,
      theme,
      activity,
      seed,
      message: $('message').value,
      selected: [...custom],
    });
  }
  function itinerary() {
    if ($('itinerary').hidden) return;
    const editing = $('activity').value === 'custom';
    $('routeTitle').textContent = editing ? 'Välj blad' : 'I häftet';
    $('customize').textContent = editing ? 'Prova sex sätt' : 'Ändra urval';
    $('route').innerHTML = editing
      ? general
          .map(
            ([id, label]) =>
              `<label class="type"><input type="checkbox" value="${id}" ${custom.has(id) ? 'checked' : ''} />${label}</label>`,
          )
          .join('')
      : result.pages
          .map(
            ({ id }, i) =>
              `<button data-page="${i}" aria-pressed="${i === page}"><span>${i + 1}</span>${Adventures.activities[id]}</button>`,
          )
          .join('');
  }
  function restart() {
    answers = false;
    render();
  }
  function updateOptions() {
    answers = false;
    render(false);
  }
  $('smallPixel').onchange = $('twoDigits').onchange = $('stackSign').onchange = updateOptions;
  $('activity').onchange = $('message').oninput = restart;
  $('topic').onchange = () => {
    chosenTopic = $('topic').value;
    answers = false;
    render(false);
  };
  $('suggestTopic').onchange = () => {
    chosenTopic = $('suggestTopic').checked ? null : $('topic').value;
    if (chosenTopic === null && $('topic').value !== Adventures.profile(grade, questLevel).topic) {
      answers = false;
      render(false);
    } else showTopics();
  };
  $('customize').onclick = () => {
    $('activity').value = $('activity').value === 'mix' ? 'custom' : 'mix';
    restart();
  };
  $('route').onclick = (e) => {
    const btn = e.target.closest('button');
    if (btn) {
      page = +btn.dataset.page;
      showPage();
      $('route').querySelector('[aria-pressed=true]').focus({ preventScroll: true });
    }
  };
  $('route').onchange = (e) => {
    const { value, checked } = e.target;
    if (checked) custom.add(value);
    else custom.delete(value);
    restart();
    $('route').querySelector(`[value="${value}"]`).focus({ preventScroll: true });
  };
  const selection = () => [...selected].filter(([id]) => lookup(id).first <= grade);

  function sheet(i, key) {
    if (adventure) return Adventures.sheet(result.pages[i], i, result.pages.length, key);
    const tasks = result.pages[i];
    const title = trial ? 'Mattemix' : selection().length === 1 ? lookup(selection()[0][0]).name : 'Öva mer';
    const name = key ? 'Facit' : title;
    return `<section class="paper${key ? ' key' : ''}">
      <div class="paperTitle"><div><h2>${name}</h2><div class="sub">${key ? title : 'Namn <span></span>'}</div></div>${pencil}</div>
      <div class="exercises">
      ${tasks
        .map(
          (
            t,
          ) => `<div class="exercise ${t.small ? 'short' : ''} ${t.type.investigation ? 'investigation' : ''} g${t.type.group}" data-type="${t.type.id}">
        <div class="question"><span class="number">${t.number}</span><strong>${key ? t.type.name : t.prompt}</strong></div>
        <div class="response">${key ? solution(t) : t.body}</div>
        ${key && trial ? '<div class="observation"><span>Själv</span><span>Med hjälp</span><span>En annan dag</span></div>' : ''}
      </div>`,
        )
        .join('')}
      </div>
      <div class="paperFoot"><span>${key ? (trial ? 'För dig som vuxen · Notera gärna vad som kändes lagom.' : 'Facit · Matteverkstan') : trial ? 'Ringa in numren på det du vill göra igen!' : 'Visa gärna hur du tänkte.'}</span><span>${i + 1} / ${result.pages.length}</span></div>
    </section>`;
  }
  function solution(t) {
    const ans = t.answer.startsWith('<svg') ? t.answer : t.answer.replaceAll('<', '&lt;');
    return `<div class="answer">${ans}</div>${t.tip ? `<div class="tip">${t.tip}</div>` : ''}`;
  }
  function fit() {
    const wrap = $('paperWrap'),
      paper = wrap.firstElementChild;
    if (!paper) return;
    const scale = wrap.clientWidth / paper.offsetWidth;
    paper.style.transform = `scale(${scale})`;
    wrap.style.height = `${paper.offsetHeight * scale}px`;
  }
  new ResizeObserver(() => requestAnimationFrame(fit)).observe($('paperWrap'));
  function showPage() {
    const n = result.pages.length;
    page = Math.max(0, Math.min(page, n - 1));
    $('prev').disabled = page === 0;
    $('next').disabled = page >= n - 1;
    $('pageCount').textContent = `Sida ${n ? page + 1 : 0} av ${n}`;
    $('total').textContent = adventure
      ? `${n} blad · Åk ${grade}`
      : `${result.tasks.length} ${result.tasks.length === 1 ? 'uppgift' : 'uppgifter'} · Åk ${grade}`;
    $('paperWrap').hidden = !n;
    $('coursePage').hidden = !n;
    $('empty').hidden = !!n || adventure;
    $('print').disabled = $('again').disabled = !n;
    $('paperWrap').innerHTML = n ? sheet(page, answers) : '';
    Workshop.show(!adventure && n && !answers ? result.pages[page] : []);
    if (adventure) {
      // Fäll ihop även det föreslagna momentet när ett maskinblad visas i ett häfte.
      const hideTopic = !answers && result.pages[page]?.id === 'machine';
      $('topicSummary').hidden = !hideTopic;
      $('topicSettings').open = !hideTopic;
      if (document.activeElement !== $('message') && n) $('letterSettings').open = false;
    }
    fit();
    pressed('view', 'view', answers ? 'answers' : 'sheet');
    if (trial) renderList();
    if (adventure) itinerary();
  }
  const pressed = (id, k, val) =>
    $(id)
      .querySelectorAll('button')
      .forEach((el) => el.setAttribute('aria-pressed', el.dataset[k] === String(val)));
  function render(reset = true, keepInputs = false) {
    Workshop.clear();
    const previous = adventure && !reset && result.pages[page];
    if (reset) page = 0;
    const plan = Curriculum.plan(grade, round);
    const focus = new Map(plan.map(({ id, code }) => [id, code]));
    const balanced = trial && range === 2;
    const ids = balanced ? [...focus.keys()] : trial ? sample(grade, range === 1, round) : [];
    const counts = Object.fromEntries(trial ? ids.map((id) => [id, per]) : selection());
    result = adventure
      ? adventureBook()
      : build({ grade, level, trial, counts, seed, avoid, stackSign: trial ? 'auto' : $('stackSign').value });
    // Ett eget kodord kan få fler eller färre sidor när nivån ändras.
    if (previous) {
      const first = result.pages.findIndex((p) => p.id === previous.id);
      if (first >= 0) {
        const parts = result.pages[first].model.total || 1;
        page = first + Math.min(previous.model.index || 1, parts) - 1;
      }
    }
    if (balanced) for (const task of result.tasks) task.focus = focus.get(task.type.id);
    if (trial) avoid = new Set(result.tasks.map((t) => t.key));
    pressed('mode', 'mode', adventure ? 'adventure' : trial ? 'trial' : 'practice');
    pressed('grades', 'grade', grade);
    pressed('range', 'all', range);
    pressed('per', 'count', per);
    pressed('levels', 'level', level);
    $('trial').hidden = !trial;
    $('practice').hidden = trial || adventure;
    if (!trial && !adventure) {
      $('stackOptions').hidden = !counts.stack;
      const fixed = Object.keys(counts).filter((id) => id === 'ten' || id === 'pos');
      const info = [
        'Börja med mindre tal och bildstöd där det finns.',
        'Pröva fler steg eller mindre stöd.',
        'Större tal eller fler saker att hålla reda på.',
      ][level];
      $('practiceHint').textContent =
        (fixed.length === Object.keys(counts).length ? '' : info + ' ') +
        (fixed.length ? 'Fast nivå för ' + fixed.map((id) => lookup(id).name).join(', ') + '.' : '');
      $('practiceHint').hidden = !$('practiceHint').textContent;
    }
    $('adventure').hidden = !adventure;
    $('standardList').hidden = adventure;
    $('shuffle').hidden = !trial;
    $('shuffle').lastChild.textContent = range === 1 ? 'Blanda' : 'Byt mix';
    const total = Curriculum.points.filter((p) => p.band === (grade <= 3 ? '13' : '46')).length;
    $('numTargets').textContent = `${plan.length} av ${total} punkter`;
    $('planHint').hidden = !balanced;
    $('numTypes').textContent = available(grade).length + ' sorter';
    $('intro').textContent = adventure
      ? Adventures.independent[$('activity').value] ||
        'Prova samma matematik på olika sätt eller välj en aktivitet i listan.'
      : trial
        ? 'En lugn start för att upptäcka vad som är roligt. Ta ett blad i taget.'
        : 'Välj favoriter och ställ in hur många uppgifter ni vill ha av varje sort.';
    if (adventure && !result.pages.length && !result.warnings.length)
      result.warnings.push('Välj minst en aktivitet i häftet.');
    $('warning').hidden = !result.warnings.length;
    const invalid = adventure && !$('letterBox').hidden && !result.pages.length;
    $('message').setAttribute('aria-invalid', String(invalid));
    $('messageHint').textContent = invalid
      ? result.warnings[0]
      : 'Upp till 60 tecken, A–Ö och mellanslag. Långa meddelanden delas på flera blad.';
    $('warning').textContent = adventure
      ? result.warnings.join(' ')
      : `Begränsat urval på den här nivån. ${result.warnings.join(' ')}`;
    showPage();
    if (!trial && !adventure && !keepInputs) renderList();
  }
  function renderList() {
    const types = trial ? result.pages[page].map((t) => t.type) : selection().map(([id]) => lookup(id));
    $('listTitle').textContent = trial ? 'På det här bladet' : 'Valda sorter';
    $('listInfo').textContent = trial ? 'Markera favoriter att öva mer på.' : 'Ange 1–24 uppgifter per sort.';
    $('list').innerHTML = types
      .map((t, i) => {
        const code = trial && result.pages[page][i].focus;
        const goal = code
          ? `<small class="goalCode">${code} · ${Curriculum.byPoint.get(code).title}</small>`
          : '';
        const name = `${trial ? `<span class="tile g${t.group}">${result.pages[page][i].number}</span>` : tile(t)}<span>${t.name}${goal}</span>`;
        if (trial)
          return `<label class="type"><input type="checkbox" value="${t.id}" ${selected.has(t.id) ? 'checked' : ''}>${name}</label>`;
        return `<div class="type">${name}
        <input aria-label="Antal för ${t.name}" type="number" inputmode="numeric" min="1" max="24" value="${selected.get(t.id)}" data-id="${t.id}">
        <button class="quiet" data-remove="${t.id}" aria-label="Ta bort ${t.name}">${icon('x')}</button>
      </div>`;
      })
      .join('');
    updateStart();
  }
  function updateStart() {
    const n = selection().length;
    $('start').hidden = !trial || !n;
    $('start').textContent = `Öva på markerade (${n})`;
    $('resetSelection').hidden = !n;
  }
  $('grades').innerHTML = [1, 2, 3, 4, 5, 6]
    .map((g) => `<button data-grade="${g}">Åk ${g}</button>`)
    .join('');
  function choose(id, key, fn) {
    $(id).onclick = (e) => {
      const btn = e.target.closest('button');
      if (!btn || btn.getAttribute('aria-pressed') === 'true') return;
      fn(btn.dataset[key]);
      answers = false;
      render(!adventure || id === 'mode');
    };
  }
  function changeMode(mode) {
    trial = mode === 'trial';
    adventure = mode === 'adventure';
    if (mode === 'practice' && selection().length === 0) openLibrary();
  }
  choose('mode', 'mode', changeMode);
  choose('themes', 'theme', (v) => {
    theme = v;
  });
  choose('questLevels', 'questLevel', (value) => {
    questLevel = +value;
  });
  choose('grades', 'grade', (v) => {
    grade = +v;
    questLevel = 0;
    chosenTopic = null;
    round = 0;
    level = 0;
  });
  choose('range', 'all', (v) => {
    range = +v;
  });
  choose('per', 'count', (v) => {
    per = +v;
  });
  choose('levels', 'level', (v) => {
    level = +v;
  });
  $('shuffle').onclick = () => {
    round++;
    seed++;
    render();
  };
  $('again').onclick = () => {
    seed++;
    answers = false;
    render(false);
  };
  $('prev').onclick = () => {
    page--;
    showPage();
  };
  $('next').onclick = () => {
    page++;
    showPage();
  };
  $('view').onclick = (e) => {
    const btn = e.target.closest('button');
    if (btn) {
      answers = btn.dataset.view === 'answers';
      showPage();
    }
  };
  // Byt bara förhandsvisningen medan ett antal redigeras. Annars tappar
  // fältet fokus och det blir svårt att skriva två siffror eller tabba vidare.
  function setAmount(input, n) {
    selected.set(input.dataset.id, n);
    render(true, true);
  }
  $('list').oninput = (e) => {
    const el = e.target;
    if (el.type === 'number' && el.validity.valid && el.value) setAmount(el, el.valueAsNumber);
  };
  $('list').onchange = (e) => {
    const input = e.target;
    if (trial) {
      if (input.checked) selected.set(input.value, 4);
      else selected.delete(input.value);
      updateStart();
    } else {
      const n = Math.max(1, Math.min(24, Math.round(Number(input.value) || 1)));
      input.value = n;
      if (selected.get(input.dataset.id) !== n) setAmount(input, n);
    }
  };
  $('list').onclick = (e) => {
    const btn = e.target.closest('[data-remove]');
    if (btn) {
      selected.delete(btn.dataset.remove);
      render();
    }
  };
  $('resetSelection').onclick = () => {
    selected.clear();
    render();
  };
  $('start').onclick = () => {
    trial = false;
    level = 0;
    answers = false;
    render();
    window.scrollTo(0, 0);
  };
  $('help').onclick = () => $('how').showModal();
  document
    .querySelectorAll('[data-close]')
    .forEach((btn) => (btn.onclick = () => btn.closest('dialog').close()));
  $('group').innerHTML += groups.map((g, i) => `<option value="${i}">${g}</option>`).join('');
  function openLibrary() {
    draft = new Map(selection());
    $('search').value = '';
    $('group').value = '';
    $('group').querySelector('[value="new"]').textContent = 'Nytt i åk ' + grade;
    $('group').querySelector('[value="tool"]').hidden = grade === 1;
    $('libTitle').textContent = `Bibliotek · Åk ${grade}`;
    renderCatalog();
    $('library').showModal();
  }
  const terms = {
    plus: 'plus addera summa',
    minus: 'minus subtrahera differens',
    times: 'gånger tabeller multiplikationstabell',
    divide: 'dela delat',
    back: 'minus tiotalsövergång',
    bridge: 'plus tiotalsövergång',
    pairs: 'tiokamrater tiokompisar hundrakamrater',
    stack: 'plus minus växling låna minnessiffra',
    robot: 'programmering pilar',
    bars: 'statistik',
    table: 'statistik diagram',
    data: 'statistik diagram',
    story: 'textuppgift problemlösning',
    mirror: 'symmetri',
    money: 'pengar',
    coins: 'pengar',
    balance: 'likhetstecken',
    forms: 'geometri',
    place: 'positionssystemet talsorter',
    ratio: 'proportionalitet styckepris',
    combos: 'kombinatorik',
    chance: 'slump sannolikhet',
    family: 'talfamiljer',
    repeat: 'lika stora grupper',
    larger: 'multiplikation division',
    series: 'mönster samma summa',
    truth: 'sant eller falskt',
    symbol: 'symboler',
    duration: 'tid minuter',
    cool: 'temperatur minus på kvällen',
    expand: 'positionssystemet',
    angle: 'geometri',
    area: 'geometri',
    perimeter: 'geometri',
    part: 'bråk',
    drawClock: 'klockan',
  };
  function renderCatalog() {
    const filter = $('search').value.toLowerCase().trim();
    $('catalog').innerHTML =
      groups
        .map((name, i) => {
          const scope = $('group').value;
          if (scope && !['new', 'tool'].includes(scope) && i !== +scope) return '';
          const types = available(grade).filter((t) => t.group === i);
          const cards = types
            .map((t) => {
              const task = build({
                grade,
                level,
                seed,
                counts: { [t.id]: 1 },
                avoid,
                stackSign: $('stackSign').value,
              }).tasks[0];
              if (scope === 'new' && t.first !== grade) return '';
              if (scope === 'tool' && !task.tool) return '';
              if (
                ![t.name, name, task.prompt, terms[t.id] || '', t.keywords || '']
                  .join(' ')
                  .toLowerCase()
                  .includes(filter)
              )
                return '';
              return `<div class="catalogItem"><label class="card g${i}"><div><input type="checkbox" value="${t.id}" ${draft.has(t.id) ? 'checked' : ''}>${t.name}${['ten', 'pos'].includes(t.id) ? ' · fast nivå' : ''}</div>
          <div class="example ${t.investigation ? 'investigation' : ''}"><strong>${task.prompt}</strong><div class="response">${task.body}</div></div></label>
          <button class="link" data-trace="${t.id}" aria-label="Kursplan för ${t.name}">${icon('book')} Kursplan</button></div>`;
            })
            .join('');
          return cards ? `<h3>${name}</h3><div class="cards">${cards}</div>` : '';
        })
        .join('') || '<p>Ingen träff. Prova ett annat sökord eller område.</p>';
    $('catalog').scrollTop = 0;
    updateSave();
  }
  function updateSave() {
    $('save').textContent = `Använd val (${draft.size})`;
    $('save').disabled = !draft.size;
  }
  $('search').oninput = $('group').onchange = renderCatalog;
  $('catalog').onchange = (e) => {
    const el = e.target;
    if (el.checked) draft.set(el.value, selected.get(el.value) || 4);
    else draft.delete(el.value);
    updateSave();
  };
  $('clear').onclick = () => {
    draft.clear();
    renderCatalog();
  };
  $('save').onclick = () => {
    selected.clear();
    draft.forEach((value, id) => selected.set(id, value));
    $('library').close();
    answers = false;
    render();
  };
  $('choose').onclick = $('emptyChoose').onclick = openLibrary;
  const openCourse = CurriculumView.create({
    context: () => ({
      grade,
      pages: result.pages,
      page,
      library: $('library').open,
      topic: chosenTopic || Adventures.profile(grade, questLevel).topic,
    }),
    practice(material, topic) {
      answers = false;
      if (material.kind === 'task') {
        if (grade < material.first) {
          grade = material.first;
          level = questLevel = round = 0;
          chosenTopic = null;
        }
        selected.set(material.id, selected.get(material.id) || 4);
        changeMode('practice');
        render();
        page = result.pages.findIndex((tasks) => tasks.some((task) => task.type.id === material.id));
        showPage();
      } else {
        changeMode('adventure');
        $('activity').value = material.kind === 'topic' ? 'drill' : material.id.slice(2);
        if (topic) chosenTopic = topic;
        render();
      }
      $('preview').scrollIntoView({ block: 'start' });
    },
  });
  $('courseOpen').onclick = () => openCourse();
  $('coursePage').onclick = () => openCourse({ scope: 'page', index: 'items' });
  $('catalog').onclick = (event) => {
    const btn = event.target.closest('[data-trace]');
    if (btn) openCourse({ index: 'items', item: btn.dataset.trace });
  };
  const includeGrid = () => $('include').value !== 'answers' && $('extraGrid').checked;
  function updatePrintCount() {
    $('gridOption').hidden = $('include').value === 'answers';
    const count =
      ($('scope').value === 'all' ? result.pages.length : 1) * ($('include').value === 'both' ? 2 : 1) +
      Number(includeGrid());
    $('doPrint').textContent = `Skriv ut ${count} ${count === 1 ? 'sida' : 'sidor'}`;
  }
  $('scope').onchange = $('include').onchange = $('extraGrid').onchange = updatePrintCount;
  $('print').onclick = () => {
    $('scope').options[0].textContent = `Det här bladet (sida ${page + 1})`;
    $('scope').options[1].textContent = `Alla blad (${result.pages.length})`;
    $('scope').parentElement.hidden = result.pages.length === 1;
    $('scope').value = trial && range !== 0 ? 'this' : 'all';
    $('include').value = answers ? 'answers' : 'sheet';
    $('extraGrid').checked = false;
    updatePrintCount();
    $('printOptions').showModal();
  };
  $('doPrint').onclick = () => {
    $('printOptions').close();
    const keys = { sheet: [false], answers: [true], both: [false, true] }[$('include').value];
    const indices = $('scope').value === 'all' ? result.pages.map((_, i) => i) : [page];
    const sheets = keys.flatMap((key) => {
      const pages = indices.map((i) => sheet(i, key));
      if (!key && includeGrid()) {
        pages.push(
          `<section class="paper scratch"><div class="sub">Namn <span></span> Uppgift <span></span></div>${Matte.paper.grid(36, 50)}</section>`,
        );
      }
      return pages;
    });
    $('printing').innerHTML = sheets.join('');
    printing = true;
    window.print();
  };
  window.addEventListener('beforeprint', () => {
    if (!printing) $('printing').innerHTML = result.pages.map((_, i) => sheet(i, answers)).join('');
  });
  window.addEventListener('afterprint', () => {
    printing = false;
    $('printing').replaceChildren();
  });
  render();
})();
