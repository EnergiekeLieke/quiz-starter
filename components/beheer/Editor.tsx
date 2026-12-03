'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import AlgemeenTab from '@/components/beheer/AlgemeenTab';
import DelenTab from '@/components/beheer/DelenTab';
import KoppelingTab from '@/components/beheer/KoppelingTab';
import { isObject } from '@/components/beheer/hulp';
import UiterlijkTab from '@/components/beheer/UiterlijkTab';
import UitslagTab from '@/components/beheer/UitslagTab';
import UpdatesTab from '@/components/beheer/UpdatesTab';
import VragenTab from '@/components/beheer/VragenTab';
import { INPUT, KNOP, KNOP_PRIMAIR, Veld, type Bericht } from '@/components/beheer/velden';
import EigenLettertypeStijl from '@/components/EigenLettertypeStijl';
import { BERICHT_CONFIG, BERICHT_KLAAR, BERICHT_MARKEER } from '@/components/QuizPagina';
import kennisVoorbeeld from '@/config/quiz.json';
import persoonlijkheidVoorbeeld from '@/config/voorbeeld-persoonlijkheid.json';
import { leesConfig, type QuizConfig, type QuizType } from '@/lib/config';
import type { OpslagModus } from '@/lib/opslag';
import { PROMPT_KENNIS, PROMPT_PERSOONLIJKHEID } from '@/lib/promptTeksten';
import { controleQuiz } from '@/lib/scoring';
import type { VersieInfo } from '@/lib/versie';

const TABS = ['Algemeen', 'Vragen', 'Uitslag', 'Koppeling', 'Uiterlijk', 'Delen', 'Importeren', 'Updates'] as const;
type Tab = (typeof TABS)[number];

// Geplakte JSON (bijvoorbeeld van Claude) mag onvolledig zijn: wat ontbreekt blijft zoals het nu is.
function voegSamen(huidig: QuizConfig, ingevoerd: Record<string, unknown>): unknown {
  return {
    ...huidig,
    ...ingevoerd,
    kleuren: { ...huidig.kleuren, ...(isObject(ingevoerd.kleuren) ? ingevoerd.kleuren : {}) },
    opties: { ...huidig.opties, ...(isObject(ingevoerd.opties) ? ingevoerd.opties : {}) },
    knoppen: { ...huidig.knoppen, ...(isObject(ingevoerd.knoppen) ? ingevoerd.knoppen : {}) },
    teksten: { ...huidig.teksten, ...(isObject(ingevoerd.teksten) ? ingevoerd.teksten : {}) },
  };
}

// De twee voorbeeldquizzen, als geldige instellingen
function voorbeeld(type: QuizType): QuizConfig {
  const uitkomst = leesConfig(type === 'kennis' ? kennisVoorbeeld : persoonlijkheidVoorbeeld);
  if (!uitkomst.ok) throw new Error('Het voorbeeld is ongeldig');
  return uitkomst.config;
}

// Is dit nog een van de voorbeeldquizzen, zonder eigen wijzigingen in de vragen?
function isVoorbeeld(c: QuizConfig): boolean {
  return (['kennis', 'persoonlijkheid'] as const).some((t) => {
    const v = voorbeeld(t);
    return c.titel === v.titel && c.vragen.length === v.vragen.length && c.vragen[0]?.tekst === v.vragen[0]?.tekst;
  });
}

