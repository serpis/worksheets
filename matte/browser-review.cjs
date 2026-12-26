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
    click('[data-grade="4"]');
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
    click('[data-mode="practice"]');
    if (!id('library').open) throw Error('Library closed');
    check(id('catalog'), true);
    id('search').value = 'division';
    id('search').dispatchEvent(new Event('input'));
    if (!id('catalog').querySelector('[value="divide"]')) throw Error('Missing search result');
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
async function run(engine) {
  const b = await engine.launch();
  const errors = [];
  try {
    const page = await b.newPage({ viewport: { width: 1300, height: 920 } });
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto(pathToFileURL(path.resolve(__dirname, 'index.html')).href);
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
      const phone = await page.locator('a.mobile').isVisible();
      if (phone !== width <= 780) errors.push('Missing preview shortcut at ' + width);
    }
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
