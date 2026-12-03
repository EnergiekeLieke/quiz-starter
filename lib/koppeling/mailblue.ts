import { KoppelingFout, type InschrijfInvoer, type Keuze, type MailProvider } from '@/lib/koppeling/types';

// MailBlue is ActiveCampaign onder een andere naam: dezelfde API (v3). Zelfde variabelen en aanpak als de website van Energieke Lieke
// (app/api/mailblue-tags). De klant zet deze twee variabelen in Vercel:
//   MAILBLUE_API_URL  bijvoorbeeld https://jouwnaam.api-us1.com
//   MAILBLUE_API_KEY  de API-sleutel uit MailBlue (Instellingen, Ontwikkelaar)

const TIJDSLIMIET_MS = 5000;
// Alleen deze hosts: anders kan een verkeerde variabele de server naar een willekeurig adres laten bellen
const TOEGESTANE_HOSTS = ['api-us1.com', 'activehosted.com'];

export interface MailblueInstellingen {
  url: string | undefined;
  sleutel: string | undefined;
  fetchFn?: typeof fetch;
}

/** Het basisadres, of null als het geen geldig https-adres van een toegestane host is */
export function schoonApiUrl(url: string | undefined): string | null {
  if (!url) return null;
  try {
    const u = new URL(url.trim());
    if (u.protocol !== 'https:') return null;
    const host = u.hostname.toLowerCase();
    if (!TOEGESTANE_HOSTS.some((h) => host === h || host.endsWith(`.${h}`))) return null;
    return u.origin;
  } catch {
    return null;
  }
}

interface Antwoord<T = unknown> {
  status: number;
  data: T;
}

export function maakMailblue(lees: () => MailblueInstellingen): MailProvider {
  async function ac<T = Record<string, unknown>>(pad: string, init?: RequestInit, toegestaan: number[] = []): Promise<Antwoord<T>> {
    const { url, sleutel, fetchFn = fetch } = lees();
    if (!url || !sleutel) throw new KoppelingFout('niet-geconfigureerd', 'Geen adres of sleutel');
    const basis = schoonApiUrl(url);
    if (!basis) throw new KoppelingFout('ongeldige-url', 'Ongeldig adres');
    let res: Response;
    try {
      res = await fetchFn(`${basis}/api/3${pad}`, {
        ...init,
        headers: { 'Api-Token': sleutel, 'Content-Type': 'application/json', ...init?.headers },
        signal: AbortSignal.timeout(TIJDSLIMIET_MS),
        cache: 'no-store',
      });
    } catch {
      throw new KoppelingFout('onbereikbaar', 'Geen verbinding');
    }
    if (res.status === 401 || res.status === 403) throw new KoppelingFout('geweigerd', 'Sleutel geweigerd');
    if (!res.ok && !toegestaan.includes(res.status)) throw new KoppelingFout('onbereikbaar', `Status ${res.status}`);
    const data = (await res.json().catch(() => ({}))) as T;
    return { status: res.status, data };
  }

  const post = (pad: string, body: unknown, toegestaan: number[] = []) => ac(pad, { method: 'POST', body: JSON.stringify(body) }, toegestaan);

  async function vindOfMaakTag(naam: string): Promise<string> {
    const { data } = await ac<{ tags?: { id: string; tag: string }[] }>(`/tags?search=${encodeURIComponent(naam)}&limit=100`);
    const gevonden = data.tags?.find((t) => t.tag === naam);
    if (gevonden) return gevonden.id;
    // Maken twee bezoekers tegelijk dezelfde nieuwe tag aan, dan wint de een en krijgt de ander een 422: dan zoeken we de tag opnieuw
    const { data: nieuw } = await post('/tags', { tag: { tag: naam, tagType: 'contact', description: 'Aangemaakt door de quiz' } }, [422]) as Antwoord<{ tag?: { id: string } }>;
    if (nieuw.tag?.id) return nieuw.tag.id;
    const { data: opnieuw } = await ac<{ tags?: { id: string; tag: string }[] }>(`/tags?search=${encodeURIComponent(naam)}&limit=100`);
    const alAangemaakt = opnieuw.tags?.find((t) => t.tag === naam);
    if (!alAangemaakt) throw new KoppelingFout('onbereikbaar', 'Tag niet gevonden');
    return alAangemaakt.id;
  }

  return {
    id: 'mailblue',
    naam: 'MailBlue (ActiveCampaign)',
    variabelen: ['MAILBLUE_API_URL', 'MAILBLUE_API_KEY'],
    capabilities: { tags: true, velden: true },

    geconfigureerd() {
      const { url, sleutel } = lees();
      return Boolean(url && sleutel);
    },

    async test() {
      await ac('/lists?limit=1');
      return { account: new URL(schoonApiUrl(lees().url) ?? 'https://onbekend').hostname };
    },

    async lijsten(): Promise<Keuze[]> {
      const { data } = await ac<{ lists?: { id: string; name: string }[] }>('/lists?limit=100');
      return (data.lists ?? []).map((l) => ({ id: String(l.id), naam: l.name }));
    },

    async tags(): Promise<Keuze[]> {
      const { data } = await ac<{ tags?: { id: string; tag: string }[] }>('/tags?limit=100');
      return (data.tags ?? []).map((t) => ({ id: String(t.id), naam: t.tag }));
    },

    async velden(): Promise<Keuze[]> {
      const { data } = await ac<{ fields?: { id: string; title: string }[] }>('/fields?limit=100');
      return (data.fields ?? []).map((f) => ({ id: String(f.id), naam: f.title }));
    },

    async inschrijven(i: InschrijfInvoer) {
      // Maakt het contact aan of werkt het bij, met de eigen velden in dezelfde aanroep. Een lege voornaam wissen we niet.
      const contactBody: Record<string, unknown> = { email: i.email };
      if (i.voornaam) contactBody.firstName = i.voornaam;
      if (i.velden.length > 0) contactBody.fieldValues = i.velden.map((v) => ({ field: v.id, value: v.waarde }));
      const { data } = await post('/contact/sync', { contact: contactBody }) as Antwoord<{ contact: { id: string } }>;
      const contactId = data.contact.id;

      if (i.lijstId) {
        // status 1 is "ingeschreven". Bewust geen uitzondering voor een 422: een verkeerd lijstnummer geeft ook een 422,
        // en dan moet de bezoeker een foutmelding zien in plaats van stil nergens op te staan.
        await post('/contactLists', { contactList: { list: i.lijstId, contact: contactId, status: 1 } });
      }

      // Verschillende tags tegelijk: dat scheelt wachttijd, en de bezoeker zit niet langer te wachten dan nodig
      await Promise.all(i.tags.map(async (naam) => {
        const tagId = await vindOfMaakTag(naam);
        // Staat de tag al bij dit contact, dan geeft het mailprogramma een 422: dat is goed
        await post('/contactTags', { contactTag: { contact: contactId, tag: tagId } }, [422]);
      }));
    },
  };
}

/** De MailBlue van deze server: leest de omgevingsvariabelen bij elk gebruik, zodat een nieuwe waarde direct meetelt */
export const mailblue: MailProvider = maakMailblue(() => ({ url: process.env.MAILBLUE_API_URL, sleutel: process.env.MAILBLUE_API_KEY }));
