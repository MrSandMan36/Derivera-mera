# Derivera mera – Matte 4, derivata

Pluggapp inför provet i Matte 4, kapitel 2 (derivata), fredag 11 december. Den har:

- Alla 54 uppgifter från övningsprovet, med lärarens poäng och bedömning.
- 57 uppgifter från gamla nationella prov (NP 1–57), med poängen från bedömningsanvisningarna. Dubbletter av övningsprovet är markerade "Samma som …". Några delar kräver integraler och hör inte till derivata. De är märkta och tas inte med i pass och prov.
- 15 tillämpningsuppgifter från extrahäftet "Övningar tillämpningar derivata" (Extra 1–15), med poängen från häftets bedömningsanvisningar. Räknare är tillåten. Extra 1 och 5 är samma som NP 39 och 45.
- Automatisk rättning av svar du skriver in. Räknar du på papper kan du hoppa över det och bara jämföra med facit.
- Hjälp i fyra steg: ledtråd, receptkort, nästa steg och hela lösningen. Hjälpen gäller en deluppgift i taget.
- Repetition som tar tillbaka det du missat.
- En plan fram till provet. Passen har valbar svårighet (E, C, A eller alla nivåer) och täcker alla typer med så få uppgifter som möjligt. När ett pass är klart fortsätter nästa pass med det som är kvar.
- Quiz med 63 egna flervalsfrågor som repetition av hela kapitlet, på E, C, A eller alla nivåer. Snabbrundan tar en fråga per typ, lätt till svårt. Efteråt visas förklaringar, vilka typer man ska öva på och en knapp för att göra om de missade. Quizet räknas inte in i kartan.
- Provläge med reglage för hur mycket E, C och A provet ska innehålla. Provet kan skrivas ut med facit, och efter provet föreslår appen vad du ska öva på.
- Pilarna på tangentbordet byter uppgift på datorn. På mobilen sveper man.
- Pluggtimer, räknare och formelblad som alltid finns till hands.
- Inställningar: frostat glas (standard), mörkt eller ljust tema, egen bakgrundsbild, längd på timern och ljud. Där finns också koden för att flytta framsteg och knappen för att börja om.

Det behövs inget byggsteg. Framstegen sparas i webbläsarens localStorage, alltså per enhet. Under **Inställningar** finns en kod som flyttar framstegen till en annan enhet.

## Publicera på GitHub Pages

1. Skapa ett nytt repo på github.com, t.ex. `derivera-mera`.
2. Välj **Add file → Upload files** och dra in de här filerna:
   `index.html`, `app.js`, `data.js`, `quiz.js`, `math.js`, `style.css`, `sw.js`, `manifest.webmanifest`, `icon.svg`, `icon-180.png`, `icon-192.png`, `icon-512.png` och `.nojekyll`.
   Tryck sedan **Commit changes**.
   - Ladda **inte** upp mappen `.claude`, mappen `fler frågor` eller PDF-filerna.
   - `.nojekyll` är dold i Utforskaren. Visa den via **Visa → Dolda objekt**, eller skapa den direkt på GitHub med **Add file → Create new file**, namnet `.nojekyll` och tomt innehåll.
3. Gå till **Settings → Pages**. Under *Build and deployment* väljer du **Deploy from a branch**, branch `main` och mappen `/ (root)`. Spara.
4. Efter någon minut finns sidan på `https://<ditt-användarnamn>.github.io/derivera-mera/`.

## Uppdatera appen

1. Ladda upp de ändrade filerna på samma sätt.
2. Öka versionen på två ställen, med samma nummer:
   - `VERSION` i `sw.js`, t.ex. `dm-5` → `dm-6`.
   - `APP_VERSION` högst upp i navigeringsdelen av `app.js`, t.ex. `5` → `6`. Det är numret som syns i menyn och i inställningarna.

Den som har appen öppen får då en notis "Det finns en ny version av appen" med en knapp för att uppdatera. Höjer du inte versionen kan telefoner fortsätta visa den gamla versionen ett tag.

## Som app på mobilen

Öppna länken i Safari (iPhone) eller Chrome (Android) och välj **Lägg till på hemskärmen**. Då öppnas den i helskärm med egen ikon. Den fungerar även utan nät när den har öppnats en gång. Formlerna ritas med KaTeX från nätet, så första gången behövs uppkoppling.

## Testa på datorn

Kör en enkel server i mappen och öppna `http://localhost:8765`:

```
python -m http.server 8765
```

Via servern fungerar allt, även delen som gör appen tillgänglig utan nät.

## Filer

| Fil | Vad |
|---|---|
| `index.html` | Skalet som laddar allt |
| `data.js` | Uppgifter, facit, bedömning, lösningar och typer av uppgifter |
| `quiz.js` | Quizets flervalsfrågor. Det första alternativet är rätt, appen blandar ordningen |
| `math.js` | Tolkar och rättar svar, ritar formler, räknaren |
| `app.js` | Alla vyer, repetition, plan och provläge |
| `style.css` | Utseendet |
| `sw.js` | Gör att appen fungerar utan nät |
| `manifest.webmanifest` | Gör att sidan kan läggas till som app |
| `icon.svg`, `icon-*.png` | Ikoner |
| `.nojekyll` | Säger åt GitHub Pages att servera filerna som de är |

## Material

Uppgifterna kommer från lärarens övningsprov för kapitel 2 i Matematik 5000 och från lärarens sammanställning av gamla nationella prov, samt från extrahäftet "Övningar tillämpningar derivata". Materialet får inte spridas utanför klassen.

- En GitHub Pages-sida kan nås av alla som har länken, även om repot är privat.
- Dela länken bara med klassen och lägg den inte ut offentligt.
- Repot kan vara privat bara om du har GitHub Pro. Som elev kan du få det gratis via GitHub Education.
