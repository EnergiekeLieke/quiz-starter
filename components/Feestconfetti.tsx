import type { CSSProperties } from 'react';

// Een korte regen van confetti bij een mooie uitslag. Vaste waarden (geen random), zodat server en browser hetzelfde tonen.
const KLEUREN = ['bg-goud', 'bg-secundair', 'bg-licht', 'bg-opach'];
const STUKJES = Array.from({ length: 30 }, (_, i) => ({
  links: (i * 37 + 7) % 100,
  wacht: (((i * 13) % 10) / 10) * 1.1,
  duur: 2.4 + (((i * 7) % 10) / 10) * 1.6,
  draai: (i * 47) % 360,
  breed: 6 + (i % 3) * 3,
  kleur: KLEUREN[i % KLEUREN.length],
}));

export default function Feestconfetti() {
  return (
    <div aria-hidden className="quiz-feest pointer-events-none absolute inset-0 overflow-hidden rounded-[1.25rem]">
      {STUKJES.map((s, i) => (
        <span
          key={i}
          className={`quiz-stukje absolute block rounded-[2px] ${s.kleur}`}
          style={{ left: `${s.links}%`, width: s.breed, height: s.breed * 1.6, animationDelay: `${s.wacht}s`, animationDuration: `${s.duur}s`, ['--draai' as string]: `${s.draai}deg` } as CSSProperties}
        />
      ))}
    </div>
  );
}
