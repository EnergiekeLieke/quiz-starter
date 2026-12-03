'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import DeelKnop from '@/components/DeelKnop';
import EigenLettertypeStijl from '@/components/EigenLettertypeStijl';
import Feestconfetti from '@/components/Feestconfetti';
import InschrijfFormulier from '@/components/InschrijfFormulier';
import ScoreRing from '@/components/ScoreRing';
import { koppelingOntbreekt } from '@/lib/koppeling/bouw';
import type { Bereik, QuizConfig, QuizKnop, Uitkomst, Vraag } from '@/lib/config';
import { cssVariabelen, heeftAchtergrondAfbeelding } from '@/lib/kleur';
import { maakOpmaak } from '@/lib/opmaak';
import { alleBeantwoord, isGoed, uitslagKennis, uitslagPersoonlijkheid } from '@/lib/scoring';
import { tekstenVoor, vulIn } from '@/lib/teksten';
import { metVoornaam } from '@/lib/voornaam';

// Alle kleuren komen uit de instellingen (zie lib/kleur.ts en tailwind.config.ts): gebruik hier dus de namen
// nacht, goud, licht, primair, secundair, inkt, opach, oppri en opsec, en geen vaste hex-codes.
// Alleen "goed" en "fout" hebben een vaste kleur (groen en rood), met een teken erbij zodat het niet alleen aan kleur hangt.

const KNOP_HOOFD = 'quiz-deel inline-flex items-center justify-center rounded-full bg-secundair px-6 py-3 text-base font-semibold text-opsec shadow transition hover:brightness-110 focus-visible:outline-goud disabled:cursor-not-allowed disabled:opacity-50';
const KNOP_START = 'quiz-deel inline-flex items-center justify-center rounded-full bg-secundair px-8 py-4 text-lg font-semibold text-opsec shadow-lg transition hover:-translate-y-0.5 hover:brightness-110 focus-visible:outline-goud';
const KNOP_DEEL = 'quiz-deel inline-flex items-center justify-center rounded-full border-2 border-goud px-6 py-3 text-base font-semibold text-opach transition hover:bg-goud/20 focus-visible:outline-goud';
const KNOP_ZACHT = 'quiz-deel inline-flex items-center justify-center rounded-full border border-goud/70 px-5 py-2.5 text-sm text-opach transition hover:bg-goud/20 focus-visible:outline-goud disabled:cursor-not-allowed disabled:opacity-40';

type Scherm = 'start' | 'vraag' | 'uitslag';

interface Props {
  config: QuizConfig;
  /** Ingebed in een iframe: doorzichtige achtergrond en weinig marge */
  embed?: boolean;
  /** Voorbeeldmodus in de editor */
  preview?: boolean;
  /** De kleur die in de editor wordt aangewezen: onderdelen met die kleur lichten op */
  markeer?: string | null;
  /** De voornaam uit de link (?voornaam=), al schoongemaakt */
  voornaam?: string;
}

function dooreen(n: number): number[] {
  const lijst = Array.from({ length: n }, (_, i) => i);
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [lijst[i], lijst[j]] = [lijst[j], lijst[i]];
  }
  return lijst;
}

const volgorde = (n: number) => Array.from({ length: n }, (_, i) => i);

