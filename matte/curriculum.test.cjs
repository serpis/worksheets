'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
for (const file of [
  'core',
  'paper',
  'numbers',
  'patterns',
  'everyday',
  'investigations',
  'practice',
  'variations',
  'adventures',
  'curriculum',
])
  require('./' + file);
const C = Curriculum;
const unique = (values) => assert.equal(new Set(values).size, values.length);
const get = (rows, id) => rows.find((p) => p.id === id);
const all = C.coverage();

test('Varje punkt har en unik källposition inom sitt stadium eller syftet', () => {
  unique(C.points.map((p) => p.id));
  const counts = { 13: [8, 4, 5, 2, 1, 2], 46: [8, 5, 5, 4, 3, 2], F: [5] };
  for (const [band, lengths] of Object.entries(counts)) {
    const areas = band === 'F' ? ['F'] : ['T', 'A', 'G', 'S', 'B', 'P'];
    const expected = areas.flatMap((area, i) =>
      Array.from({ length: lengths[i] }, (_, n) => (band === 'F' ? '' : band) + area + (n + 1)),
    );
    assert.deepEqual(
      C.points.filter((p) => p.band === band).map((p) => p.id),
      expected,
    );
  }
  assert.equal(C.points.length, 54);
  for (const p of C.points) {
    assert.ok(p.title && p.parts.length && p.parts.every((part) => part.text));
    assert.ok(C.reference(p).endsWith(' ' + p.number));
    assert.ok(C.link(p).endsWith(p.band === 'F' ? '#subject-purpose' : '#central-contents'));
    unique(p.parts.map((part) => part.text));
    for (const part of p.parts) unique(part.ids);
  }
});
test('Alla sorter, äventyr och moment kan följas åt båda håll utan id-krockar', () => {
  unique(C.materials.map((m) => m.id));
  assert.equal(
    C.materials.length,
    Matte.library.length + Object.keys(Adventures.activities).length + Object.keys(Adventures.topics).length,
  );
  assert.notEqual(C.byId.get('odd').name, C.byId.get('a:odd').name);
  for (const m of C.materials) {
    const refs = C.reverse.get(m.id);
    assert.ok(
      refs.some((r) => r.point.band === 'F'),
      'Saknar förmåga – ' + m.id,
    );
    if (!C.usesTopic(m))
      assert.ok(
        refs.some((r) => r.point.band !== 'F'),
        'Saknar innehåll – ' + m.id,
      );
    for (const { point, text } of refs) {
      assert.ok(point.parts.find((p) => p.text === text).ids.includes(m.id));
      assert.ok(get(all, point.id).ids.has(m.id));
      if (point.band === '13' && m.first) assert.ok(m.first <= 3);
    }
  }
  for (const p of C.points)
    for (const part of p.parts)
      for (const id of part.ids) {
        assert.ok(C.reverse.get(id).some((r) => r.point === p && r.text === part.text));
      }
});

test('Alla delar av centralt innehåll har tre olika sorter senast vid stadiets slut', () => {
  for (const [grade, band] of [
    [3, '13'],
    [6, '46'],
  ]) {
    const ids = new Set([
      ...Matte.available(grade).map((t) => t.id),
      ...Object.keys(Adventures.activities).map((id) => 'a:' + id),
      ...Adventures.gradeTopics[grade - 1].map((id) => 'm:' + id),
    ]);
    const pages = Matte.build({
      grade,
      trial: true,
      seed: 9,
      counts: Object.fromEntries(Matte.sample(grade, true, 0).map((id) => [id, 1])),
    }).pages;
    const inBook = C.onPages(pages);
    const book = C.coverage(inBook);
    for (const rows of [all, C.coverage(ids), book]) {
      for (const point of rows.filter((p) => p.band === band || p.band === 'F')) {
        if (rows === book) assert.ok(point.ids.size >= 3, 'För få sorter för ' + point.id);
        for (const part of point.parts) {
          assert.ok(part.matches.length, point.id + ' ' + part.text);
          if (point.band !== 'F')
            assert.ok(
              new Set(part.matches.filter((id) => C.byId.get(id).kind === 'task')).size >= 3,
              point.id + ' ' + part.text,
            );
        }
        assert.equal(point.status, 'all', point.id);
      }
    }
  }
});

