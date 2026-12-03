import type { QuizConfig } from '@/lib/config';

// De vaste teksten op de pagina. Heeft de beheerder een eigen tekst ingevuld (config.teksten), dan gaat die voor.
// In een eigen tekst worden {nr} en {totaal} (voortgang), {score} en {totaal} (score) en {naam} (uitkomst) ingevuld.

export type Teksten = {
  start: string; volgende: string; vorige: string; uitslag: string; opnieuw: string;
  voortgang: string; goed: string; fout: string; score: string; uitslagKop: string;
};

export function standaardTeksten(type: QuizConfig['type']): Teksten {
  return {
    start: 'Start de quiz',
    volgende: 'Volgende',
    vorige: 'Terug',
    uitslag: 'Bekijk je uitslag',
    opnieuw: 'Doe de quiz opnieuw',
    voortgang: 'Vraag {nr} van {totaal}',
    goed: 'Goed!',
    fout: 'Helaas, niet goed.',
    score: '{score} van de {totaal} goed',
    uitslagKop: type === 'kennis' ? 'Jouw score' : 'Jouw uitslag',
  };
}

/** De teksten van de pagina: eigen tekst als die is ingevuld, anders de standaardtekst */
export function tekstenVoor(config: Pick<QuizConfig, 'type' | 'teksten'>): Teksten {
  const standaard = standaardTeksten(config.type);
  const eigen = config.teksten;
  return Object.fromEntries(
    (Object.keys(standaard) as (keyof Teksten)[]).map((sleutel) => [sleutel, eigen[sleutel] || standaard[sleutel]]),
  ) as Teksten;
}

/** Vult {nr}, {totaal}, {score} en {naam} in */
export function vulIn(sjabloon: string, waarden: { nr?: number; totaal?: number; score?: number; naam?: string }): string {
  return sjabloon
    .replace(/\{nr\}/gi, () => String(waarden.nr ?? ''))
    .replace(/\{totaal\}/gi, () => String(waarden.totaal ?? ''))
    .replace(/\{score\}/gi, () => String(waarden.score ?? ''))
    .replace(/\{naam\}/gi, () => waarden.naam ?? '');
}

/** De teksten van het inschrijfformulier op de uitslag: eigen tekst als die is ingevuld, anders de standaardtekst */
export function koppelingTeksten(k: Pick<QuizConfig['koppeling'], 'kop' | 'tekst' | 'toestemmingTekst' | 'bedankTekst'>) {
  return {
    kop: k.kop || 'Ontvang je uitslag per e-mail',
    tekst: k.tekst,
    toestemming: k.toestemmingTekst || 'Ja, ik wil mijn uitslag en af en toe tips per e-mail ontvangen. Ik kan me altijd weer uitschrijven.',
    bedank: k.bedankTekst || 'Gelukt! Check je mailbox.',
  };
}
