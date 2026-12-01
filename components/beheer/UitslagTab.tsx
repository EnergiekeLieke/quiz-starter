'use client';

import { AfbeeldingVeld, KnopVeld, type SetConfig } from '@/components/beheer/hulp';
import OpmaakVeld from '@/components/beheer/OpmaakVeld';
import { INPUT, KNOP, Veld } from '@/components/beheer/velden';
import { MAX_BEREIKEN, MAX_UITKOMSTEN, nieuwUitkomstId, type Bereik, type QuizConfig, type Uitkomst } from '@/lib/config';

interface Props {
  config: QuizConfig;
  setConfig: SetConfig;
}

const GEEN_KNOP = { aan: false, label: '', url: '' };

export default function UitslagTab({ config, setConfig }: Props) {
  const kennis = config.type === 'kennis';

  function wijzigBereik(i: number, deel: Partial<Bereik>) {
    setConfig((c) => ({ ...c, bereiken: c.bereiken.map((b, bi) => (bi === i ? { ...b, ...deel } : b)) }));
  }

  function wijzigUitkomst(i: number, deel: Partial<Uitkomst>) {
    setConfig((c) => ({ ...c, uitkomsten: c.uitkomsten.map((u, ui) => (ui === i ? { ...u, ...deel } : u)) }));
  }

  // Een uitkomst weghalen: ook de punten die antwoorden eraan gaven halen we weg, zodat er niets achterblijft
  function haalUitkomstWeg(i: number) {
    setConfig((c) => {
      const id = c.uitkomsten[i]?.id;
      return {
        ...c,
        uitkomsten: c.uitkomsten.filter((_, ui) => ui !== i),
        vragen: c.vragen.map((v) => ({
          ...v,
          antwoorden: v.antwoorden.map((a) => {
            const punten = { ...a.punten };
            if (id) delete punten[id];
            return { ...a, punten };
          }),
        })),
      };
    });
  }

  return (
    <div className="space-y-6">
      {kennis ? (
        <section className="space-y-3">
          <div>
            <h2 className="text-sm font-semibold">Uitslagen bij de score</h2>
            <p className="text-xs text-slate-500">
              De bezoeker ziet zijn score en daarbij de uitslag die past bij het percentage goede antwoorden. Elke uitslag geldt <strong>vanaf</strong> een percentage,
              tot de volgende begint. Laat de eerste uitslag bij 0% beginnen, dan krijgt iedereen een uitslag.
            </p>
          </div>
          {[...config.bereiken].map((b, i) => ({ b, i })).sort((x, y) => x.b.vanProcent - y.b.vanProcent).map(({ b, i }) => (
            <details key={i} className="rounded-lg border border-slate-200 bg-white" open={config.bereiken.length <= 3}>
              <summary className="flex cursor-pointer flex-wrap items-center gap-2 px-3 py-2 text-sm font-medium">
                <span className="rounded-full bg-sky-100 px-2 py-0.5 text-xs text-sky-900">vanaf {b.vanProcent}%</span>
                <span className="min-w-0 flex-1 truncate">{b.titel}</span>
              </summary>
              <div className="space-y-3 border-t border-slate-200 p-3">
                <div className="grid gap-3 sm:grid-cols-[8rem_1fr]">
                  <Veld label="Vanaf (%)" hint="0 tot 100">
                    <input type="number" min={0} max={100} className={INPUT} value={b.vanProcent} onChange={(e) => wijzigBereik(i, { vanProcent: Math.min(100, Math.max(0, Math.round(Number(e.target.value) || 0))) })} />
                  </Veld>
                  <Veld label="Titel van de uitslag"><input className={INPUT} value={b.titel} maxLength={80} onChange={(e) => wijzigBereik(i, { titel: e.target.value })} /></Veld>
                </div>
                <OpmaakVeld label="Tekst" hint={`${b.tekst.length} van 1500 tekens`} value={b.tekst} maxLength={1500} onChange={(tekst) => wijzigBereik(i, { tekst })} />
                <AfbeeldingVeld waarde={b.afbeelding} onChange={(afbeelding) => wijzigBereik(i, { afbeelding })} />
                <KnopVeld
                  titel="Eigen knop bij deze uitslag (optioneel)"
                  uitleg="Toon bij deze uitslag een eigen knop, bijvoorbeeld naar een aanbod dat bij deze score past. Staat hij uit, dan geldt de knop hieronder."
                  knop={b.knop}
                  standaardTekst="Meer informatie"
                  onChange={(knop) => wijzigBereik(i, { knop })}
                />
                <button type="button" className={`${KNOP} text-red-800`} onClick={() => setConfig((c) => ({ ...c, bereiken: c.bereiken.filter((_, bi) => bi !== i) }))}>Haal deze uitslag weg</button>
              </div>
            </details>
          ))}
          <button
            type="button"
            className={KNOP}
            disabled={config.bereiken.length >= MAX_BEREIKEN}
            onClick={() => setConfig((c) => ({
              ...c,
              bereiken: [...c.bereiken, { vanProcent: c.bereiken.length === 0 ? 0 : Math.min(100, Math.max(...c.bereiken.map((b) => b.vanProcent)) + 20), titel: 'Nieuwe uitslag', tekst: '', afbeelding: '', knop: GEEN_KNOP }],
            }))}
          >
            + Uitslag toevoegen
          </button>
        </section>
      ) : (
        <section className="space-y-3">
          <div>
            <h2 className="text-sm font-semibold">Uitkomsten</h2>
            <p className="text-xs text-slate-500">
              Elke uitkomst is een type, bijvoorbeeld &quot;De Dromer&quot;. Bij elk antwoord op de vragen kies je bij welke uitkomst het hoort. De uitkomst met de meeste punten wint.
              Bij gelijkspel wint de uitkomst die hier het hoogst staat.
            </p>
          </div>
          {config.uitkomsten.map((u, i) => (
            <details key={u.id} className="rounded-lg border border-slate-200 bg-white" open={config.uitkomsten.length <= 3}>
              <summary className="cursor-pointer px-3 py-2 text-sm font-medium">{i + 1}. {u.naam}</summary>
              <div className="space-y-3 border-t border-slate-200 p-3">
                <Veld label="Naam van de uitkomst"><input className={INPUT} value={u.naam} maxLength={80} onChange={(e) => wijzigUitkomst(i, { naam: e.target.value })} /></Veld>
                <OpmaakVeld label="Tekst" hint={`${u.tekst.length} van 1500 tekens`} value={u.tekst} maxLength={1500} onChange={(tekst) => wijzigUitkomst(i, { tekst })} />
                <AfbeeldingVeld waarde={u.afbeelding} onChange={(afbeelding) => wijzigUitkomst(i, { afbeelding })} />
                <KnopVeld
                  titel="Eigen knop bij deze uitkomst (optioneel)"
                  uitleg="Toon bij deze uitkomst een eigen knop, bijvoorbeeld naar een aanbod dat bij dit type past. Staat hij uit, dan geldt de knop hieronder."
                  knop={u.knop}
                  standaardTekst="Meer informatie"
                  onChange={(knop) => wijzigUitkomst(i, { knop })}
                />
                <div className="flex flex-wrap gap-2">
                  <button type="button" className={KNOP} disabled={i === 0} onClick={() => setConfig((c) => { const l = [...c.uitkomsten]; [l[i - 1], l[i]] = [l[i], l[i - 1]]; return { ...c, uitkomsten: l }; })}>Omhoog</button>
                  <button type="button" className={KNOP} disabled={i === config.uitkomsten.length - 1} onClick={() => setConfig((c) => { const l = [...c.uitkomsten]; [l[i + 1], l[i]] = [l[i], l[i + 1]]; return { ...c, uitkomsten: l }; })}>Omlaag</button>
                  <button
                    type="button"
                    className={`${KNOP} text-red-800`}
                    onClick={() => { if (window.confirm(`"${u.naam}" weghalen? De punten die antwoorden aan deze uitkomst geven, verdwijnen ook.`)) haalUitkomstWeg(i); }}
                  >
                    Haal deze uitkomst weg
                  </button>
                </div>
              </div>
            </details>
          ))}
          <button
            type="button"
            className={KNOP}
            disabled={config.uitkomsten.length >= MAX_UITKOMSTEN}
            onClick={() => setConfig((c) => ({ ...c, uitkomsten: [...c.uitkomsten, { id: nieuwUitkomstId(c.uitkomsten), naam: 'Nieuwe uitkomst', tekst: '', afbeelding: '', knop: GEEN_KNOP }] }))}
          >
            + Uitkomst toevoegen
          </button>
        </section>
      )}

      <section className="space-y-3 border-t border-slate-200 pt-5">
        <div>
          <h2 className="text-sm font-semibold">Knoppen onder de uitslag</h2>
          <p className="text-xs text-slate-500">
            Stuur je bezoekers na de quiz door naar je aanbod, of naar een formulier waar ze hun e-mailadres achterlaten (bijvoorbeeld van je mailprogramma).
            De quiz bewaart zelf geen e-mailadressen of antwoorden.
          </p>
        </div>
        <KnopVeld
          titel="Knop naar je aanbod"
          uitleg="Toon een knop onder de uitslag, bijvoorbeeld naar je webshop, een training of een afspraak."
          knop={config.uitslagKnop}
          standaardTekst="Meer informatie"
          onChange={(uitslagKnop) => setConfig((c) => ({ ...c, uitslagKnop }))}
        />
        <KnopVeld
          titel="Knop naar een formulier"
          uitleg="Toon een knop naar een pagina met een formulier, bijvoorbeeld om de uitslag of tips per mail te ontvangen."
          knop={config.formulierKnop}
          standaardTekst="Naar het formulier"
          onChange={(formulierKnop) => setConfig((c) => ({ ...c, formulierKnop }))}
        />
        <fieldset>
          <legend className="text-sm font-medium">Waar openen de links?</legend>
          <div className="mt-1 space-y-1 text-sm">
            <label className="flex items-center gap-2"><input type="radio" name="openen" checked={config.knoppen.openen === 'nieuw'} onChange={() => setConfig((c) => ({ ...c, knoppen: { ...c.knoppen, openen: 'nieuw' } }))} /> In een nieuw venster</label>
            <label className="flex items-center gap-2"><input type="radio" name="openen" checked={config.knoppen.openen === 'zelfde'} onChange={() => setConfig((c) => ({ ...c, knoppen: { ...c.knoppen, openen: 'zelfde' } }))} /> In hetzelfde venster (in een iframe verlaat de bezoeker dan je pagina)</label>
          </div>
        </fieldset>
      </section>
    </div>
  );
}
