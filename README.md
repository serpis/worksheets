# Uppgiftsgeneratorn

Ett fristående HTML/JavaScript-verktyg som genererar mattearbetsblad för barn. Allt ligger i `index.html`; öppna filen i valfri webbläsare för att komma igång.

## Funktioner

- **Tre arbetssteg**
  1. Välj räknesätt och talspann för A och B.
  2. Lägg till egna regler via ett „mini-språk” (valfritt).
  3. Ställ in presentation: rubrik, antal, decimalformat, uppställning eller radvis vy, och vilket element (A/op/B/res) som ska döljas.
- **Fördefinierade snabbstartslägen**
  - Addition, små tal
  - Uppställning för plus och minus
  - Subtraktion med exakt en växling
  - 6:ans tabell
- **Regelmotorn** har operators (+,-,*,/,%), jämförelser, mängdtest (`i [...]`), logik (`och`, `eller`, `|->`) samt funktionerna `är_2pot()` och `är_heltal()`.
- **Förhandsfeedback** visar om reglerna parsar, varnar när filtret ger färre uppgifter än önskat och skriver ut reglerna på arbetsbladet.
- **Uppställningsläge** använder monospace-stapel och fungerar ihop med “dolt resultat/A/B/op”.

## Utvecklingsnoteringar

- Enhetstester finns i `dsl.test.js`, körs med `node dsl.test.js`.
- DSL-implementationen ligger i `dsl.js` och exporteras via CommonJS för tester.
- Snabbstartspresets definieras i `index.html` under objektet `PRESETS`.
- För varningar när filtret ger färre uppgifter än antalet som efterfrågas används en gul `dsl-feedback`-ruta (se `setDslFeedback`).

## Snabbstart

```bash
# öppna arbetsbladet i webbläsaren
open index.html

# kör DSL-tester
node dsl.test.js
```
