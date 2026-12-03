'use client';

import { useCallback, useEffect, useState } from 'react';
import type { SetConfig } from '@/components/beheer/hulp';
import { INPUT, KNOP, Veld } from '@/components/beheer/velden';
import { MAIL_PROVIDER_NAMEN, MAIL_PROVIDERS, type MailProviderId, type QuizConfig } from '@/lib/config';
import { koppelingOntbreekt, uitslagNaam } from '@/lib/koppeling/bouw';
import { koppelingTeksten } from '@/lib/teksten';

interface Keuze { id: string; naam: string }
interface Status {
  naam: string;
  variabelen: string[];
  capabilities: { tags: boolean; velden: boolean };
  geconfigureerd: boolean;
  verbonden: boolean;
  account?: string;
  uitleg?: string;
  lijsten: Keuze[];
  tags: Keuze[];
  velden: Keuze[];
}

interface Props {
  config: QuizConfig;
  setConfig: SetConfig;
}

// Een keuzelijst met id's uit het mailprogramma. Staat de huidige keuze er niet (meer) tussen, dan tonen we hem toch, zodat er niets stil verdwijnt.
function Keuzelijst({ waarde, opties, leeg, onChange }: { waarde: string; opties: Keuze[]; leeg: string; onChange: (id: string) => void }) {
  const onbekend = waarde !== '' && !opties.some((o) => o.id === waarde);
  return (
    <select className={INPUT} value={waarde} onChange={(e) => onChange(e.target.value)}>
      <option value="">{leeg}</option>
      {onbekend && <option value={waarde}>{opties.length === 0 ? `Gekozen (nummer ${waarde})` : `Niet meer gevonden (nummer ${waarde})`}</option>}
      {opties.map((o) => <option key={o.id} value={o.id}>{o.naam}</option>)}
    </select>
  );
}