test('Delar som saknas i ett urval går fortfarande att upptäcka', () => {
  const partial = C.coverage(new Set(['facts', 'median', 'robot']));
  const stats = get(partial, '46S4');
  assert.equal(stats.status, 'some');
  assert.equal(stats.covered, 2);
  assert.equal(stats.parts.find((part) => part.text.includes('typvärde')).matches.length, 0);
  assert.equal(get(partial, '13P2').status, 'none');
  assert.equal(get(partial, '46B3').status, 'none');
  assert.equal(get(partial, '46A5').status, 'none');
  assert.deepEqual([...get(all, '46A5').ids], ['program', 'debugProgram', 'codeArea']);
  assert.ok(get(all, '13P2').ids.has('ask'));
  assert.ok(get(all, '46S4').ids.has('study'));
  assert.ok(get(all, '13A4').ids.has('robot'));
  const noContent = C.coverage(new Set());
  assert.equal(C.summary(noContent).none, C.points.length);
  assert.equal(get(C.coverage(new Set(['median'])), '46S4').covered, 1);
});

test('Area ger inte träff på vinklar eller omkrets, decimaladdition ger inte träff på andelar', () => {
  const rows = C.coverage(new Set(['area', 'decimalPlus', 'fraction']));
  assert.equal(get(rows, '46G2').covered, 0);
  const geometry = get(rows, '46G3').parts.filter((part) => part.matches.length);
  assert.equal(geometry.length, 1);
  assert.match(geometry[0].text, /area/);
  assert.doesNotMatch(geometry[0].text, /omkrets/);
  const calculation = get(rows, '46T7').parts.filter((part) => part.matches.length);
  assert.equal(calculation.length, 1);
  assert.match(calculation[0].text, /huvudet/);
  assert.equal(get(rows, '46T1').covered, 0);
  assert.equal(get(rows, '13T4').covered, 1);
});

test('Upprepade uppgifter ger fler uppgiftsnummer men samma bredd', () => {
  const { pages, tasks } = Matte.build({ grade: 3, counts: { plus: 18, minus: 6 }, seed: 89 });
  const allPages = C.onPages(pages);
  assert.deepEqual(
    allPages.get('plus').map((x) => x.number),
    tasks.filter((t) => t.type.id === 'plus').map((t) => t.number),
  );
  const onePage = C.onPages(pages, 0);
  assert.deepEqual(
    onePage.get('plus').map((x) => x.number),
    pages[0].map((t) => t.number),
  );
  const counts = C.summary(C.coverage(allPages).filter((p) => p.band === '13'));
  assert.equal(counts.tasks, 2);
  assert.equal(get(C.coverage(allPages), '13T7').covered, 1);
  assert.equal(get(C.coverage(onePage), '13T7').covered, 1);
});
test('Alla äventyr räknas med rätt moment, även i blandade häften', () => {
  const ids = Object.keys(Adventures.activities);
  for (const topic of Object.keys(Adventures.topics)) {
    const { pages } = Adventures.book({
      grade: 3,
      activity: 'custom',
      selected: ids,
      seed: 42,
      theme: 'robot',
      topic,
    });
    for (const [i, page] of pages.entries()) {
      const usage = C.onPages(pages, i);
      const keys = ['a:' + page.id];
      if (!Adventures.independent[page.id]) keys.push('m:' + topic);
      assert.deepEqual([...usage.keys()], keys);
      assert.ok(C.coverage(usage).some((p) => p.band !== 'F' && p.ids.size > 0));
    }
    const group = C.onPages(pages);
    assert.equal(C.summary(C.coverage(group)).topics, 1);
  }
});
test('Exporten har både kopplingar och luckor utan elevtext eller meddelanden', () => {
  const pages = Adventures.book({
    grade: 3,
    activity: 'code',
    message: 'MÅNDAGAR',
    theme: 'space',
    topic: 'times2',
    seed: 42,
  }).pages;
  const csv = C.csv(C.onPages(pages), 'Blad 1');
  assert.ok(csv.includes('Saknas i urvalet'));
  const allCsv = C.csv(new Map(C.materials.map((m) => [m.id, []])), 'Hela materialet');
  assert.ok(!allCsv.includes('Saknas i'));
  for (const m of C.materials) assert.ok(allCsv.includes('"' + m.id + '"'));
  assert.ok(csv.split('\r\n').some((row) => row.includes('a:code') && row.includes('m:times2')));
  assert.ok(!csv.includes('MÅNDAGAR'));
  assert.ok(!csv.includes('m:times3'));
  for (const p of C.points) assert.ok(csv.includes('"' + p.id + '"'));
  const rows = csv.trim().split('\r\n');
  for (const row of rows) assert.equal(row.split('";"').length, 17);
});

