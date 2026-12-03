'use client';

import { AfbeeldingVeld, type SetConfig } from '@/components/beheer/hulp';
import OpmaakVeld from '@/components/beheer/OpmaakVeld';
import { INPUT, Veld } from '@/components/beheer/velden';
import { QUIZ_TYPES, QUIZ_TYPE_NAMEN, type QuizConfig, type QuizType } from '@/lib/config';
import { deelBericht, deelTekst, STANDAARD_DEELTEKST } from '@/lib/delen';
import { standaardTeksten } from '@/lib/teksten';

interface Props {
  config: QuizConfig;
  setConfig: SetConfig;
  kiesType: (type: QuizType) => void;
}

const TYPE_UITLEG: Record<QuizType, string> = {
  kennis: 'Elke vraag heeft een goed antwoord. De bezoeker ziet zijn score, met een uitslag die bij de score past. Bijvoorbeeld: "Hoe goed ken jij je huid?"',
  persoonlijkheid: 'Elk antwoord hoort bij een uitkomst (een type). De bezoeker ziet welk type hij of zij is. Bijvoorbeeld: "Welk type ondernemer ben jij?"',
};

export default function AlgemeenTab({ config, setConfig, kiesType }: Props) {
  const zet = <K extends keyof QuizConfig>(sleutel: K, waarde: QuizConfig[K]) => setConfig((c) => ({ ...c, [sleutel]: waarde }));
  const zetOptie = <K extends keyof QuizConfig['opties']>(naam: K, waarde: QuizConfig['opties'][K]) => setConfig((c) => ({ ...c, opties: { ...c.opties, [naam]: waarde } }));
  const zetTekst = (naam: keyof QuizConfig['teksten'], waarde: string) => setConfig((c) => ({ ...c, teksten: { ...c.teksten, [naam]: waarde } }));
  const kennis = config.type === 'kennis';
  const standaard = standaardTeksten(config.type);

  const opties: [keyof QuizConfig['opties'], string, boolean][] = [
    ['toonVoortgang', 'Toon "Vraag 2 van 6" met een voortgangsbalk', true],
    ['vragenDooreen', 'Zet de vragen voor elke bezoeker in een andere volgorde', true],
    ['antwoordenDooreen', 'Zet de antwoorden bij elke vraag in een andere volgorde', true],
    ['directFeedback', 'Laat na elk antwoord meteen zien of het goed was, met de uitleg', kennis],
    ['terugKnop', 'Toon een knop om terug te gaan naar de vorige vraag', true],
    ['toonOverzicht', 'Toon op de uitslag een overzicht van wat goed en fout was', kennis],
    ['opnieuw', 'Toon een knop om de quiz opnieuw te doen', true],
    ['delen', 'Toon een knop "Deel met anderen" op de uitslag (WhatsApp, e-mail en sociale media)', true],
  ];

  return (
    <div className="space-y-4">
      <fieldset className="space-y-2">
        <legend className="mb-1 text-sm font-medium">Wat voor quiz is het?</legend>
        <div className="grid gap-3 sm:grid-cols-2" role="group" aria-label="Soort quiz">
          {QUIZ_TYPES.map((t) => {
            const actief = config.type === t;
            return (
              <button
                key={t}
                type="button"
                aria-pressed={actief}
                onClick={() => kiesType(t)}
                className={`rounded-xl border-2 bg-white p-3 text-left transition-colors ${actief ? 'border-emerald-700 ring-2 ring-emerald-200' : 'border-slate-200 hover:border-slate-400'}`}
              >
                <span className="block text-sm font-semibold">{QUIZ_TYPE_NAMEN[t]}{actief ? ' ✓' : ''}</span>
                <span className="mt-1 block text-xs text-slate-600">{TYPE_UITLEG[t]}</span>
              </button>
            );
          })}
        </div>
        <p className="text-xs text-slate-500">Wissel je van soort, dan blijven je vragen staan. Heb je de voorbeeldquiz nog niet aangepast, dan krijg je meteen het voorbeeld van het andere soort.</p>
      </fieldset>

      <Veld label="Titel van de quiz" hint={'Tip: schrijf {voornaam} in je tekst, bijvoorbeeld "Hey {voornaam}!". Komt je bezoeker via een link met ?voornaam=Lieke, dan staat daar Lieke. Zonder naam blijft er gewoon "Hey!" staan.'}>
        <input className={INPUT} value={config.titel} maxLength={80} onChange={(e) => zet('titel', e.target.value)} />
      </Veld>
      <Veld label="Ondertitel"><input className={INPUT} value={config.ondertitel} maxLength={160} onChange={(e) => zet('ondertitel', e.target.value)} /></Veld>
      <OpmaakVeld label="Introtekst op het startscherm" hint={`${config.intro.length} van 600 tekens`} value={config.intro} maxLength={600} rows={3} onChange={(intro) => zet('intro', intro)} />
      <AfbeeldingVeld label="Afbeelding bovenaan het startscherm (optioneel)" waarde={config.startAfbeelding ?? ''} onChange={(url) => zet('startAfbeelding', url)} />
      <Veld label="Tekst onderaan"><input className={INPUT} value={config.footer} maxLength={200} onChange={(e) => zet('footer', e.target.value)} /></Veld>

      <fieldset className="space-y-3 rounded-lg border border-slate-200 bg-white p-4">
        <legend className="px-1 text-sm font-medium">Wat gebeurt er in de quiz?</legend>
        {opties.filter(([, , zichtbaar]) => zichtbaar).map(([naam, uitleg]) => (
          <label key={naam} className="flex items-start gap-3 text-sm">
            <input type="checkbox" checked={Boolean(config.opties[naam])} onChange={(e) => zetOptie(naam, e.target.checked as never)} className="mt-0.5 h-4 w-4" />
            <span>{uitleg}</span>
          </label>
        ))}
      </fieldset>

      {config.opties.delen && (
        <div className="space-y-3">
          <Veld label="Link bij het delen" hint="Laat leeg om te linken naar de pagina waar de bezoeker nu is. Staat de quiz ingesloten op een andere pagina, bijvoorbeeld op je website of in Kennis Shop? Vul dan het adres van die pagina in.">
            <input className={INPUT} value={config.opties.delenUrl} onChange={(e) => zetOptie('delenUrl', e.target.value.trim())} placeholder="https://" />
          </Veld>
          <Veld label="Tekst bij het delen" hint="Laat leeg voor de standaardtekst. Typ {titel} voor de titel van je quiz. De link komt er vanzelf achter.">
            <input className={INPUT} value={config.opties.delenTekst} maxLength={200} onChange={(e) => zetOptie('delenTekst', e.target.value)} placeholder={STANDAARD_DEELTEKST} />
            <p className="mt-1 text-xs text-slate-500">Zo ziet het bericht eruit: {deelBericht(deelTekst(config.titel, config.opties.delenTekst), config.opties.delenUrl || 'https://jouwquiz.nl/')}</p>
          </Veld>
        </div>
      )}

      <fieldset className="space-y-3 rounded-lg border border-slate-200 bg-white p-4">
        <legend className="px-1 text-sm font-medium">Teksten op de pagina</legend>
        <p className="text-xs text-slate-500">
          Laat een vak leeg voor de standaardtekst. Typ {'{nr}'} voor het nummer van de vraag en {'{totaal}'} voor het aantal vragen.
          {kennis && <> Typ {'{score}'} voor het aantal goede antwoorden.</>}
        </p>
        {([
          ['start', 'Knop om te starten'],
          ['volgende', 'Knop naar de volgende vraag'],
          ['vorige', 'Knop terug'],
          ['uitslag', 'Knop na de laatste vraag'],
          ['opnieuw', 'Knop om opnieuw te beginnen'],
          ['voortgang', 'Regel boven de vraag'],
          ...(kennis ? ([['goed', 'Tekst bij een goed antwoord'], ['fout', 'Tekst bij een fout antwoord'], ['score', 'De score']] as const) : []),
          ['uitslagKop', 'Kleine kop boven de uitslag'],
        ] as readonly (readonly [keyof QuizConfig['teksten'], string])[]).map(([naam, label]) => (
          <Veld key={naam} label={label}>
            <input className={INPUT} value={config.teksten[naam]} maxLength={80} onChange={(e) => zetTekst(naam, e.target.value)} placeholder={standaard[naam]} />
          </Veld>
        ))}
      </fieldset>
    </div>
  );
}
