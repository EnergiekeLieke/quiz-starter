import type { MailProviderId } from '@/lib/config';

// Gedeelde types en de foutklasse van de koppeling. Staat los van index.ts om een kringverwijzing met de providers te voorkomen.

export interface Keuze {
  id: string;
  naam: string;
}

export interface InschrijfInvoer {
  email: string;
  voornaam: string;
  /** Het nummer van de lijst, leeg is geen lijst */
  lijstId: string;
  tags: string[];
  /** Eigen velden in het mailprogramma: het nummer van het veld en de waarde */
  velden: { id: string; waarde: string }[];
}

export type FoutCode = 'niet-geconfigureerd' | 'ongeldige-url' | 'geweigerd' | 'onbereikbaar';

/** Een fout met een code voor de beheerder. De tekst bevat nooit een sleutel of een e-mailadres. */
export class KoppelingFout extends Error {
  constructor(public code: FoutCode, bericht: string) {
    super(bericht);
    this.name = 'KoppelingFout';
  }
}

export interface MailProvider {
  id: MailProviderId;
  naam: string;
  /** De omgevingsvariabelen die de klant in Vercel zet, voor in beheer */
  variabelen: readonly string[];
  /** Wat dit mailprogramma kan: tags en eigen velden zijn niet overal beschikbaar */
  capabilities: { tags: boolean; velden: boolean };
  /** Staan de omgevingsvariabelen er? (zegt nog niet dat ze kloppen) */
  geconfigureerd(): boolean;
  /** Controleert de verbinding. Geeft een leesbare naam van het account terug of gooit een KoppelingFout. */
  test(): Promise<{ account: string }>;
  lijsten(): Promise<Keuze[]>;
  tags(): Promise<Keuze[]>;
  velden(): Promise<Keuze[]>;
  inschrijven(invoer: InschrijfInvoer): Promise<void>;
}