export default function KoppelingTab({ config, setConfig }: Props) {
  const k = config.koppeling;
  const [status, setStatus] = useState<Status | null>(null);
  const [laden, setLaden] = useState(true);
  const [fout, setFout] = useState('');

  const laad = useCallback(async () => {
    setLaden(true);
    setFout('');
    try {
      const res = await fetch(`/api/beheer/koppeling?provider=${encodeURIComponent(k.provider)}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.fout ?? 'Ophalen is niet gelukt.');
      setStatus(data);
    } catch (e) {
      setStatus(null);
      setFout(e instanceof Error ? e.message : 'Ophalen is niet gelukt.');
    }
    setLaden(false);
  }, [k.provider]);

  useEffect(() => { void laad(); }, [laad]);

  const zet = <S extends keyof QuizConfig['koppeling']>(naam: S, waarde: QuizConfig['koppeling'][S]) => setConfig((c) => ({ ...c, koppeling: { ...c.koppeling, [naam]: waarde } }));
  const kennis = config.type === 'kennis';
  const ontbreekt = koppelingOntbreekt(config);
  const teksten = koppelingTeksten(k);

  // Zo heten de tags die de bezoekers krijgen, als voorbeeld in beheer
  const voorbeeldNaam = uitslagNaam(config, 0) || (kennis ? 'Uitslag 1' : 'Uitkomst 1');
  const voorvoegsel = k.tagAlgemeen.trim() || config.titel;

  return (
    <div className="space-y-6">
      <p className="text-sm text-slate-600">
        Laat je bezoekers op de uitslag hun e-mailadres achterlaten. Het komt dan direct in je mailprogramma, met een tag per uitslag en de uitslag in een veld.
        De quiz zelf bewaart niets: het adres gaat rechtstreeks naar jouw mailprogramma, en jij bent daarvoor de verantwoordelijke.
      </p>

      <label className="flex items-start gap-3 rounded-lg border border-slate-200 bg-white p-3 text-sm">
        <input type="checkbox" checked={k.aan} onChange={(e) => zet('aan', e.target.checked)} className="mt-0.5 h-4 w-4" />
        <span>
          <strong>Toon een inschrijfformulier op de uitslag.</strong>
          <span className="mt-1 block text-xs text-slate-500">In het voorbeeld rechts zie je het formulier op de uitslag. Daar wordt niets verstuurd.</span>
        </span>
      </label>

      <section className="space-y-3 rounded-lg border border-slate-200 bg-white p-4">
        <h2 className="text-sm font-semibold">Verbinding met je mailprogramma</h2>
        <Veld label="Mailprogramma">
          <select className={INPUT} value={k.provider} onChange={(e) => zet('provider', e.target.value as MailProviderId)} disabled={MAIL_PROVIDERS.length < 2}>
            {MAIL_PROVIDERS.map((p) => <option key={p} value={p}>{MAIL_PROVIDER_NAMEN[p]}</option>)}
          </select>
        </Veld>

        {laden && <p className="text-sm text-slate-500" role="status">Verbinding controleren...</p>}
        {fout && <p className="text-sm text-red-800" role="alert">{fout}</p>}

        {status && !laden && status.verbonden && (
          <p className="rounded-lg border border-emerald-300 bg-emerald-50 p-3 text-sm text-emerald-900" role="status">
            Verbonden met {status.naam}{status.account ? ` (${status.account})` : ''}.
          </p>
        )}

        {status && !laden && !status.verbonden && (
          <div className="space-y-3 rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-950">
            <p className="font-semibold">{status.geconfigureerd ? 'De verbinding werkt nog niet' : 'Nog niet verbonden'}</p>
            {status.uitleg && <p>{status.uitleg}</p>}
            <ol className="ml-5 list-decimal space-y-1">
              <li>Open in {status.naam} je instellingen en ga naar Ontwikkelaar. Kopieer de URL en de sleutel (API-sleutel).</li>
              <li>
                Ga in Vercel naar je project, dan Settings, dan Environment Variables. Maak daar deze twee variabelen aan:{' '}
                {status.variabelen.map((v, i) => <span key={v}>{i > 0 && ' en '}<code className="rounded bg-white px-1 font-mono">{v}</code></span>)}.
              </li>
              <li>Ga naar Deployments en deploy opnieuw. Een nieuwe variabele werkt pas na een nieuwe deploy.</li>
              <li>Kom terug en klik op &quot;Test verbinding&quot;.</li>
            </ol>
            <p className="text-xs">De sleutel staat alleen in Vercel. Hij komt nooit in deze pagina, in je instellingen of in de code te staan.</p>
          </div>
        )}
        <button type="button" onClick={() => void laad()} disabled={laden} className={KNOP}>Test verbinding</button>
      </section>

      <section className="space-y-4 rounded-lg border border-slate-200 bg-white p-4">
        <h2 className="text-sm font-semibold">Wat gebeurt er met een nieuwe inschrijving?</h2>
        <Veld label="Lijst" hint={status?.verbonden ? 'Op deze lijst komen je bezoekers te staan.' : 'Je kunt een lijst kiezen zodra de verbinding werkt.'}>
          <Keuzelijst waarde={k.lijstId} opties={status?.lijsten ?? []} leeg="Kies een lijst" onChange={(id) => zet('lijstId', id)} />
        </Veld>

        {(status?.capabilities.tags ?? true) && (
          <>
            <Veld label="Tag voor iedereen (optioneel)" hint="Bijvoorbeeld de naam van je quiz. Bestaat de tag nog niet, dan maakt de quiz hem aan.">
              <input className={INPUT} value={k.tagAlgemeen} maxLength={60} list="koppeling-tags" onChange={(e) => zet('tagAlgemeen', e.target.value)} placeholder={config.titel} />
              <datalist id="koppeling-tags">{(status?.tags ?? []).map((t) => <option key={t.id} value={t.naam} />)}</datalist>
            </Veld>
            <label className="flex items-start gap-3 text-sm">
              <input type="checkbox" checked={k.tagPerUitslag} onChange={(e) => zet('tagPerUitslag', e.target.checked)} className="mt-0.5 h-4 w-4" />
              <span>
                Geef elke bezoeker ook een tag met zijn uitslag.
                <span className="mt-1 block text-xs text-slate-500">Bijvoorbeeld: <code className="font-mono">{`${voorvoegsel}: ${voorbeeldNaam}`}</code>. Zo kun je mails per uitslag sturen.</span>
              </span>
            </label>
          </>
        )}

        {(status?.capabilities.velden ?? true) && (
          <div className="grid gap-4 sm:grid-cols-2">
            <Veld label="Veld voor de uitslag (optioneel)" hint="Een eigen veld van het type tekst. De naam van de uitslag komt hierin.">
              <Keuzelijst waarde={k.veldUitslagId} opties={status?.velden ?? []} leeg="Geen veld" onChange={(id) => zet('veldUitslagId', id)} />
            </Veld>
            {kennis && (
              <Veld label="Veld voor de score (optioneel)" hint={'De score komt erin als "3 van 5". Gebruik een veld van het type tekst.'}>
                <Keuzelijst waarde={k.veldScoreId} opties={status?.velden ?? []} leeg="Geen veld" onChange={(id) => zet('veldScoreId', id)} />
              </Veld>
            )}
          </div>
        )}
      </section>

      <section className="space-y-4 rounded-lg border border-slate-200 bg-white p-4">
        <h2 className="text-sm font-semibold">Teksten bij het formulier</h2>
        <Veld label="Kop boven het formulier" hint={`Leeg betekent: "${teksten.kop}".`}>
          <input className={INPUT} value={k.kop} maxLength={80} onChange={(e) => zet('kop', e.target.value)} placeholder="Ontvang je uitslag per e-mail" />
        </Veld>
        <Veld label="Tekst onder de kop (optioneel)" hint={`${k.tekst.length} van 300 tekens`}>
          <textarea className={INPUT} rows={2} value={k.tekst} maxLength={300} onChange={(e) => zet('tekst', e.target.value)} />
        </Veld>
        <label className="flex items-start gap-3 text-sm">
          <input type="checkbox" checked={k.voornaamVragen} onChange={(e) => zet('voornaamVragen', e.target.checked)} className="mt-0.5 h-4 w-4" />
          <span>Vraag ook naar de voornaam.</span>
        </label>
        <Veld label="Tekst bij het toestemmingsvakje" hint="De bezoeker moet dit zelf aanvinken (het staat nooit vooraf aan). Schrijf er duidelijk in waarvoor hij toestemming geeft. Leeg betekent de standaardtekst hieronder.">
          <textarea className={INPUT} rows={3} value={k.toestemmingTekst} maxLength={300} onChange={(e) => zet('toestemmingTekst', e.target.value)} placeholder={teksten.toestemming} />
        </Veld>
        <Veld label="Link naar je privacyverklaring" hint="Verplicht. Moet met https:// beginnen. De bezoeker ziet hem naast het toestemmingsvakje.">
          <input className={INPUT} value={k.privacyUrl} placeholder="https://" onChange={(e) => zet('privacyUrl', e.target.value.trim())} />
        </Veld>
        <Veld label="Tekst na het inschrijven" hint={`Leeg betekent: "${teksten.bedank}".`}>
          <input className={INPUT} value={k.bedankTekst} maxLength={200} onChange={(e) => zet('bedankTekst', e.target.value)} placeholder="Gelukt! Check je mailbox." />
        </Veld>
      </section>

      {k.aan && ontbreekt.length > 0 && (
        <div role="status" className="rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900">
          <p className="font-semibold">Het formulier verschijnt pas als dit klopt:</p>
          <ul className="ml-5 list-disc">{ontbreekt.map((o) => <li key={o}>{o}</li>)}</ul>
        </div>
      )}

      <details className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm">
        <summary className="cursor-pointer font-medium">Goed om te weten</summary>
        <ul className="ml-4 mt-2 list-disc space-y-1 text-xs text-slate-600">
          <li>Een bezoeker komt direct op je lijst. Wil je dat hij eerst een bevestigingsmail krijgt (dubbele opt-in), maak dan in {status?.naam ?? 'je mailprogramma'} een automatisering die bij een nieuwe inschrijving een bevestigingsmail stuurt.</li>
          <li>Het formulier vraagt altijd om toestemming. Dat vinkje kun je niet uitzetten.</li>
          <li>Iemand die al in je mailprogramma staat, krijgt de lijst en de tags erbij. Zijn bestaande gegevens blijven staan.</li>
          <li>Zet in Vercel eventueel een regel in de Firewall om het aantal inschrijvingen per bezoeker te beperken. De quiz heeft zelf een eenvoudige beperking en een verborgen veld tegen bots.</li>
        </ul>
      </details>
    </div>
  );
}
