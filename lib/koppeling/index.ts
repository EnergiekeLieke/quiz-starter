import type { MailProviderId } from '@/lib/config';
import { mailblue } from '@/lib/koppeling/mailblue';
import { KoppelingFout, type MailProvider } from '@/lib/koppeling/types';

// Koppeling met een mailprogramma. Alles hier draait alleen op de server: de sleutel van het mailprogramma staat in
// omgevingsvariabelen in Vercel en wordt nooit naar de browser gestuurd en nooit in de instellingen (Blob) bewaard.
// Een nieuw mailprogramma toevoegen: een bestand naast mailblue.ts dat `MailProvider` invult, en een regel in PROVIDERS en in MAIL_PROVIDERS (lib/config.ts).

export { KoppelingFout } from '@/lib/koppeling/types';
export type { FoutCode, InschrijfInvoer, Keuze, MailProvider } from '@/lib/koppeling/types';

const PROVIDERS: Record<MailProviderId, MailProvider> = { mailblue };

export function kiesProvider(id: MailProviderId): MailProvider {
  return PROVIDERS[id];
}

/** Uitleg bij een foutcode, voor in beheer */
export function foutUitleg(fout: unknown): string {
  if (fout instanceof KoppelingFout) {
    switch (fout.code) {
      case 'niet-geconfigureerd': return 'De sleutel en het adres van je mailprogramma staan nog niet in Vercel.';
      case 'ongeldige-url': return 'Het adres van je mailprogramma klopt niet. Het begint met https:// en eindigt op api-us1.com of activehosted.com.';
      case 'geweigerd': return 'Je mailprogramma weigert de sleutel. Controleer of je de juiste sleutel hebt gekopieerd.';
      case 'onbereikbaar': return 'Je mailprogramma is nu niet bereikbaar. Probeer het zo nog eens.';
    }
  }
  return 'Er ging iets mis bij het verbinden met je mailprogramma.';
}
