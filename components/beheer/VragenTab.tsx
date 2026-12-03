'use client';

import { AfbeeldingVeld, type SetConfig } from '@/components/beheer/hulp';
import OpmaakVeld from '@/components/beheer/OpmaakVeld';
import { INPUT, KNOP } from '@/components/beheer/velden';
import { MAX_ANTWOORDEN, MAX_VRAGEN, MIN_ANTWOORDEN, NIEUW_ANTWOORD, nieuweVraag, type Antwoord, type QuizConfig, type Vraag } from '@/lib/config';
import { zonderOpmaak } from '@/lib/opmaak';

interface Props {
  config: QuizConfig;
  setConfig: SetConfig;
  naarUitslag: () => void;
}

// Verplaats een element in een lijst een plek omhoog (-1) of omlaag (1)
function verplaats<T>(lijst: T[], i: number, richting: -1 | 1): T[] {
  const j = i + richting;
  if (j < 0 || j >= lijst.length) return lijst;
  const nieuw = [...lijst];
  [nieuw[i], nieuw[j]] = [nieuw[j], nieuw[i]];
  return nieuw;
}

const LETTERS = 'ABCDEF';

export default function VragenTab({ config, setConfig, naarUitslag }: Props) {
  const kennis = config.type === 'kennis';

  function zetVragen(fn: (vragen: Vraag[]) => Vraag[]) {
    setConfig((c) => ({ ...c, vragen: fn(c.vragen) }));
  }

  function wijzigVraag(i: number, deel: Partial<Vraag>) {
    zetVragen((v) => v.map((x, xi) => (xi === i ? { ...x, ...deel } : x)));
  }

  function wijzigAntwoord(i: number, ai: number, deel: Partial<Antwoord>) {
    zetVragen((v) => v.map((x, xi) => (xi === i ? { ...x, antwoorden: x.antwoorden.map((a, aj) => (aj === ai ? { ...a, ...deel } : a)) } : x)));
  }

  // Kennisquiz: precies een antwoord is goed
  function zetGoed(i: number, ai: number) {
    zetVragen((v) => v.map((x, xi) => (xi === i ? { ...x, antwoorden: x.antwoorden.map((a, aj) => ({ ...a, goed: aj === ai })) } : x)));
  }

  function zetPunt(i: number, ai: number, uitkomstId: string, punten: number) {
    const a = config.vragen[i]?.antwoorden[ai];
    if (!a) return;
    const nieuw = { ...a.punten };
    if (punten > 0) nieuw[uitkomstId] = Math.min(10, Math.round(punten));
    else delete nieuw[uitkomstId];
    wijzigAntwoord(i, ai, { punten: nieuw });
  }

  // De uitkomst waar een antwoord de meeste punten voor geeft: die tonen we in het keuzelijstje
  function hoofdUitkomst(a: Antwoord): string {
    let beste = '';
    let max = 0;
    for (const u of config.uitkomsten) {
      const p = a.punten[u.id] ?? 0;
      if (p > max) { max = p; beste = u.id; }
    }
    return beste;
  }

  return (
    <div className="space-y-3">
      <p className="text-sm text-slate-600">
        Klik een vraag open om de vraag en de antwoorden in te vullen.
        {kennis
          ? ' Kies bij elke vraag het goede antwoord. De uitleg verschijnt nadat de bezoeker heeft geantwoord.'
          : ' Kies bij elk antwoord bij welke uitkomst het hoort. De uitkomsten maak je bij "Uitslag".'}
        {' '}Wil je alles door Claude laten schrijven? Kijk dan bij &quot;Importeren&quot;.
      </p>

      {!kennis && config.uitkomsten.length === 0 && (
        <p className="rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900">
          Je hebt nog geen uitkomsten, dus je kunt geen antwoorden eraan koppelen.{' '}
          <button type="button" onClick={naarUitslag} className="font-semibold underline">Maak eerst de uitkomsten</button>.
        </p>
      )}

      {config.vragen.map((v, i) => {
        const geenGoed = kennis && !v.antwoorden.some((a) => a.goed && a.tekst.trim());
        return (
          <details key={i} className="rounded-lg border border-slate-200 bg-white" open={config.vragen.length === 1}>
            <summary className="flex cursor-pointer flex-wrap items-center gap-2 px-3 py-2 text-sm font-medium">
              <span className="min-w-0 flex-1 truncate">{i + 1}. {zonderOpmaak(v.tekst) || 'Nieuwe vraag'}</span>
              {geenGoed && <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs text-amber-800">geen goed antwoord</span>}
              <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-600">{v.antwoorden.length} antwoorden</span>
            </summary>
            <div className="space-y-4 border-t border-slate-200 p-3">
              <OpmaakVeld label="Vraag" hint={`${v.tekst.length} van 300 tekens`} value={v.tekst} maxLength={300} rows={2} onChange={(tekst) => wijzigVraag(i, { tekst })} />

              <fieldset className="space-y-2">
                <legend className="mb-1 text-sm font-medium">Antwoorden</legend>
                {v.antwoorden.map((a, ai) => (
                  <div key={ai} className="space-y-2 rounded-lg border border-slate-200 bg-slate-50 p-2">
                    <div className="flex items-center gap-2">
                      <span className="w-6 shrink-0 text-center text-sm font-semibold text-slate-500" aria-hidden>{LETTERS[ai]}</span>
                      <input
                        className={INPUT}
                        value={a.tekst}
                        maxLength={200}
                        aria-label={`Antwoord ${LETTERS[ai]} bij vraag ${i + 1}`}
                        placeholder={`Antwoord ${LETTERS[ai]}`}
                        onChange={(e) => wijzigAntwoord(i, ai, { tekst: e.target.value })}
                      />
                      <button type="button" className={KNOP} aria-label={`Antwoord ${LETTERS[ai]} omhoog`} disabled={ai === 0} onClick={() => wijzigVraag(i, { antwoorden: verplaats(v.antwoorden, ai, -1) })}>↑</button>
                      <button type="button" className={KNOP} aria-label={`Antwoord ${LETTERS[ai]} omlaag`} disabled={ai === v.antwoorden.length - 1} onClick={() => wijzigVraag(i, { antwoorden: verplaats(v.antwoorden, ai, 1) })}>↓</button>
                      <button type="button" className={KNOP} aria-label={`Antwoord ${LETTERS[ai]} weghalen`} disabled={v.antwoorden.length <= MIN_ANTWOORDEN} onClick={() => wijzigVraag(i, { antwoorden: v.antwoorden.filter((_, aj) => aj !== ai) })}>×</button>
                    </div>

                    {kennis ? (
                      <label className="ml-8 flex items-center gap-2 text-sm">
                        <input type="radio" name={`goed-${i}`} checked={a.goed} onChange={() => zetGoed(i, ai)} className="h-4 w-4" />
                        Dit is het goede antwoord
                      </label>
                    ) : (
                      <div className="ml-8 space-y-2">
                        <label className="flex flex-wrap items-center gap-2 text-sm">
                          <span>Hoort bij:</span>
                          <select
                            className={`${INPUT} w-auto max-w-full`}
                            value={hoofdUitkomst(a)}
                            disabled={config.uitkomsten.length === 0}
                            onChange={(e) => wijzigAntwoord(i, ai, { punten: e.target.value ? { [e.target.value]: 1 } : {} })}
                          >
                            <option value="">Geen uitkomst</option>
                            {config.uitkomsten.map((u) => <option key={u.id} value={u.id}>{u.naam}</option>)}
                          </select>
                        </label>
                        {config.uitkomsten.length > 1 && (
                          <details className="text-xs text-slate-600">
                            <summary className="cursor-pointer">Geavanceerd: punten per uitkomst</summary>
                            <div className="mt-2 grid gap-2 sm:grid-cols-2">
                              {config.uitkomsten.map((u) => (
                                <label key={u.id} className="flex items-center gap-2">
                                  <input
                                    type="number"
                                    min={0}
                                    max={10}
                                    className={`${INPUT} w-16 shrink-0`}
                                    value={a.punten[u.id] ?? 0}
                                    onChange={(e) => zetPunt(i, ai, u.id, Number(e.target.value) || 0)}
                                  />
                                  <span className="min-w-0 truncate">{u.naam}</span>
                                </label>
                              ))}
                            </div>
                            <p className="mt-1">Een antwoord mag punten geven aan meer dan één uitkomst. Wie het meeste scoort, krijgt die uitkomst.</p>
                          </details>
                        )}
                      </div>
                    )}
                  </div>
                ))}
                {v.antwoorden.length < MAX_ANTWOORDEN && (
                  <button type="button" className={KNOP} onClick={() => wijzigVraag(i, { antwoorden: [...v.antwoorden, { ...NIEUW_ANTWOORD }] })}>+ Antwoord toevoegen</button>
                )}
              </fieldset>

              {kennis && (
                <OpmaakVeld
                  label="Uitleg na het antwoord (optioneel)"
                  hint={`${v.uitleg.length} van 600 tekens. De bezoeker ziet dit nadat hij heeft geantwoord${config.opties.directFeedback ? '' : ', maar alleen als je bij Algemeen "direct laten zien of het goed was" aanzet'}.`}
                  value={v.uitleg}
                  maxLength={600}
                  rows={3}
                  onChange={(uitleg) => wijzigVraag(i, { uitleg })}
                />
              )}

              <AfbeeldingVeld waarde={v.afbeelding} onChange={(afbeelding) => wijzigVraag(i, { afbeelding })} />

              <div className="flex flex-wrap gap-2 border-t border-slate-200 pt-3">
                <button type="button" className={KNOP} disabled={i === 0} onClick={() => zetVragen((l) => verplaats(l, i, -1))}>Vraag omhoog</button>
                <button type="button" className={KNOP} disabled={i === config.vragen.length - 1} onClick={() => zetVragen((l) => verplaats(l, i, 1))}>Vraag omlaag</button>
                <button
                  type="button"
                  className={KNOP}
                  disabled={config.vragen.length >= MAX_VRAGEN}
                  onClick={() => zetVragen((l) => [...l.slice(0, i + 1), JSON.parse(JSON.stringify(v)) as Vraag, ...l.slice(i + 1)])}
                >
                  Dupliceer deze vraag
                </button>
                <button
                  type="button"
                  className={`${KNOP} text-red-800`}
                  disabled={config.vragen.length <= 1}
                  onClick={() => { if (window.confirm(`Vraag ${i + 1} weghalen?`)) zetVragen((l) => l.filter((_, xi) => xi !== i)); }}
                >
                  Haal deze vraag weg
                </button>
              </div>
            </div>
          </details>
        );
      })}

      <div className="flex flex-wrap items-center gap-3">
        <button type="button" className={KNOP} disabled={config.vragen.length >= MAX_VRAGEN} onClick={() => zetVragen((l) => [...l, nieuweVraag()])}>+ Vraag toevoegen</button>
        <span className="text-xs text-slate-500">{config.vragen.length} van maximaal {MAX_VRAGEN} vragen</span>
      </div>
    </div>
  );
}
