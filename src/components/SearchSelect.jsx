import React, { useState } from 'react';

// Drop-down with a search box. groups: [{ label, options: [{ value, label, keywords }] }]
export default function SearchSelect({ id, value, onChange, groups, placeholder, searchPlaceholder = 'Search…', style }) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const term = q.trim().toLowerCase();
  const shown = groups.map((g) => ({ ...g, options: g.options.filter((o) => `${g.label} ${o.label} ${o.keywords || ''}`.toLowerCase().includes(term)) })).filter((g) => g.options.length);
  const current = groups.flatMap((g) => g.options).find((o) => o.value === value);
  const box = { width: '100%', boxSizing: 'border-box', padding: '11px 14px', borderRadius: 8, border: '1px solid var(--gray-100)', background: 'var(--white)', color: 'var(--navy)', fontSize: '0.9rem', fontFamily: 'inherit', textAlign: 'start' };
  const pick = (v) => { onChange(v); setOpen(false); setQ(''); };
  return (
    <div>
      <button type="button" id={id} aria-expanded={open} onClick={() => setOpen(!open)} style={{ ...box, ...style, cursor: 'pointer' }}>{current ? current.label : placeholder} ▾</button>
      {open && (
        <div style={{ ...box, marginTop: 4, padding: 8 }}>
          <input type="search" aria-label={searchPlaceholder} placeholder={searchPlaceholder} value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && e.preventDefault()} style={box} />
          <div style={{ maxHeight: 260, overflowY: 'auto' }}>
            {shown.map((g) => (
              <div key={g.label}>
                {g.label && <div style={{ fontWeight: 700, fontSize: '0.75rem', padding: '10px 6px 2px', color: 'var(--gray-500)' }}>{g.label}</div>}
                {g.options.map((o) => (
                  <button type="button" key={o.value} onClick={() => pick(o.value)} style={{ ...box, border: 'none', padding: '10px 6px', cursor: 'pointer', fontWeight: o.value === value ? 700 : 400 }}>{o.label}</button>
                ))}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
