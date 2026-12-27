'use strict';
// Bildmåtten bygger på ritade skalor och rutor, oberoende av skrivarens förstoring.
Matte.paper = (() => {
  const { svg, repeat, dot, path } = Matte;

  function grid(w, h, start = false) {
    const s = 16;
    const lines =
      repeat(w + 1, (i) => path(`M${4 + i * s} 4v${h * s}`)) +
      repeat(h + 1, (i) => path(`M4 ${4 + i * s}h${w * s}`));
    return svg(
      w * s + 8,
      h * s + 8,
      `<g stroke="#8895a4" stroke-width="1">${lines}</g>` + (start ? dot(4, 4 + h * s, 3.8) : ''),
      start ? 'Rutnät med startpunkt nere till vänster' : 'Rutnät att rita i',
    );
  }

  return { grid };
})();
