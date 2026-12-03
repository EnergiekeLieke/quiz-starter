import type { CSSProperties } from 'react';

// Een ring die zich vult tot het percentage goede antwoorden. Alleen kleuren uit de instellingen (goud en opach).
export default function ScoreRing({ score, totaal }: { score: number; totaal: number }) {
  const pct = totaal > 0 ? Math.round((score / totaal) * 100) : 0;
  const R = 52;
  const C = 2 * Math.PI * R;
  const stijl = { strokeDasharray: C, ['--ring-c' as string]: C, ['--ring-doel' as string]: C * (1 - pct / 100) } as CSSProperties;
  return (
    <div className="relative h-32 w-32 shrink-0 sm:h-40 sm:w-40" role="img" aria-label={`${pct} procent goed`}>
      <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90" aria-hidden>
        <circle cx="60" cy="60" r={R} fill="none" strokeWidth="9" className="stroke-current text-opach opacity-20" />
        <circle cx="60" cy="60" r={R} fill="none" strokeWidth="9" strokeLinecap="round" className="quiz-ring stroke-current text-goud" style={stijl} />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        <span className="font-titel text-3xl font-bold text-goud sm:text-4xl">{pct}%</span>
      </div>
    </div>
  );
}
