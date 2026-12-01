'use client';

import { useEffect, useRef, useState } from 'react';
import { INPUT, KNOP } from '@/components/beheer/velden';
import type { QuizConfig } from '@/lib/config';

// Onderdelen die meerdere tabbladen van de beheerpagina gebruiken

export type SetConfig = React.Dispatch<React.SetStateAction<QuizConfig>>;

export function isObject(x: unknown): x is Record<string, unknown> {
  return typeof x === 'object' && x !== null && !Array.isArray(x);
}

// Bij aanwijzen of selecteren van een kleurveld lichten in het voorbeeld de onderdelen met die kleur op (zie `markeer` in de pagina)
export function KleurVeld({ label, waarde, onChange, sleutel, gebruikt, opMarkeer }: { label: string; waarde: string; onChange: (hex: string) => void; sleutel: string; gebruikt: string; opMarkeer: (sleutel: string | null) => void }) {
  const [tekst, setTekst] = useState(waarde);
  useEffect(() => setTekst(waarde), [waarde]);
  return (
    <div
      onMouseEnter={() => opMarkeer(sleutel)}
      onMouseLeave={() => opMarkeer(null)}
      onFocus={() => opMarkeer(sleutel)}
      onBlur={() => opMarkeer(null)}
    >
      <span className="mb-1 block text-sm font-medium">{label}</span>
      <span className="mb-1.5 block text-xs text-slate-500">{gebruikt}</span>
      <div className="flex items-center gap-2">
        <input
          type="color"
          value={waarde}
          onChange={(e) => onChange(e.target.value)}
          aria-label={label}
          className="h-9 w-12 cursor-pointer rounded border border-slate-300 bg-white p-0.5"
        />
        <input
          type="text"
          value={tekst}
          onChange={(e) => {
            setTekst(e.target.value);
            if (/^#[0-9a-fA-F]{6}$/.test(e.target.value)) onChange(e.target.value.toLowerCase());
          }}
          maxLength={7}
          spellCheck={false}
          aria-label={`${label} als kleurcode`}
          className={`${INPUT} font-mono`}
        />
      </div>
    </div>
  );
}

export function UploadKnop({ onUrl, label = 'Afbeelding uploaden' }: { onUrl: (url: string) => void; label?: string }) {
  const invoer = useRef<HTMLInputElement>(null);
  const [bezig, setBezig] = useState(false);
  const [fout, setFout] = useState('');

  async function kies(e: React.ChangeEvent<HTMLInputElement>) {
    const bestand = e.target.files?.[0];
    e.target.value = '';
    if (!bestand) return;
    setBezig(true);
    setFout('');
    const form = new FormData();
    form.append('bestand', bestand);
    const res = await fetch('/api/beheer/upload', { method: 'POST', body: form });
    const data = await res.json().catch(() => ({}));
    if (res.ok && data.url) onUrl(data.url);
    else setFout(data.fout ?? 'Uploaden is niet gelukt.');
    setBezig(false);
  }

  return (
    <div>
      <input ref={invoer} type="file" accept="image/png,image/jpeg,image/webp,image/gif" onChange={kies} className="hidden" />
      <button type="button" onClick={() => invoer.current?.click()} disabled={bezig} className={KNOP}>
        {bezig ? 'Uploaden...' : label}
      </button>
      {fout && <p className="mt-1 text-xs text-red-700" role="alert">{fout}</p>}
    </div>
  );
}

// Een afbeelding bij een vraag, uitslag of uitkomst: link plakken of uploaden
export function AfbeeldingVeld({ waarde, onChange, label = 'Afbeelding (optioneel)' }: { waarde: string; onChange: (url: string) => void; label?: string }) {
  return (
    <div className="space-y-2">
      <label className="block">
        <span className="mb-1 block text-sm font-medium">{label}</span>
        <input className={INPUT} value={waarde} placeholder="https://" maxLength={500} onChange={(e) => onChange(e.target.value.trim())} />
        <span className="mt-1 block text-xs text-slate-500">Een link die met https:// begint, of upload een bestand (png, jpg, webp of gif, max 2 MB).</span>
      </label>
      {waarde && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={waarde} alt="" className="max-h-28 rounded-lg border border-slate-200 object-contain" />
      )}
      <div className="flex flex-wrap gap-2">
        <UploadKnop onUrl={onChange} />
        {waarde && <button type="button" onClick={() => onChange('')} className={KNOP}>Afbeelding weghalen</button>}
      </div>
    </div>
  );
}

