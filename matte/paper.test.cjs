'use strict';
const assert = require('node:assert/strict');
const test = require('node:test');
for (const name of [
  'core',
  'paper',
  'numbers',
  'patterns',
  'everyday',
  'investigations',
  'practice',
  'variations',
  'adventures',
  'adventure-view',
])
  require('./' + name);
const plain = (html) =>
  html
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
const numbers = (text) => Array.from(text.matchAll(/\d+/g), (m) => Number(m[0]));
const same = assert.deepEqual;
const forbidden =
  /Verkstan\b|miniräknare|gradskiva|linjal\.|kök[s]våg|måttband|verktyg|tidtagarur|slå en tärning|på rutpapper|i en bok|kortlek|klipp ut|låt någon|klicka|på skärmen/i;

test('Alla elevkort och äventyr kan användas utan verktyg eller andra spelare', () => {
  for (let grade = 1; grade <= 6; grade++)
    for (let level = 0; level <= 2; level++) {
      const counts = Object.fromEntries(Matte.available(grade).map((t) => [t.id, 2]));
      const { tasks } = Matte.build({ grade, level, seed: 1234, counts });
      same(new Set(tasks.map((t) => t.type.id)).size, Object.keys(counts).length);
      for (const t of tasks) {
        assert.doesNotMatch(t.prompt + ' ' + plain(t.body), forbidden, t.type.id);
        if (t.tool?.kind === 'program') assert.match(t.body, /Rutnät med startpunkt/);
        if (t.tool?.kind === 'chart') assert.match(t.body, /Två rader för staplar/);
        if (t.practical) assert.match(t.body, /<svg/);
      }
      const { pages } = Adventures.book({
        grade,
        level,
        activity: 'custom',
        selected: Object.keys(Adventures.activities),
        theme: 'space',
        seed: 123,
      });
      for (const [i, page] of pages.entries()) {
        const html = Adventures.sheet(page, i, pages.length, false);
        assert.doesNotMatch(plain(html), forbidden, page.id);
        if (page.id === 'pixel') assert.match(html, /första bokstav/);
        if (page.id === 'dice') {
          const key = Adventures.sheet(page, i, pages.length, true);
          const tables = key.match(/<tbody>.*?<\/tbody>/gs);
          for (const [j, row] of page.model.rounds.entries()) {
            const low = [...row].sort((a, b) => a - b);
            same(numbers(plain(tables[j])), [...row, 1, ...low.toReversed(), 2, ...low]);
            assert.ok(html.includes('<td>Kast</td>' + row.map((n) => '<td>' + n + '</td>').join('')));
          }
        }
      }
    }
});

test('Avläs de tryckta skalstrecken, pilarna och rutorna och jämför med facit', () => {
  for (const id of [
    'lengthLab',
    'massLab',
    'timeLab',
    'volumeLab',
    'surfaceLab',
    'compareLength',
    'compareMass',
    'compareTime',
    'compareVolume',
    'compareArea',
  ]) {
    for (const level of [0, 1, 2]) {
      const ctx = { grade: 6, level, ...Matte.random([level, id]) };
      for (let i = 0; i < 30; i++) {
        const { body, answer } = Matte.lookup(id).make(ctx);
        const images = body.match(/<g transform="translate\([^"]+\)">.*?<\/g>/g);
        const count = id.startsWith('compare') ? 2 : 1;
        same(images.length, count);
        const expected = images.map((img) => {
          if (/surface|Area/.test(id)) {
            const inset = +img.match(/translate\((-?\d+) 6\)/)[1];
            assert.ok(inset > 0, 'Ytan måste få plats i sin egen halva av bilden');
            return (img.match(/<rect /g) || []).length;
          }
          const marks = [...img.matchAll(/M(\d+) 30v/g)].map((m) => Number(m[1]));
          const labels = numbers(plain(img));
          same(marks.length, 21);
          same(labels.length, 5);
          const arrow = img.match(/M(\d+) 28l/);
          const lengths = [...img.matchAll(/<rect x="(\d+)" [^>]+width="(\d+)"/g)];
          const pos = arrow ? +arrow[1] : Number(lengths.at(-1)[1]) + Number(lengths.at(-1)[2]);
          const tick = marks.indexOf(pos);
          assert.ok(tick > 0 && tick <= 20);
          return (tick * labels.at(-1)) / (marks.length - 1);
        });
        same(numbers(answer).slice(0, count), expected, id);
      }
    }
  }
});

test('Antal och risk kan räknas fram ur just den utskrivna serien', () => {
  for (const id of ['survey', 'observe', 'risk', 'testRule'])
    for (const level of [0, 1, 2]) {
      const ctx = { grade: 6, level, ...Matte.random([id, level]) };
      for (let i = 0; i < 40; i++) {
        const { body, tool, tip, answer } = Matte.lookup(id).make(ctx);
        const lines = [...body.matchAll(/<div class="story">([^<]+)<\/div>/g)].map((m) => m[1]);
        if (tool.kind === 'chart') {
          const items = lines[0].split(' · ');
          same(items.length, tool.n);
          const first = items.filter((v) => (id === 'observe' ? v.length <= 4 : +v % 2 === 1)).length;
          same(numbers(answer), [first, items.length - first]);
          same((body.match(/<rect /g) || []).length, 2 * items.length);
        } else {
          const limits = numbers(lines[0]);
          same(limits, [tool.left, tool.right]);
          const losses = lines.slice(1).map((line, i) => {
            const rolls = numbers(line);
            same(rolls.length, level + 5);
            assert.ok(rolls.every((v) => v >= 1 && v <= 6));
            return rolls.filter((v) => v <= limits[i]).length;
          });
          same(numbers(tip).slice(4), losses);
        }
      }
    }
});
