'use strict';

globalThis.Arithmetic = (() => {
  const symbols = { '+': '+', '-': '−', '*': '×', '/': '÷' };

  function result({ a, b, op }) {
    switch (op) {
      case '+': return a + b;
      case '-': return a - b;
      case '*': return a * b;
      case '/': return a / b;
    }
  }

  function* candidates({ operations, aMin, aMax, bMin, bMax }) {
    if (![aMin, aMax, bMin, bMax].every(Number.isSafeInteger)) return;
    for (const op of new Set(operations)) {
      if (!Object.hasOwn(symbols, op)) continue;
      for (let a = aMin; a <= aMax; a++) {
        for (let b = bMin; b <= bMax; b++) {
          if (op === '/' && (!b || a % b !== 0)) continue;
          yield { a, b, op, res: result({ a, b, op }) };
        }
      }
    }
  }

  // Reservoir sampling keeps memory proportional to the requested count.
  function sample(problems, count, { accepts = () => true, random = Math.random } = {}) {
    const chosen = [];
    let total = 0;
    for (const problem of problems) {
      if (!accepts(problem)) continue;
      total++;
      if (chosen.length < count) chosen.push(problem);
      else {
        const index = Math.floor(random() * total);
        if (index < count) chosen[index] = problem;
      }
    }
    for (let i = chosen.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [chosen[i], chosen[j]] = [chosen[j], chosen[i]];
    }
    return { chosen, total };
  }

  return { symbols, candidates, sample };
})();
if (typeof module !== 'undefined') module.exports = globalThis.Arithmetic;
