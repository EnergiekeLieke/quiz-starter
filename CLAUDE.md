# CLAUDE.md

Deze map is een quiz-starter voor ondernemers (een zusje van advent-starter en cadeautje-starter). Next.js 16 (App Router), React 19, TypeScript en Tailwind 3. Geen database: instellingen staan in Vercel Blob.

## Commands

```bash
npm install
npm run dev        # localhost:3000, beheer op /beheer
npm run build      # productiebuild
npm run typecheck  # tsc --noEmit
```

Omgevingsvariabelen (zie `.env.example`):
- `BEHEER_WACHTWOORD`: wachtwoord voor `/beheer`
- `BLOB_READ_WRITE_TOKEN`: wordt door Vercel gezet zodra een Blob-opslag (public) is gekoppeld

## Hoe het werkt

De ondernemer past alles aan via `/beheer`. Meestal is er dus geen code nodig.

- `config/quiz.json`: standaardinstellingen (een voorbeeld-kennisquiz). Geldt zolang er niets is opgeslagen. `config/voorbeeld-persoonlijkheid.json` is het voorbeeld voor het andere soort: de editor laadt het als de beheerder van soort wisselt terwijl de voorbeeldquiz nog ongewijzigd is (`isVoorbeeld()` in `Editor.tsx` vergelijkt titel en eerste vraag).
- `lib/config.ts`: het zod-schema, de thema's (`THEMAS`) en de lettertypes. Een nieuwe instelling begint hier. Een quiz heeft `type` (`kennis` of `persoonlijkheid`), `vragen` (met `antwoorden`), en per soort `bereiken` (kennis, uitslag vanaf een percentage) of `uitkomsten` (persoonlijkheid). Een uitkomst heeft een `id` (wordt automatisch `u1`, `u2`, ... als het ontbreekt, zie `metIds`). Een antwoord verwijst met `punten: { [uitkomstId]: aantal }` naar uitkomsten. Een antwoord heeft ook `goed` (alleen kennis). Beide datasets blijven bewaard als de beheerder van soort wisselt, de pagina negeert wat bij het andere soort hoort.
- `lib/scoring.ts`: puur rekenwerk, zonder React. `uitslagKennis()` (score, percentage, de uitslag met de hoogste `vanProcent` die niet hoger is dan het percentage), `uitslagPersoonlijkheid()` (meeste punten, bij gelijkspel de uitkomst die het eerst in de lijst staat) en `controleQuiz()` (aandachtspunten voor het tabblad Delen: geen goed antwoord, geen uitslag bij 0%, uitkomst zonder punten). Houd dit bestand vrij van React en browser-API's.
- `lib/teksten.ts`: standaardteksten op de pagina (`standaardTeksten`, `tekstenVoor`), met `{nr}`, `{totaal}`, `{score}` en `{naam}` in eigen teksten (`config.teksten`).
- `lib/opslag.ts`, `lib/blobKeuze.ts`, `lib/configLaden.ts`: bewaren en lezen. Blob in productie (naam met willekeurig stuk, `quiz/config-xxxx.json`), een lokaal bestand tijdens `npm run dev`. Val nooit stilzwijgend terug op de voorbeeldtekst als er Blob is gekoppeld, want de editor kan die dan over de echte teksten heen opslaan.
- `components/Quiz.tsx`: de pagina zelf (start, vraag, uitslag). De voortgang staat alleen in React-state: er is geen localStorage en niets wordt bewaard. De volgorde van vragen en antwoorden wordt pas bij het starten bepaald (`dooreen()`), zodat server en browser niet verschillen. `components/QuizPagina.tsx` is de wrapper die in het voorbeeld de live instellingen van de editor ontvangt via postMessage (`quiz-config`).
- `components/beheer/Editor.tsx`: de beheerpagina met live voorbeeld (status, opslaan, uitloggen, importeren, wisselen van soort). De tabbladen staan in `AlgemeenTab.tsx`, `VragenTab.tsx`, `UitslagTab.tsx` en `UiterlijkTab.tsx`, plus `DelenTab.tsx` en `UpdatesTab.tsx`. `hulp.tsx` heeft gedeelde onderdelen (`KleurVeld`, `UploadKnop`, `AfbeeldingVeld`, `KnopVeld`, `LettertypeUpload`), `velden.tsx` de stijlen.
- `app/globals.css`: stijlen (`.quiz-*`) en de aanwijsfunctie voor kleuren in het voorbeeld.
- `lib/embed.ts`: schat de hoogte van het hoogste scherm (start, langste vraag met uitleg, langste uitslag) voor het advies van de iframe-hoogte en de maat van een achtergrondafbeelding. Het is een schatting uit tekstlengtes, geen meting. De getallen horen bij de marges en lettergroottes in `Quiz.tsx`: verander je die, controleer de schatting dan opnieuw in de echte pagina.
- `lib/promptTeksten.ts`: de Claude-prompts voor het tabblad Importeren (kennis en persoonlijkheid). De JSON die ze vragen moet door `configSchema` komen.