function UitlogVenster({ fouten, bezig, opOpslaan, opZonderOpslaan, opTerug }: { fouten: string[]; bezig: boolean; opOpslaan: () => void; opZonderOpslaan: () => void; opTerug: () => void }) {
  const eerste = useRef<HTMLButtonElement>(null);
  useEffect(() => { eerste.current?.focus(); }, []);
  const kanOpslaan = fouten.length === 0;
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
      onClick={opTerug}
      onKeyDown={(e) => { if (e.key === 'Escape') opTerug(); }}
    >
      <div role="dialog" aria-modal="true" aria-labelledby="uitlog-titel" onClick={(e) => e.stopPropagation()} className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
        <h2 id="uitlog-titel" className="text-lg font-bold">{kanOpslaan ? 'Je hebt nog niet opgeslagen' : 'Eerst dit oplossen'}</h2>
        {kanOpslaan ? (
          <p className="mt-2 text-sm text-slate-700">Als je nu uitlogt, gaan je wijzigingen verloren. Wil je ze eerst opslaan?</p>
        ) : (
          <>
            <p className="mt-2 text-sm text-slate-700">Je wijzigingen kunnen nog niet worden opgeslagen. Dit moet eerst nog aangepast worden:</p>
            <ul className="ml-5 mt-2 list-disc text-sm text-red-800">{fouten.slice(0, 6).map((f) => <li key={f}>{f}</li>)}</ul>
          </>
        )}
        <div className="mt-5 flex flex-wrap justify-end gap-2">
          <button type="button" onClick={opZonderOpslaan} className={KNOP}>Uitloggen zonder opslaan</button>
          {kanOpslaan ? (
            <>
              <button type="button" onClick={opTerug} className={KNOP}>Terug</button>
              <button ref={eerste} type="button" onClick={opOpslaan} disabled={bezig} className={KNOP_PRIMAIR}>{bezig ? 'Opslaan...' : 'Opslaan en uitloggen'}</button>
            </>
          ) : (
            <button ref={eerste} type="button" onClick={opTerug} className={KNOP_PRIMAIR}>Terug en oplossen</button>
          )}
        </div>
      </div>
    </div>
  );
}

