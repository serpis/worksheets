// Kör med Playwright installerat separat, se README.md. Inga beroenden i appen.
const { chromium, webkit, firefox } = require('playwright');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
const assert = require('node:assert/strict');

async function audit(page) {
  return page.evaluate(() => {
    const problems = new Set();
    const id = (s) => document.getElementById(s);
    const click = (sel) => document.querySelector(sel).click();
    const box = (el) => el.getBoundingClientRect();
    function check(root, card) {
      for (const el of root.querySelectorAll(card ? '.card' : '.exercise')) {
        const name = el.dataset.type || el.querySelector('input').value;
        const bounds = box(el),
          face = el.querySelector('.response');
        const nodes = el.querySelectorAll('.eq,.story,.tip,.answer,.question,.art,.stack,.writing');
        for (const n of nodes) {
          const r = box(n);
          if (
            r.left < bounds.left + 2 ||
            r.right > bounds.right - 2 ||
            r.top < bounds.top + 2 ||
            r.bottom > bounds.bottom - 2 ||
            r.height < 1
          )
            problems.add(name + ' spills ' + n.getAttribute('class'));
          if (n.parentElement === face && r.top < box(face).top - 1) problems.add(name + ' overlaps prompt');
        }
        if (!card && bounds.bottom > box(el.closest('.exercises')).bottom + 1)
          problems.add(name + ' grid overflow');
      }
    }
    const change = (el) => el.dispatchEvent(new Event('change', { bubbles: true }));
    click('[data-grade="6"]');
    click('[data-all="1"]');
    click('[data-count="2"]');
    if (!id('total').textContent.startsWith(2 * Matte.library.length + ' ')) throw Error('Missing tasks');
    window.print = () => {};
    function inspectAll() {
      id('print').click();
      id('scope').value = 'all';
      id('include').value = 'both';
      id('doPrint').click();
      check(id('printing'), false);
      const n = id('printing').querySelectorAll('section').length;
      const keys = id('printing').querySelectorAll('section.key').length;
      if (!n || keys * 2 !== n) throw Error('Missing answer keys');
      if (
        /Verkstan\b|miniräknare|gradskiva|köksvåg|tidtagarur|slå en tärning/i.test(
          [...id('printing').querySelectorAll('section:not(.key)')].map((el) => el.innerText).join(' '),
        )
      )
        throw Error('Verktyg krävs på utskrivet elevblad');
      window.dispatchEvent(new Event('afterprint'));
    }
    inspectAll();
    id('next').click();
    id('print').click();
    id('include').value = 'both';
    id('doPrint').click();
    if (
      id('printing').querySelectorAll('section').length !== 2 ||
      id('printing').querySelector('.key .number').textContent !== '7'
    )
      throw Error('Wrong page or key');
    window.dispatchEvent(new Event('afterprint'));
    // Rutpapperet placeras efter elevbladet, före facit. Vid utskrift av enbart facit utgår det.
    id('print').click();
    id('extraGrid').click();
    id('include').value = 'both';
    change(id('include'));
    if (id('doPrint').textContent !== 'Skriv ut 3 sidor') throw Error('Fel antal med extra blad');
    id('doPrint').click();
    if (!id('printing').querySelector('.paper:not(.key) + .scratch + .key')) throw Error('Fel bladordning');
    if (box(id('printing').querySelector('.scratch svg')).height < 900) throw Error('Litet rutpapper');
    window.dispatchEvent(new Event('afterprint'));
    id('print').click();
    id('extraGrid').click();
    id('include').value = 'answers';
    change(id('include'));
    id('doPrint').click();
    if (id('printing').children.length !== 1 || !id('printing').querySelector('.key'))
      throw Error('Extra blad vid facit');
    window.dispatchEvent(new Event('afterprint'));
    click('[data-mode="practice"]');
    if (!id('library').open) throw Error('Library closed');
    check(id('catalog'), true);
    id('search').value = 'division';
    id('search').dispatchEvent(new Event('input'));
    if (!id('catalog').querySelector('[value="divide"]')) throw Error('Missing search result');
    for (const query of ['minus på kvällen', 'temperatur', 'plusgrader']) {
      id('search').value = query;
      id('search').dispatchEvent(new Event('input'));
      if (!id('catalog').querySelector('[value="cool"]'))
        throw Error('Saknar temperaturuppgift för ' + query);
    }
    id('search').value = '';
    id('search').dispatchEvent(new Event('input'));
    for (const input of id('catalog').querySelectorAll('input')) input.click();
    id('save').click();
    for (let i = 0; i < 3; i++) {
      click('[data-level="' + i + '"]');
      inspectAll();
      id('again').click();
      inspectAll();
    }
    // Rader med både små och stora uppgifter, även udda fördelningar.
    for (const el of [...id('list').querySelectorAll('input')].slice(0, 12)) {
      const current = id('list').querySelector('[data-id="' + el.dataset.id + '"]');
      current.value = 1;
      change(current);
    }
    inspectAll();
    id('resetSelection').click();
    if (!id('print').disabled) throw Error('Empty print');
    click('[data-mode="trial"]');
    click('[data-grade="1"]');
    click('[data-all="0"]');
    click('[data-count="1"]');
    check(id('paperWrap'), false);
    click('#list input[value="dots"]');
    click('#list input[value="plus"]');
    id('start').click();
    const counts = id('list').querySelectorAll('input');
    if (counts.length !== 2) throw Error('Favorite transfer failed');
    counts[0].value = 24;
    change(counts[0]);
    if (id('warning').hidden) throw Error('Missing warning');
    inspectAll();
    return [...problems];
  });
}
async function auditAdventures(page, engine) {
  await page.click('[data-mode="adventure"]');
  assert.equal(await page.locator('#pageCount').textContent(), 'Sida 1 av 6');
  if (engine === chromium) {
    const pdf = await page.pdf({ preferCSSPageSize: true });
    assert.equal(pdf.toString('latin1').match(/\/Type\s*\/Page\b/g).length, 6);
  }
  const levelButton = (n) => page.locator(`[data-quest-level="${n}"]`);
  assert.equal(await levelButton(0).getAttribute('aria-pressed'), 'true');
  assert.equal(await page.inputValue('#topic'), 'plus6');
  assert.equal(await page.locator('#paperWrap .mazeCell').count(), 9);
  assert.equal(await page.locator('#paperWrap .mazeCell svg').count(), 9);
  await page.click('#next');
  assert.equal(await page.locator('#paperWrap .pixels > div').count(), 25);
  await levelButton(1).click();
  assert.equal(await page.inputValue('#topic'), 'plus10');
  assert.equal(await page.locator('#paperWrap .pixels > div').count(), 49);
  await page.check('#smallPixel');
  assert.equal(await page.locator('#paperWrap .pixels > div').count(), 25);
  await page.uncheck('#smallPixel');
  assert.equal(await page.locator('#paperWrap .pixels > div').count(), 49);
  await page.click('#prev');
  assert.equal(await page.locator('#paperWrap .mazeCell').count(), 9);
  assert.equal(await page.locator('#paperWrap .mazeCell svg').count(), 0);
  await levelButton(2).click();
  assert.equal(await page.inputValue('#topic'), 'friends');
  assert.ok(await page.isChecked('#suggestTopic'));
  await page.uncheck('#suggestTopic');
  await levelButton(1).click();
  assert.equal(await page.inputValue('#topic'), 'friends');
  await page.check('#suggestTopic');
  assert.equal(await page.inputValue('#topic'), 'plus10');
  await page.selectOption('#topic', 'times6');
  await levelButton(0).click();
  assert.equal(await page.inputValue('#topic'), 'times6');
  assert.ok(!(await page.isChecked('#suggestTopic')));
  await page.click('#suggestTopic');
  assert.equal(await page.inputValue('#topic'), 'plus6');
  assert.ok(await page.isChecked('#suggestTopic'));
  await levelButton(2).click();
  await page.selectOption('#topic', 'minus6');
  await page.click('[data-theme="pirate"]');
  await page.click('[data-grade="4"]');
  assert.equal(await page.inputValue('#topic'), 'times6');
  assert.equal(await levelButton(0).getAttribute('aria-pressed'), 'true');
  assert.ok(await page.isChecked('#suggestTopic'));
  await levelButton(2).click();
  assert.equal(await page.inputValue('#topic'), 'quarter');
  await page.click('#route button[data-page="2"]');
  assert.equal(await page.locator('#paperWrap section').getAttribute('data-activity'), 'mystery');
  const before = await page.locator('#paperWrap').innerHTML();
  await page.click('[data-view="answers"]');
  await page.click('[data-view="sheet"]');
  assert.equal(await page.locator('#paperWrap').innerHTML(), before);
  await page.click('#next');
  assert.equal(await page.locator('#paperWrap section').getAttribute('data-activity'), 'machine');
  assert.ok(await page.isHidden('#topic'));
  assert.ok(await page.isHidden('#suggestLabel'));
  assert.doesNotMatch(await page.innerText('#paperWrap'), /fjärdedel|÷|×|Ut =/);
  await page.click('[data-view="answers"]');
  assert.match(await page.innerText('#paperWrap'), /Ut = \(in ÷ 4\) \+/);
  await page.click('[data-view="sheet"]');
  assert.ok(await page.isHidden('#topic'));
  await page.click('#topicSummary');
  await page.selectOption('#topic', 'times2');
  assert.ok(await page.isHidden('#topic'));
  assert.doesNotMatch(await page.innerText('#paperWrap'), /tabell|×/);
  await page.click('#prev');
  assert.ok(await page.isVisible('#topic'));
  assert.equal(await page.inputValue('#topic'), 'times2');
  await page.check('#suggestTopic');
  await levelButton(0).click();
  await page.click('#customize');
  await page.check('#route input[value="code"]');
  await page.click('#letterSettings summary');
  await page.fill('#message', '?');
  assert.ok(await page.isDisabled('#print'));
  await page.check('#route input[value="drill"]');
  await page.fill('#message', 'KOM TILL MITT RUM');
  await page.evaluate(() => {
    for (let i = 0; i < 8; i++) document.getElementById('next').click();
  });
  assert.equal(await page.textContent('#pageCount'), 'Sida 9 av 9');
  await levelButton(1).click();
  assert.equal(await page.textContent('#pageCount'), 'Sida 8 av 8');
  assert.equal(await page.locator('#paperWrap section').getAttribute('data-activity'), 'drill');
  await levelButton(0).click();
  assert.equal(await page.textContent('#pageCount'), 'Sida 9 av 9');
  assert.ok(await page.isHidden('#message'));
  await page.click('#letterSettings summary');
  await page.fill('#message', 'TITTA UNDER SOFFAN');
  assert.ok(await page.isEnabled('#print'));
  assert.equal(await page.locator('#paperWrap section').getAttribute('data-activity'), 'code');
  await page.click('#route button[aria-label^="Visa Pixelbild"]');
  await levelButton(2).click();
  assert.equal(await page.locator('#paperWrap section').getAttribute('data-activity'), 'pixel');
  await levelButton(0).click();
  await page.selectOption('#activity', 'code');
  assert.ok(await page.isHidden('#message'));
  assert.doesNotMatch(await page.innerText('#adventure'), /TITTA UNDER SOFFAN/);
  await page.click('[data-view="answers"]');
  assert.ok((await page.textContent('#paperWrap')).includes('TITTA'));
  await page.selectOption('#activity', 'dice');
  assert.ok(await page.isHidden('#pixelOption'));
  assert.ok(await page.isVisible('#diceOption'));
  assert.match(await page.textContent('#paperWrap'), /Hundratal/);
  await page.check('#twoDigits');
  assert.doesNotMatch(await page.textContent('#paperWrap'), /Hundratal/);
  await page.selectOption('#activity', 'design');
  assert.ok(!(await page.isVisible('#topic')));
  await page.selectOption('#activity', 'machine');
  assert.ok(await page.isHidden('#topic'));
  assert.equal(await page.locator('#paperWrap .machineIcon').count(), 6);
  await page.click('#again');
  assert.ok(await page.isHidden('#topic'));
  await page.selectOption('#activity', 'mix');
  const errors = await page.evaluate(() => {
    const problems = new Set(),
      container = document.createElement('div');
    document.body.appendChild(container);
    container.style.cssText = 'position:absolute;top:0;left:0;';
    for (const grade of [1, 2, 3, 4, 5, 6])
      for (const level of [0, 1, 2])
        for (const topic of [undefined, 'hundred', 'plus100', 'divide10', 'quarter']) {
          const { pages } = Adventures.book({
            grade,
            level,
            topic,
            theme: 'dino',
            seed: 80,
            activity: 'custom',
            selected: Object.keys(Adventures.activities),
            message: 'ABCDEFGHIJABCDEFGHIJABCD',
          });
          container.innerHTML = pages
            .flatMap((p, i) => [false, true].map((key) => Adventures.sheet(p, i, pages.length, key)))
            .join('');
          for (const paper of container.children) {
            const id = `${paper.dataset.activity} ${grade}/${level}${paper.classList.contains('key') ? ' key' : ''}`;
            if (
              paper.querySelector('.paperFoot').getBoundingClientRect().bottom >
              paper.getBoundingClientRect().bottom - 34
            )
              problems.add('Vertical overflow: ' + id + ' ' + topic);
            for (const el of paper.querySelectorAll('div,td,b,span')) {
              if (el.clientWidth && el.scrollWidth - el.clientWidth > 3)
                problems.add('Horizontal overflow: ' + id + ' ' + topic);
            }
          }
        }
    container.remove();
    return [...problems];
  });
  assert.deepEqual(errors, []);
  for (const width of [320, 390, 800, 1024]) {
    await page.setViewportSize({ width, height: 840 });
    await page.waitForTimeout(70);
    assert.ok(
      await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),
      'Screen overflow: ' + width,
    );
  }
}
async function auditCurriculum(page, engine) {
  const c = page.locator('#course');
  await page.click('#courseOpen');
  assert.equal(await c.locator('[data-point]').count(), 22);
  assert.equal(await c.locator('[data-area]').count(), 6);
  await c.locator('.courseCoverage > summary').click();
  assert.match(await c.locator('.courseDepth').innerText(), /62 av 62/);
  assert.equal(await c.locator('[data-status="thin"]').count(), 0);
  assert.equal(await c.locator('[data-status="two"]').count(), 0);
  await c.locator('[data-status="three"]').click();
  assert.ok(await c.locator('[data-point="13P2"]').count());
  await c.locator('[data-status="three"]').click();
  await c.locator('[data-status="none"]').click();
  assert.equal(await c.locator('[data-point]').count(), 0);
  await page.selectOption('#courseScope', 'year');
  await c.locator('[data-status="two"]').click();
  assert.ok(await c.locator('[data-point]').count());
  await c.locator('[data-status="two"]').click();
  await c.locator('[data-status="thin"]').click();
  assert.ok((await c.locator('[data-point]').count()) > 0);
  assert.equal(await c.locator('[data-point="13T3"]').count(), 0);
  await c.locator('[data-status="none"]').click();
  assert.ok(await c.locator('[data-point="13T3"]').count());
  await page.selectOption('#courseScope', 'full');
  await c.locator('[data-band="46"]').click();
  assert.match(await c.locator('.courseDepth').textContent(), /82 av 82/);
  assert.equal(await c.locator('[data-point]').count(), 27);
  await c.locator('.courseAreas summary').click();
  await c.locator('[data-area="S"]').click();
  assert.equal(await c.locator('[data-point]').count(), 4);
  await page.fill('#courseQuery', 'typvärde');
  assert.equal(await c.locator('[data-point]').count(), 1);
  await c.locator('[data-point="46S4"]').click();
  assert.equal(await c.locator('.missingText').count(), 0);
  assert.ok(await c.locator('[data-item="mode"]').count());
  assert.equal(await c.locator('[data-item="scoreBoard"]').count(), 2);
  assert.equal(await c.locator('[data-item="missingScore"]').count(), 1);
  assert.deepEqual(await c.locator('.coursePartCount').allTextContents(), Array(5).fill('3 uppgiftssorter'));
  await c.locator('[data-item="median"]').click();
  assert.equal(await c.locator('[data-point="46S4"]').count(), 1);
  await c.locator('[data-back]').click();
  await c.locator('[data-back]').click();
  assert.equal(await page.inputValue('#courseQuery'), 'typvärde');
  await c.locator('[data-band="F"]').click();
  assert.equal(await c.locator('[data-point]').count(), 5);
  assert.ok((await page.getAttribute('#courseSource', 'href')).endsWith('#subject-purpose'));
  if (engine === chromium) {
    const [download] = await Promise.all([page.waitForEvent('download'), page.click('#courseExport')]);
    assert.equal(download.suggestedFilename(), 'matteverkstan-lgr22-full.csv');
    assert.equal(await download.failure(), null);
    await download.delete();
  }
  for (const width of [320, 375, 570, 620, 780, 800, 1024]) {
    await page.setViewportSize({ width, height: 795 });
    for (const index of ['points', 'items']) {
      await c.locator('[data-index="' + index + '"]').click();
      if (index === 'points') await c.locator('[data-band="13"]').click();
      assert.ok(
        await c.evaluate((d) =>
          [d, d.querySelector('#courseBody'), d.querySelector('#courseNav')].every(
            (e) => e.scrollWidth <= e.clientWidth + 1,
          ),
        ),
        'Kursplan ' + width + ' ' + index,
      );
    }
    assert.ok(
      await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),
      'Huvudmeny ' + width,
    );
  }
  await page.setViewportSize({ width: 1300, height: 920 });
  await c.locator('[data-item="median"]').click();
  await c.locator('[data-practice]').click();
  assert.equal(await page.getAttribute('[data-grade="4"]', 'aria-pressed'), 'true');
  assert.ok(await page.locator('#paperWrap [data-type="median"]').count());
  await page.click('#coursePage');
  assert.equal(await c.locator('[data-item]').count(), 1);
  assert.match(await c.innerText(), /Nr 1/);
  await c.locator('[data-item="median"]').click();
  await c.locator('[data-point="46S4"]').click();
  assert.equal(await c.locator('[data-item="facts"]').count(), 0);
  await page.selectOption('#courseScope', 'full');
  assert.equal(await c.locator('[data-item="facts"]').count(), 1);
  await page.selectOption('#courseScope', 'book');
  assert.equal(await c.locator('[data-item="facts"]').count(), 0);
  assert.equal(await c.locator('[data-item="median"]').count(), 1);
  await page.keyboard.press('Escape');
  await page.click('#choose');
  await page.click('#catalog [data-trace="median"]');
  assert.ok(await c.isVisible());
  await page.keyboard.press('Escape');
  assert.ok(await page.isChecked('#catalog input[value="median"]'));
  await page.keyboard.press('Escape');
  await page.click('#courseOpen');
  await c.locator('[data-index="items"]').click();
  await c.locator('[data-item="m:half"]').click();
  await c.locator('[data-item="a:maze"]').click();
  assert.equal(await page.inputValue('#courseTopic'), 'half');
  await page.selectOption('#courseTopic', 'times2');
  await c.locator('[data-practice]').click();
  assert.equal(await page.inputValue('#topic'), 'times2');
  await page.click('#coursePage');
  assert.equal(await c.locator('[data-item="m:times2"]').count(), 1);
  await c.locator('[data-item="a:maze"]').click();
  assert.equal(await c.locator('[data-point="13T7"]').count(), 1);
  await page.reload();
}
async function auditWorkshop(page, engine) {
  for (const grade of [5, 6]) {
    await page.click('[data-grade="' + grade + '"]');
    assert.equal(await page.locator('#paperWrap .exercise').count(), 6);
    await page.click('#courseOpen');
    assert.equal(await page.locator('#course [data-point]').count(), 27);
    await page.selectOption('#courseScope', 'year');
    const complete = await page.locator('#course [data-status="all"] strong').textContent();
    assert.equal(+complete === 27, grade === 6);
    await page.keyboard.press('Escape');
  }
  await page.click('[data-all="2"]');
  assert.match(await page.locator('#total').innerText(), /27 uppgifter/);
  assert.equal(await page.locator('#list .goalCode').count(), 6);
  const focus = await page.locator('#list .goalCode').first().innerText();
  const id = await page.locator('#paperWrap .exercise').first().getAttribute('data-type');
  await page.click('#coursePage');
  await page.locator('#course [data-item="' + id + '"]').click();
  assert.ok((await page.locator('#course').innerText()).includes(focus.split(' · ')[0]));
  await page.keyboard.press('Escape');
  await page.click('#shuffle');
  await page.click('[data-count="2"]');
  assert.match(await page.locator('#total').innerText(), /54 uppgifter/);
  await page.click('[data-count="1"]');
  await page.click('[data-mode=practice]');
  await page.selectOption('#group', 'new');
  const introduced = await page
    .locator('#catalog input')
    .evaluateAll((inputs) => inputs.map((i) => Matte.lookup(i.value).first));
  assert.ok(introduced.length > 0 && introduced.every((g) => g === 6));
  await page.selectOption('#group', 'tool');
  assert.equal(await page.locator('#catalog .card').count(), 14);
  const items = ['program', 'survey', 'risk', 'checkCalc', 'decimalCheck', 'debugProgram'];
  for (const id of items) await page.check('#catalog input[value=' + id + ']');
  await page.click('#save');
  for (const id of items) {
    const input = page.locator('#list input[data-id=' + id + ']');
    await input.fill('1');
    await input.press('Tab');
  }
  const dialog = page.locator('#workshop');
  const buttons = page.locator('#tools button');
  assert.equal(await buttons.count(), items.length);
  const open = async (i) => {
    await buttons.nth(i).click();
    assert.ok(await dialog.isVisible());
    assert.ok(await dialog.evaluate((d) => d.scrollWidth <= d.clientWidth + 1));
  };
  const close = () => page.keyboard.press('Escape');
  const status = dialog.locator('[role=status]');
  await page.setViewportSize({ width: 320, height: 740 });
  await open(0);
  const [w, h] = await dialog.locator('strong').evaluate((el) => {
    const numbers = el.textContent.replace('en ruta', '1 ruta').match(/\d+/g);
    return numbers.map(Number);
  });
  await dialog.locator('[data-arrow="←"]').click();
  await dialog.locator('[data-run]').click();
  assert.match(await status.textContent(), /utanför/);
  await dialog.locator('[data-undo]').click();
  for (const [arrow, distance] of [
    ['→', w],
    ['↑', h],
    ['←', w],
    ['↓', h],
  ]) {
    await dialog.locator('select').selectOption(String(distance));
    await dialog.locator('[data-arrow="' + arrow + '"]').click();
  }
  await dialog.locator('[data-run]').click();
  assert.match(await status.textContent(), /Rätt/);
  await close();
  await open(1);
  await dialog.locator('[data-count-bar="0"]').click();
  await dialog.locator('[data-count-bar="1"]').click();
  assert.deepEqual(await dialog.locator('.barChart b').allTextContents(), ['1', '1']);
  await close();
  await open(2);
  await dialog.locator('[data-roll]').click();
  assert.match(await status.textContent(), /förlorade/);
  await close();
  for (const i of [3, 4]) {
    await open(i);
    await dialog.locator('input').first().fill('6,4');
    await dialog.locator('select').selectOption('÷');
    await dialog.locator('input').last().fill('4');
    await dialog.locator('form .primary').click();
    assert.match(await dialog.locator('output').textContent(), /= 1,6/);
    await close();
  }
  await open(5);
  assert.equal(await dialog.locator('.program span').count(), 4);
  await dialog.locator('[data-run]').click();
  assert.doesNotMatch(await status.textContent(), /Rätt/);
  await dialog.locator('[data-undo]').click();
  assert.equal(await dialog.locator('.program span').count(), 3);
  await dialog.locator('[data-reset]').click();
  assert.equal(await dialog.locator('.program span').count(), 4);
  await close();
  await page.click('[data-view=answers]');
  assert.equal(await buttons.count(), 0);
  await page.click('[data-view=sheet]');
  await open(0);
  assert.match(await status.textContent(), /Rätt/);
  await close();
  await page.click('#again');
  await open(0);
  assert.equal(await dialog.locator('.program span').count(), 0);
  await close();
  await page.click('#choose');
  await page.click('#clear');
  await page.check('#catalog input[value=codeArea]');
  await page.click('#save');
  await open(0);
  const clue = await dialog.locator('strong').innerText();
  assert.match(clue, /arean/);
  assert.doesNotMatch(clue, /hög/);
  const [width, area] = clue.match(/\d+/g).map(Number);
  for (const [arrow, distance] of [
    ['→', width],
    ['↑', area / width],
    ['←', width],
    ['↓', area / width],
  ]) {
    await dialog.locator('select').selectOption(String(distance));
    await dialog.locator('[data-arrow="' + arrow + '"]').click();
  }
  await dialog.locator('[data-run]').click();
  assert.match(await status.textContent(), /Rätt/);
  await close();
  await page.click('#choose');
  await page.click('#clear');
  await page.check('#catalog input[value=massLab]');
  await page.click('#save');
  const paper = page.locator('#paperWrap');
  const original = await paper.innerHTML();
  assert.doesNotMatch(await paper.innerText(), /köksvåg/);
  await open(0);
  assert.match(await dialog.innerText(), /köksvåg/);
  await close();
  assert.equal(await paper.innerHTML(), original);
  if (engine === chromium) {
    await page.click('[data-mode=trial]');
    await page.click('[data-all="1"]');
    const pdf = await page.pdf({ preferCSSPageSize: true });
    const pages = pdf.toString('latin1').match(/\/Type\s*\/Page\b/g).length;
    assert.equal(pages, Math.ceil((await page.evaluate(() => Matte.available(6).length)) / 6));
  }
  await page.setViewportSize({ width: 1300, height: 920 });
  await page.reload();
}

