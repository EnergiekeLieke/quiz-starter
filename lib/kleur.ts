import { LETTERTYPES, lettertypeVoor, type QuizConfig } from '@/lib/config';

function hexNaarRgb(hex: string): [number, number, number] {
  const h = hex.replace('#', '');
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
}

function luminantie(hex: string): number {
  const [r, g, b] = hexNaarRgb(hex).map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrast(a: string, b: string): number {
  const la = luminantie(a);
  const lb = luminantie(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

/** Kiest uit de kandidaten de kleur die het best leesbaar is op de achtergrond. */
export function leesbaar(achtergrond: string, kandidaten: string[]): string {
  return kandidaten.reduce((beste, k) => (contrast(achtergrond, k) > contrast(achtergrond, beste) ? k : beste));
}

const rgb = (hex: string) => hexNaarRgb(hex).join(' ');

/** Mengt twee kleuren (aandeel 0 tot 1 van de tweede) en geeft een kant-en-klare CSS-kleur terug. */
export function meng(a: string, b: string, aandeel: number): string {
  const [ar, ag, ab] = hexNaarRgb(a);
  const [br, bg, bb] = hexNaarRgb(b);
  const m = (x: number, y: number) => Math.round(x + (y - x) * aandeel);
  return `rgb(${m(ar, br)} ${m(ag, bg)} ${m(ab, bb)})`;
}

// Een adres in een CSS-url(): aanhalingstekens en schuine strepen achterstevoren kunnen de url niet uit zijn vak laten breken
function cssUrl(adres: string): string {
  return `url("${adres.replace(/["\\\n\r]/g, (c) => encodeURIComponent(c))}")`;
}

// Een link telt pas als hij geldig is: tijdens het typen van een link (bijvoorbeeld 'h' of 'http:/') gebruiken we hem nog niet
export const isGeldigeAfbeeldingUrl = (v: string): boolean => /^https:\/\//i.test(v) || v.startsWith('/');

/** Heeft de pagina een eigen achtergrondafbeelding? Dan vervangt die de achtergrondkleur. */
export function heeftAchtergrondAfbeelding(opties: QuizConfig['opties']): boolean {
  return isGeldigeAfbeeldingUrl(opties.achtergrondAfbeelding) || isGeldigeAfbeeldingUrl(opties.achtergrondAfbeeldingMobiel);
}

function achtergrondVariabelen(config: QuizConfig): Record<string, string> {
  const { achtergrondAfbeelding: pc, achtergrondAfbeeldingMobiel: mob, achtergrondTekst, achtergrondLaag } = config.opties;
  if (!heeftAchtergrondAfbeelding(config.opties)) return {};
  return {
    ...(isGeldigeAfbeeldingUrl(pc) ? { '--quiz-bg-pc': cssUrl(pc) } : {}),
    ...(isGeldigeAfbeeldingUrl(mob) ? { '--quiz-bg-mob': cssUrl(mob) } : {}),
    '--quiz-laag-kleur': achtergrondTekst === 'donker' ? '255 255 255' : '0 0 0',
    '--quiz-laag': String(achtergrondLaag / 100),
  };
}

/** CSS-variabelen die de pagina gebruikt (zie tailwind.config.ts en globals.css). */
export function cssVariabelen(config: QuizConfig): Record<string, string> {
  const k = config.kleuren;
  const metAfbeelding = heeftAchtergrondAfbeelding(config.opties);
  // Met een eigen achtergrondafbeelding bepaalt de keuze licht of donker de tekstkleuren, want de kleur van de kaart zie je dan niet meer
  const lichteAchtergrond = metAfbeelding ? config.opties.achtergrondTekst === 'donker' : luminantie(k.achtergrond) > 0.5;
  return {
    ...achtergrondVariabelen(config),
    // Met een afbeelding is dit de kleur terwijl de afbeelding laadt (of niet laadt): passend bij de gekozen tekstkleur, anders is de tekst niet te lezen
    '--quiz-nacht': rgb(metAfbeelding && config.opties.achtergrondTekst === 'donker' ? k.licht : k.achtergrond),
    '--quiz-goud': rgb(k.accent),
    '--quiz-goud-donker': meng(k.accent, '#000000', lichteAchtergrond ? 0.4 : 0.25),
    '--quiz-goud-licht': lichteAchtergrond ? meng(k.accent, '#000000', 0.12) : meng(k.accent, '#ffffff', 0.45),
    '--quiz-licht': rgb(k.licht),
    '--quiz-primair': rgb(k.primair),
    '--quiz-secundair': rgb(k.secundair),
    '--quiz-inkt': rgb(k.tekst),
    '--quiz-opach': metAfbeelding ? rgb(config.opties.achtergrondTekst === 'donker' ? k.tekst : k.licht) : rgb(leesbaar(k.achtergrond, [k.licht, k.tekst])),
    '--quiz-oppri': rgb(leesbaar(k.primair, [k.licht, k.tekst])),
    '--quiz-opsec': rgb(leesbaar(k.secundair, [k.licht, k.tekst])),
    '--quiz-titel-schaal': String(config.titelGrootte / 100),
    '--quiz-font-titel': LETTERTYPES[lettertypeVoor(config, 'titel')].stack,
    '--quiz-font-onder': LETTERTYPES[lettertypeVoor(config, 'ondertitel')].stack,
    '--quiz-font-vraag': LETTERTYPES[lettertypeVoor(config, 'vraag')].stack,
    '--quiz-font-antwoord': LETTERTYPES[lettertypeVoor(config, 'tekst')].stack,
    '--quiz-font-tekst': LETTERTYPES[lettertypeVoor(config, 'tekst')].stack,
  };
}