// Eén lettertypebestand uploaden (otf, ttf, woff of woff2). We bewaren alleen de naam in de opslag, het bestand zelf blijft daar.
export function LettertypeUpload({ label, id, onId, onWis }: { label: string; id: string; onId: (id: string) => void; onWis: () => void }) {
  const invoer = useRef<HTMLInputElement>(null);
  const [bezig, setBezig] = useState(false);
  const [fout, setFout] = useState('');

  async function kies(e: React.ChangeEvent<HTMLInputElement>) {
    const bestand = e.target.files?.[0];
    e.target.value = '';
    if (!bestand) return;
    setBezig(true);
    setFout('');
    const form = new FormData();
    form.append('bestand', bestand);
    const res = await fetch('/api/beheer/lettertype', { method: 'POST', body: form });
    const data = await res.json().catch(() => ({}));
    if (res.ok && data.id) onId(data.id);
    else setFout(data.fout ?? 'Uploaden is niet gelukt.');
    setBezig(false);
  }

  return (
    <div className="rounded-lg border border-slate-200 p-2">
      <p className="text-sm font-medium">{label}</p>
      <input ref={invoer} type="file" accept=".otf,.ttf,.woff,.woff2" onChange={kies} className="hidden" />
      <div className="mt-1 flex flex-wrap items-center gap-2">
        <button type="button" onClick={() => invoer.current?.click()} disabled={bezig} className={KNOP}>
          {bezig ? 'Uploaden...' : id ? 'Vervang bestand' : 'Kies bestand'}
        </button>
        {id && <button type="button" onClick={onWis} className={KNOP}>Verwijder</button>}
        <span className={`text-xs ${id ? 'text-emerald-800' : 'text-slate-500'}`}>{id ? 'Geüpload' : 'Nog geen bestand'}</span>
      </div>
      {fout && <p className="mt-1 text-xs text-red-700" role="alert">{fout}</p>}
    </div>
  );
}

// Een knop met link: aan/uit, link en tekst
export function KnopVeld({ titel, uitleg, knop, standaardTekst, onChange }: { titel: string; uitleg: string; knop: QuizConfig['uitslagKnop']; standaardTekst: string; onChange: (k: QuizConfig['uitslagKnop']) => void }) {
  return (
    <fieldset className="space-y-2 rounded-lg border border-slate-200 bg-slate-50 p-3">
      <legend className="px-1 text-sm font-medium">{titel}</legend>
      <label className="flex items-start gap-3 text-sm">
        <input type="checkbox" checked={knop.aan} onChange={(e) => onChange({ ...knop, aan: e.target.checked })} className="mt-0.5 h-4 w-4" />
        <span>{uitleg}</span>
      </label>
      {knop.aan && (
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block">
            <span className="mb-1 block text-sm font-medium">Link</span>
            <input className={INPUT} value={knop.url} placeholder="https://" onChange={(e) => onChange({ ...knop, url: e.target.value.trim() })} />
            <span className="mt-1 block text-xs text-slate-500">Moet met https:// beginnen.</span>
          </label>
          <label className="block">
            <span className="mb-1 block text-sm font-medium">Tekst op de knop</span>
            <input className={INPUT} value={knop.label} maxLength={60} onChange={(e) => onChange({ ...knop, label: e.target.value })} />
            <span className="mt-1 block text-xs text-slate-500">Leeg betekent: &quot;{standaardTekst}&quot;.</span>
          </label>
        </div>
      )}
    </fieldset>
  );
}
