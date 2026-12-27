'use strict';
// Körs separat med nätåtkomst. Appen och ordinarie tester fungerar offline.
const assert = require('node:assert/strict');
const { createHash } = require('node:crypto');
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
const { source, points, areas } = Curriculum;

// Fingeravtrycken avser rubriker och punktlistor i den granskade versionen.
// Ändra först efter att ordning, innehåll och kopplingar granskats på nytt.
const fingerprints = {
  13: 'b0d3aa71a0a0d828aa8364f71e97d149291d45aee180615d62f793a999364c1c',
  46: '3810451c1b3dd598ffb56228e01644c5f74c7de7f569e03225c653ddd3cc621e',
  F: '4fdf9a37000d839ba6560666df55cdd5bf5b9469a4f7c9f2daf5e838ad9f6ca7',
};

function check(band, html) {
  const clean = (s) =>
    s
      .replace(/\u00ad/g, '')
      .replace(/\s+/g, ' ')
      .trim();
  const tokens = [...html.matchAll(/<(li|h4)>(.*?)<\/\1>/gs)];
  let area = 'F',
    n = 0;
  const ids = [];
  for (const [, type, text] of tokens) {
    if (type === 'h4') {
      area = Object.keys(areas).find((key) => areas[key] === clean(text));
      assert.ok(area, `Ny rubrik hos Skolverket – ${text}`);
      n = 0;
    } else ids.push((band === 'F' ? '' : band) + area + ++n);
  }
  assert.deepEqual(
    ids,
    points.filter((p) => p.band === band).map((p) => p.id),
    'Kontrollera antal och ordning för ' + band,
  );
  const digest = createHash('sha256')
    .update(tokens.map((m) => clean(m[2])).join('\n'))
    .digest('hex');
  assert.equal(digest, fingerprints[band], 'Källtexten har ändrats. Granska ' + band + ' på nytt.');
  console.log(`${Curriculum.bands[band]} · ${ids.length} punkter stämmer med källan`);
}
async function run() {
  const response = await fetch(source.api, { signal: AbortSignal.timeout(20000) });
  assert.ok(response.ok, 'Skolverkets API svarade ' + response.status);
  const { subject } = await response.json();
  assert.equal(subject.code, source.code);
  assert.equal(
    String(subject.version),
    String(source.version),
    'Ny version av kursplanen. Kontrollera kopplingarna.',
  );
  assert.equal(subject.startDate, source.from);
  for (const year of ['1-3', '4-6']) {
    check(year.replace('-', ''), subject.centralContents.find((c) => c.year === year).text);
  }
  check('F', subject.purpose);
  console.log(`${source.code} · version ${source.version} · gäller från ${source.from}`);
}
run().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
