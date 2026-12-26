# Matteverkstan

Öppna [index.html](index.html) direkt i webbläsaren. Mappen är fristående och kan även publiceras som statiska filer, exempelvis under `/worksheets/matte/` på GitHub Pages. Den gamla generatorn i katalogen ovanför används inte. Allt körs lokalt utan externa bilder, typsnitt, nätanrop eller elevkonton.

## Ett första försök

1. Välj årskurs och börja med **Prova på → Kort mix → 1**. Då får ni ett A4 med sex olika uppgifter.
2. Låt barnet välja var ni börjar. Läs gärna upp frågorna. Prova mynt, pärlor eller klossar om språket eller symbolerna kommer i vägen. Hoppa över en uppgift om barnet vill.
3. Be barnet ringa in numren på det som var roligt. På det separata facitbladet kan den vuxne markera **Själv**, **Med hjälp** eller **En annan dag**. En fråga som var rolig men krävde hjälp kan vara en bra favorit.
4. Kryssa för favoriter i listan på skärmen. Markeringar följer med mellan sidorna. **Öva på markerade** tar med sorterna till ett nytt urval på samma lugna nivå.
5. Ändra antalet för varje sort eller lägg till fler i **Öva mer → Välj uppgiftssorter**. Biblioteket går att söka och filtrera. Börja gärna med två eller tre sorter.

**Byt mix** väljer andra sorter. **Nya uppgifter** byter exemplen för hela urvalet. **Alla** tar med varje tillgänglig sort. Vid två av varje kommer först ett helt varv med olika sorter, sedan nästa varv. I de första enkla exemplen på addition, subtraktion och division finns räknestöd i bild. I andra varvet kan barnet prova utan stödet.

Urvalet finns i fliken tills den laddas om. Spara gärna blad och facit som PDF om ni vill återkomma senare. Facit visar namnet på varje sort så att den går att hitta igen i biblioteket.

## Årskurser och nivåer

| Årskurs | Tillgängliga sorter | Blad med en av varje | Exempel på en lugn start |
| --- | ---: | ---: | --- |
| 1 | 32 | 6 | Antal, summor upp till 6, hela timmar, figurmönster |
| 2 | 48 | 8 | Små tal, jämna steg, grupper om 2 eller 5, halv- och heltimmar |
| 3 | 54 | 9 | Talsorter, tabellerna 2, 5 och 10, enkla bråk, kvartar |
| 4 | 72 | 12 | Omkrets med rutstöd, tid i femminuterssteg, enkla tiondelar |

Årskurserna är förslag på startpunkter. Äldre årskurser har också tillgång till tidigare moment. Urvalet är inspirerat av [Skolverkets kursplan i matematik](https://www.skolverket.se/undervisning/grundskolan/kursplaner-for-grundskolan/subjects/GRGRMAT01) för årskurs 1–3 och 4–6. Moment som procent och median är smakprov från mellanstadiet med ledtrådar. Biblioteket är ett komplement till undervisningen. Ett kort blad ger underlag för samtal och kan inte användas för att fastställa barnets kunskapsnivå.

**Prova på** använder alltid **Lugn**. I **Öva mer** ger **Lagom** och **Knepig** exempelvis större tal, fler steg eller mindre stöd i bild. En del övningar har fast innehåll. Välj 1–24 uppgifter per sort. När det finns färre unika varianter visar sidan en varning och behåller den valda nivån. Övningsbladet prioriterar nya exempel framför dem i den senaste prova-på-mixen.

## Utskrift

Använd **Skriv ut** för att välja aktuellt blad eller hela häftet. Välj arbetsblad, arbetsblad följda av facit, eller bara facit. Använd A4 stående med 100 % skala och utan webbläsarens sidhuvud eller sidfot. Vid dubbelsidig utskrift är det säkrast att skriva ut facit i en egen omgång.

Webbläsarens vanliga kortkommando för utskrift tar alla blad i den aktiva vyn. Visar skärmen facit får du alltså alla facitsidor.

## Utveckling

- `core.js` innehåller registret, grundfunktioner för HTML/SVG, reproducerbart urval, dubblettkontroll och sidindelning.
- `numbers.js`, `patterns.js` och `everyday.js` innehåller uppgiftsmallarna. Varje mall har ett unikt id, en lägsta årskurs och en funktion som skapar uppgift, facit och eventuellt stöd. `p` är årskurs minus ett plus nivåsteget 0–2. Använd den injicerade slumptalsgeneratorn.
- `app.js` binder ihop inställningar, bibliotek, förhandsvisning och utskrift. `style.css` använder samma grundmått för papperet på skärm och i utskrift. Korta uppgifter i övningsläget tar en av sex rader, övriga tar två. Ändringar av rutnätet måste även återspeglas i `core.js`.

Kör från den här mappen med Node 22 eller senare.

```sh
node --test library.test.cjs
```

Varje mall har kontroller mot de synliga talen eller bildens geometri. Testerna täcker också urvalet per årskurs, varningar, repetition, numrering och blandade kort- och bildformat.

Valfri webbläsargranskning med Playwright installerat utanför projektet på macOS eller Linux.

```sh
testdir=$(mktemp -d)
npm install --prefix "$testdir" playwright@1.57.0
"$testdir/node_modules/.bin/playwright" install chromium webkit firefox
NODE_PATH="$testdir/node_modules" node browser-review.cjs
```

Kontrollen öppnar den lokala filen i tre webbläsarmotorer och granskar bland annat sidbyte, sökning, favoritval, text- och bildgränser, antal, facit och skärmbredder 320–1440 px. Chromium kontrollerar även faktiskt sidantal i en PDF. Kontrollera dessutom visuellt att linjer, klockvisare, uppställningar, långa tal och svarsyta fungerar i utskriften.
