const assert = require("assert");
const { parseDSL, evaluateRules } = require("./dsl");

const firstPredicate = (dslText) => {
  const rules = parseDSL(dslText);
  assert.ok(rules.length, "DSL-strängen gav inga regler");
  const first = rules[0];
  assert.strictEqual(first.type, "predicate", "Första regeln ska vara ett predikat");
  return first.predicate;
};

// Grundläggande parsning (kommentarer, tomrader)
(() => {
  const rules = parseDSL(`# kommentar\n\n op == + \n a i [1, 3]`);
  assert.strictEqual(rules.length, 2, "Två regler ska hittas");
  assert.strictEqual(rules[0].predicate.type, "equals");
})();

// Intervall- och mängd-predikat
(() => {
  const intervalRule = firstPredicate("a i [1, 3]");
  assert.strictEqual(intervalRule.type, "range");
  assert.strictEqual(intervalRule.mode, "interval");
  assert.strictEqual(intervalRule.min, 1);
  assert.strictEqual(intervalRule.max, 3);

const setRule = firstPredicate("op i [+, -, /, %]");
  assert.strictEqual(setRule.mode, "set");
  assert.deepStrictEqual(
    setRule.values.map((entry) => entry.value),
    ["+", "-", "/", "%"],
    "Mängd-fältet ska innehålla symbolerna"
  );
})();

// Jämförelse- och likhetsuttryck (inklusive res)
(() => {
  const equalityRules = parseDSL("a + b == res");
  assert.ok(
    evaluateRules(equalityRules, { a: 2, b: 3, op: "+" }),
    "res ska jämföras med uttryck"
  );
  assert.ok(
    !evaluateRules(equalityRules, { a: 2, b: 3, op: "-" }),
    "res-regeln ska falla om resultatet är fel"
  );

  const comparisonRules = parseDSL("a + b <= 10");
  assert.ok(evaluateRules(comparisonRules, { a: 4, b: 5, op: "+" }));
  assert.ok(!evaluateRules(comparisonRules, { a: 8, b: 5, op: "+" }));

  const divisionEquality = parseDSL("a / b == 5");
  assert.ok(evaluateRules(divisionEquality, { a: 10, b: 2, op: "/" }));
  assert.ok(!evaluateRules(divisionEquality, { a: 12, b: 3, op: "/" }));

  const moduloRules = parseDSL("a % b == 1");
  assert.ok(evaluateRules(moduloRules, { a: 7, b: 3, op: "%" }));
  assert.ok(!evaluateRules(moduloRules, { a: 8, b: 3, op: "%" }));

  const mixedModulo = parseDSL("a % 10 + b % 10 < 10");
  assert.ok(evaluateRules(mixedModulo, { a: 17, b: 22, op: "+" }));
  assert.ok(!evaluateRules(mixedModulo, { a: 19, b: 28, op: "+" }));
})();

// Logik (och/eller) samt implikationer
(() => {
  const logicalPredicate = firstPredicate("a == 3 och b == 4 eller op == -");
  assert.strictEqual(logicalPredicate.type, "logical");
  assert.strictEqual(logicalPredicate.operator, "or");
  assert.strictEqual(logicalPredicate.left.operator, "and");

  const logicalRules = parseDSL("a == 3 och b == 4 eller op == -");
  assert.ok(evaluateRules(logicalRules, { a: 3, b: 4, op: "+" }));
  assert.ok(!evaluateRules(logicalRules, { a: 3, b: 5, op: "+" }));
  assert.ok(evaluateRules(logicalRules, { a: 10, b: 2, op: "-" }));

  const implication = parseDSL("op == + |-> a + b i [5, 12]")[0];
  assert.strictEqual(implication.type, "implication");
  assert.ok(
    evaluateRules(parseDSL("op == + |-> a + b i [5, 12]"), { a: 6, b: 3, op: "+" })
  );
  assert.ok(
    !evaluateRules(parseDSL("op == + |-> a + b i [5, 12]"), { a: 10, b: 4, op: "+" })
  );
})();

// Funktioner (är_2pot / är_heltal)
(() => {
  const powRules = parseDSL("är_2pot(a)");
  assert.ok(evaluateRules(powRules, { a: 8, b: 1, op: "+" }));
  assert.ok(!evaluateRules(powRules, { a: 6, b: 1, op: "+" }));

  const intRules = parseDSL("är_heltal(a / b)");
  assert.ok(evaluateRules(intRules, { a: 6, b: 3, op: "/" }));
  assert.ok(!evaluateRules(intRules, { a: 5, b: 2, op: "/" }));
})();

// Kombination av flera regler
(() => {
  const complexDSL = `
  op == +
  a i [1, 10]
  b i [1, 10]
  a + b i [5, 15]
  res >= 7
  är_2pot(res) |-> a + b == res
  `;
  const complexRules = parseDSL(complexDSL);
  assert.strictEqual(complexRules.length, 6);
  assert.ok(evaluateRules(complexRules, { a: 3, b: 5, op: "+" }));
  assert.ok(!evaluateRules(complexRules, { a: 2, b: 2, op: "+" }));
})();

// Felhantering
(() => {
  let threw = false;
  try {
    parseDSL("hej === då");
  } catch (error) {
    threw = true;
    assert.match(error.message, /(Okänt|Ogiltigt|Förstår)/);
  }
  assert.ok(threw, "Felinmatning ska kasta");
})();

console.log("Alla DSL-tester passerade ✔️");
