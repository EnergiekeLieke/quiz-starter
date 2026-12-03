import { isIngelogd } from '@/lib/beheerAuth';
import { MAIL_PROVIDERS, type MailProviderId } from '@/lib/config';
import { foutUitleg, kiesProvider, KoppelingFout } from '@/lib/koppeling';

// Voor de beheerpagina: is de koppeling ingesteld, werkt de verbinding, en welke lijsten, tags en velden zijn er om uit te kiezen?
// De sleutel verlaat de server nooit: alleen namen en nummers gaan terug.

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  if (!(await isIngelogd())) return Response.json({ fout: 'Je bent niet ingelogd. Ververs de pagina en log opnieuw in.' }, { status: 401 });

  const gevraagd = new URL(req.url).searchParams.get('provider') ?? '';
  const id = (MAIL_PROVIDERS as readonly string[]).includes(gevraagd) ? (gevraagd as MailProviderId) : MAIL_PROVIDERS[0];
  const provider = kiesProvider(id);

  const basis = { provider: id, naam: provider.naam, variabelen: provider.variabelen, capabilities: provider.capabilities, geconfigureerd: provider.geconfigureerd() };
  if (!basis.geconfigureerd) return Response.json({ ...basis, verbonden: false, uitleg: foutUitleg(new KoppelingFout('niet-geconfigureerd', 'Geen sleutel')), lijsten: [], tags: [], velden: [] });

  try {
    const { account } = await provider.test();
    const [lijsten, tags, velden] = await Promise.all([
      provider.lijsten(),
      provider.capabilities.tags ? provider.tags() : [],
      provider.capabilities.velden ? provider.velden() : [],
    ]);
    return Response.json({ ...basis, verbonden: true, account, lijsten, tags, velden });
  } catch (e) {
    return Response.json({ ...basis, verbonden: false, uitleg: foutUitleg(e), lijsten: [], tags: [], velden: [] });
  }
}
