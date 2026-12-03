import { z } from 'zod';
import type { QuizConfig } from '@/lib/config';
import type { InschrijfInvoer } from '@/lib/koppeling/types';

// Bepaalt wat er naar het mailprogramma gaat. Puur rekenwerk, zonder netwerk en zonder React, zodat het los te testen is.
// Tags, lijst en velden komen ALLEEN uit de instellingen van de beheerder. Wat de browser stuurt (e-mail, voornaam, welke
// uitslag, de score) wordt gecontroleerd en nooit zonder controle doorgegeven.

/** Wat de browser stuurt als de bezoeker zich inschrijft */
export const inschrijfSchema = z.object({
  email: z.string().trim().toLowerCase().max(200).email('Vul een geldig e-mailadres in'),
  voornaam: z.string().trim().max(60).default(''),
  // De plek van de uitslag in de lijst bereiken (kennis) of uitkomsten (persoonlijkheid), of -1
  uitslagIndex: z.number().int().min(-1).max(50).default(-1),
  score: z.number().int().min(0).max(50).default(0),
  toestemming: z.literal(true, { error: 'Vink aan dat je toestemming geeft' }),
  // Een verborgen veld dat mensen niet zien: bots vullen het wel in
  hp: z.string().max(200).default(''),
});
export type InschrijfAanvraag = z.infer<typeof inschrijfSchema>;

// Besturingstekens en regeleinden horen niet in een naam of tag
const schoon = (t: string, max: number) => t.replace(/[\u0000-\u001f\u007f<>]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max);

/** De naam van de uitslag die bij deze aanvraag hoort, of een lege tekst als de index niet klopt */
export function uitslagNaam(config: Pick<QuizConfig, 'type' | 'bereiken' | 'uitkomsten'>, index: number): string {
  if (index < 0) return '';
  return config.type === 'kennis' ? config.bereiken[index]?.titel ?? '' : config.uitkomsten[index]?.naam ?? '';
}

export function bouwInvoer(config: QuizConfig, aanvraag: InschrijfAanvraag): InschrijfInvoer {
  const k = config.koppeling;
  const naam = schoon(uitslagNaam(config, aanvraag.uitslagIndex), 80);
  const totaal = config.vragen.length;
  const score = Math.min(aanvraag.score, totaal);

  const tags: string[] = [];
  const algemeen = schoon(k.tagAlgemeen, 60);
  if (algemeen) tags.push(algemeen);
  if (k.tagPerUitslag && naam) {
    const voorvoegsel = algemeen || schoon(config.titel, 60);
    tags.push(`${voorvoegsel}: ${naam}`.slice(0, 100));
  }

  const velden: { id: string; waarde: string }[] = [];
  if (k.veldUitslagId && naam) velden.push({ id: k.veldUitslagId, waarde: naam });
  // Een score bestaat alleen bij een kennisquiz
  if (k.veldScoreId && config.type === 'kennis') velden.push({ id: k.veldScoreId, waarde: `${score} van ${totaal}` });

  return {
    email: aanvraag.email,
    voornaam: k.voornaamVragen ? schoon(aanvraag.voornaam, 60) : '',
    lijstId: k.lijstId,
    tags: [...new Set(tags)],
    velden,
  };
}

/** Is de koppeling klaar voor gebruik? Zo niet: wat ontbreekt er? */
export function koppelingOntbreekt(config: Pick<QuizConfig, 'koppeling'>): string[] {
  const k = config.koppeling;
  const p: string[] = [];
  if (!k.lijstId) p.push('Kies een lijst waarop de bezoekers komen.');
  if (!k.privacyUrl) p.push('Vul de link naar je privacyverklaring in.');
  return p;
}
