'use strict';
// Varje försök hör bara till ett uppgiftskort. Det kan återöppnas på samma blad.
globalThis.Workshop = (() => {
  const { num, svg, path, dot, repeat } = Matte;
  const titles = {
    program: 'Pilblock',
    chart: 'Diagram',
    calculator: 'Miniräknare',
    dice: 'Tärningsförsök',
    practical: 'Mät själv',
  };
  const directions = { '→': [1, 0], '↑': [0, 1], '←': [-1, 0], '↓': [0, -1] };
  const $ = (id) => document.getElementById(id);
  const attempts = new Map();

  // Kör varje steg, även om flera ryms i ett block. En korrekt figur följer
  // kanten hela varvet i någon riktning utan genvägar eller överritade sidor.
  function run(blocks, { w, h, limit }) {
    let x = 0,
      y = 0;
    const points = [[x, y]];
    for (const { arrow, count } of blocks) {
      const [dx, dy] = directions[arrow];
      for (let i = 0; i < count; i++) {
        x += dx;
        y += dy;
        if (x < 0 || x > 7 || y < 0 || y > 5)
          return { points, message: 'Pilen går utanför rutnätet. Kontrollera blocken.' };
        points.push([x, y]);
      }
    }
    const route = blocks.map(({ arrow, count }) => arrow.repeat(count)).join('');
    const right = '→'.repeat(w),
      up = '↑'.repeat(h),
      left = '←'.repeat(w),
      down = '↓'.repeat(h);
    let message;
    if (limit && blocks.length > limit) message = 'Använd högst fyra block. Öka antalet steg i ett block.';
    else if (x || y) message = 'Du är kvar vid den orange punkten. Hur kommer du tillbaka till starten?';
    else if (route !== right + up + left + down && route !== up + right + down + left)
      message = 'Kontrollera sidornas längder. Följ varje sida precis en gång.';
    else message = 'Rätt! Du ritade alla fyra sidorna och kom tillbaka till starten.';
    return { points, message };
  }
  function program(root, task) {
    const blocks = task.tool.blocks?.slice() || [];
    const { w, h, limit, area } = task.tool;
    const size = area
      ? `med bredden ${w} rutor och arean ${area} rutor`
      : `${w} rutor bred och ${h === 1 ? 'en ruta' : h + ' rutor'} hög`;
    const names = ['höger', 'upp', 'vänster', 'ned'];
    root.innerHTML = `<p>Rita en rektangel <strong>${size}</strong>. Börja och sluta på den blå punkten.${limit ? ' Använd högst fyra block.' : ''}</p>
      <div class="toolGrid"></div>
      <p>${task.tool.blocks ? 'Kör programmet. Ett block har fel antal steg. Ångra tills det blocket är borta. Bygg klart och kör igen.' : 'Välj antal steg och tryck på en pil för varje sida. Kör sedan programmet.'}</p>
      <div class="toolsRow"><label>Steg <select aria-label="Antal steg">${repeat(7, (i) => `<option>${i + 1}</option>`)}</select></label>
        ${Object.keys(directions)
          .map(
            (arrow, i) =>
              `<button class="block" data-arrow="${arrow}" aria-label="Lägg till pil åt ${names[i]}">${arrow}</button>`,
          )
          .join('')}</div>
      <div class="program" aria-label="Ditt program"></div>
      <div class="toolsRow"><button class="primary" data-run>Kör</button>
        <button class="outline" data-undo>Ångra</button><button class="link" data-reset>Börja om</button></div>
      <p role="status"></p>`;
    const draw = (result) => {
      const points = result?.points || [[0, 0]];
      const pos = ([x, y]) => [16 + 34 * x, 186 - 34 * y];
      const route = path('M' + points.map((pt) => pos(pt).join(' ')).join('L'));
      root.querySelector('.toolGrid').innerHTML = svg(
        270,
        202,
        `<g stroke="#c1cbdd" stroke-width="1">${repeat(8, (i) => path(`M${16 + i * 34} 16v170`))}${repeat(6, (i) => path(`M16 ${16 + i * 34}h238`))}</g>` +
          `<g stroke="#4b40bd" stroke-width="4">${route}</g>` +
          dot(16, 186, 7, '#4b40bd') +
          (result ? dot(...pos(points.at(-1)), 5, '#ffb747') : ''),
        'Ett rutnät med ritad väg',
      );
      root.querySelector('.program').innerHTML =
        blocks.map((b) => `<span>${b.arrow} ${b.count}</span>`).join('') || 'Dina block hamnar här.';
      root.querySelector('[role=status]').textContent = result?.message || '';
      for (const button of root.querySelectorAll('[data-undo],[data-run]')) button.disabled = !blocks.length;
      for (const button of root.querySelectorAll('[data-arrow]')) button.disabled = blocks.length >= 24;
    };
    root.onclick = (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      if (b.hasAttribute('data-run')) return draw(run(blocks, task.tool));
      if (b.dataset.arrow)
        blocks.push({ arrow: b.dataset.arrow, count: Number(root.querySelector('select').value) });
      if (b.hasAttribute('data-undo')) blocks.pop();
      if (b.hasAttribute('data-reset')) blocks.splice(0, blocks.length, ...(task.tool.blocks || []));
      draw();
    };
    draw();
  }

  function calculate(a, op, b) {
    const parse = (s) => (/^-?\d+(?:[,.]\d+)?$/.test(s.trim()) ? Number(s.replace(',', '.')) : NaN);
    const x = parse(a),
      y = parse(b);
    if (!Number.isFinite(x) || !Number.isFinite(y)) return 'Skriv två tal. Använd komma för decimaler.';
    if (op === '÷' && y === 0) return 'Det går inte att dela med noll.';
    const value = { '+': x + y, '−': x - y, '×': x * y, '÷': x / y }[op];
    return Number.isFinite(value) ? num(Number(value.toPrecision(12))) : 'Talet är för stort.';
  }
  function calculator(root, task) {
    root.innerHTML = `<p>${task.prompt}</p><div class="toolCopy">${task.body}</div>
      <form><div class="toolsRow"><input aria-label="Första talet" inputmode="decimal" maxlength="12" required>
      <select aria-label="Räknesätt"><option>+</option><option>−</option><option>×</option><option>÷</option></select>
      <input aria-label="Andra talet" inputmode="decimal" maxlength="12" required></div>
      <div class="toolsRow"><button class="primary">Räkna</button><button type="reset" class="link">Rensa</button></div>
      <output></output></form>`;
    const form = root.querySelector('form'),
      [a, op, b] = form.elements,
      output = form.querySelector('output');
    form.onsubmit = (e) => {
      e.preventDefault();
      const value = calculate(a.value, op.value, b.value);
      output.textContent = Number.isFinite(Number(value.replace(',', '.')))
        ? `${a.value} ${op.value} ${b.value} = ${value}`
        : value;
    };
    form.oninput = form.onreset = () => {
      output.textContent = '';
    };
  }

  function simulate({ left, right, n }, roll = () => 1 + Math.floor(Math.random() * 6)) {
    return [left, right].map((max) => Array.from({ length: n }, roll).filter((value) => value <= max).length);
  }
  // Ett och samma diagram för egna streck och för två serier med tärningskast.
  function bars(root, task) {
    const { kind, n, left, right, labels = ['Spel A', 'Spel B'] } = task.tool;
    const dice = kind === 'dice';
    let counts = [0, 0];
    root.innerHTML = `<p>${task.prompt}</p><div class="toolCopy">${task.body}</div>
      <p>${dice ? 'Prova nya kast. Jämför vilket spel som har flest förluster här och på bladet.' : 'Tryck en gång på rätt plusknapp för varje värde på bladet. Börja om för att prova med egna värden.'}</p>
      <h3>${dice ? 'Antal förluster per spel' : 'Antal per utfall'}</h3>
      <div class="barChart">${labels.map((s, i) => `<div><strong>${s}</strong><div><span></span></div><b>0</b></div>`).join('')}</div>
      <div class="toolsRow">${dice ? `<button class="primary" data-roll>Slå ${n} kast per spel</button>` : labels.map((s, i) => `<button class="outline" data-count-bar="${i}">+ ${s}</button>`).join('')}
        <button class="link" data-reset>Börja om</button></div><p role="status"></p>`;
    const draw = () => {
      root.querySelectorAll('.barChart > div').forEach((el, i) => {
        el.querySelector('span').style.width = (100 * counts[i]) / n + '%';
        el.querySelector('b').textContent = counts[i];
      });
      const total = counts[0] + counts[1];
      for (const button of root.querySelectorAll('[data-count-bar]')) button.disabled = total >= n;
      root.querySelector('[role=status]').textContent = dice
        ? root.querySelector('[data-roll]').dataset.done
          ? `Du förlorade ${counts[0]} av ${n} kast i A och ${counts[1]} av ${n} i B. Kasta igen. Vilket spel har nu flest förluster?`
          : `Du förlorar på högst ${left} i A och högst ${right} i B.`
        : total === n
          ? 'Alla försök är med. Jämför staplarna.'
          : `${total} av ${n} försök. Lägg till ett i taget.`;
    };
    root.onclick = (e) => {
      const button = e.target.closest('button');
      if (!button) return;
      if (button.hasAttribute('data-reset')) {
        counts = [0, 0];
        if (dice) delete root.querySelector('[data-roll]').dataset.done;
      } else if (dice) {
        counts = simulate(task.tool);
        button.dataset.done = '1';
      } else if (counts[0] + counts[1] < n) counts[+button.dataset.countBar]++;
      draw();
    };
    draw();
  }

  function practical(root, task) {
    const extra = task.practical;
    root.innerHTML = `<p>Vill du prova med riktiga mått? Gör ett eget försök.</p>
      <div class="toolCopy"><strong>${extra.prompt}</strong>${extra.body}</div>
      <p>${extra.tip}</p>`;
  }
  const kindOf = (task) => (task.practical ? 'practical' : task.tool?.kind);
  function open(task) {
    const kind = kindOf(task);
    const title = titles[kind];
    $('toolTitle').textContent = `${task.number} · ${title}`;
    if (!attempts.has(task)) {
      const root = document.createElement('div');
      ({ program, calculator, chart: bars, dice: bars, practical })[kind](root, task);
      attempts.set(task, root);
    }
    $('workbench').replaceChildren(attempts.get(task));
    $('workshop').showModal();
    $('workshop').scrollTop = 0;
  }
  function show(tasks) {
    const buttons = tasks.filter(kindOf).map((task) => {
      const b = document.createElement('button');
      b.className = 'outline';
      b.textContent = `${task.number} · ${titles[kindOf(task)]}`;
      b.onclick = () => open(task);
      return b;
    });
    $('tools').replaceChildren('Frivillig fördjupning', ...buttons);
    $('tools').hidden = !buttons.length;
  }
  function clear() {
    attempts.clear();
    $('workbench').replaceChildren();
  }
  return { show, clear, run, calculate, simulate };
})();
