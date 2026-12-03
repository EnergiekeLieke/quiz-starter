# Quiz-starter

Een speelse quiz voor je klanten, met een eigen beheerpagina waarin je alles zelf instelt. Geen code nodig.

Je kiest uit twee soorten quiz:

- **Kennisquiz**: elke vraag heeft een goed antwoord. Je bezoeker ziet zijn score, met een uitslag die past bij het aantal goede antwoorden. Bijvoorbeeld: "Hoe goed ken jij je huid?"
- **Persoonlijkheidsquiz**: elk antwoord hoort bij een uitkomst (een type). Je bezoeker ziet welk type hij of zij is. Bijvoorbeeld: "Welk type ondernemer ben jij?"

Na de uitslag stuur je je bezoeker door met een knop naar je aanbod. Je bezoekers kunnen ook direct op de uitslag hun e-mailadres achterlaten: dat komt in je MailBlue, met een tag per uitslag. De quiz zelf bewaart niets over je bezoekers.

## In 4 stappen live

### Stap 1: kopieer deze repo en zet hem online

Klik op de knop hieronder. Vercel maakt dan in je eigen GitHub-account een kopie en zet die online, inclusief de opslag voor je instellingen.

[![Deploy met Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2FEnergiekeLieke%2Fquiz-starter&project-name=mijn-quiz&repository-name=mijn-quiz&env=BEHEER_WACHTWOORD&envDescription=Kies%20zelf%20een%20wachtwoord%20voor%20je%20beheerpagina&stores=%5B%7B%22type%22%3A%22blob%22%2C%22access%22%3A%22public%22%7D%5D)

Tijdens het importeren vraagt Vercel om:

1. **BEHEER_WACHTWOORD**: kies zelf een wachtwoord. Hiermee log je straks in op je beheerpagina. Bewaar het goed.
2. **Blob-opslag**: laat deze aanmaken zoals Vercel voorstelt (kies **Public** als daar naar gevraagd wordt). Hier worden je vragen, teksten, kleuren en logo bewaard.

Klik op **Deploy** en wacht tot het klaar is. Vercel geeft je een link, bijvoorbeeld `mijn-quiz.vercel.app`.

### Stap 2: log in op je beheerpagina

Ga naar je link en plak `/beheer` erachter, bijvoorbeeld `mijn-quiz.vercel.app/beheer`. Log in met het wachtwoord uit stap 1.

### Stap 3: maak hem van jou

Je ziet links de instellingen en rechts direct een voorbeeld. Je begint met een voorbeeldquiz die je helemaal kunt aanpassen.

- **Algemeen**: kies het soort quiz, vul de titel, de ondertitel en de introtekst in en zet opties aan of uit: een voortgangsbalk, vragen en antwoorden door elkaar, direct zien of het goed was, een terugknop, een overzicht na afloop en een knop om te delen. Hier staan ook alle vaste teksten van de pagina.
- **Vragen**: voeg tot 20 vragen toe, elk met 2 tot 6 antwoorden en eventueel een afbeelding. Bij een kennisquiz kies je het goede antwoord en schrijf je een uitleg. Bij een persoonlijkheidsquiz kies je bij elk antwoord bij welke uitkomst het hoort (of geef je punten aan meer uitkomsten).
- **Uitslag**: bij een kennisquiz maak je uitslagen vanaf een percentage goed. Bij een persoonlijkheidsquiz maak je de uitkomsten. Elke uitslag heeft een titel, tekst, afbeelding en eventueel een eigen knop. Daaronder stel je de knop naar je aanbod en de knop naar je formulier in.
- **Koppeling** (optioneel): laat bezoekers op de uitslag hun e-mailadres achterlaten, direct in je MailBlue. Zie hieronder.
- **Uiterlijk**: kies een thema (Fris, Zacht, Donker, Speels, Bos of Eigen huisstijl) en pas de kleuren aan. Kies lettertypes, upload je eigen lettertype, je logo en een eigen achtergrondafbeelding.
- **Delen**: je link, een kant-en-klare embedcode om te kopiëren en een controle voordat je de quiz deelt.

Klik rechtsboven op **Opslaan** als je tevreden bent.

Tip: in het voorbeeld kun je de quiz zelf doorlopen. Met **Opnieuw beginnen** begin je weer bij het startscherm.

### Stap 4: zet hem in je Kennis Shop of website

Open in je beheerpagina het tabblad **Delen** en klik op **Kopieer embedcode**. Je krijgt dan code zoals hieronder, al met jouw link en een geschatte hoogte erin:

```html
<iframe src="https://mijn-quiz.vercel.app/?embed=true" width="100%" height="650" frameborder="0" title="Mijn quiz"></iframe>
```

Let op: zet de maat als losse onderdelen (`width` en `height`) in de code en niet in een `style`. Kennis Shop haalt `style` er namelijk vaak uit, en dan krijg je een piepklein vakje.

De quiz laat telkens één scherm zien: de start, een vraag of de uitslag. De hoogte in de embedcode is geschat voor je hoogste scherm. Loop je quiz in het voorbeeld een keer helemaal door en kijk of de hoogte klopt. Is een vraag veel langer dan de andere, vul dan zelf een grotere hoogte in.

## Koppeling met MailBlue (optioneel)

Met het tabblad **Koppeling** komt het e-mailadres van je bezoekers direct op een lijst in MailBlue (ActiveCampaign), met een tag per uitslag en de uitslag en de score in een eigen veld. Je kunt dan bijvoorbeeld een andere mail sturen aan wie "De Dromer" kreeg dan aan wie "De Doener" kreeg.

1. Open in MailBlue je instellingen, ga naar **Ontwikkelaar** en kopieer de URL en de API-sleutel.
2. Ga in Vercel naar je project, dan **Settings**, dan **Environment Variables**. Maak twee variabelen aan: `MAILBLUE_API_URL` (de URL) en `MAILBLUE_API_KEY` (de sleutel).
3. Ga naar **Deployments** en deploy opnieuw. Een nieuwe variabele werkt pas na een nieuwe deploy.
4. Open het tabblad **Koppeling**, klik op **Test verbinding**, kies je lijst en vul je privacyverklaring in. Zet het formulier aan.

De sleutel staat alleen in Vercel, nooit in je instellingen of in de code. Het formulier vraagt altijd om toestemming, en jij bent verantwoordelijk voor wat je met de adressen doet: noem het in je privacyverklaring. Een bevestigingsmail (dubbele opt-in) stel je zelf in met een automatisering in MailBlue.

## Laat Claude de vragen schrijven

Open het tabblad **Importeren**:

1. Klik op **Kopieer prompt** en plak hem in claude.ai.
2. Vul de stukjes tussen [haakjes] in over jouw bedrijf, het onderwerp en het aantal vragen.
3. Kopieer het JSON-blok dat Claude teruggeeft en plak het in het tekstvak.
4. Klik op **Importeren**, bekijk het voorbeeld en klik op **Opslaan**.

Je kleuren en logo blijven staan, alleen de vragen en uitslagen worden vervangen.

## Hoe werkt het voor de bezoeker?

- De bezoeker start de quiz, krijgt de vragen één voor één en ziet aan het eind zijn uitslag.
- Bij een kennisquiz ziet hij na elk antwoord meteen of het goed was, met de uitleg (als je dat aanzet).
- De quiz zelf bewaart niets over bezoekers: geen antwoorden en geen cookies. Zet je de koppeling met MailBlue aan, dan gaat het e-mailadres dat een bezoeker zelf invult rechtstreeks naar jouw mailprogramma. Liever een eigen formulier? Zet dan op de uitslag een knop naar dat formulier.
- Let op bij een kennisquiz: de goede antwoorden staan in de paginabron. Een bezoeker die slim zoekt kan dus spieken. Voor een leuke quiz is dat prima, voor een toets of examen is deze starter niet bedoeld.
- Wil je je bezoekers met hun voornaam begroeten? Zet `{voornaam}` in je teksten en plak `&voornaam=Lieke` achter het adres in de embedcode.

## Updates

Komt er een nieuwe versie van de quiz-starter uit? Dan zie je in je beheerpagina een blauwe balk. Wat er nieuw is, staat in [CHANGELOG.md](CHANGELOG.md). Je vragen, teksten, kleuren en logo staan in je eigen opslag en blijven altijd bewaard. Open het tabblad **Updates** voor de stappen.

## Lokaal draaien

Maak een bestand `.env.local` met daarin `BEHEER_WACHTWOORD=kies-zelf-iets`. Draai dan `npm install` en `npm run dev`. De quiz draait op `localhost:3000` en de beheerpagina op `localhost:3000/beheer`. Lokaal worden je instellingen bewaard in `.quiz-config.local.json`.

## Licentie

BouwClub-licentie: je mag deze starter gebruiken en aanpassen voor jezelf en je klanten, maar niet doorverkopen of verspreiden. Zie [LICENSE](LICENSE).