async function auditNavigation(page, engine) {
  await page.reload();
  await page.click('[data-grade="6"]');
  await page.click('[data-all="1"]');
  await page.click('#pageCount');
  await page.selectOption('#pageSelect', '38');
  await page.click('#pageGo');
  await page.click('[data-view="answers"]');
  const original = await page.locator('#paperWrap').innerHTML();
  await page.locator('#list input').first().check();
  await page.click('#start');
  await page.click('#again');
  await page.click('[data-mode="trial"]');
  assert.equal(await page.textContent('#pageCount'), 'Sida 38 av 38');
  assert.equal(await page.locator('#paperWrap').innerHTML(), original);

  await page.setViewportSize({ width: 390, height: 844 });
  await page.click('#findOpen');
  await page.fill('#findQuery', '6:ans tabell');
  await page.click('#find [data-arithmetic="m:times6"]');
  assert.equal(await page.locator('#paperWrap li').count(), 19);
  assert.match(await page.textContent('#warning'), /19 av 24/);
  await page.click('[data-operations="+-*/"]');
  assert.equal(await page.locator('#paperWrap li').count(), 24);
  for (const id of ['plus', 'minus', 'times', 'divide']) {
    assert.equal(await page.locator('#paperWrap [data-type="' + id + '"]').count(), 6);
  }
  await page.click('#print');
  await page.selectOption('#include', 'both');
  assert.equal(await page.textContent('#doPrint'), 'Skriv ut 2 sidor');
  await page.evaluate(() => { window.print = () => {}; });
  await page.click('#doPrint');
  assert.equal(await page.locator('#printing section').count(), 2);
  assert.deepEqual(await page.locator('#printing .key li .arithmeticNumber').allTextContents(),
    await page.locator('#printing section:not(.key) li .arithmeticNumber').allTextContents());
  if (engine === chromium) {
    const pdf = await page.pdf({ preferCSSPageSize: true });
    assert.equal(pdf.toString('latin1').match(/\/Type\s*\/Page\b/g).length, 2);
  }
  await page.evaluate(() => window.dispatchEvent(new Event('afterprint')));
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), true);
  await page.setViewportSize({ width: 1300, height: 920 });
  await page.reload();
}

