'use strict';
// Lgr22. Punktnumret avser ordningen inom respektive rubrik hos Skolverket.
// Rubrikerna på punkterna, delarna och kopplingarna är våra egna tolkningar.
globalThis.Curriculum = (() => {
  const source = {
    code: 'GRGRMAT01',
    version: 14,
    from: '2022-07-01',
    url: 'https://www.skolverket.se/undervisning/grundskolan/kursplaner-for-grundskolan/subjects/GRGRMAT01?v=14',
    api: 'https://api.skolverket.se/syllabus/v1/subjects/GRGRMAT01',
  };
  const bands = { 13: 'Åk 1–3', 46: 'Åk 4–6', F: 'Förmågor' };
  const areas = {
    T: 'Taluppfattning och tals användning',
    A: 'Algebra',
    G: 'Geometri',
    S: 'Sannolikhet och statistik',
    B: 'Samband och förändring',
    P: 'Problemlösning',
    F: 'Ämnets syfte',
  };
  const kinds = { task: 'Uppgiftssorter', activity: 'Äventyr', topic: 'Matematikmoment' };
  const statuses = { all: 'Alla delar', some: 'Delvis', none: 'Saknas' };
  // Prefixen skiljer t.ex. Jämnt och udda (odd) från Vilken ska bort? (a:odd).
  const materials = [
    ...Matte.library.map(({ id, name, first }) => ({ id, name, first, kind: 'task' })),
    ...Object.entries(Adventures.activities).map(([id, name]) => ({ id: 'a:' + id, name, kind: 'activity' })),
    ...Object.entries(Adventures.topics).map(([id, name]) => ({ id: 'm:' + id, name, kind: 'topic' })),
  ];
  const byId = new Map(materials.map((m) => [m.id, m]));
  const times = Array.from({ length: 10 }, (_, i) => 'm:times' + (i + 1)).join(' ');
  const divide = Array.from({ length: 9 }, (_, i) => 'm:divide' + (i + 2)).join(' ');
  const sums = 'm:plus6 m:plus10 m:plus20 m:plus100 m:minus6 m:minus10 m:minus20 m:minus100';
  const arithmetic = `${sums} ${times} ${divide}`;
  const complements = 'm:friends m:hundred';
  const fractions = 'm:half m:quarter';
  const points = [];
  const reverse = new Map(materials.map((m) => [m.id, []]));

  // Utelämna material när delen saknas. Även luckor ingår i nämnaren.
  function point(id, title, parts) {
    const [, year, area, n] = id.match(/^(13|46)?([TAGSBPF])(\d+)$/);
    const point = { id, band: year || 'F', area, number: Number(n), title, parts: [] };
    for (const [text, refs = ''] of parts) {
      const ids = refs.split(' ').filter(Boolean);
      point.parts.push({ text, ids });
      for (const ref of ids) {
        if (!byId.has(ref)) throw Error(`Okänt material ${ref} i ${id}`);
        reverse.get(ref).push({ point, text });
      }
    }
    points.push(point);
  }

  point('13T1', 'Antal, ordning och talens egenskaper', [
    ['Räkna föremål och jämföra antal', 'dots ten coins'],
    ['Ordna tal och hitta grannar', 'neighbors order line'],
    ['Jämföra tal med varandra och med gränser', 'compare secret a:maze doors'],
    ['Undersöka udda och jämna tal', 'odd secret doors'],
    ['Dela upp tal på flera sätt', `pairs many expand ten ${complements}`],
    ['Använda ordningstal i en situation, till exempel ange vem som kommer trea', 'queue podium calendar'],
  ]);
  point('13T2', 'Siffrans värde i ett tal', [
    ['Hitta ental och tiotal eller placera en siffra', 'place a:dice bundles swapDigits'],
    ['Bygga och dela upp flersiffriga tal i talsorter', 'expand bundles swapDigits'],
  ]);
  point('13T3', 'Taltecken genom historien', [
    ['Undersöka hur olika kulturer har skrivit tal', 'numerals zeroSigns museum'],
    ['Beskriva hur tecknen förändrats över tid', 'numerals oldSigns zeroSigns'],
  ]);
  point('13T4', 'Bråk av en helhet och av ett antal', [
    ['Skriva ett bråk utifrån lika stora delar i en bild', 'fraction measuringCup ribbon'],
    ['Ta en andel av en grupp', `part double ${fractions} berries`],
    ['Benämna delarna och jämföra bråk med hela tal på en tallinje', 'fractionLine measuringCup ribbon'],
  ]);
  point('13T5', 'Tal och bråk i vardagen', [
    ['Använda hela tal vid inköp och i berättelser', 'story money coins duration a:shop'],
    ['Använda enkla bråk i ett vardagsproblem, till exempel dela ett recept', 'kitchen measuringCup berries'],
  ]);
  point('13T6', 'Räknesätt och hur de hör ihop', [
    ['Välja räknesätt och visa hur de hänger ihop', 'operator family repeat'],
    [
      'Undersöka räknesättens egenskaper genom att byta ordning eller gruppera om',
      'exchange grouping series',
    ],
    ['Räkna med grupper, likadelning och rester', 'times divide repeat rest'],
    ['Använda räknesätten i konkreta situationer', 'story money ratio a:shop'],
  ]);
  point('13T7', 'Sätt att räkna med hela tal', [
    [
      'Öva huvudräkning och förenkla beräkningar',
      `plus minus bridge back times divide chain pyramid ${arithmetic}`,
    ],
    ['Göra ett överslag', 'estimate checkCalc receipt'],
    ['Räkna skriftligt med uppställning', 'stack receipt lostChange'],
    ['Digital fördjupning · Kontrollera en beräkning med miniräknare', 'checkCalc receipt lostChange'],
  ]);
  point('13T8', 'Bedöma om ett svar verkar rimligt', [
    ['Granska en beräkning och upptäcka fel', 'error a:error receipt lostChange'],
    [
      'Bedöma en uppskattning mot en referens och förklara varför den är rimlig',
      'plausible checkCalc stepSize',
    ],
  ]);
  point('13A1', 'Lika värde på båda sidor', [
    ['Avgöra om en likhet stämmer', 'truth exchange testStar'],
    ['Ändra en sida så att båda sidor blir lika', 'balance restore a:scales testStar'],
  ]);
  point('13A2', 'Det okända talet', [
    ['Hitta talet i en lucka', `pairs balance ten ${complements}`],
    ['Låta en symbol stå för ett tal', 'symbol restore a:scales testStar'],
  ]);
  point('13A3', 'Mönster med tal och figurer', [
    ['Konstruera en egen talföljd och uttrycka regeln', 'ownSeries grow jumps'],
    ['Fortsätta en talföljd eller förklara vad som ändras', 'sequence series a:explore a:machine jumps'],
    ['Rita en saknad figur i ett upprepat mönster', 'pattern necklace stamp'],
    ['Skapa ett eget geometriskt mönster och beskriva regeln', 'ownPattern necklace stamp'],
  ]);
  point('13A4', 'Stegvisa instruktioner', [
    ['Följa symboler i en given ordning', 'robot arrows treasure'],
    ['Skriva, beskriva och pröva egna instruktioner', 'arrows treasure bridgeRoute'],
  ]);
  point('13G1', 'Läge i rummet', [
    ['Tolka lägesord och placera en figur i förhållande till en annan', 'pos treasure shelves'],
    ['Själv beskriva ett läge med ord', 'describe treasure shelves'],
  ]);
  point('13G2', 'Figurer, kroppar och konstruktion', [
    ['Känna igen plana figurer och rita dem', 'forms pos a:design shapeClue'],
    ['Jämföra egenskaper hos flera figurer och kroppar', 'bodies forms towers'],
    ['Undersöka klot, kon, cylinder och rätblock', 'bodies printFaces towers'],
  ]);
  point('13G3', 'Mäta, jämföra och uppskatta', [
    ['Läsa av längd eller tid och räkna med vanliga enheter', 'measure clock drawClock duration units'],
    ['Uppskatta, mäta och jämföra längder', 'lengthLab compareLength brokenRuler'],
    ['Uppskatta, väga och jämföra massor', 'massLab compareMass weights'],
    ['Uppskatta, mäta och jämföra volymer', 'volumeLab compareVolume refill'],
    ['Uppskatta, mäta och jämföra tider', 'timeLab compareTime lap'],
    ['Pröva äldre måttenheter', 'span fathom paces'],
  ]);
  point('13G4', 'Ändra storlek i skala', [
    ['Förstora en figur med samma faktor åt båda håll', 'scale resize stair'],
    ['Förminska en figur och behålla proportionerna', 'shrink resize mapTrail'],
  ]);
  point('13G5', 'Spegling och symmetri', [
    ['Konstruera en spegelbild', 'mirror fold kite'],
    ['Hitta symmetri i föremål i vardagen', 'symmetryHome fold kite'],
  ]);
  point('13S1', 'Slump i en konkret situation', [
    ['Jämföra chanser när en kula dras ur en påse', 'chance drawBag removeBall'],
    ['Välja strategi utifrån slumpmässiga tärningskast', 'a:dice diceCards rollChoice dicePath'],
  ]);
  point('13S2', 'Samla och visa data', [
    ['Tolka en tabell eller ett diagram', 'bars data borrow'],
    ['Göra ett diagram av givna uppgifter', 'table goals borrow'],
    ['Sortera observationer och fylla i staplar på papper', 'survey observe voteBars'],
    ['Digital fördjupning · Redovisa egna observationer i ett diagram', 'survey observe voteBars'],
  ]);
  point('13B1', 'Dubbelt, hälften och proportioner', [
    ['Dubbla och halvera tal', 'double share m:double m:half pencils'],
    ['Ändra antal och kostnad i samma förhållande', 'ratio fruit pencils'],
  ]);
  point('13P1', 'Lösa problem nära barnets vardag', [
    ['Pröva ett argument om hur en mängd förändras', 'reply argument transfer'],
    ['Välja hur en vardagssituation kan lösas', 'story money duration ratio a:shop ask'],
    [
      'Prova strategier i en lek eller en planeringsuppgift',
      'a:race a:design a:mystery diceCards rollChoice dicePath',
    ],
  ]);
  point('13P2', 'Ställa egna matematiska frågor', [
    ['Utgå från en vardagshändelse och formulera en egen fråga som går att lösa', 'ask askTime ownTrip'],
  ]);

  point('46T1', 'Rationella tal och negativa värden', [
    ['Räkna med temperaturer på olika sidor om noll', 'temperature cool thaw'],
    ['Undersöka när bråk är lika stora', 'equivalent samePiece stretch'],
    ['Jämföra tal i decimalform', 'decimal raceTimes highJump'],
    ['Dela upp rationella tal och undersöka deras egenskaper', 'negativeParts pieces splitDecimal'],
  ]);
  point('46T2', 'Platsvärde i heltal och decimaltal', [
    ['Bestämma värdet av en heltalssiffra', 'place expand a:dice swapDigits'],
    ['Jämföra tal med tiondelar och hundradelar', 'decimal raceTimes highJump'],
    ['Dela upp ett decimaltal efter siffrornas platsvärden', 'splitDecimal raceTimes highJump'],
  ]);
  point('46T3', 'Olika sätt att skriva tal', [
    ['Växla mellan talsystem', 'binary roman museum'],
    ['Jämföra hur flera kulturer har använt talsystem historiskt', 'numerals zeroSigns museum'],
    ['Skriva tal med historiska tecken', 'oldSigns zeroSigns museum'],
  ]);
  point('46T4', 'Procent, bråk och decimaler', [
    ['Avläsa procent och koppla till ett bråk med hjälp av en bild', 'percent battery seats'],
    ['Beräkna procent i en vardagssituation', 'discount battery seats'],
    ['Koppla procent och bråk till samma tal i decimalform', 'percentLink proportion seats'],
  ]);
  point('46T5', 'Vardagsproblem med bråk och decimaler', [
    [
      'Använda bråk i en vardagssituation, till exempel dela ett recept',
      'kitchen decimalCheck proportion blend measuringCup',
    ],
    [
      'Räkna med en vardagsstorhet i decimalform, till exempel en sträcka i kilometer',
      'trip decimalCheck change',
    ],
  ]);
  point('46T6', 'Räknesätt och räkneregler', [
    [
      'Använda de fyra räknesätten med heltal',
      'plus minus times divide larger operator rest brackets grouping',
    ],
    ['Tillämpa prioriteringsregler', 'priority brackets ticketOrder'],
  ]);
  point('46T7', 'Beräkningsmetoder med olika tal', [
    [
      'Träna huvudräkning och förenkla beräkningar',
      `plus minus bridge back times divide chain larger ${arithmetic}`,
    ],
    ['Avrunda och göra ett överslag', 'round estimate decimalCheck subtractParts'],
    ['Ställa upp en skriftlig beräkning', 'stack receipt lostChange'],
    ['Beräkna en andel av en mängd', `part decimalCheck ${fractions} berries`],
    ['Räkna i huvudet med enkla bråk eller decimaltal', 'headStart change decimalPlus'],
    ['Visa skriftlig beräkning med decimaltal', 'trip change parcel'],
    ['Göra överslag med bråk och decimaltal', 'decimalCheck subtractParts cloth'],
    ['Digital fördjupning · Beräkna med digitala verktyg', 'checkCalc decimalCheck parcel'],
    ['Visa skriftlig beräkning med bråk', 'pieces subtractParts cloth'],
  ]);
  point('46T8', 'Granska uppskattningar och resultat', [
    ['Upptäcka och rätta räknefel', 'error a:error receipt lostChange'],
    [
      'Motivera rimligheten i ett svar, till exempel med ett separat överslag',
      'decimalCheck plausible stepSize',
    ],
  ]);
  point('46A1', 'Uttrycka likheter som ekvationer', [
    ['Tolka likhetstecknet i en ekvation', `balance truth equation a:scales ${complements}`],
    ['Skriva en egen ekvation utifrån en situation', 'model hire savings'],
  ]);
  point('46A2', 'Variabler i uttryck och ekvationer', [
    ['Tolka en symbol eller bokstav som ett okänt tal', 'symbol equation a:scales savings'],
    ['Bygga och använda ett uttryck där variabeln kan variera', 'variable hire frame'],
  ]);
  point('46A3', 'Metoder för att lösa ekvationer', [
    ['Hitta en obekant i en enkel ekvation', 'equation symbol a:scales savings'],
    ['Visa en algebraisk lösning steg för steg med samma operation på båda sidor', 'steps undo savings'],
  ]);
  point('46A4', 'Skapa och förklara mönster', [
    ['Konstruera en egen talföljd och uttrycka regeln', 'ownSeries grow jumps'],
    ['Identifiera och förklara en regel för tal', 'sequence series a:explore a:machine jumps'],
    ['Komplettera en följd av figurer', 'pattern necklace stamp'],
    ['Konstruera och beskriva egna geometriska mönster', 'ownPattern necklace stamp'],
  ]);
  point('46A5', 'Visuell programmering', [
    [
      'Planera och följa pilblock på papper. Digital fördjupning · Köra programmet i en visuell programmeringsmiljö',
      'program debugProgram codeArea',
    ],
  ]);
  point('46G1', 'Geometriska egenskaper och konstruktion', [
    ['Identifiera plana figurer och rita rektanglar', 'forms a:design resize tileLines patch'],
    ['Undersöka rumsliga kroppar och hur olika objekt hänger ihop', 'bodies boxFaces cubeNet printFaces'],
    ['Digital fördjupning · Konstruera med pilblock', 'program debugProgram codeArea'],
    ['Konstruera en kropp med ett vikmönster', 'boxFaces cubeNet tent'],
  ]);
  point('46G2', 'Mätning och enhetsbyten', [
    ['Läsa av längd och tid samt omvandla enheter', 'measure clock drawClock duration units'],
    ['Jämföra en vinkel med en rät vinkel', 'angle angleLab twoRays'],
    ['Uppskatta och mäta längder', 'lengthLab compareLength brokenRuler'],
    ['Uppskatta och mäta areor', 'surfaceLab compareArea floorTiles'],
    ['Uppskatta och mäta massor', 'massLab compareMass weights'],
    ['Uppskatta och mäta volymer', 'volumeLab compareVolume refill'],
    ['Uppskatta och mäta tid', 'timeLab compareTime lap'],
    ['Uppskatta och mäta vinklar i grader', 'angleLab clockAngle twoRays'],
  ]);
  point('46G3', 'Omkrets och area', [
    ['Uppskatta och beräkna omkrets', 'perimeter cutArea joined'],
    ['Planera områden med given area och ibland beräkna staketlängd', 'a:design garden patch joined'],
    ['Uppskatta och beräkna area', 'area cutArea triangleArea'],
  ]);
  point('46G4', 'Skala i bilder och i vardagen', [
    ['Förstora en ritning i rutnät', 'scale resize stair'],
    ['Förminska och använda skala i exempelvis en karta', 'shrink map mapTrail'],
  ]);
  point('46G5', 'Symmetri i planet', [
    ['Konstruera symmetri kring en linje', 'mirror fold tileLines'],
    ['Identifiera och jämföra symmetrilinjer i olika figurer', 'symmetryLines tileLines corners'],
  ]);
  point('46S1', 'Jämföra sannolikhet och bedöma risk', [
    ['Jämföra två möjliga utfall vid en dragning', 'chance drawBag removeBall'],
    ['Jämföra försök och bedöma risk utifrån observationer', 'risk testRule diceAudit'],
    ['Digital fördjupning · Simulera fler slumpförsök och tolka resultat', 'risk testRule diceAudit'],
  ]);
  point('46S2', 'Räkna möjliga kombinationer', [
    ['Para ihop val ur två grupper och räkna alla möjligheter', 'combos lunch routes'],
    ['Räkna alla unika par ur en grupp där ordningen inte spelar roll', 'pairsTeam league newFriend'],
  ]);
  point('46S3', 'Redovisa och tolka undersökningar', [
    ['Tolka värden i en tabell och ett stapeldiagram', 'data bars borrow'],
    ['Rita egna staplar med angiven skala', 'table goals borrow'],
    ['Digital fördjupning · Göra en egen undersökning och redovisa den digitalt', 'survey observe voteBars'],
    ['Sortera och redovisa observationer på papper', 'survey observe voteBars'],
  ]);
  point('46S4', 'Lägesmått i statistik', [
    ['Beräkna ett medelvärde', 'facts typical missingScore'],
    ['Sortera och hitta medianen', 'median typical scoreBoard'],
    ['Identifiera typvärde', 'mode typical scoreBoard'],
    ['Välja och tolka lägesmått i en egen undersökning', 'study letters ownDots'],
    ['Jämföra hur ett avvikande värde påverkar olika lägesmått', 'outlier letters typical'],
  ]);
  point('46B1', 'Beskriva proportionella samband', [
    ['Resonera om antal och styckepris eller dubbelt och hälften', 'ratio double m:double m:half pencils'],
    ['Uttrycka samma proportion med bråk, decimaler och procent', 'proportion blend mixture'],
  ]);
  point('46B2', 'Koordinater och axlar', [
    ['Placera och läsa av punkter på graderade axlar', 'coords readGraph movePoint'],
    ['Välja en gradering och rita egna axlar', 'graph distanceGraph candle'],
  ]);
  point('46B3', 'Visa proportionalitet i en graf', [
    ['Rita en graf över två proportionella storheter', 'graph distanceGraph candle'],
    ['Tolka hur två proportionella storheter varierar tillsammans', 'graph readGraph distanceGraph'],
  ]);
  point('46P1', 'Strategier för vardagsproblem', [
    ['Pröva ett argument om hur en mängd förändras', 'reply argument transfer'],
    [
      'Välja strategi i berättelser, tid- och prisproblem',
      'story ratio duration money a:shop ask discount model',
    ],
    [
      'Resonera om möjliga lösningar i spel och planering',
      'a:race a:design a:mystery a:dice garden diceCards dicePath',
    ],
  ]);
  point('46P2', 'Formulera problem ur vardagen', [
    ['Göra om en vardagssituation till en egen matematisk fråga', 'ask askTime ownTrip'],
  ]);

  // Förmågorna går tvärs över årskurserna och bildar ingen sjunde innehållsrubrik.
  point('F1', 'Begrepp och samband', [
    [
      'Använda begrepp och koppla ihop olika representationer',
      'share podium bundles zeroSigns measuringCup fruit exchange printFaces resize fold tileLines cool raceTimes samePiece battery blend place expand double fraction part equivalent percent family repeat compare order odd secret mirror forms pos angle coords queue numerals oldSigns fractionLine splitDecimal negativeParts percentLink proportion describe bodies symmetryLines mode decimal roman binary neighbors line temperature perimeter area chance a:dice a:scales a:odd m:double m:half m:quarter doors calendar swapDigits museum berries ribbon thaw stretch highJump seats shapeClue towers paces corners mixture',
    ],
  ]);
  point('F2', 'Välja och använda metoder', [
    [
      'Genomföra rutinberäkningar och använda metoder',
      `receipt grouping compareLength compareMass compareVolume compareTime compareArea fathom clockAngle brackets subtractParts headStart change undo typical plus minus bridge back times divide larger chain priority pyramid stack rest estimate decimalPlus round units checkCalc pieces decimalCheck trip discount steps cutArea triangleArea shrink map lengthLab massLab volumeLab timeLab surfaceLab angleLab span measure clock drawClock facts median a:maze a:pixel a:code a:bingo a:drill a:error ${complements} ${arithmetic} lostChange parcel cloth brokenRuler weights refill lap twoRays floorTiles mapTrail missingScore scoreBoard movePoint pencils`,
    ],
    [
      'Räkna antal, bilda par och hitta en saknad term',
      'dots coins ten pairs symbol equation restore testStar routes newFriend',
    ],
    ['Prova flera vägar till samma svar', 'many grouping a:drill a:shop'],
  ]);
  point('F3', 'Formulera och lösa problem', [
    [
      'Lösa problem genom att välja och pröva strategier',
      'patch rollChoice model kitchen program debugProgram pairsTeam boxFaces garden diceCards ratio story combos secret money duration a:shop a:mystery a:race a:design a:machine fruit grouping hire cubeNet lunch league letters savings codeArea bridgeRoute tent joined dicePath routes',
    ],
    ['Formulera ett eget problem och utvärdera sin strategi', 'ask askTime ownTrip'],
  ]);
  point('F4', 'Resonera matematiskt', [
    [
      'Motivera ett val, hitta ett fel eller dra slutsatser',
      'plausible decimalCheck risk symmetryHome study outlier truth balance debugProgram error secret series a:maze a:odd a:mystery a:error a:machine a:explore a:dice stepSize ticketOrder testStar removeBall diceAudit ownDots',
    ],
    [
      'Följa en regel eller dra slutsatser av ett samband',
      'pattern sequence operator chance readGraph drawBag distanceGraph jumps stamp',
    ],
    ['Följa ett resonemang och bemöta någon annans argument', 'reply argument exchange testRule transfer'],
  ]);
  point('F5', 'Kommunicera och visa matematik', [
    [
      'Visa med ord, bild eller symboler hur en lösning fungerar',
      'ownSeries grow necklace treasure observe goals hire distanceGraph ownPattern model variable describe graph study larger table story series a:drill a:odd a:machine a:explore a:design frame shelves stair kite borrow voteBars candle',
    ],
    [
      'Använda pilar, bilder och tabeller för att tolka instruktioner eller data',
      'robot scale bars data survey arrows bridgeRoute codeArea movePoint',
    ],
    ['Förklara en lösning eller strategi i ett spel', 'a:bingo diceCards rollChoice dicePath'],
  ]);

  const byPoint = new Map(points.map((p) => [p.id, p]));
  const usesTopic = (m) => m.kind === 'activity' && !Adventures.independent[m.id.slice(2)];
  function reference(p) {
    return p.band === 'F'
      ? `Ämnets syfte · förmåga ${p.number}`
      : `${bands[p.band]} · ${areas[p.area]} · punkt ${p.number}`;
  }
  const link = (p) => source.url + (p?.band === 'F' ? '#subject-purpose' : '#central-contents');
  function coverage(scope, acceptsPoint = () => true) {
    return points.map((p) => {
      const ids = new Set();
      const parts = p.parts.map((part) => {
        const matches = part.ids.filter((id) => acceptsPoint(p) && (!scope || scope.has(id)));
        for (const id of matches) ids.add(id);
        return { ...part, matches, taskCount: matches.filter((id) => byId.get(id).kind === 'task').length };
      });
      const covered = parts.filter((part) => part.matches.length).length;
      const status = !covered ? 'none' : covered === parts.length ? 'all' : 'some';
      return { ...p, parts, ids, status, covered };
    });
  }
  // Ett huvudmål per sort. Rotera mellan delarna först, så att många
  // varianter av huvudräkning inte tränger undan t.ex. skriftlig räkning.
  function plan(grade, round = 0) {
    const allowed = new Set(Matte.available(grade).map((t) => t.id));
    const band = grade <= 3 ? '13' : '46';
    const choices = new Map();
    for (const p of points.filter((p) => p.band === band)) {
      const { shuffle } = Matte.random('plan-' + grade + '-' + p.id);
      const parts = shuffle(
        p.parts.map((part) => shuffle(part.ids.filter((id) => allowed.has(id)))).filter((ids) => ids.length),
      );
      if (!parts.length) continue;
      const candidates = new Set();
      for (let i = 0; i < parts.length; i++) {
        const ids = parts[(round + i) % parts.length];
        const start = Math.floor(round / parts.length) % ids.length;
        for (let j = 0; j < ids.length; j++) candidates.add(ids[(start + j) % ids.length]);
      }
      choices.set(p.id, [...candidates]);
    }

    // Om flera punkter behöver samma sort, leta en annan ledig sort
    // längs kedjan innan en punkt lämnas utan övning.
    const assigned = new Map();
    function place(code, visited) {
      const options = choices.get(code);
      const free = options.find((id) => !assigned.has(id));
      if (free) {
        assigned.set(free, code);
        return true;
      }
      for (const id of options) {
        if (visited.has(id)) continue;
        visited.add(id);
        if (place(assigned.get(id), visited)) {
          assigned.set(id, code);
          return true;
        }
      }
      return false;
    }
    const codes = [...choices.keys()].sort((a, b) => choices.get(a).length - choices.get(b).length);
    for (const code of codes) place(code, new Set());
    // Varva områden på varje blad. Samma plan kan användas med nya tal.
    const byArea = new Map();
    for (const [id, code] of assigned) {
      const area = byPoint.get(code).area;
      if (!byArea.has(area)) byArea.set(area, []);
      byArea.get(area).push({ id, code });
    }
    const { shuffle } = Matte.random('order-' + grade + '-' + round);
    const groups = shuffle([...byArea.values()].map(shuffle));
    const targets = [];
    while (groups.some((items) => items.length))
      for (const items of groups) if (items.length) targets.push(items.pop());
    return targets;
  }

  function summary(rows) {
    const ids = new Set(rows.flatMap((r) => [...r.ids]));
    return {
      total: rows.length,
      all: rows.filter((r) => r.status === 'all').length,
      some: rows.filter((r) => r.status === 'some').length,
      none: rows.filter((r) => r.status === 'none').length,
      tasks: [...ids].filter((id) => byId.get(id).kind === 'task').length,
      activities: [...ids].filter((id) => byId.get(id).kind === 'activity').length,
      topics: [...ids].filter((id) => byId.get(id).kind === 'topic').length,
    };
  }
  // Använd de färdiga sidorna så att uteblivna dubbletter och en uppdelad
  // kodnyckel får rätt antal. Varje sort ger fortfarande bara en koppling.
  function onPages(pages, onlyPage) {
    const usage = new Map();
    function add(id, where) {
      if (!usage.has(id)) usage.set(id, []);
      usage.get(id).push(where);
    }
    pages.forEach((page, i) => {
      if (onlyPage !== undefined && i !== onlyPage) return;
      if (Array.isArray(page)) {
        for (const task of page) add(task.type.id, { page: i, number: task.number, focus: task.focus });
      } else {
        const id = 'a:' + page.id;
        add(id, { page: i, topic: usesTopic(byId.get(id)) ? 'm:' + page.topic : undefined });
        if (usesTopic(byId.get(id))) add('m:' + page.topic, { page: i });
      }
    });
    return usage;
  }
  // En rad per koppling, även en rad för varje lucka. Uppgiftstext och
  // egna meddelanden ingår aldrig i exporten.
  function csv(usage, scope, acceptsPoint) {
    const records = [
      [
        'Källa',
        'Version',
        'Urval',
        'Kod',
        'Plats i kursplanen',
        'Punkt',
        'Stöd för punkten',
        'Del',
        'Stöd för delen',
        'Typ',
        'Material-ID',
        'Namn',
        'Blad',
        'Uppgift nr',
        'Huvudpunkt i kursplansmix',
        'Matematik i äventyr',
        'Länk',
      ],
    ];
    for (const p of coverage(usage, acceptsPoint))
      for (const part of p.parts) {
        for (const id of part.matches.length ? part.matches : ['']) {
          const m = byId.get(id);
          const uses = usage.get(id) || [];
          const where = [...new Set(uses.map((u) => u.page + 1))].join(', ');
          const numbers = uses
            .map((u) => u.number)
            .filter(Boolean)
            .join(', ');
          records.push([
            source.code,
            source.version,
            scope,
            p.id,
            reference(p),
            p.title,
            statuses[p.status],
            part.text,
            m ? 'Finns' : part.ids.length ? 'Saknas i urvalet' : 'Saknas i materialet',
            m ? kinds[m.kind] : '',
            id,
            m?.name || '',
            where,
            numbers,
            [...new Set(uses.map((u) => u.focus).filter(Boolean))].join(', '),
            m && usesTopic(m)
              ? [...new Set(uses.map((u) => u.topic).filter(Boolean))].join(', ') ||
                'Beror på valt matematikmoment'
              : '',
            link(p),
          ]);
        }
      }
    return (
      '\ufeff' +
      records
        .map((row) => row.map((value) => '"' + String(value).replaceAll('"', '""') + '"').join(';'))
        .join('\r\n') +
      '\r\n'
    );
  }
  return {
    source,
    areas,
    kinds,
    bands,
    statuses,
    points,
    materials,
    byId,
    byPoint,
    reverse,
    reference,
    link,
    usesTopic,
    coverage,
    plan,
    summary,
    onPages,
    csv,
  };
})();
