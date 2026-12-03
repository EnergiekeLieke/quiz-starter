'use client';

import { useEffect, useState } from 'react';
import type { QuizConfig } from '@/lib/config';
import { INPUT, KNOP, Veld, type Bericht } from '@/components/beheer/velden';
import { adviesIframeHoogte } from '@/lib/embed';
import type { Aandachtspunt } from '@/lib/scoring';

interface Props {
  config: QuizConfig;
  /** Zijn er wijzigingen die nog niet zijn opgeslagen? */
  gewijzigd: boolean;
  /** Dingen die nog niet goed staan (zie controleQuiz) */
  aandachtspunten: Aandachtspunt[];
  naarTab: (tab: 'Algemeen' | 'Vragen' | 'Uitslag' | 'Koppeling') => void;
}

export default function DelenTab({ config, gewijzigd, aandachtspunten, naarTab }: Props) {
  const [origin, setOrigin] = useState('');
  const [hoogteInvoer, setHoogteInvoer] = useState<number | null>(null);
  // In Kennis Shop is het iframe meestal 450 tot 600 px breed (op een telefoon smaller)
  const [breedte, setBreedte] = useState(600);
  const [bericht, setBericht] = useState<Bericht>(null);
  useEffect(() => setOrigin(window.location.origin), []);

  // De pagina is hoger naarmate er meer tekst is en naarmate het iframe smaller is
  const advies = adviesIframeHoogte(config, breedte);
  const hoogte = hoogteInvoer ?? advies;
  const link = `${origin}/`;
  const titel = config.titel.replace(/"/g, '&quot;');
  const embedcode = `<iframe src="${origin}/?embed=true" width="100%" height="${hoogte}" frameborder="0" allow="web-share; clipboard-write" title="${titel}"></iframe>`;

  async function kopieer(tekst: string, melding: string) {
    try {
      await navigator.clipboard.writeText(tekst);
      setBericht({ soort: 'ok', regels: [melding] });
    } catch {
      setBericht({ soort: 'fout', regels: ['Kopiëren lukt niet in deze browser. Selecteer de tekst en kopieer hem zelf.'] });
    }
  }

  return (
    <div className="space-y-6">
      {gewijzigd && (
        <p role="status" className="rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900">
          Je hebt wijzigingen die nog niet zijn opgeslagen. Klik eerst op Opslaan, anders zien je klanten ze niet.
        </p>
      )}

      <section className="space-y-2 rounded-lg border border-slate-200 bg-white p-4">
        <h2 className="text-sm font-semibold">Voor je het deelt</h2>
        {aandachtspunten.length === 0 ? (
          <p className="text-sm text-emerald-800">Alles ziet er goed uit. Je kunt de quiz delen.</p>
        ) : (
          <ul className="space-y-2 text-sm">
            {aandachtspunten.map((a) => (
              <li key={a.tekst} className="flex flex-wrap items-center gap-2 text-amber-900">
                <span className="flex-1">{a.tekst}</span>
                <button type="button" onClick={() => naarTab(a.tab)} className={KNOP}>Naar {a.tab === 'Vragen' ? 'de vragen' : a.tab === 'Uitslag' ? 'de uitslag' : a.tab === 'Koppeling' ? 'de koppeling' : 'algemeen'}</button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="space-y-2 rounded-lg border border-slate-200 bg-white p-4">
        <h2 className="text-sm font-semibold">Link naar je quiz</h2>
        <input className={`${INPUT} font-mono`} readOnly value={link} onFocus={(e) => e.currentTarget.select()} aria-label="Link naar je quiz" />
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => kopieer(link, 'De link staat op je klembord.')} className={KNOP}>Kopieer link</button>
          <a href="/" target="_blank" rel="noopener noreferrer" className={`${KNOP} inline-block`}>Open de quiz</a>
        </div>
        <p className="text-xs text-slate-500">
          De quiz zelf bewaart niets over je bezoekers: geen antwoorden en geen cookies. Wil je wel weten wie de quiz heeft gedaan? Zet dan bij Koppeling een inschrijfformulier op de uitslag, of bij Uitslag een knop naar een formulier van je mailprogramma. Met de koppeling gaat het e-mailadres rechtstreeks naar jouw mailprogramma en geef je in je privacyverklaring aan dat je het zo verzamelt.
        </p>
        {config.type === 'kennis' && (
          <p className="text-xs text-slate-500">
            Let op: de goede antwoorden staan in de paginabron. Een bezoeker die slim zoekt kan dus spieken. Voor een leuke quiz is dat prima, voor een toets of examen is deze starter niet bedoeld.
          </p>
        )}
      </section>

      <section className="space-y-3 rounded-lg border border-slate-200 bg-white p-4">
        <h2 className="text-sm font-semibold">Insluiten op je website of in Kennis Shop</h2>
        <p className="text-xs text-slate-600">
          Plak de embedcode in een html-blok. De quiz toont telkens één scherm: de start, een vraag of de uitslag. De hoogte hieronder is geschat voor je hoogste scherm.
          Is het iframe te laag, dan moet je klant in het iframe scrollen. Is het te hoog, dan blijft er lege ruimte onder de quiz.
          Loop je quiz in het voorbeeld een keer helemaal door en kijk of de hoogte klopt, vooral bij een lange vraag met veel antwoorden.
        </p>
        <p className="text-xs text-slate-600">
          Wil je je bezoekers met hun voornaam begroeten? Zet {'{voornaam}'} in je teksten en plak <code>&amp;voornaam=Lieke</code> achter het adres in de embedcode.
          Gebruik je een mailprogramma, vul dan daar de plaatshouder voor de voornaam in (bij ActiveCampaign is dat <code>%FIRSTNAME%</code>).
        </p>
        <Veld label="Breedte van je iframe in pixels" hint="Meestal 450 tot 600. Is de kolom waarin je quiz staat breder, vul dan die breedte in.">
          <input
            type="number"
            min={280}
            max={1400}
            className={INPUT}
            value={breedte}
            onChange={(e) => { setBreedte(Math.round(Number(e.target.value))); setHoogteInvoer(null); }}
          />
        </Veld>
        <Veld
          label="Hoogte van het iframe in pixels"
          hint={`Advies voor jouw quiz (${config.vragen.length} ${config.vragen.length === 1 ? 'vraag' : 'vragen'}) bij een iframe van ${breedte} px breed: ${advies} px.`}
        >
          <input
            type="number"
            min={200}
            className={INPUT}
            value={hoogte}
            onChange={(e) => setHoogteInvoer(Math.round(Number(e.target.value)))}
          />
        </Veld>
        <textarea className={`${INPUT} font-mono`} readOnly rows={4} value={embedcode} onFocus={(e) => e.currentTarget.select()} aria-label="Embedcode" />
        <button type="button" onClick={() => kopieer(embedcode, 'De embedcode staat op je klembord.')} className={KNOP}>Kopieer embedcode</button>
        {bericht && (
          <p role={bericht.soort === 'fout' ? 'alert' : 'status'} className={`text-sm ${bericht.soort === 'ok' ? 'text-emerald-800' : 'text-red-800'}`}>
            {bericht.regels.join(' ')}
          </p>
        )}
      </section>
    </div>
  );
}