async function run(engine) {
  const b = await engine.launch();
  const errors = [];
  try {
    const page = await b.newPage({ viewport: { width: 1300, height: 920 } });
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto(pathToFileURL(path.resolve(__dirname, 'index.html')).href);
    await auditNavigation(page, engine);
    await auditCurriculum(page, engine);
    await auditWorkshop(page, engine);
    if (engine === chromium) {
      await page.click('[data-all="1"]');
      const pdf = await page.pdf({ preferCSSPageSize: true });
      const n = pdf.toString('latin1').match(/\/Type\s*\/Page\b/g).length;
      assert.equal(n, +(await page.locator('#pageCount').textContent()).split(' ').pop());
      await page.reload();
    }
    await page.addStyleTag({ content: '#printing{display:block!important;position:absolute;left:0;top:0;}' });
    errors.push(...(await audit(page)));
    const input = page.locator('#list input[data-id="plus"]');
    await input.fill('12');
    assert.equal(await page.evaluate(() => document.activeElement.dataset.id), 'plus');
    await page.click('#choose');
    await page.fill('#search', 'tiokompisar');
    assert.equal(await page.locator('#catalog .card').count(), 1);
    await page.keyboard.press('Escape');
    assert.equal(await input.inputValue(), '12');

    for (const width of [320, 390, 780, 800, 1024, 1440]) {
      await page.setViewportSize({ width, height: 820 });
      await page.waitForTimeout(70);
      const fits = await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1);
      if (!fits) errors.push('Screen overflow at ' + width);
      const phone = await page.locator('a.mobile[href="#preview"]').first().isVisible();
      if (phone !== width <= 780) errors.push('Missing preview shortcut at ' + width);
    }
    await page.reload();
    await page.check('#list input[value="plus"]');
    await page.click('#start');
    assert.equal(await page.locator('#paperWrap [data-type=plus] svg').count(), 1);
    await page.click('[data-grade="2"]');
    await page.click('#choose');
    await page.check('#catalog input[value="stack"]');
    await page.click('#save');
    await page.click('#list [data-remove="plus"]');
    for (const sign of ['+', '−']) {
      await page.selectOption('#stackSign', sign);
      assert.deepEqual(await page.locator('#paperWrap .stack span').allTextContents(), Array(4).fill(sign));
    }
    await page.reload();
    await auditAdventures(page, engine);
    console.log(engine.name(), errors.length ? errors : 'OK');
    return errors;
  } finally {
    await b.close();
  }
}
(async () => {
  const results = [];
  for (const engine of [chromium, webkit, firefox]) results.push(...(await run(engine)));
  assert.deepEqual(results, []);
})().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
