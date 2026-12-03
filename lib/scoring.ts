import type { Bereik, QuizConfig, Uitkomst, Vraag } from '@/lib/config';
import { koppelingOntbreekt } from '@/lib/koppeling/bouw';

// Puur rekenwerk, zonder React: zo is het los te testen.
// `keuzes[i]` is het nummer van het gekozen antwoord bij vraag i (in de volgorde van de instellingen), of -1 als er niets gekozen is.

export interface KennisUitslag {
  score: number;
  totaal: number;
  procent: number;
  bereik: Bereik | null;
}

export interface PersoonlijkheidUitslag {
  uitkomst: Uitkomst | null;
  /** Punten per uitkomst (zelfde volgorde als config.uitkomsten) */
  punten: number[];
}

export function isGoed(vraag: Vraag, keuze: number): boolean {
  return keuze >= 0 && Boolean(vraag.antwoorden[keuze]?.goed);
}

/** Het aantal goede antwoorden en het percentage */
export function berekenKennis(vragen: readonly Vraag[], keuzes: readonly number[]): { score: number; totaal: number; procent: number } {
  const totaal = vragen.length;
  const score = vragen.reduce((som, v, i) => som + (isGoed(v, keuzes[i] ?? -1) ? 1 : 0), 0);
  return { score, totaal, procent: totaal === 0 ? 0 : Math.round((score / totaal) * 100) };
}

/** De uitslag bij een percentage: de hoogste "vanaf percentage" die niet hoger is dan het percentage. Is er geen, dan de laagste. */
export function bereikVoor(bereiken: readonly Bereik[], procent: number): Bereik | null {
  if (bereiken.length === 0) return null;
  const gesorteerd = [...bereiken].sort((a, b) => a.vanProcent - b.vanProcent);
  let gevonden = gesorteerd[0];
  for (const b of gesorteerd) {
    if (b.vanProcent <= procent) gevonden = b;
  }
  return gevonden;
}

export function uitslagKennis(config: Pick<QuizConfig, 'vragen' | 'bereiken'>, keuzes: readonly number[]): KennisUitslag {
  const { score, totaal, procent } = berekenKennis(config.vragen, keuzes);
  return { score, totaal, procent, bereik: bereikVoor(config.bereiken, procent) };
}

/**
 * De uitkomst met de meeste punten. Bij gelijkspel wint de uitkomst die het eerst in de lijst staat.
 * Zonder punten (niets gekozen, of nergens punten voor ingesteld) is er de eerste uitkomst.
 */
export function uitslagPersoonlijkheid(config: Pick<QuizConfig, 'vragen' | 'uitkomsten'>, keuzes: readonly number[]): PersoonlijkheidUitslag {
  const { uitkomsten, vragen } = config;
  const punten = uitkomsten.map(() => 0);
  vragen.forEach((v, i) => {
    const antwoord = v.antwoorden[keuzes[i] ?? -1];
    if (!antwoord) return;
    uitkomsten.forEach((u, ui) => {
      punten[ui] += antwoord.punten[u.id] ?? 0;
    });
  });
  if (uitkomsten.length === 0) return { uitkomst: null, punten };
  let beste = 0;
  for (let i = 1; i < punten.length; i++) {
    if (punten[i] > punten[beste]) beste = i;
  }
  return { uitkomst: uitkomsten[beste], punten };
}

/** Is elk antwoord beantwoord? */
export function alleBeantwoord(keuzes: readonly number[], aantalVragen: number): boolean {
  for (let i = 0; i < aantalVragen; i++) if ((keuzes[i] ?? -1) < 0) return false;
  return true;
}

// ─── Controle voor het delen ──────────────────────────────────
/** Een knop in de controle: waar kan de beheerder het oplossen? */
export interface Aandachtspunt {
  tekst: string;
  tab: 'Algemeen' | 'Vragen' | 'Uitslag' | 'Koppeling';
}

const leeg = (t: string) => t.trim() === '';

/** Dingen die niet goed staan, zodat de quiz niet onbruikbaar online komt. Dit blokkeert het opslaan niet. */
export function controleQuiz(config: QuizConfig): Aandachtspunt[] {
  const p: Aandachtspunt[] = [];

  config.vragen.forEach((v, i) => {
    const nr = i + 1;
    const ingevuld = v.antwoorden.filter((a) => !leeg(a.tekst));
    if (ingevuld.length < 2) p.push({ tekst: `Vraag ${nr} heeft minder dan 2 ingevulde antwoorden.`, tab: 'Vragen' });
    if (v.antwoorden.some((a) => leeg(a.tekst)) && ingevuld.length >= 2) p.push({ tekst: `Vraag ${nr} heeft een leeg antwoord.`, tab: 'Vragen' });
    if (config.type === 'kennis' && !v.antwoorden.some((a) => a.goed && !leeg(a.tekst))) {
      p.push({ tekst: `Bij vraag ${nr} is geen goed antwoord gekozen.`, tab: 'Vragen' });
    }
  });

  if (config.type === 'kennis') {
    if (config.bereiken.length === 0) {
      p.push({ tekst: 'Er zijn nog geen uitslagen met een tekst. De bezoeker ziet dan alleen de score.', tab: 'Uitslag' });
    } else if (!config.bereiken.some((b) => b.vanProcent === 0)) {
      p.push({ tekst: 'Geen enkele uitslag begint bij 0%. Wie heel weinig goed heeft, krijgt dan de laagste uitslag.', tab: 'Uitslag' });
    }
  } else {
    if (config.uitkomsten.length < 2) {
      p.push({ tekst: 'Een persoonlijkheidsquiz heeft minstens 2 uitkomsten.', tab: 'Uitslag' });
    }
    // Kan een uitkomst ooit winnen? Elke uitkomst moet bij minstens een antwoord punten krijgen.
    for (const u of config.uitkomsten) {
      const heeftPunten = config.vragen.some((v) => v.antwoorden.some((a) => (a.punten[u.id] ?? 0) > 0));
      if (!heeftPunten) p.push({ tekst: `De uitkomst "${u.naam}" krijgt bij geen enkel antwoord punten, dus niemand krijgt hem.`, tab: 'Vragen' });
    }
  }
  if (config.koppeling.aan) {
    for (const tekst of koppelingOntbreekt(config)) p.push({ tekst: 'Inschrijfformulier: ' + tekst, tab: 'Koppeling' });
  }
  return p;
}
