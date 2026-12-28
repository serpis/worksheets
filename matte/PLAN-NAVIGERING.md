# Plan för navigering och räkneblad i Matteverkstan

**Status** · Förslag. Inga ändringar i appen ingår i denna plan.

Utgångspunkten är [genomgången av dagens arbetsflöden](ARBETSFLODEN.md). Det ska vara lätt att göra ett första blad, hitta ett visst moment och komma tillbaka till rätt facit när barnet har räknat klart.

## 1. Gör det tydligt var man börjar

Behåll ett färdigt provblad när sidan öppnas. Lägg till **Räkneblad** som ett fjärde arbetssätt. Låt årskursen synas ovanför lägena och visa de fyra valen i två rader på smala skärmar. Det behövs ingen extra startsida.

| Jag vill … | Väg | Resultat |
| --- | --- | --- |
| Upptäcka vad barnet gillar | **Prova på → Kort mix** | Sex varierade uppgifter med en lugn start |
| Träna mer på utvalda uppgiftssorter | **Öva mer → Välj uppgiftssorter** | Ett eget urval med nivå och antal per sort |
| Skriva ut bara tal att räkna | **Räkneblad → välj räknesätt → Skriv ut** | Numrerade uttryck med skrivutrymme och valfritt facit |
| Träna med en lek eller gåta | **Äventyr → Aktivitet** | Ett spel, en aktivitet eller ett eget häfte |

Ovanför lägena ska det finnas två genvägar som fungerar oavsett vad man håller på med.

- **Sök uppgifter** söker bland vanliga sorter, matematikmoment och äventyr. Visa vad varje träff leder till. För ”6:ans tabell” ska man kunna välja **Gör räkneblad** eller **Träna i Äventyr**. I biblioteket under Öva mer ska samma sökning ge dessa vägar vidare även om ingen vanlig sort matchar.
- **Välj från kursplanen** öppnar sökning, stadium och områden först. Behåll statistiken, jämförelserna och CSV-exporten under **Se täckning**. Vid bladet finns fortfarande **Vad tränas?** för att gå åt andra hållet.

Visa båda genvägarna med text även på mobil. Årskursen styr förslagen. Visa om en träff kräver ett årskursbyte och låt användaren välja det uttryckligen. Länka mellan [Matteverkstan](index.html) och [Uppgiftsgeneratorn](../index.html) så att båda går att hitta från projektets rot.

## 2. Bevara arbetet när användaren byter väg

Detta bör göras **före** utökningen med ett fjärde läge. I dag kan **Nya uppgifter** i Öva mer ändra svaren när användaren går tillbaka till Prova på.

- **Ett häfte per läge.** Vid första besöket används vald årskurs. Vid återbesök återställs lägets årskurs, inställningar, färdiga uppgifter, sidnummer och val av arbetsblad eller facit. Visa alltid aktiv årskurs. En ändring i ett läge påverkar bara häftet där.
- **Tydliga övergångar.** Att söka eller öppna kursplanen ska lämna häftet orört. Vid överföring till Öva mer, visa vilka sorter som följer med och erbjud **Lägg till** eller **Ersätt urval** om det redan finns ett urval. Bevara markeringarna i Prova på. Visa vilka sorter som blir otillgängliga när årskursen sänks.
- **Flera val från samma punkt.** Lägg till **Lägg till och fortsätt välja** och **Visa arbetsblad**. Behåll punkt, sökning, filter och rulläge. När kursplanen öppnats från biblioteket ska valen hamna i bibliotekets pågående urval tills användaren bekräftar.
- **Hitta tillbaka.** Gör sidnumret till ett direktval. Visa **Till urvalet** vid bladet på mobil och **Visa arbetsblad** nära inställningarna. I Eget häfte ska varje vald aktivitet visa sidnummer och gå att öppna direkt. Vid redigering av ett meddelande ska rätt blad visas och fältet öppnas vid fel.
- **Minska risken för fel utskrift.** Märk om **Nya uppgifter** till **Nya uppgifter i hela häftet** när det finns flera sidor. Visa vad som kommer att skrivas ut och hur många sidor det blir. Behåll appens sidval och upplys om att webbläsarens kortkommando tar alla sidor i den aktiva vyn.

Första versionen behåller häftena så länge fliken är öppen. Erbjud ett tydligt val för arbetsblad och separat facit i samma utskrift, så att båda kan sparas som PDF. Att öppna gårdagens häfte efter omladdning kräver en separat lösning för sparande.

## 3. Utforma rena räkneblad

I åk 4 kan den vuxne till exempel välja **Räkneblad → Alla fyra → 24 uppgifter**. Förhandsvisningen visar sex additioner, sex subtraktioner, sex multiplikationer och sex divisioner. På papperet finns en kort rubrik, plats för namn, numrerade tal som `36 ÷ 6 = ____` och utrymme för svar. Facit använder samma numrering.

### Första versionen

| Val | Föreslaget beteende |
| --- | --- |
| Räknesätt | Välj ett eller flera av **+ − × ÷**. Erbjud **Alla fyra** och **Plus och minus** som genvägar. |
| Svårighet | Börja med ett försiktigt förslag för årskursen. Visa gränserna i klartext, till exempel **Addition med summa högst 10**. I åk 1 föreslås plus och minus. Alla fyra kan väljas aktivt. |
| Tal | För plus och minus styrs talområde och högsta summa respektive starttal. För gånger och delat med väljs tabeller. Exempelvis ger 6:ans tabell faktorn 6 vid multiplikation och divisorn 6 vid division. |
| Antal | Välj totalt antal, exempelvis 12, 24 eller 36. Visa antal per räknesätt och beräknat sidantal direkt. |
| Utseende | Radvis med tomt svarsfält som standard. Erbjud uppställning för plus och minus. Visa bara relevanta val. Låt användaren ändra rubriken. |
| Utskrift | Samma val av sida, hela häftet, separat facit och extra rutat blad som i resten av Matteverkstan. Inga inställningar, regler, berättelser eller bilder på elevbladet. |

