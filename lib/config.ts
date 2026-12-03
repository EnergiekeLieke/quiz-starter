import { z } from 'zod';
import { LETTERTYPE_ID_PATROON } from '@/lib/lettertypeBestand';

// ─── Lettertypes ──────────────────────────────────────────────
// Lato, Libre Baskerville en Poppins worden in app/layout.tsx met next/font geladen (van je eigen site, niet van Google).
// Verdana staat al op de meeste computers, daar valt het terug op een vergelijkbaar lettertype.
export const LETTERTYPES = {
  serif:       { naam: 'Klassiek (serif)',     stack: "Georgia, 'Times New Roman', serif" },
  sierlijk:    { naam: 'Sierlijk',             stack: "'Palatino Linotype', Palatino, 'Book Antiqua', serif" },
  sans:        { naam: 'Strak (sans-serif)',   stack: "system-ui, 'Segoe UI', Roboto, Arial, sans-serif" },
  rond:        { naam: 'Rond en vriendelijk',  stack: "'Trebuchet MS', 'Segoe UI', Verdana, sans-serif" },
  lato:        { naam: 'Lato',                 stack: "var(--font-lato), 'Segoe UI', Arial, sans-serif" },
  baskerville: { naam: 'Libre Baskerville',    stack: "var(--font-baskerville), Georgia, 'Times New Roman', serif" },
  poppins:     { naam: 'Poppins',              stack: "var(--font-poppins), 'Segoe UI', Arial, sans-serif" },
  verdana:     { naam: 'Verdana',              stack: "Verdana, Geneva, 'DejaVu Sans', sans-serif" },
  // Het lettertype dat de beheerder zelf uploadt (zie components/EigenLettertypeStijl.tsx). Zonder upload valt het terug op sans-serif.
  eigen:       { naam: 'Eigen lettertype 1',   stack: "'EigenLettertype', system-ui, 'Segoe UI', Arial, sans-serif" },
  eigen2:      { naam: 'Eigen lettertype 2',   stack: "'EigenLettertype2', system-ui, 'Segoe UI', Arial, sans-serif" },
} as const;

export type Lettertype = keyof typeof LETTERTYPES;
export const LETTERTYPE_SLEUTELS = ['serif', 'sierlijk', 'sans', 'rond', 'lato', 'baskerville', 'poppins', 'verdana', 'eigen', 'eigen2'] as const;

// Waar een lettertype voor kan worden ingezet. Leeg betekent: het standaard lettertype van die plek (zie `lettertypeVoor`).
export const LETTERTYPE_PLEKKEN = {
  titel:      { naam: 'Titel',                  uitleg: 'De grote titel bovenaan en de titel van de uitslag.' },
  ondertitel: { naam: 'Ondertitel',             uitleg: 'Het regeltje onder de titel en de introtekst.' },
  vraag:      { naam: 'Vragen',                 uitleg: 'De tekst van elke vraag.' },
  tekst:      { naam: 'Antwoorden en knoppen',  uitleg: 'De antwoorden, de knoppen, de uitleg en de tekst van de uitslag.' },
} as const;
export type LettertypePlek = keyof typeof LETTERTYPE_PLEKKEN;

// Grenzen van een quiz
export const MAX_VRAGEN = 20;
export const MAX_ANTWOORDEN = 6;
export const MIN_ANTWOORDEN = 2;
export const MAX_UITKOMSTEN = 8;
export const MAX_BEREIKEN = 8;

export const QUIZ_TYPES = ['kennis', 'persoonlijkheid'] as const;
export type QuizType = (typeof QUIZ_TYPES)[number];
export const QUIZ_TYPE_NAMEN: Record<QuizType, string> = {
  kennis: 'Kennisquiz (goed of fout, met een score)',
  persoonlijkheid: 'Persoonlijkheidsquiz (jouw uitslag is een type)',
};