### Kleuren

Kleuren komen uit `config.kleuren` en worden in `lib/kleur.ts` omgezet naar CSS-variabelen (`--quiz-nacht`, `--quiz-goud` en meer, als rgb-triplet). `tailwind.config.ts` koppelt daar Tailwind-kleuren aan (`bg-nacht`, `text-goud`, `bg-licht`, enzovoort). Gebruik in de pagina dus deze namen en geen vaste hex-codes. Tekstkleuren op een gekleurde achtergrond worden automatisch leesbaar gekozen (`leesbaar()`). Alleen goed (groen) en fout (rood) hebben een vaste kleur, met een teken (✓ en ✗) erbij zodat het niet alleen aan kleur hangt.

### Embed

`/?embed=true` toont dezelfde pagina met een doorzichtige achtergrond en weinig marge, voor in een iframe zoals Kennis Shop. `next.config.ts` laat de pagina overal insluiten (`frame-ancestors *`), `/beheer` alleen binnen deze site.

### Privacy

De quiz bewaart niets over bezoekers: geen antwoorden, geen e-mailadressen, geen cookies. Voor e-mailadressen is er alleen een knop naar een formulier van de klant zelf (`formulierKnop`). Bouw je opslag van deelnemers in, dan verandert de privacy-afspraak voor alle klanten: overleg dat eerst.

## Versies en updates

Cursisten hebben een losse kopie van deze repo. Hun inhoud staat in Blob en niet in de code, dus nieuwe code overschrijft die nooit.

- **Versie:** `version` in `package.json`, en per release een tag `v1.2.3` op GitHub. `lib/versie.ts` leest de nieuwste versie en de editor toont een blauwe balk als die nieuwer is. De versie in `package.json` staat op `0.0.0` tot de eerste release (`npm run release -- 1.0.0`).
- **Updaten:** `scripts/update-van-template.mjs` haalt de nieuwste tag op en vervangt de bestanden uit de template. Het raakt nooit aan `config/quiz.json`, `.env*`, `.git`, `.github`, `node_modules`, `.next` en `.vercel`.
- **Uitbrengen:** zet bovenaan `CHANGELOG.md` een kop `## v1.2.3`, commit alles en draai `npm run release -- 1.2.3` (met `--droog` om alleen te controleren). Het script bouwt, verhoogt de versie, commit en tagt, maar pusht niets.
- **Spelregels voor wijzigingen:**
  - Instellingen moeten altijd terug te lezen zijn. Een nieuw veld krijgt een standaardwaarde in het schema. Verandert een bestaand veld, zet dan een `preprocess` of `transform` in het schema.
  - Het workflow-bestand kan niet via een update worden vervangen. Houd het klein en laat de logica in het script.
  - `next-env.d.ts` staat bewust in `.gitignore`.
  - `lib/opmaak.tsx` en `components/beheer/OpmaakVeld.tsx` zijn hetzelfde in advent-starter, cadeautje-starter en quiz-starter. Verander je ze in de een, doe het dan ook in de andere.

## Afspraken

- Teksten in de interface zijn Nederlands, in de jij-vorm.
- Geen lange streepjes in teksten. Gebruik een dubbele punt, komma of twee zinnen.
- Teksten van de ondernemer worden alleen als tekst getoond, nooit als HTML. Links van knoppen moeten met `https://` beginnen (zie het schema).
- Voeg bij een nieuwe instelling ook toe: het schema in `lib/config.ts`, het formulier in het juiste tabblad, de Nederlandse veldnaam in `VELDNAMEN` en (indien nodig) de standaardwaarde in `config/quiz.json`.