test('Kursplansmix ger lika många huvuduppgifter per nåbar punkt, med unika sorter', () => {
  for (let grade = 1; grade <= 6; grade++) {
    const band = grade <= 3 ? '13' : '46';
    const available = new Set(Matte.available(grade).map((t) => t.id));
    const goals = C.coverage(available).filter((row) => row.band === band && row.ids.size > 0);
    const used = new Map(goals.map((row) => [row.id, new Set()]));
    for (let round = 0; round < 40; round++) {
      const plan = C.plan(grade, round);
      assert.deepEqual(plan, C.plan(grade, round));
      assert.deepEqual(plan.map((t) => t.code).sort(), goals.map((t) => t.id).sort());
      unique(plan.map((t) => t.id));
      for (const { id, code } of plan) {
        assert.ok(available.has(id));
        assert.ok(C.reverse.get(id).some((r) => r.point.id === code));
        used.get(code).add(id);
      }
      const result = Matte.build({
        grade,
        trial: true,
        seed: round,
        counts: Object.fromEntries(plan.map(({ id }) => [id, 2])),
      });
      assert.equal(result.tasks.length, 2 * goals.length);
      const focus = new Map(plan.map((t) => [t.id, t.code]));
      for (const task of result.tasks) task.focus = focus.get(task.type.id);
      const usage = C.onPages(result.pages);
      for (const { id, code } of plan)
        assert.deepEqual(
          usage.get(id).map((u) => u.focus),
          [code, code],
        );
      if (round === 0) {
        const csv = C.csv(usage, 'Kursplansmix');
        for (const { id, code } of plan)
          assert.ok(
            csv.split('\r\n').some((row) => row.includes('"' + id + '"') && row.split('";"')[14] === code),
          );
      }
    }
    if (grade === 3 || grade === 6)
      for (const [code, ids] of used) assert.ok(ids.size >= 3, 'För liten variation för ' + code);
  }
});

test('Varje sort och varje spelbart äventyr med sitt valda moment har verklig innehållskoppling', () => {
  const direct = (m) => C.reverse.get(m.id).some((r) => r.point.band !== 'F');
  const indirect = C.materials.filter((m) => !direct(m));
  assert.deepEqual(indirect.map((m) => m.id).sort(), ['a:bingo', 'a:code', 'a:drill', 'a:odd', 'a:pixel']);
  for (const activity of indirect) assert.ok(C.usesTopic(activity));
  for (const m of C.materials.filter((m) => m.kind !== 'activity')) assert.ok(direct(m), m.name);
  for (const grade of [3, 6]) {
    const band = grade === 3 ? '13' : '46';
    const candidates = Matte.available(grade).map((t) => t.id);
    for (const id of candidates)
      assert.ok(
        C.reverse.get(id).some((r) => r.point.band !== 'F'),
        id,
      );
    // Övningar på lägre nivå får ha sitt främsta mål i åk 1–3 även vid repetition.
    for (const t of Matte.available(grade).filter((t) => t.first >= (grade === 6 ? 4 : 1))) {
      assert.ok(
        C.reverse.get(t.id).some((r) => r.point.band === band),
        t.id,
      );
    }
  }
});

test('De första tio kursplansmixarna når varje kartlagd del via sin huvudpunkt', () => {
  for (const [grade, band] of [
    [3, '13'],
    [6, '46'],
  ]) {
    const reached = new Map();
    for (let i = 0; i < 10; i++) {
      const targets = C.plan(grade, i);
      const { pages } = Matte.build({
        grade,
        trial: true,
        seed: 200 + i,
        counts: Object.fromEntries(targets.map(({ id }) => [id, 1])),
      });
      const actual = C.onPages(pages);
      for (const { id, code } of targets) {
        assert.ok(actual.has(id));
        if (!reached.has(code)) reached.set(code, new Set());
        reached.get(code).add(id);
      }
    }
    for (const p of C.points.filter((p) => p.band === band)) {
      for (const part of p.parts)
        assert.ok(
          part.ids.some((id) => reached.get(p.id).has(id)),
          p.id + ' ' + part.text,
        );
    }
  }
});