// ─── Thema's ──────────────────────────────────────────────────
// Een thema is een startpunt: kleuren, titel en ondertitel. Daarna kun je alles nog zelf aanpassen.
// "Eigen huisstijl" is een neutrale basis om met je eigen kleuren, lettertypes, logo en achtergrond te vullen.
// Elk thema is gecontroleerd op leesbaarheid, en tekst op gekleurde vlakken wordt automatisch leesbaar gekozen (zie lib/kleur.ts).
export const THEMAS = {
  energiekelieke: {
    naam: 'Energieke Lieke',
    omschrijving: 'De huisstijl van Energieke Lieke: crème, donkergroen en terracotta',
    kleuren: { achtergrond: '#3b5633', accent: '#f4c293', licht: '#fcebdc', primair: '#3b5633', secundair: '#9e3816', tekst: '#2a3a3c' },
  },
  fris: {
    naam: 'Fris',
    omschrijving: 'Diepblauw met geel, helder en energiek',
    kleuren: { achtergrond: '#1f3a5f', accent: '#ffc94d', licht: '#f7f9fc', primair: '#2b5d94', secundair: '#d6502f', tekst: '#1d2a3a' },
  },
  zacht: {
    naam: 'Zacht',
    omschrijving: 'Warm crème met saliegroen en terracotta',
    kleuren: { achtergrond: '#f3ede2', accent: '#8a5a2b', licht: '#fffdf8', primair: '#4f7059', secundair: '#b4663a', tekst: '#2f3a33' },
  },
  donker: {
    naam: 'Donker',
    omschrijving: 'Nachtpaars met goud, stijlvol en rustig',
    kleuren: { achtergrond: '#241a3d', accent: '#e8c35a', licht: '#faf7f0', primair: '#5b3f9c', secundair: '#c4457a', tekst: '#241f33' },
  },
  speels: {
    naam: 'Speels',
    omschrijving: 'Frisse kleuren: roze, turquoise en zonnegeel',
    kleuren: { achtergrond: '#fff4d6', accent: '#b8420f', licht: '#ffffff', primair: '#1b7f7f', secundair: '#d63d77', tekst: '#2c3a3a' },
  },
  bos: {
    naam: 'Bos',
    omschrijving: 'Diepgroen met goud en warm wit',
    kleuren: { achtergrond: '#1f3320', accent: '#c9a24b', licht: '#fbf6ec', primair: '#3b5633', secundair: '#9e3816', tekst: '#2a3a2c' },
  },
  eigen: {
    naam: 'Eigen huisstijl',
    omschrijving: 'Neutrale basis: zet zelf je kleuren, lettertypes, logo en achtergrond',
    kleuren: { achtergrond: '#26324a', accent: '#e9b44c', licht: '#faf6ef', primair: '#3d5a80', secundair: '#d4553a', tekst: '#25303b' },
  },
} as const;

export type ThemaNaam = keyof typeof THEMAS;
export const THEMA_SLEUTELS = Object.keys(THEMAS) as ThemaNaam[];
export const STANDAARD_THEMA: ThemaNaam = 'energiekelieke';

type Kleurenset = { achtergrond: string; accent: string; licht: string; primair: string; secundair: string; tekst: string };

/** Staan de kleuren nog precies zoals in het thema? Zo niet, dan zijn ze aangepast. */
export function kleurenGelijkAanThema(k: Kleurenset, thema: ThemaNaam): boolean {
  const lijst = (x: Kleurenset) => [x.achtergrond, x.accent, x.licht, x.primair, x.secundair, x.tekst].map((c) => c.toLowerCase()).join();
  return lijst(k) === lijst(THEMAS[thema].kleuren);
}

