'use client';

import { useId, useState } from 'react';
import type { QuizConfig } from '@/lib/config';
import { maakOpmaak } from '@/lib/opmaak';
import { koppelingTeksten } from '@/lib/teksten';

// Het formulier op de uitslag waarmee de bezoeker zijn e-mailadres achterlaat. De server (app/api/quiz/inschrijven) bepaalt
// zelf welke lijst en tags erbij horen: hier sturen we alleen wat de bezoeker invult, de uitslag en de score.
// Alle kleuren komen uit de thema-namen (zie Quiz.tsx).

interface Props {
  koppeling: QuizConfig['koppeling'];
  /** De plek van de uitslag in de lijst bereiken (kennis) of uitkomsten (persoonlijkheid) */
  uitslagIndex: number;
  score: number;
  /** In het voorbeeld van beheer versturen we niets */
  preview: boolean;
}

const VELD = 'font-antwoord w-full rounded-xl border-2 border-goud/60 bg-licht px-4 py-3 text-base text-inkt placeholder:text-inkt/50 focus-visible:outline-goud';

type Toestand = 'rust' | 'bezig' | 'klaar';

export default function InschrijfFormulier({ koppeling: k, uitslagIndex, score, preview }: Props) {
  const id = useId();
  const t = koppelingTeksten(k);
  const [email, setEmail] = useState('');
  const [voornaam, setVoornaam] = useState('');
  const [toestemming, setToestemming] = useState(false);
  const [hp, setHp] = useState('');
  const [toestand, setToestand] = useState<Toestand>('rust');
  const [fout, setFout] = useState('');

  async function verstuur(e: React.FormEvent) {
    e.preventDefault();
    if (toestand === 'bezig') return;
    setFout('');
    if (!toestemming) {
      setFout('Vink eerst aan dat je toestemming geeft.');
      return;
    }
    // In het voorbeeld van beheer gebeurt er niets met het adres
    if (preview) {
      setToestand('klaar');
      return;
    }
    setToestand('bezig');
    try {
      const res = await fetch('/api/quiz/inschrijven', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, voornaam, uitslagIndex, score, toestemming: true, hp }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        setToestand('klaar');
      } else {
        setFout(typeof data.fout === 'string' ? data.fout : 'Het inschrijven is niet gelukt. Probeer het zo nog eens.');
        setToestand('rust');
      }
    } catch {
      setFout('Het inschrijven is niet gelukt. Controleer je verbinding en probeer het nog eens.');
      setToestand('rust');
    }
  }

  if (toestand === 'klaar') {
    return (
      <div role="status" className="quiz-vlak font-tekst mt-6 rounded-3xl bg-licht p-5 text-center text-inkt" data-kleur="licht">
        <p className="font-bold">{t.bedank}</p>
        {preview && <p className="mt-1 text-xs text-inkt/60">Dit is het voorbeeld: er is niets verstuurd.</p>}
      </div>
    );
  }

  return (
    <form onSubmit={verstuur} noValidate className="quiz-vlak font-tekst mt-6 space-y-3 rounded-3xl border border-goud/60 p-5 text-left" data-kleur="accent">
      <h3 className="font-titel text-xl font-bold text-goud">{t.kop}</h3>
      {t.tekst && <p className="whitespace-pre-line text-sm leading-relaxed opacity-90">{maakOpmaak(t.tekst)}</p>}

      {k.voornaamVragen && (
        <div>
          <label htmlFor={`${id}-naam`} className="mb-1 block text-sm font-medium">Voornaam</label>
          <input id={`${id}-naam`} name="voornaam" autoComplete="given-name" maxLength={60} value={voornaam} onChange={(e) => setVoornaam(e.target.value)} className={VELD} />
        </div>
      )}
      <div>
        <label htmlFor={`${id}-email`} className="mb-1 block text-sm font-medium">E-mailadres</label>
        <input
          id={`${id}-email`}
          name="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          required
          maxLength={200}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          aria-invalid={Boolean(fout) && !email}
          className={VELD}
        />
      </div>

      {/* Een veld dat mensen niet zien: bots vullen het wel in en worden dan stil genegeerd */}
      <div aria-hidden="true" className="absolute left-[-9999px] h-0 w-0 overflow-hidden">
        <label htmlFor={`${id}-hp`}>Laat dit veld leeg</label>
        <input id={`${id}-hp`} name="hp_controle" tabIndex={-1} autoComplete="off" value={hp} onChange={(e) => setHp(e.target.value)} />
      </div>

      <label className="flex items-start gap-3 text-sm">
        <input type="checkbox" checked={toestemming} onChange={(e) => setToestemming(e.target.checked)} className="mt-0.5 h-5 w-5 shrink-0 accent-[rgb(var(--quiz-goud))]" />
        <span>
          {maakOpmaak(t.toestemming)}
          {k.privacyUrl && (
            <>
              {' '}
              <a href={k.privacyUrl} target="_blank" rel="noopener noreferrer" className="underline">Privacyverklaring</a>
            </>
          )}
        </span>
      </label>

      {fout && <p role="alert" className="rounded-lg bg-licht px-3 py-2 text-sm font-medium text-red-800">{fout}</p>}

      <button
        type="submit"
        disabled={toestand === 'bezig'}
        className="quiz-deel inline-flex items-center justify-center rounded-full bg-secundair px-6 py-3 text-base font-semibold text-opsec shadow transition hover:brightness-110 focus-visible:outline-goud disabled:cursor-not-allowed disabled:opacity-60"
        data-kleur="secundair"
      >
        {toestand === 'bezig' ? 'Even geduld...' : 'Stuur mijn uitslag'}
      </button>
    </form>
  );
}
