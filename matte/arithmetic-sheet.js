'use strict';

globalThis.ArithmeticSheet = (() => {
  const ids = { '+': 'plus', '-': 'minus', '*': 'times', '/': 'divide' };
  const names = { '+': 'addition', '-': 'subtraktion', '*': 'multiplikation', '/': 'division' };
  const defaults = (grade) => ({ limit: [10, 20, 100, 100, 1000, 1000][grade - 1], table: [2, 2, 5, 6, 8, 9][grade - 1] });

  function build({ operations, limit, table, count, stacked, random }) {
    const batches = operations.map((op) => {
      const isTable = op === '*' || op === '/';
      const max = isTable ? (op === '/' ? table * 10 : 10) : limit;
      const candidates = Arithmetic.candidates({
        operations: [op], aMin: isTable ? 1 : 0, aMax: max,
        bMin: isTable ? 1 : 0, bMax: op === '/' ? table : isTable ? 10 : max,
      });
      const accepts = ({ a, b, res }) => {
        if (op === '*') return a === table || b === table;
        if (op === '/') return b === table;
        return op === '+' ? res <= limit : res >= 0;
      };
      return Arithmetic.sample(candidates, count, { accepts, random }).chosen;
    });
    const tasks = [];
    while (tasks.length < count && batches.some((batch) => batch.length)) {
      for (const batch of batches) {
        if (tasks.length === count) break;
        const problem = batch.pop();
        if (!problem) continue;
        const { op } = problem;
        const stack = stacked && (op === '+' || op === '-');
        tasks.push({ ...problem, stack, type: Matte.lookup(stack ? 'stack' : ids[op]), number: tasks.length + 1 });
      }
    }
    const pages = [];
    const size = stacked ? 12 : 24;
    for (let i = 0; i < tasks.length; i += size) pages.push(tasks.slice(i, i + size));
    const distribution = operations.map((op) => `${tasks.filter((t) => t.op === op).length} ${names[op]}`).join(' · ');
    const warnings = !operations.length ? ['Välj minst ett räknesätt.']
      : tasks.length < count ? [`Det finns ${tasks.length} av ${count} unika uppgifter med de här inställningarna.`] : [];
    return { tasks, pages, distribution, warnings };
  }

  function sheet(tasks, index, length, key, title) {
    const escape = (value) => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
    return `<section class="paper arithmeticPaper${key ? ' key' : ''}">
      <div class="paperTitle"><div><h2>${escape(key ? 'Facit · ' + title : title)}</h2>
      ${key ? '' : '<div class="sub">Namn <span></span></div>'}</div></div>
      <ol class="arithmeticGrid${tasks.some((t) => t.stack) ? ' withStacks' : ''}">
      ${tasks.map(({ a, b, op, res, stack, number, type }) => {
        const symbol = Arithmetic.symbols[op], answer = key ? res : '<span class="arithmeticBlank"></span>';
        const expression = stack
          ? `<div class="arithmeticStack"><div>${a}</div><div>${symbol} ${b}</div><div>${answer}</div></div>`
          : `<div class="arithmeticExpression">${a} ${symbol} ${b} = ${answer}</div>`;
        return `<li data-type="${type.id}"><span class="arithmeticNumber">${number}.</span>${expression}</li>`;
      }).join('')}
      </ol>
      <div class="paperFoot"><span></span><span>${index + 1} / ${length}</span></div>
    </section>`;
  }

  return { defaults, build, sheet };
})();