// ─── Schema ───────────────────────────────────────────────────
const hex = z.string().regex(/^#[0-9a-fA-F]{6}$/, 'Gebruik een kleurcode zoals #c9a24b');

// Afbeeldingen en logo: een https-link, een pad op deze site of leeg
const afbeeldingUrl = z
  .string()
  .max(500, 'Deze link is te lang')
  .refine((v) => v === '' || /^https:\/\//i.test(v) || v.startsWith('/'), 'Gebruik een link die met https:// begint');

const knopUrl = z
  .string()
  .max(500, 'Deze link is te lang')
  .refine((v) => v === '' || /^https:\/\//i.test(v), 'Gebruik een link die met https:// begint');

const basis = THEMAS[STANDAARD_THEMA];

const kleurenSchema = z.object({
  achtergrond: hex.default(basis.kleuren.achtergrond),
  accent:      hex.default(basis.kleuren.accent),
  licht:       hex.default(basis.kleuren.licht),
  primair:     hex.default(basis.kleuren.primair),
  secundair:   hex.default(basis.kleuren.secundair),
  tekst:       hex.default(basis.kleuren.tekst),
});

const procent = (max: number, standaard: number) =>
  z.number({ error: 'Kies hoe sterk de laag over de afbeelding is' }).int('Een heel getal graag').min(0, 'Minimaal 0%').max(max, `Maximaal ${max}%`).default(standaard);

const optiesSchema = z.object({
  // Toon "Vraag 2 van 6" met een voortgangsbalk
  toonVoortgang: z.boolean().default(true),
  // De vragen komen voor elke bezoeker in een andere volgorde
  vragenDooreen: z.boolean().default(false),
  // De antwoorden bij een vraag komen in een andere volgorde
  antwoordenDooreen: z.boolean().default(false),
  // Kennisquiz: na het antwoord meteen laten zien of het goed was, met de uitleg
  directFeedback: z.boolean().default(true),
  // Een knop om terug te gaan naar de vorige vraag (niet bij directe feedback)
  terugKnop: z.boolean().default(true),
  // Kennisquiz: laat na afloop per vraag zien wat goed en fout was
  toonOverzicht: z.boolean().default(false),
  // Knop "Doe de quiz opnieuw" op de uitslag
  opnieuw: z.boolean().default(true),
  // Eigen afbeelding als achtergrond van de hele pagina. De quiz komt erover. Zolang er een is, doet de achtergrondkleur niet mee.
  // achtergrondTekst is de kleur van de titel en de tekst op de afbeelding, achtergrondLaag hoe sterk een donkere (bij lichte tekst) of lichte laag eroverheen ligt.
  achtergrondAfbeelding:       afbeeldingUrl.default(''),
  achtergrondAfbeeldingMobiel: afbeeldingUrl.default(''),
  achtergrondTekst:            z.enum(['licht', 'donker'], { error: 'Kies een van de beschikbare opties' }).default('licht'),
  achtergrondLaag:             procent(80, 30),
  // Knop "Deel met anderen" op de uitslag
  delen:       z.boolean().default(false),
  // Leeg betekent: de standaardtekst. {titel} wordt de titel van de pagina.
  delenTekst:  z.string().trim().max(200, 'De tekst bij het delen is te lang (maximaal 200 tekens)').default(''),
  // Link die gedeeld wordt. Leeg betekent: de pagina waar de bezoeker nu is.
  delenUrl:    knopUrl.default(''),
});

const knoppenSchema = z.object({
  // Waar openen de links van de knoppen op de uitslag?
  openen: z.enum(['nieuw', 'zelfde'], { error: 'Kies een van de beschikbare opties' }).default('nieuw'),
});

// Alle vaste teksten op de pagina. Leeg betekent: de standaardtekst (zie `teksten.ts`).
// {nr} en {totaal} horen bij de voortgang, {score} en {totaal} bij de score, {naam} bij de uitslag van een persoonlijkheidsquiz.
const tekstVeld = (max: number) => z.string().trim().max(max, `Deze tekst is te lang (maximaal ${max} tekens)`).default('');
const tekstenSchema = z.object({
  start:        tekstVeld(40),
  volgende:     tekstVeld(40),
  vorige:       tekstVeld(40),
  uitslag:      tekstVeld(40),
  opnieuw:      tekstVeld(40),
  voortgang:    tekstVeld(60),
  goed:         tekstVeld(80),
  fout:         tekstVeld(80),
  score:        tekstVeld(80),
  uitslagKop:   tekstVeld(60),
});

// Een knop met link. `aan` bewaart de keuze wel/geen knop, ook als de link blijft staan.
// Ontbreekt `aan` (JSON van Claude), dan staat de knop aan zodra er een link is.
const knopSchema = z
  .object({
    aan:   z.boolean().optional(),
    label: z.string().trim().max(60, 'De knoptekst is te lang (maximaal 60 tekens)').default(''),
    url:   knopUrl.default(''),
  })
  .transform((k) => ({ ...k, aan: k.aan ?? Boolean(k.url) }))
  .refine((k) => !k.aan || k.url !== '', { message: 'Vul de link in of zet de knop uit', path: ['url'] });

const GEEN_KNOP = { aan: false, label: '', url: '' };

export const antwoordSchema = z.object({
  tekst: z.string().trim().max(200, 'Het antwoord is te lang (maximaal 200 tekens)').default(''),
  // Kennisquiz: is dit het goede antwoord?
  goed: z.boolean().default(false),
  // Persoonlijkheidsquiz: hoeveel punten krijgt elke uitkomst als de bezoeker dit kiest? (sleutel is het id van de uitkomst)
  punten: z.record(z.string(), z.number({ error: 'Vul een getal in' }).int('Een heel getal graag').min(0, 'Minimaal 0').max(10, 'Maximaal 10')).default({}),
});

export const vraagSchema = z.object({
  tekst: z.string().trim().min(1, 'Vul de vraag in').max(300, 'De vraag is te lang (maximaal 300 tekens)'),
  afbeelding: afbeeldingUrl.default(''),
  // Kennisquiz: uitleg die na het antwoord verschijnt
  uitleg: z.string().max(600, 'De uitleg is te lang (maximaal 600 tekens)').default(''),
  antwoorden: z.array(antwoordSchema).min(MIN_ANTWOORDEN, `Elke vraag heeft minstens ${MIN_ANTWOORDEN} antwoorden`).max(MAX_ANTWOORDEN, `Maximaal ${MAX_ANTWOORDEN} antwoorden per vraag`),
});

// Persoonlijkheidsquiz: een mogelijke uitkomst, bijvoorbeeld "De Dromer"
export const uitkomstSchema = z.object({
  // Wordt automatisch gevuld (u1, u2, ...) als het ontbreekt. De punten van de antwoorden verwijzen hiernaar.
  id: z.string().trim().max(30).default(''),
  naam: z.string().trim().min(1, 'Geef deze uitkomst een naam').max(80, 'De naam is te lang (maximaal 80 tekens)'),
  tekst: z.string().max(1500, 'De tekst is te lang (maximaal 1500 tekens)').default(''),
  afbeelding: afbeeldingUrl.default(''),
  // Eigen knop bij deze uitkomst. Staat die uit, dan geldt de knop onder "Uitslag".
  knop: knopSchema.default(GEEN_KNOP),
});

// Kennisquiz: de uitslag vanaf een percentage goed
export const bereikSchema = z.object({
  vanProcent: z.number({ error: 'Vul een percentage in' }).int('Een heel getal graag').min(0, 'Minimaal 0%').max(100, 'Maximaal 100%'),
  titel: z.string().trim().min(1, 'Geef deze uitslag een titel').max(80, 'De titel is te lang (maximaal 80 tekens)'),
  tekst: z.string().max(1500, 'De tekst is te lang (maximaal 1500 tekens)').default(''),
  afbeelding: afbeeldingUrl.default(''),
  knop: knopSchema.default(GEEN_KNOP),
});

const lettertypeKeuze = z.enum([...LETTERTYPE_SLEUTELS, ''], { error: 'Kies een van de beschikbare opties' }).default('');
// Een geüpload lettertype: alleen de naam in de opslag, nooit het adres. Het bestand wordt via /api/lettertype uitgeleverd.
const lettertypeBestand = z.string().max(200).refine((v) => v === '' || LETTERTYPE_ID_PATROON.test(v), 'Ongeldig lettertypebestand').default('');
const eigenLettertypeSchema = z.object({
  naam: z.string().trim().max(40, 'De naam van het lettertype is te lang (maximaal 40 tekens)').default(''),
  normaal: lettertypeBestand,
  vet: lettertypeBestand,
});

const lettertypesSchema = z.object({
  titel: lettertypeKeuze,
  ondertitel: lettertypeKeuze,
  vraag: lettertypeKeuze,
  tekst: lettertypeKeuze,
});

/** Geeft uitkomsten zonder (of met een dubbel) id een nieuw, uniek id. Bestaande id's blijven staan. */
function metIds<T extends { id: string }>(uitkomsten: T[]): T[] {
  const gebruikt = new Set<string>();
  const nieuw = uitkomsten.map((u) => {
    if (u.id && !gebruikt.has(u.id)) {
      gebruikt.add(u.id);
      return { u, nodig: false };
    }
    return { u, nodig: true };
  });
  let teller = 1;
  return nieuw.map(({ u, nodig }) => {
    if (!nodig) return u;
    while (gebruikt.has(`u${teller}`)) teller++;
    const id = `u${teller}`;
    gebruikt.add(id);
    return { ...u, id };
  });
}

// Koppeling met een mailprogramma: de bezoeker laat op de uitslag zijn e-mailadres achter. De sleutel van het mailprogramma staat NIET hier,
// maar als omgevingsvariabele in Vercel (zie lib/koppeling). Hier staan alleen keuzes en teksten.
export const MAIL_PROVIDERS = ['mailblue'] as const;
export type MailProviderId = (typeof MAIL_PROVIDERS)[number];
export const MAIL_PROVIDER_NAMEN: Record<MailProviderId, string> = { mailblue: 'MailBlue (ActiveCampaign)' };

const koppelingSchema = z.object({
  aan:            z.boolean().default(false),
  provider:       z.enum(MAIL_PROVIDERS, { error: 'Kies een van de beschikbare opties' }).default('mailblue'),
  // Leeg betekent: de standaardtekst
  kop:            tekstVeld(80),
  tekst:          tekstVeld(300),
  voornaamVragen: z.boolean().default(true),
  toestemmingTekst: tekstVeld(300),
  privacyUrl:     knopUrl.default(''),
  // Het nummer van de lijst in het mailprogramma, gekozen uit een keuzelijst in beheer
  lijstId:        z.string().trim().max(40).default(''),
  // Een vaste tag voor iedereen die de quiz invult. Is er ook een tag per uitslag, dan begint die met deze tekst (of de titel van de quiz).
  tagAlgemeen:    z.string().trim().max(60, 'De tag is te lang (maximaal 60 tekens)').default(''),
  tagPerUitslag:  z.boolean().default(false),
  // Het nummer van een eigen veld in het mailprogramma voor de uitslag en voor de score
  veldUitslagId:  z.string().trim().max(20).default(''),
  veldScoreId:    z.string().trim().max(20).default(''),
  bedankTekst:    tekstVeld(200),
});

export const configSchema = z
  .object({
    type:       z.enum(QUIZ_TYPES, { error: 'Kies kennisquiz of persoonlijkheidsquiz' }).default('kennis'),
    titel:      z.string().trim().min(1, 'Geef de quiz een titel').max(80, 'De titel is te lang (maximaal 80 tekens)'),
    ondertitel: z.string().trim().max(160, 'De ondertitel is te lang (maximaal 160 tekens)').default(''),
    // De tekst op het startscherm, onder de titel
    intro:      z.string().max(600, 'De introtekst is te lang (maximaal 600 tekens)').default(''),
    footer:     z.string().trim().max(200, 'De voettekst is te lang').default(''),
    logoUrl:    afbeeldingUrl.default(''),
    // Een brede afbeelding bovenaan het startscherm (vervangt de ronde badge)
    startAfbeelding: afbeeldingUrl.default(''),
    // Grootte van de titel in procenten van de standaardgrootte
    titelGrootte: z.number({ error: 'Kies een grootte voor de titel' }).int('Een heel getal graag').min(60, 'De titel mag niet kleiner dan 60%').max(200, 'De titel mag niet groter dan 200%').default(100),
    lettertype: z.enum(LETTERTYPE_SLEUTELS, { error: 'Kies een van de beschikbare opties' }).default('sans'),
    lettertypes: lettertypesSchema.prefault({}),
    eigenLettertype: eigenLettertypeSchema.prefault({}),
    eigenLettertype2: eigenLettertypeSchema.prefault({}),
    thema:      z.enum(THEMA_SLEUTELS as [ThemaNaam, ...ThemaNaam[]], { error: 'Kies een van de beschikbare thema\'s' }).default(STANDAARD_THEMA),
    kleuren:    kleurenSchema.prefault({}),
    opties:     optiesSchema.prefault({}),
    knoppen:    knoppenSchema.prefault({}),
    teksten:    tekstenSchema.prefault({}),
    vragen:     z.array(vraagSchema).min(1, 'Een quiz heeft minstens 1 vraag').max(MAX_VRAGEN, `Maximaal ${MAX_VRAGEN} vragen`),
    // Persoonlijkheidsquiz
    uitkomsten: z.array(uitkomstSchema).max(MAX_UITKOMSTEN, `Maximaal ${MAX_UITKOMSTEN} uitkomsten`).default([]),
    // Kennisquiz
    bereiken:   z.array(bereikSchema).max(MAX_BEREIKEN, `Maximaal ${MAX_BEREIKEN} uitslagen`).default([]),
    // Knoppen onder de uitslag, voor alle uitslagen samen (een uitkomst of uitslag kan een eigen knop hebben)
    uitslagKnop: knopSchema.default(GEEN_KNOP),
    formulierKnop: knopSchema.default(GEEN_KNOP),
    koppeling:  koppelingSchema.prefault({}),
  })
  .transform((c) => ({ ...c, uitkomsten: metIds(c.uitkomsten) }));

export type QuizConfig = z.infer<typeof configSchema>;
export type Vraag = z.infer<typeof vraagSchema>;
export type Antwoord = z.infer<typeof antwoordSchema>;
export type Uitkomst = QuizConfig['uitkomsten'][number];
export type Bereik = z.infer<typeof bereikSchema>;
export type QuizKnop = QuizConfig['uitslagKnop'];
export type QuizKleuren = QuizConfig['kleuren'];

// ─── Hulpfuncties ─────────────────────────────────────────────
const VELDNAMEN: Record<string, string> = {
  type: 'soort quiz', titel: 'titel', ondertitel: 'ondertitel', intro: 'introtekst', footer: 'voettekst', logoUrl: 'logo', startAfbeelding: 'afbeelding op het startscherm', thema: 'thema',
  vragen: 'vragen', antwoorden: 'antwoorden', tekst: 'tekst', afbeelding: 'afbeelding', uitleg: 'uitleg', goed: 'goed antwoord', punten: 'punten',
  uitkomsten: 'uitkomsten', naam: 'naam', bereiken: 'uitslagen', vanProcent: 'vanaf percentage', id: 'id',
  koppeling: 'koppeling met je mailprogramma', provider: 'mailprogramma', kop: 'kop boven het formulier', voornaamVragen: 'voornaam vragen', toestemmingTekst: 'toestemmingstekst', privacyUrl: 'link naar je privacyverklaring', lijstId: 'lijst', tagAlgemeen: 'tag', tagPerUitslag: 'tag per uitslag', veldUitslagId: 'veld voor de uitslag', veldScoreId: 'veld voor de score', bedankTekst: 'bedanktekst',
  uitslagKnop: 'knop onder de uitslag', formulierKnop: 'knop naar je formulier', knop: 'knop', aan: 'aan', label: 'tekst op de knop', url: 'link',
  kleuren: 'kleuren', achtergrond: 'achtergrondkleur', accent: 'accentkleur', licht: 'lichte kleur', primair: 'primaire kleur', secundair: 'secundaire kleur',
  lettertype: 'lettertype', lettertypes: 'lettertypes', opties: 'opties', knoppen: 'knoppen', openen: 'openen',
  toonVoortgang: 'voortgang tonen', vragenDooreen: 'vragen door elkaar', antwoordenDooreen: 'antwoorden door elkaar', directFeedback: 'directe feedback',
  terugKnop: 'terugknop', toonOverzicht: 'overzicht na afloop', opnieuw: 'opnieuw doen', delen: 'knop om te delen',
  delenTekst: 'tekst bij het delen', delenUrl: 'link bij het delen',
  achtergrondAfbeelding: 'achtergrondafbeelding (computer)', achtergrondAfbeeldingMobiel: 'achtergrondafbeelding (telefoon)',
  achtergrondTekst: 'tekstkleur op de achtergrond', achtergrondLaag: 'laag over de achtergrond',
  titelGrootte: 'grootte van de titel', eigenLettertype: 'eigen lettertype 1', eigenLettertype2: 'eigen lettertype 2',
  normaal: 'gewoon lettertypebestand', vet: 'vet lettertypebestand', vraag: 'lettertype van de vragen',
  teksten: 'teksten', start: 'knoptekst starten', volgende: 'knoptekst volgende', vorige: 'knoptekst terug', uitslag: 'knoptekst uitslag',
  voortgang: 'tekst bij de voortgang', fout: 'tekst bij een fout antwoord', score: 'tekst bij de score', uitslagKop: 'kop boven de uitslag',
};

/** Het lettertype voor een plek. Is er niets gekozen, dan geldt: sans voor lopende tekst, het titel-lettertype voor de rest. */
export function lettertypeVoor(config: Pick<QuizConfig, 'lettertype' | 'lettertypes'>, plek: LettertypePlek): Lettertype {
  const keuze = config.lettertypes[plek];
  if (keuze !== '') return keuze;
  return plek === 'ondertitel' || plek === 'tekst' ? 'sans' : config.lettertype;
}

function padNaarTekst(pad: PropertyKey[]): string {
  const naam = (p: PropertyKey) => VELDNAMEN[String(p)] ?? String(p);
  const delen: string[] = [];
  for (let i = 0; i < pad.length; i++) {
    const p = pad[i];
    const volgende = pad[i + 1];
    if (typeof p === 'string' && typeof volgende === 'number') {
      const enkelvoud = p === 'vragen' ? 'Vraag' : p === 'antwoorden' ? 'antwoord' : p === 'uitkomsten' ? 'Uitkomst' : p === 'bereiken' ? 'Uitslag' : naam(p);
      delen.push(`${enkelvoud} ${volgende + 1}`);
      i++;
    } else {
      delen.push(naam(p));
    }
  }
  return delen.join(', ') || 'Instellingen';
}

export function foutenNaarRegels(error: z.ZodError): string[] {
  return error.issues.map((i) => `${padNaarTekst(i.path)}: ${i.message}`);
}

/** Valideert willekeurige invoer (bijv. geplakte JSON) en geeft een nette config of Nederlandse foutregels terug. */
export function leesConfig(invoer: unknown): { ok: true; config: QuizConfig } | { ok: false; fouten: string[] } {
  const uitkomst = configSchema.safeParse(invoer);
  if (uitkomst.success) return { ok: true, config: uitkomst.data };
  return { ok: false, fouten: foutenNaarRegels(uitkomst.error) };
}

/** Een nieuw, leeg antwoord */
export const NIEUW_ANTWOORD: Antwoord = { tekst: '', goed: false, punten: {} };

/** Een nieuwe, lege vraag met twee antwoorden */
export function nieuweVraag(): Vraag {
  return { tekst: 'Nieuwe vraag', afbeelding: '', uitleg: '', antwoorden: [{ ...NIEUW_ANTWOORD, goed: true }, { ...NIEUW_ANTWOORD }] };
}

/** Het eerstvolgende vrije id voor een uitkomst */
export function nieuwUitkomstId(uitkomsten: readonly { id: string }[]): string {
  const gebruikt = new Set(uitkomsten.map((u) => u.id));
  let n = 1;
  while (gebruikt.has(`u${n}`)) n++;
  return `u${n}`;
}
