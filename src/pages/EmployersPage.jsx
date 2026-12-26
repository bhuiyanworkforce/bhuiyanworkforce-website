import React from 'react';
import { Link } from '../i18n/router';

const STEPS = [
  ['Send your requirement', 'Tell us the trade, number of workers, country of work, salary and start date.'],
  ['We check the route', 'Before anything else, we check whether visas are being issued to Bangladeshi workers for your country.'],
  ['Selection', 'We screen candidates for the role. Trade tests are arranged for skilled positions.'],
  ['Documents and permits', 'You apply for work permits in your country. Medical checks, visa and BMET emigration clearance follow, through a licensed Bangladeshi recruiting agency.'],
  ['Travel', 'Workers receive their contract terms in Bengali and a briefing before they leave.'],
];

const TRADES = [
  ['construction', 'Construction'], ['welding-fabrication', 'Welding and fabrication'], ['drivers', 'Drivers'],
  ['hospitality', 'Chefs and hospitality'], ['factory', 'Factory and manufacturing'], ['warehouse', 'Warehouse and logistics'],
  ['cleaning', 'Cleaning and housekeeping'], ['farm-garden', 'Farm and garden'],
];

export default function EmployersPage() {
  return (
    <>
      <div className="page-hero">
        <div className="container">
          <div className="page-hero-inner">
            <div className="breadcrumb">
              <Link to="/">Home</Link><span>›</span>
              <span style={{ color: 'var(--gold)' }}>For Employers</span>
            </div>
            <h1>Hire Bangladeshi Workers</h1>
            <p>Bhuiyan Workforce is a recruitment company in Brahmanbaria, Bangladesh. We help employers in the Gulf, Europe and Asia find skilled and semi-skilled workers.</p>
            <Link to="/#contact" className="btn btn-primary" style={{ marginTop: 20 }}>Send your requirement</Link>
          </div>
        </div>
      </div>

      <section className="section">
        <div className="container prose">
          <h2>How hiring works</h2>
          <ol className="process-list">
            {STEPS.map(([title, desc]) => (
              <li key={title}><strong style={{ color: 'var(--navy)', display: 'block', marginBottom: 4 }}>{title}</strong>{desc}</li>
            ))}
          </ol>

          <h2>Trades</h2>
          <ul>{TRADES.map(([slug, name]) => <li key={slug}><Link to={`/services/${slug}`}>{name}</Link></li>)}</ul>

          <h2>Countries</h2>
          <p>Visa rules differ by country and change often. Read the <Link to="/countries">country pages</Link> and <Link to="/employer-guide/uae">employer guides</Link> first, then ask us about your route. Government approval and visas cannot be guaranteed by any agency.</p>

          <h2>Questions employers ask</h2>
          <h3>Do workers pay for recruitment?</h3>
          <p>We give you an itemised cost breakdown before you commit. Tell us the rules that apply in your country on who pays each cost.</p>
          <h3>How long does it take?</h3>
          <p>It depends on your permits, the embassy and BMET clearance. We give an estimate once we have seen your requirement.</p>

          <p><a href="https://wa.me/8801864567912" target="_blank" rel="noopener noreferrer">WhatsApp +880 1864 567912</a> · <a href="mailto:partnerships@bhuiyanworkforce.com">partnerships@bhuiyanworkforce.com</a></p>
        </div>
      </section>
    </>
  );
}
