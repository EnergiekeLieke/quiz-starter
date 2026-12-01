'use client';

import { useMemo, useState } from 'react';
import { isObject, KleurVeld, LettertypeUpload, UploadKnop, type SetConfig } from '@/components/beheer/hulp';
import { INPUT, KNOP, KNOP_PRIMAIR, Veld, type Bericht } from '@/components/beheer/velden';
import {
  kleurenGelijkAanThema, leesConfig, LETTERTYPE_PLEKKEN, LETTERTYPES, lettertypeVoor, THEMAS, THEMA_SLEUTELS,
  type Lettertype, type LettertypePlek, type QuizConfig, type ThemaNaam,
} from '@/lib/config';
import { achtergrondMaten } from '@/lib/embed';
import { contrast, heeftAchtergrondAfbeelding } from '@/lib/kleur';

// De twee plekken voor een eigen lettertype: elk met een gewoon en een vet bestand
const EIGEN_LETTERTYPES = [
  { sleutel: 'eigenLettertype', keuze: 'eigen', kop: 'Eigen lettertype 1' },
  { sleutel: 'eigenLettertype2', keuze: 'eigen2', kop: 'Eigen lettertype 2' },
] as const;
type EigenSleutel = (typeof EIGEN_LETTERTYPES)[number]['sleutel'];

// Waar elke kleur op de pagina te zien is, voor de regel onder het kleurveld
const KLEUR_GEBRUIK = {
  achtergrond: 'De kaart zelf waar de quiz op staat, met de tekst van de vragen erop.',
  accent: 'De titel, de randjes, de voortgangsbalk en de gekozen antwoorden.',
  licht: 'De pagina rondom de kaart, de antwoordknoppen en het vlak met de uitslag.',
  primair: 'De titel binnen het vlak met de uitslag.',
  secundair: 'De hoofdknoppen (Start, Volgende en de knoppen na de uitslag).',
  tekst: 'De tekst in de antwoordknoppen, de uitleg en het uitslagvlak.',
} as const;

// Huisstijl: de kleuren en lettertypes, als blok tekst om te bewaren of in een andere pagina te plakken
function huisstijlTekst(config: QuizConfig): string {
  const { kleuren, lettertype, lettertypes, titelGrootte } = config;
  return JSON.stringify({ kleuren, lettertype, lettertypes, titelGrootte }, null, 2);
}

/** Leest een geplakt huisstijlblok en zet het in de instellingen. Andere instellingen (teksten, vragen) blijven zoals ze zijn. */
function huisstijlToepassen(huidig: QuizConfig, tekst: string): { ok: true; config: QuizConfig } | { ok: false; regel: string } {
  const van = tekst.indexOf('{');
  const tot = tekst.lastIndexOf('}');
  let ruw: unknown;
  try {
    ruw = JSON.parse(van >= 0 && tot > van ? tekst.slice(van, tot + 1) : tekst);
  } catch {
    return { ok: false, regel: 'Dit lijkt niet op gekopieerde kleuren. Kopieer ze eerst met "Kopieer mijn kleuren".' };
  }
  if (!isObject(ruw) || !isObject(ruw.kleuren)) {
    return { ok: false, regel: 'Ik vind hier geen kleuren in. Kopieer ze eerst met "Kopieer mijn kleuren".' };
  }
  const uitkomst = leesConfig({
    ...huidig,
    kleuren: { ...huidig.kleuren, ...ruw.kleuren },
    ...(ruw.lettertype !== undefined ? { lettertype: ruw.lettertype } : {}),
    ...(isObject(ruw.lettertypes) ? { lettertypes: { ...huidig.lettertypes, ...ruw.lettertypes } } : {}),
    ...(ruw.titelGrootte !== undefined ? { titelGrootte: ruw.titelGrootte } : {}),
  });
  if (!uitkomst.ok) return { ok: false, regel: `Deze kleuren kloppen niet helemaal: ${uitkomst.fouten[0]}` };
  return { ok: true, config: uitkomst.config };
}

interface Props {
  config: QuizConfig;
  setConfig: SetConfig;
  opMarkeer: (sleutel: string | null) => void;
}