// Een knop met link: opent in een nieuw of hetzelfde venster, en alleen als de link met https:// begint
function LinkKnop({ knop, standaard, openen, hoofd }: { knop: QuizKnop; standaard: string; openen: 'nieuw' | 'zelfde'; hoofd: boolean }) {
  if (!knop.aan || !/^https:\/\//i.test(knop.url)) return null;
  const nieuw = openen === 'nieuw';
  return (
    <a
      href={knop.url}
      target={nieuw ? '_blank' : '_top'}
      rel={nieuw ? 'noopener noreferrer' : undefined}
      className={hoofd ? KNOP_HOOFD : KNOP_ZACHT}
    >
      {knop.label || standaard}
    </a>
  );
}

function Afbeelding({ src, className = '' }: { src: string; className?: string }) {
  if (!src) return null;
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt="" className={`mx-auto max-h-56 max-w-full rounded-2xl object-contain ${className}`} />;
}

export default function Quiz({ config: ruweConfig, embed = false, preview = false, markeer = null, voornaam = '' }: Props) {
  const config = useMemo(() => metVoornaam(ruweConfig, voornaam), [ruweConfig, voornaam]);
  const { opties, vragen } = config;
  const t = useMemo(() => tekstenVoor(config), [config]);
  const variabelen = useMemo(() => cssVariabelen(config) as React.CSSProperties, [config]);
  const metAfbeelding = heeftAchtergrondAfbeelding(opties);

  const [scherm, setScherm] = useState<Scherm>('start');
  const [positie, setPositie] = useState(0);
  const [keuzes, setKeuzes] = useState<number[]>([]);
  // De volgorde van de vragen en van de antwoorden, bepaald bij het starten (dan is er geen verschil tussen server en browser)
  const [vragenVolgorde, setVragenVolgorde] = useState<number[] | null>(null);
  const [antwoordVolgorde, setAntwoordVolgorde] = useState<number[][] | null>(null);
  const kop = useRef<HTMLHeadingElement>(null);
  const eersteKeer = useRef(true);

  const direct = config.type === 'kennis' && opties.directFeedback;

  // Een volgorde die niet meer past bij het aantal vragen (de beheerder past ze live aan in het voorbeeld) negeren we
  const volgordeVragen = vragenVolgorde && vragenVolgorde.length === vragen.length ? vragenVolgorde : volgorde(vragen.length);
  const vraagNr = volgordeVragen[Math.min(positie, vragen.length - 1)] ?? 0;
  const vraag: Vraag | undefined = vragen[vraagNr];

  const antwoordenVolgorde = (nr: number): number[] => {
    const aantal = vragen[nr]?.antwoorden.length ?? 0;
    const bewaard = antwoordVolgorde?.[nr];
    return bewaard && bewaard.length === aantal ? bewaard : volgorde(aantal);
  };

  // Bij elke stap: naar boven scrollen (in een iframe scrollt alleen de quiz zelf) en de kop voorlezen via de focus
  useEffect(() => {
    if (eersteKeer.current) {
      eersteKeer.current = false;
      return;
    }
    kop.current?.focus({ preventScroll: true });
    window.scrollTo({ top: 0 });
  }, [scherm, positie]);

  function start() {
    if (opties.vragenDooreen) setVragenVolgorde(dooreen(vragen.length));
    else setVragenVolgorde(null);
    setAntwoordVolgorde(opties.antwoordenDooreen ? vragen.map((v) => dooreen(v.antwoorden.length)) : null);
    setKeuzes([]);
    setPositie(0);
    setScherm('vraag');
  }

  function opnieuw() {
    setKeuzes([]);
    setPositie(0);
    setVragenVolgorde(null);
    setAntwoordVolgorde(null);
    setScherm('start');
  }

  function kies(antwoordNr: number) {
    // Bij directe feedback staat een beantwoorde vraag vast
    if (direct && (keuzes[vraagNr] ?? -1) >= 0) return;
    setKeuzes((k) => {
      const nieuw = [...k];
      for (let i = 0; i < vragen.length; i++) nieuw[i] = nieuw[i] ?? -1;
      nieuw[vraagNr] = antwoordNr;
      return nieuw;
    });
  }

  function verder() {
    if (positie + 1 >= vragen.length) setScherm('uitslag');
    else setPositie(positie + 1);
  }

  function terug() {
    if (positie > 0) setPositie(positie - 1);
    else setScherm('start');
  }

  const gekozen = keuzes[vraagNr] ?? -1;
  const vastgezet = direct && gekozen >= 0;
  const laatste = positie + 1 >= vragen.length;

  const kaartKlassen = `quiz-vlak quiz-kaart relative mx-auto w-full max-w-2xl rounded-3xl border-4 border-goud text-opach shadow-xl ${metAfbeelding ? 'quiz-achtergrond' : 'bg-nacht'} px-5 py-7 sm:px-10 sm:py-10`;

  // ─── Delen van het scherm ───────────────────────────────────
  const logo = config.logoUrl && (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={config.logoUrl} alt="" className="mx-auto mb-4 max-h-16 w-auto max-w-full object-contain sm:max-h-20" />
  );

  const minuten = Math.max(1, Math.round((vragen.length * 15) / 60));
  const startScherm = (
    <div className="quiz-stap text-left">
      {config.startAfbeelding ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={config.startAfbeelding} alt="" className="mb-5 h-44 w-full rounded-2xl object-cover sm:h-60" />
      ) : logo || (
        <div aria-hidden className="mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-goud font-titel text-3xl font-bold text-nacht shadow-md">{config.type === 'kennis' ? '?' : '✦'}</div>
      )}
      <h1 ref={kop} tabIndex={-1} className="quiz-titel quiz-deel font-titel font-bold text-goud outline-none" data-kleur="accent">{config.titel}</h1>
      {config.ondertitel && <p className="font-onder mt-3 text-base opacity-90 sm:text-lg">{maakOpmaak(config.ondertitel)}</p>}
      {config.intro && <p className="font-onder mt-4 max-w-prose whitespace-pre-line text-base leading-relaxed opacity-90">{maakOpmaak(config.intro)}</p>}
      <p className="mt-5 flex flex-wrap items-center gap-2 text-sm">
        <span className="rounded-full border border-goud/60 px-3 py-1 opacity-90">{vragen.length === 1 ? '1 vraag' : `${vragen.length} vragen`}</span>
        <span className="rounded-full border border-goud/60 px-3 py-1 opacity-90">ongeveer {minuten} {minuten === 1 ? 'minuut' : 'minuten'}</span>
      </p>
      <button type="button" onClick={start} className={`${KNOP_START} mt-7`} data-kleur="secundair">{t.start}<span aria-hidden className="ml-2">→</span></button>
    </div>
  );

  const vraagScherm = vraag && (
    <div className="quiz-stap" key={`${positie}-${vraagNr}`}>
      {logo}
      {opties.toonVoortgang && (
        <div className="mb-5">
          <p className="text-sm font-medium opacity-90" aria-live="polite">{vulIn(t.voortgang, { nr: positie + 1, totaal: vragen.length })}</p>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-opach/20" role="progressbar" aria-valuemin={0} aria-valuemax={vragen.length} aria-valuenow={positie + 1} aria-label="Voortgang">
            <div className="quiz-deel h-full rounded-full bg-goud transition-all duration-500" data-kleur="accent" style={{ width: `${((positie + 1) / vragen.length) * 100}%` }} />
          </div>
        </div>
      )}
      <h2 ref={kop} tabIndex={-1} className="font-vraag text-xl font-bold leading-snug outline-none sm:text-2xl">{maakOpmaak(vraag.tekst)}</h2>
      <Afbeelding src={vraag.afbeelding} className="mt-4" />
      <div role="group" aria-label="Antwoorden" className="mt-5 space-y-3">
        {antwoordenVolgorde(vraagNr).map((orig, pos) => {
          const a = vraag.antwoorden[orig];
          if (!a) return null;
          const gekozenDit = gekozen === orig;
          let stijl = 'border-goud/60 bg-licht text-inkt hover:border-goud hover:bg-licht';
          let teken = '';
          let letter = 'bg-primair text-oppri';
          if (vastgezet) {
            if (a.goed) { stijl = 'border-emerald-600 bg-emerald-100 text-emerald-950'; teken = '✓'; letter = 'bg-emerald-600 text-white'; }
            else if (gekozenDit) { stijl = 'border-red-600 bg-red-100 text-red-950'; teken = '✗'; letter = 'bg-red-600 text-white'; }
            else { stijl = 'border-transparent bg-licht/60 text-inkt/70'; letter = 'bg-primair/40 text-oppri'; }
          } else if (gekozenDit) {
            stijl = 'border-goud bg-licht text-inkt ring-4 ring-goud/60';
            letter = 'bg-goud text-nacht';
          }
          const beweging = vastgezet ? (a.goed ? 'quiz-pop' : gekozenDit ? 'quiz-schud' : '') : 'hover:-translate-y-0.5 hover:shadow-md';
          return (
            <button
              key={orig}
              type="button"
              onClick={() => kies(orig)}
              aria-pressed={gekozenDit}
              aria-disabled={vastgezet}
              className={`quiz-deel font-antwoord flex w-full items-center gap-3 rounded-2xl border-2 px-4 py-3 text-left text-base transition focus-visible:outline-goud ${stijl} ${beweging} ${vastgezet ? 'cursor-default' : ''}`}
              data-kleur="licht accent"
            >
              <span aria-hidden className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-bold transition ${letter}`}>{String.fromCharCode(65 + pos)}</span>
              <span className="flex-1">{maakOpmaak(a.tekst)}</span>
              {teken && <span aria-hidden className="text-lg font-bold">{teken}</span>}
              {vastgezet && a.goed && <span className="sr-only">Goed antwoord</span>}
              {vastgezet && gekozenDit && !a.goed && <span className="sr-only">Jouw antwoord, niet goed</span>}
            </button>
          );
        })}
      </div>

      {vastgezet && vraag && (
        <div role="status" className="quiz-stap quiz-vlak font-tekst mt-5 rounded-2xl bg-licht p-4 text-inkt" data-kleur="licht">
          <p className="font-bold">{isGoed(vraag, gekozen) ? t.goed : t.fout}</p>
          {vraag.uitleg && <p className="mt-1 whitespace-pre-line text-sm leading-relaxed">{maakOpmaak(vraag.uitleg)}</p>}
        </div>
      )}

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        {opties.terugKnop && positie > 0 ? (
          <button type="button" onClick={terug} className={KNOP_ZACHT}>{t.vorige}</button>
        ) : <span />}
        <button type="button" onClick={verder} disabled={gekozen < 0} className={KNOP_HOOFD} data-kleur="secundair">
          {laatste ? t.uitslag : t.volgende}
        </button>
      </div>
    </div>
  );

  const uitslagScherm = (() => {
    if (config.type === 'kennis') {
      const u = uitslagKennis(config, keuzes);
      const bereik: Bereik | null = u.bereik;
      const knop = bereik?.knop.aan ? bereik.knop : config.uitslagKnop;
      return uitslagBlok({
        label: t.uitslagKop,
        score: vulIn(t.score, { score: u.score, totaal: u.totaal }),
        titel: bereik?.titel ?? '',
        tekst: bereik?.tekst ?? '',
        afbeelding: bereik?.afbeelding ?? '',
        knop,
        overzicht: opties.toonOverzicht,
        uitslagIndex: bereik ? config.bereiken.indexOf(bereik) : -1,
        scoreGetal: u.score,
        ring: { score: u.score, totaal: u.totaal },
        feest: u.totaal > 0 && u.score / u.totaal >= 0.7,
      });
    }
    const u = uitslagPersoonlijkheid(config, keuzes);
    const uitkomst: Uitkomst | null = u.uitkomst;
    const knop = uitkomst?.knop.aan ? uitkomst.knop : config.uitslagKnop;
    return uitslagBlok({
      label: t.uitslagKop, score: '', titel: uitkomst?.naam ?? '', tekst: uitkomst?.tekst ?? '', afbeelding: uitkomst?.afbeelding ?? '', knop, overzicht: false,
      uitslagIndex: uitkomst ? config.uitkomsten.indexOf(uitkomst) : -1,
      scoreGetal: 0,
      feest: !!uitkomst,
    });
  })();

  function uitslagBlok(d: { label: string; score: string; titel: string; tekst: string; afbeelding: string; knop: QuizKnop; overzicht: boolean; uitslagIndex: number; scoreGetal: number; ring?: { score: number; totaal: number }; feest?: boolean }) {
    const compleet = alleBeantwoord(keuzes, vragen.length);
    const koppelingKlaar = config.koppeling.aan && koppelingOntbreekt(config).length === 0;
    return (
      <div className="quiz-stap text-left">
        {d.feest && <Feestconfetti />}
        {logo}
        <p className="text-sm font-medium uppercase tracking-wide opacity-80">{d.label}</p>
        <div className={d.ring ? 'mt-3 flex flex-wrap items-center gap-x-6 gap-y-2' : ''}>
          {d.ring && <ScoreRing score={d.ring.score} totaal={d.ring.totaal} />}
          <h2 ref={kop} tabIndex={-1} className={`quiz-deel font-titel text-3xl font-bold text-goud outline-none sm:text-4xl ${d.ring ? '' : 'mt-2'}`} data-kleur="accent">
            {d.score || d.titel}
          </h2>
        </div>
        <div className="quiz-vlak font-tekst mt-5 rounded-3xl bg-licht p-5 text-left text-inkt sm:p-7" data-kleur="licht">
          {d.score && d.titel && <h3 className="font-titel text-xl font-bold text-primair sm:text-2xl">{d.titel}</h3>}
          <Afbeelding src={d.afbeelding} className={d.score && d.titel ? 'mt-3' : ''} />
          {d.tekst && <p className="mt-3 whitespace-pre-line text-base leading-relaxed first:mt-0">{maakOpmaak(d.tekst)}</p>}
          {!d.titel && !d.tekst && !d.score && <p className="text-base">Bedankt voor het meedoen!</p>}
          {!compleet && preview && <p className="mt-3 text-xs text-inkt/60">Je hebt in het voorbeeld niet alle vragen beantwoord, dus de uitslag kan afwijken.</p>}
        </div>

        {d.overzicht && config.type === 'kennis' && (
          <ol className="font-tekst mt-5 space-y-2 text-left text-sm">
            {vragen.map((v, i) => {
              const goed = isGoed(v, keuzes[i] ?? -1);
              const juist = v.antwoorden.find((a) => a.goed);
              return (
                <li key={i} className="rounded-xl bg-licht/90 p-3 text-inkt">
                  <span aria-hidden className={`mr-2 font-bold ${goed ? 'text-emerald-700' : 'text-red-700'}`}>{goed ? '✓' : '✗'}</span>
                  <span className="sr-only">{goed ? 'Goed: ' : 'Niet goed: '}</span>
                  {maakOpmaak(v.tekst)}
                  {!goed && juist && <span className="mt-1 block text-xs opacity-80">Goed antwoord: {maakOpmaak(juist.tekst)}</span>}
                </li>
              );
            })}
          </ol>
        )}

        {koppelingKlaar && <InschrijfFormulier koppeling={config.koppeling} uitslagIndex={d.uitslagIndex} score={d.scoreGetal} preview={preview} />}
        {preview && config.koppeling.aan && !koppelingKlaar && (
          <p className="font-tekst mt-6 rounded-2xl bg-licht p-3 text-left text-xs text-inkt">Het inschrijfformulier staat aan maar is nog niet compleet: {koppelingOntbreekt(config).join(' ')}</p>
        )}

        <div className="mt-6 flex flex-col items-start gap-3">
          <LinkKnop knop={d.knop} standaard="Meer informatie" openen={config.knoppen.openen} hoofd />
          <LinkKnop knop={config.formulierKnop} standaard="Naar het formulier" openen={config.knoppen.openen} hoofd={!(d.knop.aan && d.knop.url)} />
          <div className="mt-1 flex flex-wrap items-center justify-start gap-3">
            {opties.opnieuw && <button type="button" onClick={opnieuw} className={KNOP_ZACHT}>{t.opnieuw}</button>}
            {opties.delen && <DeelKnop titel={config.titel} sjabloon={opties.delenTekst} eigenLink={opties.delenUrl} className={KNOP_DEEL} />}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      style={variabelen}
      data-markeer={preview && markeer ? markeer : undefined}
      className={`${embed ? 'relative p-2' : 'quiz-pagina min-h-screen bg-licht px-3 py-6 sm:px-4 sm:py-10'} quiz-vlak`}
      data-kleur="licht"
    >
      <EigenLettertypeStijl eigen={config.eigenLettertype} eigen2={config.eigenLettertype2} />
      <main className={kaartKlassen} data-kleur="achtergrond">
        {scherm === 'start' && startScherm}
        {scherm === 'vraag' && vraagScherm}
        {scherm === 'uitslag' && uitslagScherm}
        {config.footer && (
          <p className="font-onder mt-8 text-left text-xs opacity-70">{maakOpmaak(config.footer)}</p>
        )}
      </main>
    </div>
  );
}
