// De prompts die een ondernemer in Claude plakt om de inhoud van de quiz te laten schrijven.
// Het resultaat is JSON die in /beheer onder "Importeren" past.

const REGELS = `Regels voor de tekst:
- Schrijf in het Nederlands, in de jij-vorm.
- Gebruik geen lange streepjes. Gebruik een dubbele punt, een komma of twee zinnen.
- Gebruik geen HTML. Opmaak mag spaarzaam, alleen in tekstvelden: **vet**, *cursief* en ++onderstreept++.
- Links moeten met https:// beginnen. Verzin geen links: laat "url" leeg en zet "aan" op false als ik de link niet heb gegeven.
- Geef alleen het JSON-blok terug, zonder uitleg eromheen.`;

export const PROMPT_KENNIS = `Ik maak een digitale kennisquiz voor mijn klanten: een quiz met meerkeuzevragen waarbij elk antwoord goed of fout is, en aan het eind een score met een uitslagtekst. Schrijf de inhoud voor me en geef het resultaat als JSON.

Over mij en de quiz:
- Wat ik doe en voor wie: [beschrijf je bedrijf en je klanten]
- Onderwerp van de quiz: [bijvoorbeeld voeding, ondernemen, gezond bewegen]
- Aantal vragen: [een getal van 1 tot 20, meestal 5 tot 10]
- Aantal antwoorden per vraag: [2 tot 6, meestal 3 of 4]
- Mijn tone of voice: [bijvoorbeeld warm en speels, jij-vorm]
- Waar ik mensen na de quiz naartoe wil sturen: [bijvoorbeeld een gratis training, mijn aanbod]

${REGELS}
- Vraag: maximaal 300 tekens. Antwoord: maximaal 200 tekens. Uitleg: maximaal 600 tekens, en leg kort uit waarom het antwoord goed is.
- Zet bij elke vraag precies 1 antwoord op "goed": true. Wissel de plek van het goede antwoord af.

Gebruik precies deze vorm:

{
  "type": "kennis",
  "titel": "Titel van de quiz",
  "ondertitel": "Korte regel onder de titel",
  "intro": "Een paar zinnen op het startscherm",
  "vragen": [
    {
      "tekst": "De vraag",
      "uitleg": "Waarom het goede antwoord goed is",
      "antwoorden": [
        { "tekst": "Antwoord A", "goed": true },
        { "tekst": "Antwoord B", "goed": false },
        { "tekst": "Antwoord C", "goed": false }
      ]
    }
  ],
  "bereiken": [
    { "vanProcent": 0, "titel": "Uitslag bij een lage score", "tekst": "Wat je tegen deze bezoeker zegt" },
    { "vanProcent": 50, "titel": "Uitslag bij een gemiddelde score", "tekst": "..." },
    { "vanProcent": 80, "titel": "Uitslag bij een hoge score", "tekst": "..." }
  ],
  "uitslagKnop": { "aan": false, "label": "", "url": "" }
}

De eerste uitslag moet bij "vanProcent": 0 beginnen.`;

export const PROMPT_PERSOONLIJKHEID = `Ik maak een digitale persoonlijkheidsquiz voor mijn klanten: een quiz waarbij elk antwoord punten geeft aan een uitkomst (een type), en de bezoeker aan het eind te zien krijgt welk type hij of zij is. Schrijf de inhoud voor me en geef het resultaat als JSON.

Over mij en de quiz:
- Wat ik doe en voor wie: [beschrijf je bedrijf en je klanten]
- Waar gaat de quiz over: [bijvoorbeeld "Welk type ondernemer ben jij?"]
- Aantal uitkomsten (types): [een getal van 2 tot 8, meestal 3 of 4]
- Aantal vragen: [een getal van 1 tot 20, meestal 6 tot 10]
- Aantal antwoorden per vraag: [gelijk aan het aantal uitkomsten, of minder]
- Mijn tone of voice: [bijvoorbeeld warm en speels, jij-vorm]
- Waar ik mensen na de quiz naartoe wil sturen: [bijvoorbeeld een gratis training, mijn aanbod]

${REGELS}
- Vraag: maximaal 300 tekens. Antwoord: maximaal 200 tekens. Naam van een uitkomst: maximaal 80 tekens. Tekst van een uitkomst: maximaal 1000 tekens, herkenbaar en positief, met een tip.
- Geef elke uitkomst een kort "id" (bijvoorbeeld "dromer", alleen kleine letters, cijfers en streepjes).
- Elk antwoord hoort bij een uitkomst: zet in "punten" het id van die uitkomst met 1 punt, bijvoorbeeld { "dromer": 1 }. Mag een antwoord ook een beetje bij een tweede uitkomst horen, voeg die dan toe met 1 punt.
- Zorg dat elke uitkomst bij ongeveer evenveel antwoorden hoort, en wissel de volgorde van de types af.

Gebruik precies deze vorm:

{
  "type": "persoonlijkheid",
  "titel": "Titel van de quiz",
  "ondertitel": "Korte regel onder de titel",
  "intro": "Een paar zinnen op het startscherm",
  "uitkomsten": [
    { "id": "dromer", "naam": "De Dromer", "tekst": "Wat dit type zegt over de bezoeker" },
    { "id": "doener", "naam": "De Doener", "tekst": "..." }
  ],
  "vragen": [
    {
      "tekst": "De vraag",
      "antwoorden": [
        { "tekst": "Antwoord dat bij de dromer past", "punten": { "dromer": 1 } },
        { "tekst": "Antwoord dat bij de doener past", "punten": { "doener": 1 } }
      ]
    }
  ],
  "uitslagKnop": { "aan": false, "label": "", "url": "" }
}`;
