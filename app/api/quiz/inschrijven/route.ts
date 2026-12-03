import { laadConfig } from '@/lib/configLaden';
import { kiesProvider, KoppelingFout } from '@/lib/koppeling';
import { bouwInvoer, inschrijfSchema, koppelingOntbreekt } from '@/lib/koppeling/bouw';

// De bezoeker laat op de uitslag zijn e-mailadres achter. Wat er naar het mailprogramma gaat, bepaalt de server uit de instellingen
// (lib/koppeling/bouw.ts). E-mailadressen worden niet gelogd en nergens bewaard door de quiz zelf.

export const dynamic = 'force-dynamic';
// Een inschrijving doet meerdere aanroepen naar het mailprogramma (elk met een tijdslimiet van 5 seconden)
export const maxDuration = 30;

// Beperking per IP, in het geheugen van deze server. Het is een eerste hindernis en geen garantie: elke instantie telt zelf.
const VENSTER_MS = 10 * 60 * 1000;
const MAX_PER_VENSTER = 6;
const pogingen = new Map<string, number[]>();

function teVaak(ip: string): boolean {
  const nu = Date.now();
  const recent = (pogingen.get(ip) ?? []).filter((t) => nu - t < VENSTER_MS);
  recent.push(nu);
  pogingen.set(ip, recent);
  // Oude adressen opruimen, zodat het geheugen niet blijft groeien
  if (pogingen.size > 5000) {
    for (const [sleutel, tijden] of pogingen) if (tijden.every((t) => nu - t >= VENSTER_MS)) pogingen.delete(sleutel);
  }
  return recent.length > MAX_PER_VENSTER;
}

const fout = (bericht: string, status: number) => Response.json({ fout: bericht }, { status });

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const uitkomst = inschrijfSchema.safeParse(body);
  if (!uitkomst.success) return fout(uitkomst.error.issues[0]?.message ?? 'Controleer je gegevens.', 400);
  const aanvraag = uitkomst.data;

  // Een bot vult het verborgen veld in: doe alsof het gelukt is, maar doe niets
  if (aanvraag.hp) return Response.json({ ok: true });

  const config = await laadConfig();
  if (!config.koppeling.aan) return fout('Inschrijven kan hier niet.', 404);
  if (koppelingOntbreekt(config).length > 0) return fout('Inschrijven is nog niet ingesteld.', 503);

  const ip = (req.headers.get('x-forwarded-for') ?? '').split(',')[0].trim() || 'onbekend';
  if (teVaak(ip)) return fout('Je hebt het net al een paar keer geprobeerd. Probeer het over een kwartiertje nog eens.', 429);

  const provider = kiesProvider(config.koppeling.provider);
  if (!provider.geconfigureerd()) return fout('Inschrijven is nog niet ingesteld.', 503);

  try {
    await provider.inschrijven(bouwInvoer(config, aanvraag));
  } catch (e) {
    // Alleen de foutcode: nooit het e-mailadres of de sleutel
    console.error('Inschrijven mislukt:', e instanceof KoppelingFout ? e.code : 'onbekend');
    return fout('Het inschrijven is niet gelukt. Probeer het zo nog eens.', 502);
  }
  return Response.json({ ok: true });
}
