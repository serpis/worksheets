'use strict';
globalThis.CurriculumView = (() => {
  const C = Curriculum;
  const { statuses } = C;
  const names = { task: 'Uppgift', activity: 'Äventyr', topic: 'Moment' };
  const option = ([key, title]) => `<option value="${key}">${title}</option>`;
  const options = (obj) => Object.entries(obj).map(option).join('');
  const pill = (row) => `<span class="courseStatus ${row.status}">${statuses[row.status]}</span>`;
  const empty = '<p class="courseNote">Inga träffar. Prova ett annat urval.</p>';
  const lower = (s) => s.trim().toLocaleLowerCase('sv');
  const footnote =
    'Kopplingarna visar vad en uppgiftssort kan träna. Digital fördjupning och egna mätningar med redskap är frivilliga tillägg. En enskild variant kan innehålla färre moment.';
  function create({ context, practice, stage, practiceMany, arithmetic }) {
    const $ = (id) => document.getElementById(id);
    const dialog = $('course'),
      body = $('courseBody'),
      scope = $('courseScope');
    $('courseVersion').textContent = `Lgr22 · ${C.source.code} · version ${C.source.version}`;
    let ctx, band, index, topic, stack, usage, rows;
    const staged = new Set();
    let showCoverage = false, showAreas = false;
    const sheetPoints = new Set(['13T7', '46T6', '46T7']);
    const arithmeticItems = new Set(['plus', 'minus', 'times', 'divide', 'stack']);
    const restricted = () => scope.value !== 'full';
    const onPaper = () => ['page', 'book'].includes(scope.value);
    const current = () => stack.at(-1);
    const acceptsPoint = (point) => !onPaper() || !ctx.arithmetic || sheetPoints.has(point.id);
    function load() {
      if (onPaper()) usage = C.onPages(ctx.pages, scope.value === 'page' ? ctx.page : undefined);
      else {
        const recommended = Adventures.gradeTopics[ctx.grade - 1];
        const allowed = (m) =>
          m.kind === 'topic' ? recommended.includes(m.id.slice(2)) : !m.first || m.first <= ctx.grade;
        usage = new Map(C.materials.filter((m) => !restricted() || allowed(m)).map((m) => [m.id, []]));
      }
      rows = C.coverage(usage, acceptsPoint);
    }
    function open({ scope: selection = 'full', index: direction = 'points', item } = {}) {
      ctx = context();
      staged.clear();
      showCoverage = showAreas = false;
      band = ctx.grade >= 4 ? '46' : '13';
      index = direction;
      topic = ctx.topic;
      scope.innerHTML = options({
        full: 'Hela materialet',
        year: `Urval för åk ${ctx.grade}`,
        ...(ctx.pages.length
          ? { book: `Alla blad (${ctx.pages.length})`, page: `Blad ${ctx.page + 1}` }
          : {}),
      });
      scope.value = selection;
      load();
      stack = [{}];
      if (item) stack.push({ item });
      draw();
      dialog.showModal();
    }
    function location(id) {
      if (!onPaper()) return '';
      const uses = usage.get(id);
      if (!uses?.length) return '';
      if (uses[0].number) return 'Nr ' + uses.map((u) => u.number).join(', ');
      return 'Blad ' + uses.map((u) => u.page + 1).join(', ');
    }
    function materialButton(id) {
      const m = C.byId.get(id);
      const note = location(id) || (m.kind === 'task' ? `Från åk ${m.first}` : names[m.kind]);
      return `<button class="courseItem" data-item="${id}"><span>${m.name}</span><small>${note}</small></button>`;
    }
    function pointButton(row, reason = '') {
      return `<button class="coursePoint" data-point="${row.id}">
        <span class="courseId">${row.id}</span>
        <span><strong>${row.title}</strong><small>${reason || C.areas[row.area] + ' · ' + row.ids.size + (row.ids.size === 1 ? ' koppling' : ' kopplingar')}</small></span>
        <span>${pill(row)}<small>${row.covered} av ${row.parts.length} delar</small></span>
        <span class="courseArrow" aria-hidden="true">›</span></button>`;
    }
    function searchBox(placeholder, filters, beforeResults = '') {
      return `<div class="courseSearch"><input type="search" id="courseQuery" placeholder="${placeholder}" aria-label="${placeholder}">
        <select id="courseSelect" aria-label="Filtrera">${options(filters)}</select></div>
        ${beforeResults}<div id="courseResults"></div>`;
    }
    function list() {
      const s = current(),
        q = lower(s.query || ''),
        filter = s.filter;
      let html = '';
      if (index === 'points') {
        const found = rows.filter(
          (row) =>
            row.band === band &&
            (!s.area || s.area === row.area) &&
            (!filter ||
              (filter === 'one'
                ? row.ids.size === 1
                : filter === 'thin'
                  ? row.parts.some((part) => part.matches.length === 1)
                  : filter === 'two' || filter === 'three'
                    ? row.parts.some((part) => part.taskCount === (filter === 'two' ? 2 : 3))
                    : row.status === filter)) &&
            lower(
              [
                row.id,
                row.title,
                C.areas[row.area],
                ...row.parts.map((p) => p.text),
                ...[...row.ids].map((id) => C.byId.get(id).name),
              ].join(' '),
            ).includes(q),
        );
        html =
          `<div class="courseFound"><span role="status">${s.area ? C.areas[s.area] + ' · ' : ''}${found.length} av ${rows.filter((p) => p.band === band).length} ${band === 'F' ? 'förmågor' : 'punkter'}</span>
          ${s.area || filter || q ? '<button class="link" data-reset>Rensa filter</button>' : ''}</div>` +
          (found.map((p) => pointButton(p)).join('') || empty);
      } else {
        for (const [kind, name] of Object.entries(C.kinds)) {
          if (filter && filter !== kind) continue;
          const items = [...usage.keys()]
            .map((id) => C.byId.get(id))
            .filter(
              (m) =>
                m.kind === kind &&
                lower(
                  [
                    m.name,
                    m.id,
                    ...C.reverse.get(m.id).map(({ point }) => point.id + ' ' + point.title),
                  ].join(' '),
                ).includes(q),
            );
          if (!onPaper()) items.sort((a, b) => a.name.localeCompare(b.name, 'sv'));
          if (items.length)
            html += `<h3>${name} · ${items.length}</h3><div class="courseItems">${items.map((m) => materialButton(m.id)).join('')}</div>`;
        }
      }
      $('courseResults').innerHTML = html || empty;
    }
    function depthButton(filter, count, text) {
      if (!count) return '';
      return `<button class="link courseThin" data-status="${filter}" aria-pressed="${current().filter === filter}">${count} ${count === 1 ? 'del' : 'delar'} har ${text}. Visa punkterna</button>`;
    }
    function overview() {
      const selected = rows.filter((p) => p.band === band);
      const stats = C.summary(selected);
      const parts = selected.flatMap((p) => p.parts);
      const varied = parts.filter((part) => part.taskCount >= 3).length;
      const three = parts.filter((part) => part.taskCount === 3).length;
      const two = parts.filter((part) => part.taskCount === 2).length;
      const thin = parts.filter((p) => p.matches.length === 1).length;
      const counts = Object.entries(statuses)
        .map(
          ([k, label]) =>
            `<button class="courseCount ${k}" data-status="${k}" aria-pressed="${current().filter === k}">${label} <strong>${stats[k]}</strong></button>`,
        )
        .join('');
      const bars = [...new Set(selected.map((p) => p.area))]
        .map((area) => {
          const info = C.summary(selected.filter((p) => p.area === area));
          const values = Object.entries(statuses)
            .map(
              ([k, label]) =>
                `<span class="${k}" style="flex:${info[k]}" title="${label} · ${info[k]}"></span>`,
            )
            .join('');
          const label = `${info.tasks} uppgiftssorter, ${info.activities} äventyr, ${info.topics} moment`;
          return `<button class="areaRow" data-area="${area}" aria-pressed="${current().area === area}">
          <span>${C.areas[area]}</span>
          <span class="courseBar" aria-hidden="true">${values}</span>
          <span class="courseNumbers">${Object.entries(statuses)
            .map(([k, title]) => `<span class="${k}" aria-label="${title} ${info[k]}">${info[k]}</span>`)
            .join('')}</span>
          <span class="courseVolume" aria-label="${label}" title="${label}">${info.tasks} / ${info.activities} / ${info.topics}</span>
        </button>`;
        })
        .join('');
      const info =
        band === '46'
          ? 'Skolverket anger innehållet gemensamt för åk 4–6.'
          : band === '13'
            ? 'Skolverket anger innehållet gemensamt för åk 1–3.'
            : 'Förmågorna gäller alla stadier. Kopplingarna är exempel på vad barnet får öva på.';
      const coverage = `<details class="courseCoverage" ${showCoverage ? 'open' : ''}><summary>Se täckning</summary>
        <p class="courseNote">${info}</p>
        <div class="courseCounts">${counts}</div>
        <p class="courseNote">Antal <strong>uppgiftssorter / äventyr / moment</strong> per område. Varje sort räknas en gång. Delarna är vår tolkning.</p>
        <p class="courseNote courseDepth"><strong>${varied} av ${parts.length} delar</strong> har minst tre olika uppgiftssorter i urvalet. Här räknas bara vanliga uppgifter.</p>
        ${depthButton('thin', thin, 'bara en koppling')}
        ${depthButton('two', two, 'precis två uppgiftssorter')}
        ${depthButton('three', three, 'precis tre uppgiftssorter')}
        <details class="courseMethod"><summary>Hur räknas täckningen?</summary>
        <p>Numret sist i koden anger ordningen under respektive rubrik i Skolverkets kursplan från ${C.source.from}. Vi har själva delat upp punkterna och skrivit korta beskrivningar. Koderna är lokala.</p>
        <p>Alla delar betyder att vi hittat minst ett exempel per del. Delvis betyder att någon del saknar stöd. Saknas betyder att ingen del har stöd i urvalet. Stapeln visar fördelningen av punkter inom varje område.</p>
        <p>${footnote} Översikten visar varken kunskapsnivå eller hur mycket tid ett område bör få. Årskursurvalet använder tillgängliga sorter, alla äventyr och rekommenderade moment för vald årskurs.</p>
        <p>Vårt mål för variation är minst tre olika uppgiftssorter per del vid stadiets slut. En uppgift kan öva flera delar. Fler sorter betyder inte att ett område ska ta mer tid. Kursplansmix väljer en sort per tillgänglig punkt.</p>
        <p>För äventyr räknas aktiviteten och räkneträningen var för sig. Exempelvis följer räkneträningen i Mattebingo det valda momentet. CSV-filen tar med alla kopplingar och luckor för urvalet i båda stadierna och förmågorna.</p></details>
        </details>`;
      return `<div class="courseBands" role="group" aria-label="Del av kursplanen">${Object.entries(C.bands)
        .map(([k, label]) => `<button data-band="${k}" aria-pressed="${k === band}">${label}</button>`)
        .join('')}</div>
        ${searchBox('Sök punkt, innehåll eller uppgift …', { '': 'Alla punkter', ...statuses, one: 'En enda koppling', thin: 'Del med en enda koppling', two: 'Del med precis två sorter', three: 'Del med precis tre sorter' }, `<details class="courseAreas" ${showAreas ? 'open' : ''}><summary>Välj område</summary><div class="courseBars">${bars}</div></details>${coverage}`)}`;
    }
    function pointDetail(id) {
      const p = rows.find((p) => p.id === id);
      return `<p class="courseKicker">${C.reference(p)}</p><h3 class="courseTitle">${p.title}</h3>
        ${!ctx.library && sheetPoints.has(id) ? '<button class="link" data-arithmetic>Gör räkneblad' + (p.band === '46' && ctx.grade < 4 ? ' · åk 4' : '') + '</button>' : ''}
        <div class="courseLine">${pill(p)} ${p.covered} av ${p.parts.length} delar i urvalet · ${p.id}</div>
        ${p.parts
          .map(
            (part) => `<section class="coursePart">
          <h4>${part.text}${part.matches.length ? ` <small class="coursePartCount">${part.taskCount} ${part.taskCount === 1 ? 'uppgiftssort' : 'uppgiftssorter'}</small>` : ''}</h4>
          ${
            part.matches.length
              ? `<div class="courseItems">${part.matches.map(materialButton).join('')}</div>`
              : part.ids.length
                ? '<p class="courseNote">Saknas i urvalet. <button class="link" data-full>Visa hela materialet</button></p>'
                : '<p class="missingText">Ingen uppgift i materialet täcker den här delen ännu.</p>'
          }
          </section>`,
          )
          .join('')}
        <p class="courseNote">${footnote} · ${C.source.code}, punkt ${p.number} under ${C.areas[p.area]}.</p>`;
    }
    function itemDetail(id) {
      const m = C.byId.get(id),
        shared = C.usesTopic(m);
      const available = Object.entries(Adventures.topics).filter(([id]) => usage.has('m:' + id));
      if (shared && !usage.has('m:' + topic)) topic = available[0][0];
      const context = shared
        ? `<label class="courseTopic">Matematik i aktiviteten<select id="courseTopic" ${onPaper() ? 'disabled' : ''}>${available.map(option).join('')}</select></label>`
        : '';
      const focus = usage.get(id)?.find((u) => u.focus)?.focus;
      const indirect = shared && !C.reverse.get(id).some((r) => r.point.band !== 'F');
      const refs = [id, ...(shared ? ['m:' + topic] : [])];
      const groups = [];
      for (const [key, title] of Object.entries(C.bands)) {
        const links = rows.filter((p) => p.band === key && refs.some((ref) => p.ids.has(ref)));
        if (!links.length) continue;
        groups.push(
          `<h3>${title}</h3>` +
            links
              .map((row) => {
                const reason = row.parts
                  .filter((part) => refs.some((ref) => part.ids.includes(ref)))
                  .map((part) => part.text)
                  .join(' · ');
                return pointButton(row, reason);
              })
              .join(''),
        );
      }
      const grade = Math.max(ctx.grade, m.first || 1);
      const label =
        m.kind === 'activity'
          ? 'Öppna i Äventyr'
          : m.kind === 'topic'
            ? 'Öppna i Räknerunda'
            : `Lägg till i Öva mer · åk ${grade}`;
      const activities =
        m.kind === 'topic' ? C.materials.filter((a) => usage.has(a.id) && C.usesTopic(a)) : [];
      return `<p class="courseKicker">${names[m.kind]}${m.first ? ' · Från åk ' + m.first : ''}${location(id) ? ' · ' + location(id) : ''}</p>
        <h3 class="courseTitle">${m.name}</h3>
        <div class="courseLine">${context}
          ${!ctx.library ? '<button class="outline" data-practice>' + label + '</button>' : ''}
          ${m.kind === 'task' && (!ctx.library || m.first <= ctx.grade) ? '<button class="outline" data-stage>' + (staged.has(id) ? 'Vald' : 'Lägg till och fortsätt välja') + '</button>' : ''}
          ${!ctx.library && (arithmeticItems.has(id) || /^m:(times|divide)[0-9]+$/.test(id)) ? '<button class="link" data-arithmetic>Gör räkneblad</button>' : ''}
        </div>
        ${focus ? `<p class="courseNote"><strong>Huvudpunkt i kursplansmixen</strong> · ${focus} · ${C.byPoint.get(focus).title}</p>` : ''}
        ${indirect ? `<p class="courseNote"><strong>Innehållet följer valt moment</strong> · ${Adventures.topics[topic]}. Aktiviteten i sig är kopplad till förmågor.</p>` : ''}
        <p class="courseNote">${shared && !indirect ? 'Aktiviteten och det valda momentet visas tillsammans. ' : ''}Statusen gäller hela urvalets stöd för punkten. Texten visar vad just den här sorten bidrar med.</p>
        ${groups.join('') || '<p class="missingText">Ingen koppling granskad ännu.</p>'}
        ${
          activities.length
            ? `<h3>${onPaper() ? 'Momentet används på' : 'Öva momentet i ett äventyr'}</h3>
          <div class="courseItems">${activities.map((a) => materialButton(a.id)).join('')}</div>`
            : ''
        }`;
    }
    body.addEventListener('toggle', (event) => {
      if (!body.contains(event.target)) return;
      if (event.target.classList.contains('courseCoverage')) showCoverage = event.target.open;
      if (event.target.classList.contains('courseAreas')) showAreas = event.target.open;
    }, true);
    function draw() {
      const s = current();
      const detail = s.item || s.point;
      dialog
        .querySelectorAll('[data-index]')
        .forEach((btn) => btn.setAttribute('aria-pressed', String(btn.dataset.index === index)));
      const back = '<button class="link courseBack" data-back>← Tillbaka</button>';
      if (detail) body.innerHTML = back + (s.item ? itemDetail(s.item) : pointDetail(s.point));
      else {
        body.innerHTML =
          index === 'points'
            ? overview()
            : `<p class="courseNote">Välj material för att se kopplingarna till båda stadierna och förmågorna. ${footnote}</p>${searchBox('Sök namn eller kursplanepunkt …', { '': 'Alla typer', ...C.kinds })}`;
        $('courseQuery').value = s.query || '';
        $('courseSelect').value = s.filter || '';
        list();
      }
      if (!ctx.library && staged.size) {
        body.insertAdjacentHTML('afterbegin', `<div class="courseStaged"><span role="status">${staged.size} valda sorter</span>
          <button class="primary" data-practice-many>Visa arbetsblad</button></div>`);
      }
      if ($('courseTopic')) $('courseTopic').value = topic;
      const isPurpose = s.point ? s.point.startsWith('F') : !s.item && index === 'points' && band === 'F';
      $('courseSource').href = C.link({ band: isPurpose ? 'F' : null });
      body.scrollTop = s.scroll || 0;
    }
    function reset() {
      stack = [{}];
      draw();
    }
    function setFilter() {
      const s = current();
      s.filter = $('courseSelect').value;
      s.query = $('courseQuery').value;
      dialog
        .querySelectorAll('[data-status]')
        .forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.status === s.filter)));
      list();
    }
    function changeScope() {
      // Behåll punkten när man jämför ett enskilt blad med hela biblioteket.
      // Ett tidigare material i historiken kan saknas i det nya urvalet.
      const { point, item } = current();
      load();
      if (point) {
        index = 'points';
        band = C.byPoint.get(point).band;
        stack = [{}, { point }];
      } else if (item && usage.has(item)) {
        index = 'items';
        stack = [{}, { item }];
      } else stack = [{}];
      draw();
    }
    scope.onchange = changeScope;
    $('courseExport').onclick = () => {
      const content = C.csv(usage, scope.selectedOptions[0].textContent, acceptsPoint);
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([content], { type: 'text/csv;charset=utf-8' }));
      a.download = `matteverkstan-lgr22-${scope.value}.csv`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    };
    body.oninput = (e) => {
      if (e.target.id === 'courseQuery') setFilter();
    };
    body.onchange = (e) => {
      if (e.target.id === 'courseSelect') setFilter();
      if (e.target.id === 'courseTopic') {
        topic = e.target.value;
        draw();
        $('courseTopic').focus();
      }
    };
    dialog.addEventListener('click', (e) => {
      const btn = e.target.closest('button');
      if (!btn) return;
      const d = btn.dataset,
        s = current();
      if (d.index) {
        index = d.index;
        reset();
      } else if (d.band) {
        band = d.band;
        reset();
        body.querySelector('[data-band="' + band + '"]').focus();
      } else if (d.status || d.area) {
        if (d.area) {
          s.area = s.area === d.area ? '' : d.area;
          body
            .querySelectorAll('[data-area]')
            .forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.area === s.area)));
        } else $('courseSelect').value = s.filter === d.status ? '' : d.status;
        setFilter();
        const search = $('courseQuery').closest('.courseSearch');
        if (d.status || body.getBoundingClientRect().bottom - search.getBoundingClientRect().bottom < 170)
          search.scrollIntoView({ block: 'start' });
      } else if ('reset' in d) {
        reset();
        body.querySelector('[data-band][aria-pressed=true]').focus();
      } else if (d.item || d.point) {
        s.topic = topic;
        if (s.item && C.byId.get(s.item).kind === 'topic' && d.item) topic = s.item.slice(2);
        s.scroll = body.scrollTop;
        s.focus = d.item ? '[data-item="' + d.item + '"]' : '[data-point="' + d.point + '"]';
        stack.push({ item: d.item, point: d.point });
        draw();
        body.querySelector('[data-back]').focus();
      } else if ('back' in d) {
        stack.pop();
        topic = current().topic || ctx.topic;
        draw();
        body.querySelector(current().focus || '#courseQuery')?.focus({ preventScroll: true });
      } else if ('full' in d) {
        scope.value = 'full';
        changeScope();
      } else if ('stage' in d) {
        if (staged.has(s.item)) return;
        staged.add(s.item);
        if (ctx.library) stage(C.byId.get(s.item));
        if (stack.length > 2 && stack.at(-2).point) stack.pop();
        else s.scroll = body.scrollTop;
        draw();
        body.querySelector(current().focus || '[data-back]')?.focus({ preventScroll: true });
      } else if ('practiceMany' in d) {
        dialog.close();
        practiceMany([...staged]);
      } else if ('arithmetic' in d) {
        dialog.close();
        const pointGrade = s.point?.startsWith('46') ? 4 : 1;
        arithmetic(s.item || (s.point === '46T6' ? 'all' : 'plus'), pointGrade);
      } else if ('practice' in d) {
        const m = C.byId.get(s.item);
        dialog.close();
        practice(m, m.kind === 'topic' ? m.id.slice(2) : C.usesTopic(m) ? topic : null);
      }
    });
    return open;
  }
  return { create };
})();
