import React, { useState } from 'react';
import ContactForm from './ContactForm';
import EmployerRequestForm from './EmployerRequestForm';
import { Link } from '../i18n/router';
import { useLang } from '../i18n/LanguageContext';
import { t } from '../i18n/translations';

// The homepage contact section: the general enquiry form and the structured employer request.
export default function ContactTabs() {
  const { lang } = useLang();
  const [mode, setMode] = useState('general');

  const tab = (id, label) => {
    const active = mode === id;
    return (
      <button
        type="button" role="tab" id={`ct-tab-${id}`} aria-selected={active} aria-controls="ct-panel"
        onClick={() => setMode(id)}
        style={{
          flex: 1, padding: '10px 14px', cursor: 'pointer', fontFamily: 'inherit', fontSize: '0.9rem',
          fontWeight: active ? 700 : 500, background: active ? 'var(--gold, #c9a84c)' : 'transparent',
          color: active ? '#0f2347' : 'inherit', border: '1px solid var(--gold, #c9a84c)', borderRadius: 8,
        }}
      >
        {label}
      </button>
    );
  };

  return (
    <div>
      {/* Workers land here looking for a job: send them to registration, not the enquiry form. */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginBottom: 20 }}>
        <Link to="/apply" className="btn btn-primary">{t('nav_apply', lang)}</Link>
        <a href="https://wa.me/8801978356710" target="_blank" rel="noopener noreferrer" className="btn btn-secondary">WhatsApp</a>
      </div>
      <div role="tablist" style={{ display: 'flex', gap: 8, marginBottom: 20 }}>
        {tab('general', t('er.tab_general', lang))}
        {tab('workers', t('er.tab_workers', lang))}
      </div>
      <div role="tabpanel" id="ct-panel" aria-labelledby={`ct-tab-${mode}`}>
        {mode === 'general' ? <ContactForm /> : <EmployerRequestForm />}
      </div>
    </div>
  );
}
