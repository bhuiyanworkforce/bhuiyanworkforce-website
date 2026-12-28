import React from 'react';
import S from './hireStrings.js';
import EmployerRequestForm from './EmployerRequestForm';

// Fill in when the partner agency approves publication.
const PARTNER = { name: '', rl: '' };
const GULF = ['saudi-arabia', 'uae', 'qatar', 'kuwait', 'oman', 'bahrain'];

export default function HireInfo({ country, lang }) {
  const s = S[lang];
  const gulf = [...GULF, 'maldives', 'singapore', 'malaysia', 'mauritius'].includes(country.slug);
  const noWorkerCosts = country.slug === 'mauritius';
  const h = { color: 'var(--navy)', margin: '32px 0 12px' };
  return (
    <section className="section">
      <div className="container" style={{ maxWidth: 820 }}>
        <h2 className="section-title">{s[0]}</h2>
        <ol>{country.process.map(p => <li key={p.title}><strong>{p.title}.</strong> {p.desc}</li>)}</ol>
        <h3 style={h}>{s[1]}</h3>
        <p><strong>{s[2]}:</strong> {country.visaType}. {s[3]}</p>
        {country.slug === 'serbia' && <p><strong>{s[4]}</strong></p>}
        <p><strong>{s[5]}:</strong> {country.processingTime}. {s[6]}</p>
        <p>{s[7]}{PARTNER.name && ` ${PARTNER.name} (${PARTNER.rl})`}</p>
        <h3 style={h}>{s[8]}</h3>
        <p><strong>{s[9]}:</strong> {s[10]}{gulf && ` ${s[11]}`}</p>
        {!noWorkerCosts && <p><strong>{s[12]}:</strong> {s[13]}{!gulf && ` ${s[14]}`}</p>}
        <p>{s[15]}</p>
        <h3 style={h}>{s[16]}</h3>
        <p>{country.topSectors.join(', ')}.</p>
        <p>{s[17]}</p>
        <h3 style={h}>{s[18]}</h3>
        <EmployerRequestForm />
      </div>
    </section>
  );
}
