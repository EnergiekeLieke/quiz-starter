import type { QuizConfig } from '@/lib/config';

// Afmetingen van de pagina: hoe hoog wordt het geheel? De quiz toont telkens een scherm (start, een vraag of de uitslag),
// dus het iframe moet hoog genoeg zijn voor het hoogste scherm. Dat schatten we hier uit de lengte van de teksten.
// Het is een schatting, geen meting: een ander lettertype of een lange tekst kan er een paar regels naast zitten.
// Verander je de marges of lettergroottes in components/Quiz.tsx, pas dan ook de getallen hieronder aan.

export const MAX_KAARTBREEDTE = 672; // de kaart is nooit breder dan max-w-2xl
const EMBED_RAND = 16; // ingebed staat er 8 px (p-2) om de kaart heen

export interface Maat {
  breedte: number;
  hoogte: number;
}

// Hoeveel regels past deze tekst in deze breedte bij deze lettergrootte? (Een letter is gemiddeld 0,52 keer zo breed als het lettertype hoog.)
function regels(tekst: string, breedte: number, lettergrootte: number): number {
  const perRegel = Math.max(8, Math.floor(breedte / (lettergrootte * 0.52)));
  return tekst
    .split('\n')
    .reduce((som, deel) => som + Math.max(1, Math.ceil(deel.length / perRegel)), 0);
}

const regelHoogte = (n: number, lettergrootte: number, factor = 1.4) => n * lettergrootte * factor;

type Schermdata = Pick<QuizConfig, 'type' | 'titel' | 'ondertitel' | 'intro' | 'logoUrl' | 'startAfbeelding' | 'titelGrootte' | 'footer' | 'vragen' | 'uitkomsten' | 'bereiken' | 'opties' | 'uitslagKnop' | 'formulierKnop' | 'koppeling'>;

function kaartHoogte(c: Schermdata, kaartBreedte: number): number {
  const breed = kaartBreedte >= 560;
  const marge = breed ? 40 : 20; // padding links en rechts in de kaart
  const binnen = kaartBreedte - 2 * marge;
  const vert = breed ? 80 : 48; // padding boven en onder
  const logo = c.logoUrl ? (breed ? 96 : 76) : 0;
  const voet = c.footer ? regelHoogte(regels(c.footer, binnen, 13), 13) + 24 : 0;
  const titelPx = (breed ? 36 : 28) * (c.titelGrootte / 100);

  // Startscherm
  const start = vert + (c.startAfbeelding ? (breed ? 260 : 196) : c.logoUrl ? logo : 76) + regelHoogte(regels(c.titel, binnen, titelPx), titelPx, 1.2) + 12
    + (c.ondertitel ? regelHoogte(regels(c.ondertitel, binnen, 18), 18) + 12 : 0)
    + (c.intro ? regelHoogte(regels(c.intro, binnen, 16), 16, 1.5) + 12 : 0)
    + 140 + voet;

  // Een vraag, in het langste geval (met uitleg open, bij een kennisquiz met directe feedback)
  const vraagPx = breed ? 24 : 20;
  const metUitleg = c.type === 'kennis' && c.opties.directFeedback;
  const vraag = c.vragen.reduce((max, v) => {
    const antwoorden = v.antwoorden.reduce((som, a) => som + regelHoogte(regels(a.tekst, binnen - 56, 16), 16, 1.35) + 30 + 12, 0);
    const feedback = metUitleg ? 52 + (v.uitleg ? regelHoogte(regels(v.uitleg, binnen, 15), 15, 1.5) + 8 : 0) : 0;
    const h = vert + logo + (c.opties.toonVoortgang ? 40 : 0) + regelHoogte(regels(v.tekst, binnen, vraagPx), vraagPx, 1.3) + 20
      + (v.afbeelding ? 220 : 0) + antwoorden + feedback + 72 + voet;
    return Math.max(max, h);
  }, 0);

  // Uitslag: de langste uitslag, met alle knoppen
  const teksten = c.type === 'kennis' ? c.bereiken.map((b) => ({ k: b.titel, t: b.tekst, a: b.afbeelding })) : c.uitkomsten.map((u) => ({ k: u.naam, t: u.tekst, a: u.afbeelding }));
  const knoppen = [c.uitslagKnop, c.formulierKnop].filter((k) => k.aan).length + 1 + (c.opties.delen ? 1 : 0) + (c.opties.opnieuw ? 1 : 0);
  // Het inschrijfformulier: kop, eventueel voornaam, e-mail, toestemming en knop (gemeten op een telefoon, ongeveer 380 px met voornaam)
  const k = c.koppeling;
  const formulier = k.aan
    ? 130 + (k.voornaamVragen ? 80 : 0) + 80 + regelHoogte(regels(k.toestemmingTekst || 'x'.repeat(110), binnen - 56, 14), 14, 1.5)
      + (k.tekst ? regelHoogte(regels(k.tekst, binnen - 40, 14), 14, 1.5) + 8 : 0) + 70
    : 0;
  const uitslag = (teksten.length ? teksten : [{ k: '', t: '', a: '' }]).reduce((max, x) => {
    const h = vert + logo + 90 + regelHoogte(regels(x.k, binnen, 28), 28, 1.2) + 12 + (x.t ? regelHoogte(regels(x.t, binnen, 16), 16, 1.5) + 12 : 0)
      + (x.a ? 220 : 0) + formulier + knoppen * 56 + voet;
    return Math.max(max, h);
  }, 0);

  return Math.max(start, vraag, uitslag);
}

const afronden = (n: number) => Math.round(n / 10) * 10;

// Eigen achtergrondafbeelding: welke maat past bij jouw pagina? De kaart is 672 px breed op een computer en ongeveer 374 px op een telefoon.
// De afbeelding wordt bijgesneden zodat hij de kaart helemaal vult. We rekenen twee keer zo groot, zodat hij ook op een scherm met veel pixels scherp blijft.
export function achtergrondMaten(config: Schermdata): { computer: Maat; telefoon: Maat } {
  return {
    computer: { breedte: 2 * MAX_KAARTBREEDTE, hoogte: afronden(2 * kaartHoogte(config, MAX_KAARTBREEDTE)) },
    telefoon: { breedte: 780, hoogte: afronden(2 * kaartHoogte(config, 374)) },
  };
}

/**
 * Advies voor de hoogte van het iframe (in pixels), voor een iframe van ongeveer deze breedte.
 * Is het iframe te laag, dan scrolt de pagina in het iframe. Is het te hoog, dan blijft er lege ruimte onder de kaart.
 */
export function adviesIframeHoogte(config: Schermdata, breedte = 600): number {
  const w = Math.max(280, Math.min(1400, Math.round(Number.isFinite(breedte) ? breedte : 600)));
  const kaart = Math.min(w - EMBED_RAND, MAX_KAARTBREEDTE);
  const hoogte = kaartHoogte(config, kaart) + EMBED_RAND;
  // Een marge voor verschillen in lettertype (gemeten: de schatting zat op 360 px 5 px te laag), afgerond op 50
  return Math.ceil((hoogte + 60) / 50) * 50;
}