### Regler för urval och facit

- Använd heltal i bas 10. Börja med icke-negativa svar. Division ska gå jämnt ut och divisorn får aldrig vara noll. För tabellträning kan division skapas baklänges från divisor och önskad kvot.
- Fördela antalet så jämnt som möjligt över valda räknesätt. Om en sort tar slut, fördela återstående platser över övriga valda sorter och visa fördelningen. Höj aldrig svårigheten automatiskt.
- Undvik identiska uttryck i hela häftet. `3 + 5` och `5 + 3` är olika uppgifter. Med faktorerna 1–10 ger 6:ans tabell 19 unika multiplikationer när sexan får stå på båda sidor om gångertecknet. Vid önskemål om 24 visas då 19 och en gul förklaring.
- Om inget matchar, visa vilket val som behöver ändras och stäng av utskrift för det tomma urvalet. Vid giltigt urval ska elevblad och facit alltid byggas från exakt samma uppgifter.

Egna regler, andra talbaser, decimalvisning och val av dold del finns kvar i den äldre generatorn. Lägg till länken **Fler inställningar i Uppgiftsgeneratorn**. De funktionerna kan flyttas över senare om de behövs.

## 4. Återanvänd beräkningarna och behåll en gemensam utskrift

Den äldre generatorns [index.html](../index.html) innehåller både matematiken och formateringen. [dsl.js](../dsl.js) hanterar enbart regler. Matteverkstan har redan [reproducerbart urval](core.js), [förhandsvisning och utskrift](app.js) samt [kopplingar till kursplanen](curriculum.js).

1. **Säkra nuvarande beteende med tester.** Täck den äldre generatorns snabbstarter, talspann, filtrering, heltalsdivision, varningar och dubblettregler innan koden flyttas.
2. **Bryt ut en gemensam beräkningsdel.** Flytta logiken för möjliga talpar, beräkning och urval till ett vanligt JavaScript-skript utan beroende av sidans formulär. Returnera tal, räknesätt och svar som data före formatering. Låt anroparen ge ett valfritt filter och en slumpgenerator. Den äldre sidan kan därmed fortsätta använda sina regler och Matteverkstan sin reproducerbara slumpning.
3. **Behåll båda sidorna körbara lokalt.** Föreslagen placering är `matte/arithmetic.js` så att mappen `matte/` fortfarande fungerar fristående. Rotens sida läser samma fil med relativ sökväg. Kontrollera båda via lokal fil och under GitHub Pages sökväg. Undvik att skapa alla möjliga talpar i minnet för stora talspann.
4. **Ge räknebladen en egen, luftig sidlayout.** Använd Matteverkstans befintliga A4-ram, sidväljare och utskriftsdialog. Anpassa antalet rader och kolumner efter talens längd, skrivutrymme och eventuell uppställning. Flytta hela uppgifter till nästa sida om det behövs.
5. **Bevara spårbarheten.** Utgå från de befintliga identifierarna för addition, subtraktion, multiplikation, division och uppställning. Granska vilka kopplingar som faktiskt gäller för rena tal. Visa rätt uppgiftsnummer under **Vad tränas?** och erbjud **Gör räkneblad** från relevanta kursplanepunkter. Räkna inte ett nytt utskriftsformat som ytterligare en uppgiftssort i täckningsstatistiken.

## 5. Genomför i små, kontrollerbara steg

| Ordning | Leverans | Godkänt när |
| --- | --- | --- |
| 1 | Separata häften, direkt sidval och tydlig utskrift | Gå från blad 38 i Prova på till Öva mer, skapa nya uppgifter och gå tillbaka. Blad 38 och dess facit är identiska med originalet. |
| 2 | Synliga ingångar, gemensam sökning och kursplansval | En användare hittar 6:ans tabell utan att känna till Räknerunda och kan välja två sorter från samma kursplanepunkt utan att upprepa sökningen. |
| 3 | Delad beräkningsdel | Den äldre generatorns fyra snabbstarter och regeltester fungerar som förut. Båda sidorna kan öppnas direkt från disk. |
| 4 | Räkneblad med förhandsvisning, facit och kursplanskopplingar | Ett blad med 24 blandade tal ger sex av varje räknesätt. Enbart 6:ans multiplikationstabell ger högst 19. Båda går att hitta via sökningen och skriva ut. |
| 5 | Slutgranskning med papper, mobil och tangentbord | Inga tal klipps, det finns plats att skriva, facit följer numreringen och alla centrala flöden går att genomföra även utan mus. |

Kör befintliga regeltester och Matteverkstans testsvit vid respektive ändring. Utöka [webbläsargranskningen](browser-review.cjs) med flödena ovan, mobilbredder från 320 pixlar, tangentbordsgenväg förbi långa träfflistor och PDF-kontroll av sidantal och svarsyta. Kontrollera även att kort mix fortfarande är direkt tillgänglig och att befintliga äventyr och kursplanskopplingar fungerar.

Avsluta med ett kort användartest. Låt en vuxen utan vägledning göra ett provblad, skapa ett rent blad med 6:ans tabell och återvända till provbladets facit. Anteckna var personen tvekar, går tillbaka eller behöver hjälp.