export default function UiterlijkTab({ config, setConfig, opMarkeer }: Props) {
  const [huisBericht, setHuisBericht] = useState<Bericht>(null);
  const [huisPlakVeld, setHuisPlakVeld] = useState<string | null>(null);

  const zet = <K extends keyof QuizConfig>(sleutel: K, waarde: QuizConfig[K]) => setConfig((c) => ({ ...c, [sleutel]: waarde }));
  const zetOptie = <K extends keyof QuizConfig['opties']>(naam: K, waarde: QuizConfig['opties'][K]) => setConfig((c) => ({ ...c, opties: { ...c.opties, [naam]: waarde } }));
  const zetKleur = (naam: keyof QuizConfig['kleuren'], hex: string) => setConfig((c) => ({ ...c, kleuren: { ...c.kleuren, [naam]: hex } }));

  const achtergrondActief = heeftAchtergrondAfbeelding(config.opties);
  const maten = achtergrondMaten(config);
  const kleurenAangepast = !kleurenGelijkAanThema(config.kleuren, config.thema);
  const eigenGebruik = EIGEN_LETTERTYPES.map((e) => ({ ...e, naam: config[e.sleutel].naam || LETTERTYPES[e.keuze].naam, aanwezig: Boolean(config[e.sleutel].normaal || config[e.sleutel].vet) }));

  const waarschuwingen = useMemo(() => {
    const k = config.kleuren;
    const w: string[] = [];
    if (contrast(k.achtergrond, k.accent) < 3) w.push('De accentkleur valt weg tegen de achtergrond, dus de titel is slecht leesbaar.');
    if (contrast(k.licht, k.tekst) < 4.5) w.push('De tekstkleur is slecht leesbaar op de lichte kleur (antwoorden en uitslag).');
    if (contrast(k.licht, k.primair) < 4.5) w.push('De primaire kleur is slecht leesbaar op de lichte kleur (titel van de uitslag).');
    return w;
  }, [config.kleuren]);

  function kiesThema(naam: ThemaNaam) {
    setConfig((c) => ({ ...c, thema: naam, kleuren: { ...THEMAS[naam].kleuren } }));
  }

  function zetLettertype(plek: LettertypePlek, waarde: Lettertype) {
    setConfig((c) => ({ ...c, lettertypes: { ...c.lettertypes, [plek]: waarde } }));
  }

  function zetEigenLettertype(sleutel: EigenSleutel, delen: Partial<QuizConfig['eigenLettertype']>) {
    setConfig((c) => {
      const eigen = { ...c[sleutel], ...delen };
      const keuze = EIGEN_LETTERTYPES.find((e) => e.sleutel === sleutel)?.keuze;
      // Is er geen bestand meer, dan kan geen enkel onderdeel het nog gebruiken
      const lettertypes = eigen.normaal || eigen.vet
        ? c.lettertypes
        : Object.fromEntries(Object.entries(c.lettertypes).map(([plek, k]) => [plek, k === keuze ? '' : k])) as QuizConfig['lettertypes'];
      return { ...c, [sleutel]: eigen, lettertypes };
    });
  }

  async function kopieerHuisstijl() {
    try {
      await navigator.clipboard.writeText(huisstijlTekst(config));
      setHuisBericht({ soort: 'ok', regels: ['Je kleuren en lettertypes staan op je klembord. Plak ze ergens veilig, bijvoorbeeld in een notitie.'] });
    } catch {
      setHuisPlakVeld(huisstijlTekst(config));
      setHuisBericht({ soort: 'fout', regels: ['Kopiëren lukt niet in deze browser. Selecteer de tekst hieronder en kopieer hem zelf.'] });
    }
  }

  function pasHuisstijlToe(tekst: string) {
    const uitkomst = huisstijlToepassen(config, tekst);
    if (uitkomst.ok) {
      setConfig(uitkomst.config);
      setHuisPlakVeld(null);
      setHuisBericht({ soort: 'ok', regels: ['De kleuren zijn toegepast. Kijk in het voorbeeld en klik op Opslaan als je ze wilt houden.'] });
    } else {
      setHuisBericht({ soort: 'fout', regels: [uitkomst.regel] });
    }
  }

  async function plakHuisstijl() {
    try {
      pasHuisstijlToe(await navigator.clipboard.readText());
    } catch {
      // Sommige browsers laten het klembord niet zomaar lezen: dan plakt de gebruiker zelf in een vak
      setHuisPlakVeld('');
      setHuisBericht({ soort: 'ok', regels: ['Plak je kleuren in het vak hieronder en klik op Toepassen.'] });
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="mb-1 text-sm font-medium">Kies een thema</p>
        <p className="mb-3 text-xs text-slate-500">
          Je gebruikt het thema {THEMAS[config.thema].naam}{kleurenAangepast ? ', met eigen kleuren' : ''}. Een thema zet de kleuren. Daarna pas je alles nog aan.
          Wil je helemaal je eigen huisstijl? Kies dan &quot;Eigen huisstijl&quot; en zet hieronder je kleuren, lettertypes, logo en achtergrond.
        </p>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3" role="group" aria-label="Thema's">
          {THEMA_SLEUTELS.map((n) => {
            const t = THEMAS[n];
            const actief = n === config.thema;
            return (
              <button
                key={n}
                type="button"
                onClick={() => kiesThema(n)}
                aria-pressed={actief}
                className={`rounded-xl border-2 bg-white p-2 text-left transition-colors ${actief ? 'border-emerald-700 ring-2 ring-emerald-200' : 'border-slate-200 hover:border-slate-400'}`}
              >
                <span className="block rounded-lg p-2" style={{ background: t.kleuren.achtergrond }}>
                  <span className="mb-1.5 block h-1.5 w-12 rounded-full" style={{ background: t.kleuren.accent }} />
                  <span className="block rounded p-1" style={{ background: t.kleuren.licht }}>
                    <span className="block h-1.5 w-full rounded-full" style={{ background: t.kleuren.tekst, opacity: 0.55 }} />
                    <span className="mt-1 block h-2.5 w-8 rounded-full" style={{ background: t.kleuren.secundair }} />
                  </span>
                </span>
                <span className="mt-2 block text-sm font-semibold">{t.naam}{actief ? ' ✓' : ''}</span>
                <span className="block text-xs text-slate-500">{t.omschrijving}</span>
              </button>
            );
          })}
        </div>
      </div>

      <p className="text-xs text-slate-500">
        Wijs een kleur aan: in het voorbeeld lichten de onderdelen op die deze kleur gebruiken.
        {achtergrondActief && ' Je gebruikt een eigen achtergrondafbeelding: de achtergrondkleur zie je alleen even terwijl die laadt.'}
      </p>
      <div className="grid gap-4 sm:grid-cols-2">
        <KleurVeld sleutel="achtergrond" gebruikt={KLEUR_GEBRUIK.achtergrond} opMarkeer={opMarkeer} label="Achtergrond van de kaart" waarde={config.kleuren.achtergrond} onChange={(h) => zetKleur('achtergrond', h)} />
        <KleurVeld sleutel="accent" gebruikt={KLEUR_GEBRUIK.accent} opMarkeer={opMarkeer} label="Accentkleur" waarde={config.kleuren.accent} onChange={(h) => zetKleur('accent', h)} />
        <KleurVeld sleutel="licht" gebruikt={KLEUR_GEBRUIK.licht} opMarkeer={opMarkeer} label="Lichte kleur" waarde={config.kleuren.licht} onChange={(h) => zetKleur('licht', h)} />
        <KleurVeld sleutel="primair" gebruikt={KLEUR_GEBRUIK.primair} opMarkeer={opMarkeer} label="Primaire kleur" waarde={config.kleuren.primair} onChange={(h) => zetKleur('primair', h)} />
        <KleurVeld sleutel="secundair" gebruikt={KLEUR_GEBRUIK.secundair} opMarkeer={opMarkeer} label="Secundaire kleur" waarde={config.kleuren.secundair} onChange={(h) => zetKleur('secundair', h)} />
        <KleurVeld sleutel="tekst" gebruikt={KLEUR_GEBRUIK.tekst} opMarkeer={opMarkeer} label="Tekstkleur" waarde={config.kleuren.tekst} onChange={(h) => zetKleur('tekst', h)} />
      </div>

      {waarschuwingen.length > 0 && (
        <div className="rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900">
          {waarschuwingen.map((w) => <p key={w}>{w}</p>)}
        </div>
      )}

      <div className="rounded-lg border border-slate-200 bg-white p-3">
        <p className="text-sm font-medium">Bewaar je huisstijl</p>
        <p className="mb-2 text-xs text-slate-500">Zet je kleuren en lettertypes op je klembord om ze te bewaren, of plak ze terug. Je teksten en vragen blijven zoals ze zijn.</p>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={kopieerHuisstijl} className={KNOP}>Kopieer mijn kleuren</button>
          <button type="button" onClick={plakHuisstijl} className={KNOP}>Plak kleuren</button>
        </div>
        {huisPlakVeld !== null && (
          <div className="mt-2 space-y-2">
            <textarea className={`${INPUT} font-mono`} rows={6} value={huisPlakVeld} spellCheck={false} aria-label="Kleuren plakken" onChange={(e) => setHuisPlakVeld(e.target.value)} />
            <button type="button" onClick={() => pasHuisstijlToe(huisPlakVeld)} disabled={!huisPlakVeld.trim()} className={KNOP_PRIMAIR}>Toepassen</button>
          </div>
        )}
        {huisBericht && (
          <p role={huisBericht.soort === 'fout' ? 'alert' : 'status'} className={`mt-2 text-sm ${huisBericht.soort === 'ok' ? 'text-emerald-800' : 'text-red-800'}`}>
            {huisBericht.regels.join(' ')}
          </p>
        )}
      </div>

      <Veld label="Grootte van de titel" hint="100% is de standaardgrootte. Een lange titel past beter met een kleinere grootte. Op een telefoon is de kaart smal: een heel grote titel breekt daar lange woorden af.">
        <div className="flex items-center gap-3">
          <input type="range" min={60} max={200} step={5} value={config.titelGrootte} onChange={(e) => zet('titelGrootte', Number(e.target.value))} aria-label="Grootte van de titel in procenten" className="h-2 flex-1 cursor-pointer" />
          <span className="w-14 text-right text-sm tabular-nums">{config.titelGrootte}%</span>
          <button type="button" onClick={() => zet('titelGrootte', 100)} disabled={config.titelGrootte === 100} className={KNOP}>Standaard</button>
        </div>
      </Veld>

      <fieldset className="space-y-3 rounded-lg border border-slate-200 bg-white p-4">
        <legend className="px-1 text-sm font-medium">Lettertypes</legend>
        <p className="text-xs text-slate-500">Kies per onderdeel een lettertype. Onder de keuze zie je meteen hoe het eruitziet.</p>
        {(Object.keys(LETTERTYPE_PLEKKEN) as LettertypePlek[]).map((plek) => {
          const gekozen = lettertypeVoor(config, plek);
          return (
            <Veld key={plek} label={LETTERTYPE_PLEKKEN[plek].naam} hint={LETTERTYPE_PLEKKEN[plek].uitleg}>
              <select className={INPUT} value={gekozen} onChange={(e) => zetLettertype(plek, e.target.value as Lettertype)}>
                {(Object.keys(LETTERTYPES) as Lettertype[]).map((l) => ({ l, eigen: eigenGebruik.find((e) => e.keuze === l) })).filter(({ l, eigen }) => (l !== 'eigen' && l !== 'eigen2') || eigen?.aanwezig).map(({ l, eigen }) => <option key={l} value={l}>{eigen ? eigen.naam : LETTERTYPES[l].naam}</option>)}
              </select>
              <p className="mt-1 text-lg text-slate-700" style={{ fontFamily: LETTERTYPES[gekozen].stack }}>Welk antwoord kies jij? 1 2 3</p>
            </Veld>
          );
        })}
        <div className="space-y-2 rounded-lg border border-slate-200 bg-slate-50 p-3">
          <p className="text-sm font-medium">Eigen lettertypes (optioneel)</p>
          <p className="text-xs text-slate-500">
            Upload tot twee lettertypes die je zelf hebt. Bij elk lettertype upload je een bestand voor gewone tekst en eventueel een voor vette tekst
            (otf, ttf, woff of woff2, maximaal 2 MB per bestand). Daarna kies je ze hierboven bij elk onderdeel, net als de andere lettertypes.
          </p>
          <p className="rounded-lg border border-amber-300 bg-amber-50 p-2 text-xs text-amber-950">
            <strong>Let op de licentie.</strong> Een lettertype op een website tonen is vaak een andere licentie dan een lettertype op je computer gebruiken. Controleer of jouw licentie webgebruik toestaat.
            De bestanden laden alleen vanaf deze pagina, maar een bezoeker kan ze met de ontwikkelaarstools van zijn browser nog steeds downloaden. Echt geheim blijft een lettertype op een website nooit.
          </p>
          {EIGEN_LETTERTYPES.map(({ sleutel, kop }) => (
            <div key={sleutel} className="space-y-2 rounded-lg border border-slate-200 bg-white p-3">
              <p className="text-sm font-semibold">{kop}</p>
              <Veld label="Naam van het lettertype" hint="Alleen voor jezelf, zodat je het hierboven herkent.">
                <input className={INPUT} value={config[sleutel].naam} maxLength={40} onChange={(e) => zetEigenLettertype(sleutel, { naam: e.target.value })} placeholder="Bijvoorbeeld de naam van je huisstijllettertype" />
              </Veld>
              <div className="grid gap-2 sm:grid-cols-2">
                <LettertypeUpload label="Gewoon" id={config[sleutel].normaal} onId={(id) => zetEigenLettertype(sleutel, { normaal: id })} onWis={() => zetEigenLettertype(sleutel, { normaal: '' })} />
                <LettertypeUpload label="Vet (optioneel)" id={config[sleutel].vet} onId={(id) => zetEigenLettertype(sleutel, { vet: id })} onWis={() => zetEigenLettertype(sleutel, { vet: '' })} />
              </div>
            </div>
          ))}
        </div>
      </fieldset>

      <div className="space-y-3 border-t border-slate-200 pt-4">
        <p className="text-sm font-medium">Logo</p>
        {config.logoUrl && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={config.logoUrl} alt="Je logo" className="max-h-16 max-w-full rounded border border-slate-200 bg-slate-200 p-2" />
        )}
        <Veld label="Link naar je logo" hint="Plak een link die met https:// begint, of upload hieronder een bestand (png, jpg, webp of gif, max 2 MB).">
          <input className={INPUT} value={config.logoUrl} onChange={(e) => zet('logoUrl', e.target.value.trim())} placeholder="https://" />
        </Veld>
        <div className="flex flex-wrap gap-2">
          <UploadKnop label="Logo uploaden" onUrl={(url) => zet('logoUrl', url)} />
          {config.logoUrl && <button type="button" onClick={() => zet('logoUrl', '')} className={KNOP}>Logo weghalen</button>}
        </div>
      </div>

      <details className="rounded-lg border border-slate-200 bg-slate-50 p-3">
        <summary className="cursor-pointer text-sm font-medium">Eigen achtergrondafbeelding (optioneel){achtergrondActief && <span className="ml-2 rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-semibold text-emerald-800">in gebruik</span>}</summary>
        <div className="mt-3 space-y-3">
          <p className="text-xs text-slate-500">
            Zet een eigen afbeelding achter de kaart van je quiz. De vragen, antwoorden en knoppen komen eroverheen. Zolang je een afbeelding gebruikt, doet de achtergrondkleur niet mee.
          </p>
          <div className="space-y-1 rounded-lg border border-sky-200 bg-sky-50 p-3 text-xs text-sky-950">
            <p className="font-semibold">Zo maak je hem</p>
            <ul className="ml-4 list-disc space-y-1">
              <li><strong>Computer en laptop</strong> (schermen vanaf 768 px breed): <strong>{maten.computer.breedte} × {maten.computer.hoogte} px</strong>. De kaart is dan 672 px breed. Wij rekenen twee keer zo groot, zodat het ook op een scherm met veel pixels scherp blijft.</li>
              <li><strong>Telefoon</strong>: <strong>{maten.telefoon.breedte} × {maten.telefoon.hoogte} px</strong>. De kaart is op een telefoon ongeveer 370 px breed. Let op: de quiz in je Kennis Shop-les is meestal smaller dan 768 px en laat dus ook de <strong>telefoonversie</strong> zien. Lever die dus zeker aan.</li>
              <li>Heb je er maar één? Dan gebruikt de pagina die voor alle schermen. Past de verhouding niet precies, dan wordt de afbeelding bijgesneden en vult hij de kaart helemaal. Houd belangrijke dingen dus in het midden.</li>
              <li>De hoogte hangt af van je langste scherm en is een schatting. Kies rustig beeld waar de tekst goed op afsteekt. Jpg of webp, maximaal 2 MB.</li>
            </ul>
          </div>
          {([
            { sleutel: 'achtergrondAfbeelding', kop: 'Computer en laptop', maat: `${maten.computer.breedte} × ${maten.computer.hoogte} px` },
            { sleutel: 'achtergrondAfbeeldingMobiel', kop: 'Telefoon', maat: `${maten.telefoon.breedte} × ${maten.telefoon.hoogte} px` },
          ] as const).map(({ sleutel, kop, maat }) => (
            <div key={sleutel} className="space-y-2 rounded-lg border border-slate-200 bg-white p-3">
              <p className="text-sm font-semibold">{kop} <span className="font-normal text-slate-500">({maat})</span></p>
              {config.opties[sleutel] && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={config.opties[sleutel]} alt="" className="max-h-40 rounded-lg border border-slate-200 object-contain" style={{ background: config.kleuren.achtergrond }} />
              )}
              <div className="flex flex-wrap items-start gap-2">
                <UploadKnop label={config.opties[sleutel] ? 'Vervang afbeelding' : 'Afbeelding uploaden'} onUrl={(url) => zetOptie(sleutel, url)} />
                {config.opties[sleutel] && <button type="button" onClick={() => zetOptie(sleutel, '')} className={KNOP}>Verwijder</button>}
              </div>
              <Veld label="Of plak een link" hint="Een link die met https:// begint.">
                <input className={INPUT} value={config.opties[sleutel]} maxLength={500} onChange={(e) => zetOptie(sleutel, e.target.value.trim())} placeholder="https://" />
              </Veld>
            </div>
          ))}
          {achtergrondActief && (
            <div className="space-y-3 rounded-lg border border-slate-200 bg-white p-3">
              <fieldset>
                <legend className="text-sm font-semibold">Kleur van de titel en de tekst op de afbeelding</legend>
                <div className="mt-1 space-y-1 text-sm">
                  <label className="flex items-center gap-2"><input type="radio" name="achtergrondTekst" checked={config.opties.achtergrondTekst === 'licht'} onChange={() => zetOptie('achtergrondTekst', 'licht')} /> Lichte tekst (voor een donkere afbeelding)</label>
                  <label className="flex items-center gap-2"><input type="radio" name="achtergrondTekst" checked={config.opties.achtergrondTekst === 'donker'} onChange={() => zetOptie('achtergrondTekst', 'donker')} /> Donkere tekst (voor een lichte afbeelding)</label>
                </div>
              </fieldset>
              <Veld label="Laag over de afbeelding" hint={`Een ${config.opties.achtergrondTekst === 'licht' ? 'donkere' : 'lichte'} laag over je afbeelding maakt de tekst beter leesbaar. 0% laat de afbeelding helemaal zoals hij is.`}>
                <div className="flex items-center gap-3">
                  <input type="range" min={0} max={80} step={5} value={config.opties.achtergrondLaag} onChange={(e) => zetOptie('achtergrondLaag', Number(e.target.value))} aria-label="Sterkte van de laag over de afbeelding in procenten" className="h-2 flex-1 cursor-pointer" />
                  <span className="w-14 text-right text-sm tabular-nums">{config.opties.achtergrondLaag}%</span>
                </div>
              </Veld>
            </div>
          )}
        </div>
      </details>
    </div>
  );
}