export default function Editor({ beginConfig, modus, versie: beginVersie }: { beginConfig: QuizConfig; modus: OpslagModus; versie: VersieInfo }) {
  // De versie-informatie komt bij het openen van de pagina mee, en wordt bijgewerkt met de knop Zoek naar updates
  const [versie, setVersie] = useState(beginVersie);
  const router = useRouter();
  const [config, setConfig] = useState(beginConfig);
  const [opgeslagen, setOpgeslagen] = useState(() => JSON.stringify(beginConfig));
  const [tab, setTab] = useState<Tab>('Algemeen');
  const [bezig, setBezig] = useState(false);
  const [uitlogVraag, setUitlogVraag] = useState(false);
  const [bericht, setBericht] = useState<Bericht>(null);
  // Met "Opnieuw beginnen" in het voorbeeld laden we het voorbeeld opnieuw, zodat de quiz weer bij het begin staat
  const [previewTeller, setPreviewTeller] = useState(0);
  const [previewEmbed, setPreviewEmbed] = useState(false);
  const [jsonTekst, setJsonTekst] = useState('');
  const [importBericht, setImportBericht] = useState<Bericht>(null);
  const frame = useRef<HTMLIFrameElement>(null);

  const controle = useMemo(() => leesConfig(config), [config]);
  const gewijzigd = JSON.stringify(config) !== opgeslagen;
  const aandachtspunten = useMemo(() => controleQuiz(config), [config]);
  const voorbeeldActief = useMemo(() => isVoorbeeld(config), [config]);

  // Voorbeeld: de iframe laadt /?preview=1 en krijgt de instellingen live via postMessage
  const previewSrc = `/?preview=1${previewEmbed ? '&embed=true' : ''}`;

  useEffect(() => {
    const stuur = () => frame.current?.contentWindow?.postMessage({ type: BERICHT_CONFIG, config }, window.location.origin);
    const timer = setTimeout(stuur, 120);
    const opKlaar = (e: MessageEvent) => {
      if (e.origin === window.location.origin && e.data?.type === BERICHT_KLAAR) stuur();
    };
    window.addEventListener('message', opKlaar);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('message', opKlaar);
    };
  }, [config, previewSrc, previewTeller]);

  useEffect(() => {
    if (!gewijzigd) return;
    const waarschuw = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener('beforeunload', waarschuw);
    return () => window.removeEventListener('beforeunload', waarschuw);
  }, [gewijzigd]);

  // Laat in het voorbeeld de onderdelen met deze kleur oplichten (of niets, bij null)
  function markeerKleur(kleur: string | null) {
    frame.current?.contentWindow?.postMessage({ type: BERICHT_MARKEER, kleur }, window.location.origin);
  }

  // Wisselen tussen kennisquiz en persoonlijkheidsquiz. Is het nog het voorbeeld, dan krijg je het voorbeeld van het andere soort
  // (je kleuren, lettertypes, logo en opties blijven). Anders blijven je vragen staan en maken we de ontbrekende uitslagen alvast aan.
  function kiesType(type: QuizType) {
    if (config.type === type) return;
    if (isVoorbeeld(config)) {
      const nieuw = voorbeeld(type);
      setConfig({
        ...nieuw,
        thema: config.thema, kleuren: config.kleuren, lettertype: config.lettertype, lettertypes: config.lettertypes,
        eigenLettertype: config.eigenLettertype, eigenLettertype2: config.eigenLettertype2, logoUrl: config.logoUrl, startAfbeelding: config.startAfbeelding, titelGrootte: config.titelGrootte,
        opties: config.opties, knoppen: config.knoppen, koppeling: config.koppeling,
      });
      setBericht({ soort: 'ok', regels: [`Je quiz is nu een ${type === 'kennis' ? 'kennisquiz' : 'persoonlijkheidsquiz'}, met een voorbeeld om aan te passen.`] });
      setPreviewTeller((t) => t + 1);
      return;
    }
    setConfig((c) => ({
      ...c,
      type,
      uitkomsten: type === 'persoonlijkheid' && c.uitkomsten.length === 0
        ? [{ id: 'u1', naam: 'Uitkomst 1', tekst: '', afbeelding: '', knop: { aan: false, label: '', url: '' } }, { id: 'u2', naam: 'Uitkomst 2', tekst: '', afbeelding: '', knop: { aan: false, label: '', url: '' } }]
        : c.uitkomsten,
      bereiken: type === 'kennis' && c.bereiken.length === 0
        ? [
            { vanProcent: 0, titel: 'Je bent nog aan het ontdekken', tekst: '', afbeelding: '', knop: { aan: false, label: '', url: '' } },
            { vanProcent: 50, titel: 'Dat ging goed', tekst: '', afbeelding: '', knop: { aan: false, label: '', url: '' } },
            { vanProcent: 100, titel: 'Alles goed', tekst: '', afbeelding: '', knop: { aan: false, label: '', url: '' } },
          ]
        : c.bereiken,
    }));
    setBericht({
      soort: 'ok',
      regels: [type === 'kennis'
        ? 'Je quiz is nu een kennisquiz. Kies bij Vragen het goede antwoord en vul bij Uitslag de uitslagen in.'
        : 'Je quiz is nu een persoonlijkheidsquiz. Vul bij Uitslag de uitkomsten in en kies bij Vragen bij elk antwoord een uitkomst.'],
    });
  }

  // Pijltjestoetsen, Home en End wisselen van tabblad
  function opTabToets(e: React.KeyboardEvent, i: number) {
    const n = TABS.length;
    const volgende = e.key === 'ArrowRight' ? (i + 1) % n : e.key === 'ArrowLeft' ? (i - 1 + n) % n : e.key === 'Home' ? 0 : e.key === 'End' ? n - 1 : null;
    if (volgende === null) return;
    e.preventDefault();
    setTab(TABS[volgende]);
    document.getElementById(`tab-${volgende}`)?.focus();
  }

  async function bewaar(): Promise<boolean> {
    setBezig(true);
    setBericht(null);
    const res = await fetch('/api/beheer/config', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(config),
    });
    const data = await res.json().catch(() => ({}));
    if (res.ok) {
      setConfig(data.config);
      setOpgeslagen(JSON.stringify(data.config));
      setBericht({ soort: 'ok', regels: ['Opgeslagen. De quiz is bijgewerkt.'] });
    } else {
      setBericht({ soort: 'fout', regels: data.fouten ?? ['Opslaan is niet gelukt.'] });
    }
    setBezig(false);
    return res.ok;
  }

  async function uitloggen() {
    await fetch('/api/beheer/logout', { method: 'POST' });
    router.refresh();
  }

  // Uitloggen laadt de pagina niet opnieuw, dus de waarschuwing van de browser springt hier niet aan. We vragen het zelf.
  function vraagUitloggen() {
    if (gewijzigd) setUitlogVraag(true);
    else void uitloggen();
  }

  async function bewaarEnLoguit() {
    if (await bewaar()) await uitloggen();
    else setUitlogVraag(false);
  }

  function importeer() {
    // Claude zet de JSON vaak in een codeblok of met een zin ervoor en erna: we pakken alles van de eerste { tot de laatste }
    const van = jsonTekst.indexOf('{');
    const tot = jsonTekst.lastIndexOf('}');
    const kandidaat = van >= 0 && tot > van ? jsonTekst.slice(van, tot + 1) : jsonTekst;
    let ruw: unknown;
    try {
      ruw = JSON.parse(kandidaat);
    } catch {
      setImportBericht({ soort: 'fout', regels: ['Ik kan hier geen geldige JSON in vinden. Kopieer het hele blok van Claude, van { tot en met }.'] });
      return;
    }
    if (!isObject(ruw)) {
      setImportBericht({ soort: 'fout', regels: ['De JSON moet beginnen met { en eindigen met }.'] });
      return;
    }
    const uitkomst = leesConfig(voegSamen(config, ruw));
    if (uitkomst.ok) {
      setConfig(uitkomst.config);
      setImportBericht({ soort: 'ok', regels: ['Geïmporteerd. Controleer het voorbeeld en klik daarna op Opslaan.'] });
      setPreviewTeller((t) => t + 1);
    } else {
      setImportBericht({ soort: 'fout', regels: uitkomst.fouten });
    }
  }

  async function kopieer(tekst: string, melding: string) {
    try {
      await navigator.clipboard.writeText(tekst);
      setImportBericht({ soort: 'ok', regels: [melding] });
    } catch {
      setImportBericht({ soort: 'fout', regels: ['Kopiëren lukt niet in deze browser. Selecteer de tekst en kopieer hem zelf.'] });
    }
  }

  const prompt = config.type === 'kennis' ? PROMPT_KENNIS : PROMPT_PERSOONLIJKHEID;

  return (
    <div className="mx-auto max-w-7xl px-4 py-6">
      <EigenLettertypeStijl eigen={config.eigenLettertype} eigen2={config.eigenLettertype2} />
      <header className="sticky top-0 z-30 -mx-4 mb-4 flex items-center gap-2 border-b border-slate-200 bg-white/95 px-4 py-2.5 backdrop-blur sm:gap-3">
        <h1 className="mr-auto min-w-0 truncate text-lg font-bold sm:text-2xl"><span className="sm:hidden">Beheer</span><span className="hidden sm:inline">Beheer van je quiz</span></h1>
        {gewijzigd && <span className="hidden whitespace-nowrap text-xs font-medium text-amber-700 sm:inline" role="status">Nog niet opgeslagen</span>}
        <a href="/" target="_blank" rel="noopener noreferrer" className={`${KNOP} hidden whitespace-nowrap sm:inline-block`}>Bekijk de quiz</a>
        <button type="button" onClick={vraagUitloggen} className={`${KNOP} whitespace-nowrap`}>Uitloggen</button>
        <button type="button" onClick={bewaar} disabled={bezig || !gewijzigd || !controle.ok} className={`${KNOP_PRIMAIR} whitespace-nowrap`}>
          {bezig ? 'Opslaan...' : gewijzigd ? 'Opslaan' : 'Opgeslagen'}
        </button>
      </header>

      {uitlogVraag && (
        <UitlogVenster
          fouten={controle.ok ? [] : controle.fouten}
          bezig={bezig}
          opOpslaan={bewaarEnLoguit}
          opZonderOpslaan={uitloggen}
          opTerug={() => setUitlogVraag(false)}
        />
      )}

      {versie.nieuwste && (
        <div role="status" className="mb-4 flex flex-wrap items-center gap-3 rounded-lg border border-sky-300 bg-sky-50 p-3 text-sm text-sky-900">
          <p className="flex-1">
            <strong>Er is een nieuwe versie van de quiz-starter: {versie.nieuwste}.</strong> Jij hebt versie {versie.huidig}.
            Je vragen, teksten, kleuren en logo blijven bewaard.
          </p>
          <button type="button" onClick={() => setTab('Updates')} className={KNOP}>Hoe update ik?</button>
        </div>
      )}

      {modus === 'geen' && (
        <div className="mb-4 rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900">
          Opslaan werkt nog niet, want er is geen Blob-opslag gekoppeld. Ga in Vercel naar Storage, kies Create en dan Blob, en deploy opnieuw.
          Je kunt nu wel alles invullen en via &quot;Importeren&quot; bewaren.
        </div>
      )}
      {modus === 'bestand' && (
        <div className="mb-4 rounded-lg border border-sky-300 bg-sky-50 p-3 text-sm text-sky-900">
          Lokale testmodus: je instellingen worden opgeslagen in <code className="font-mono">.quiz-config.local.json</code> op je eigen computer.
        </div>
      )}

      {voorbeeldActief && (
        <div className="mb-4 rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900">
          Dit is nog de voorbeeldquiz. Pas de titel, de vragen en de uitslag aan voordat je de quiz deelt.
        </div>
      )}

      {bericht && (
        <div
          role={bericht.soort === 'fout' ? 'alert' : 'status'}
          className={`mb-4 rounded-lg border p-3 text-sm ${bericht.soort === 'ok' ? 'border-emerald-300 bg-emerald-50 text-emerald-900' : 'border-red-300 bg-red-50 text-red-900'}`}
        >
          {bericht.regels.map((r) => <p key={r}>{r}</p>)}
        </div>
      )}
      {!controle.ok && (
        <div role="alert" className="mb-4 rounded-lg border border-red-300 bg-red-50 p-3 text-sm text-red-900">
          <p className="font-semibold">Dit moet nog even aangepast worden voordat je kunt opslaan:</p>
          <ul className="ml-5 list-disc">{controle.fouten.slice(0, 6).map((f) => <li key={f}>{f}</li>)}</ul>
        </div>
      )}

      <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]">
        <section>
          <div role="tablist" aria-label="Onderdelen" className="mb-4 flex gap-0.5 overflow-x-auto overflow-y-hidden border-b border-slate-200 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {TABS.map((t, i) => (
              <button
                key={t}
                id={`tab-${i}`}
                role="tab"
                type="button"
                aria-selected={tab === t}
                aria-controls="tabpaneel"
                tabIndex={tab === t ? 0 : -1}
                onKeyDown={(e) => opTabToets(e, i)}
                onClick={() => setTab(t)}
                className={`-mb-px shrink-0 whitespace-nowrap rounded-t-lg border px-3 py-2 text-sm font-medium ${tab === t ? 'border-slate-200 border-b-slate-50 bg-slate-50 text-emerald-800' : 'border-transparent text-slate-600 hover:text-slate-900'}`}
              >
                {t}
              </button>
            ))}
          </div>

          <div role="tabpanel" id="tabpaneel" aria-labelledby={`tab-${TABS.indexOf(tab)}`}>
            {tab === 'Algemeen' && <AlgemeenTab config={config} setConfig={setConfig} kiesType={kiesType} />}
            {tab === 'Vragen' && <VragenTab config={config} setConfig={setConfig} naarUitslag={() => setTab('Uitslag')} />}
            {tab === 'Uitslag' && <UitslagTab config={config} setConfig={setConfig} />}
            {tab === 'Koppeling' && <KoppelingTab config={config} setConfig={setConfig} />}
            {tab === 'Uiterlijk' && <UiterlijkTab config={config} setConfig={setConfig} opMarkeer={markeerKleur} />}
            {tab === 'Delen' && <DelenTab config={config} gewijzigd={gewijzigd} aandachtspunten={aandachtspunten} naarTab={setTab} />}
            {tab === 'Updates' && <UpdatesTab versie={versie} opVersie={setVersie} gewijzigd={gewijzigd} bezig={bezig} kanOpslaan={controle.ok} opOpslaan={() => void bewaar()} />}

            {tab === 'Importeren' && (
              <div className="space-y-4">
                <div className="rounded-lg border border-slate-200 bg-white p-3 text-sm">
                  <p className="font-semibold">Vragen en teksten laten schrijven door Claude</p>
                  <ol className="ml-5 mt-1 list-decimal space-y-1 text-slate-700">
                    <li>Klik op &quot;Kopieer prompt&quot; en plak hem in claude.ai.</li>
                    <li>Vul de stukjes tussen [haakjes] in en laat Claude schrijven.</li>
                    <li>Kopieer het JSON-blok dat Claude teruggeeft en plak het hieronder.</li>
                    <li>Klik op &quot;Importeren&quot;, kijk in het voorbeeld en klik daarna op Opslaan.</li>
                  </ol>
                  <p className="mt-2 text-xs text-slate-600">Je kleuren en logo blijven staan. De vragen en uitslagen worden vervangen door wat in het blok staat.</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <button type="button" onClick={() => kopieer(prompt, 'De prompt staat op je klembord. Plak hem nu in claude.ai.')} className={KNOP_PRIMAIR}>
                      Kopieer prompt voor een {config.type === 'kennis' ? 'kennisquiz' : 'persoonlijkheidsquiz'}
                    </button>
                    <button type="button" onClick={() => kopieer(config.type === 'kennis' ? PROMPT_PERSOONLIJKHEID : PROMPT_KENNIS, 'De prompt staat op je klembord. Plak hem nu in claude.ai.')} className={KNOP}>
                      Of voor een {config.type === 'kennis' ? 'persoonlijkheidsquiz' : 'kennisquiz'}
                    </button>
                  </div>
                </div>

                <Veld label="JSON plakken of exporteren">
                  <textarea
                    className={`${INPUT} font-mono`}
                    rows={12}
                    value={jsonTekst}
                    spellCheck={false}
                    onChange={(e) => setJsonTekst(e.target.value)}
                    placeholder='{ "type": "kennis", "titel": "...", "vragen": [ ... ] }'
                  />
                </Veld>
                <div className="flex flex-wrap gap-2">
                  <button type="button" onClick={importeer} disabled={!jsonTekst.trim()} className={KNOP_PRIMAIR}>Importeren</button>
                  <button type="button" onClick={() => { setJsonTekst(JSON.stringify(config, null, 2)); setImportBericht(null); }} className={KNOP}>Toon huidige instellingen</button>
                  <button type="button" onClick={() => kopieer(JSON.stringify(config, null, 2), 'De instellingen staan op je klembord.')} className={KNOP}>Kopieer huidige instellingen</button>
                </div>
                {importBericht && (
                  <div
                    role={importBericht.soort === 'fout' ? 'alert' : 'status'}
                    className={`rounded-lg border p-3 text-sm ${importBericht.soort === 'ok' ? 'border-emerald-300 bg-emerald-50 text-emerald-900' : 'border-red-300 bg-red-50 text-red-900'}`}
                  >
                    {importBericht.regels.slice(0, 8).map((r) => <p key={r}>{r}</p>)}
                  </div>
                )}
                <details className="text-sm">
                  <summary className="cursor-pointer font-medium">Bekijk de prompt</summary>
                  <pre className="mt-2 whitespace-pre-wrap rounded-lg border border-slate-200 bg-white p-3 text-xs">{prompt}</pre>
                </details>
              </div>
            )}
          </div>
        </section>

        <aside id="voorbeeld" className="scroll-mt-16 lg:sticky lg:top-20 lg:self-start">
          <div className="mb-2 flex flex-wrap items-center gap-3 text-sm">
            <span className="font-medium">Voorbeeld:</span>
            <button type="button" onClick={() => setPreviewTeller((t) => t + 1)} className={KNOP}>Opnieuw beginnen</button>
            <label className="flex items-center gap-1.5">
              <input type="checkbox" checked={previewEmbed} onChange={(e) => setPreviewEmbed(e.target.checked)} />
              Zoals ingebed (Kennis Shop)
            </label>
          </div>
          <iframe
            ref={frame}
            key={`${previewSrc}-${previewTeller}`}
            src={previewSrc}
            title="Voorbeeld van je quiz"
            className="h-[75vh] min-h-[480px] w-full rounded-xl border border-slate-300 bg-white"
          />
        </aside>
      </div>

      <a href="#voorbeeld" className="fixed bottom-4 right-4 z-30 rounded-full bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white shadow-lg lg:hidden">Bekijk voorbeeld</a>
      <p className="mt-8 text-center text-xs text-slate-400">Quiz-starter, versie {versie.huidig}</p>
    </div>
  );
}
