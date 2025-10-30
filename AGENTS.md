# AGENTS.md

## Projektöversikt
- En fristående HTML/JS-app (`index.html`) som genererar mattearbetsblad åt ett barn.
- Arbetsbladet har tre tydliga steg: (1) Välj räknesätt och talspann för A/B, (2) valfria regler via ett litet DSL, (3) presentation med rubrik, uppläggning, decimalformat m.m.
- Snabbstartspresets fyller i hela formuläret (bl.a. addition små tal, uppställning, subtraktion med växling, och 6:ans tabell).
- Regelmotorn (DSL) stödjer operatorerna + - * / %, jämförelser, `i [...]`, logik (`och`, `eller`, `|->`) och funktionerna `är_2pot()` samt `är_heltal()`.
- Reglerna valideras direkt, skrivs ut på arbetsbladet och ger en gul varning om för få uppgifter matchar.
- All logik lever i `index.html`; `dsl.js` och `dsl.test.js` hanterar regelmotor och tester.

## Viktiga filer
- `index.html` – UI, styling och generator + presets.
- `dsl.js` – parser/evaluator för regelmotorn (exporteras även som CommonJS).
- `dsl.test.js` – Node-tester för regelmotorn.
- `README.md` – kort översikt och hur man kör projektet.
- `AGENTS.md` – denna fil.

## Senaste ändringar
1. Fördelning/presentation uppdelad i tre steg med sticky-knappar och inline feedback.
2. Presets förbättrade (subtraktion med exakt en växling, 6:ans tabell upp till 10 etc.).
3. DSL-hjälpen visar nu BNF och exempel; feedback-rutor har success/warning/error och reglerna skrivs ut som “Regler: …”.
4. Generatorn klipper automatiskt till högst antal tillgängliga uppgifter och varnar i stället för att stoppa.
5. Formuläret använder `white-space: pre-wrap` för regler i utskrift och inline feedback nära textarean.

## Testning
- Kör `node dsl.test.js` (kräver Node) för att verifiera regelmotorn.

## Kända begränsningar / nästa steg
- Decimalvärden bygger fortfarande på heltal som formateras; verkliga decimalberäkningar kräver vidare arbete.
- Division ger endast heltalsresultat; stödet för modulo i UI saknas (bara via regler).
- Preseten “6:ans tabell” har 19 kombinationer; vill man ha fler uppgifter måste talspannet öka.
- Ingen statePersistens; användaren får fylla i varje gång.

## Tips till nästa agent
- Håll regelmotorn och testerna synkroniserade; lägg till nya testfall i `dsl.test.js` när du utökar DSL:et.
- Efter större UI-ändringar: kontrollera `@media print`-sektionen för att säkerställa att utskriften ser korrekt ut.
- Använd `setDslFeedback` och `ensureFeedbackVisible` för konsekvent feedback.
- För fler presets: lägg till i `PRESETS` och data-preset-knapparna; kör sedan `node dsl.test.js` innan commit.
