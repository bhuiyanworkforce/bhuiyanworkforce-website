import React from 'react';
import { Link, useParams, Navigate } from '../i18n/router';
import { getCountry } from '../data/countries';
import { useLang } from '../i18n/LanguageContext';
import { t } from '../i18n/translations';
import { localizeCountry } from '../content';
import { getCountryGuide, useGuidesReady } from '../data/countryGuides';
import { isPaused, routeWarning, statusText } from '../data/routeStatus.js';
import { LOCALE_DATA } from '../i18n/locales/index.js';
import STR from '../components/hireStrings.js';
import HireInfo from '../components/HireInfo';
import { applyCorrections } from '../data/corrections.js';
import RouteNotice from '../components/RouteNotice';

export default function CountryPage() {
  const { slug } = useParams();
  const { lang, urlLang, arrow } = useLang();
  const country = applyCorrections(localizeCountry(getCountry(slug), urlLang), urlLang);
  const tr = (key, vars) => t(key, lang, vars);
  useGuidesReady(); // re-render when the employer-guide text arrives

  if (!country) return <Navigate to="/countries" replace />;
  const guide = getCountryGuide(slug);
  const status = statusText(urlLang);
  const warning = routeWarning(slug, urlLang);
  // Same wording as the page title, so title and H1 agree.
  const heading = urlLang === 'en'
    ? `Hire Bangladeshi Workers in ${country.name}`
    : LOCALE_DATA[urlLang]?.head?.countries?.[slug]?.title?.split(' | ')[0];

  if (isPaused(slug)) {
    return (
      <>
        <div className="page-hero">
          <div className="container">
            <div className="page-hero-inner">
              <div className="breadcrumb">
                <Link to="/">{tr('common_home')}</Link><span>›</span>
                <Link to="/countries">{tr('nav_countries')}</Link><span>›</span>
                <span style={{ color: 'var(--gold)' }}>{country.name}</span>
              </div>
              <h1>{country.name}: {status.paused}</h1>
            </div>
          </div>
        </div>
        <section className="section">
          <div className="container">
            <RouteNotice>{status.reason[slug]}</RouteNotice>
            <Link to="/countries" className="btn btn-navy" style={{ marginTop: 24 }}>{status.other}</Link>
          </div>
        </section>
      </>
    );
  }

  return (
    <>
      {/* Hero */}
      <div className="page-hero">
        <div className="container">
          <div className="page-hero-inner">
            <div className="breadcrumb">
              <Link to="/">{tr('common_home')}</Link><span>›</span>
              <Link to="/countries">{tr('nav_countries')}</Link><span>›</span>
              <span style={{ color: 'var(--gold)' }}>{country.name}</span>
            </div>
            <div className="label-tag" style={{ marginBottom: 12 }}>{country.region}</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 16 }}>
              <span style={{ fontSize: '3rem', lineHeight: 1 }}>{country.flag}</span>
              <h1 style={{ margin: 0 }}>{heading || country.h1 || tr('c.working_in', { name: country.name })}</h1>
            </div>
            <p>{country.overview}</p>
          </div>
        </div>
      </div>

      {warning && (
        <section style={{ padding: '24px 0 0' }}>
          <div className="container"><RouteNotice>{warning}</RouteNotice></div>
        </section>
      )}

      {STR[urlLang] && <HireInfo country={country} lang={urlLang} />}

      {/* Quick Stats */}
      <section style={{ background: 'var(--navy)', padding: '40px 0' }}>
        <div className="container">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 200px), 1fr))', gap: 24 }}>
            {[
              { label: tr('c.capital'), value: country.capital },
              { label: tr('c.currency'), value: country.currency },
              { label: tr('c.visa_type'), value: country.visaType },
              { label: tr('c.processing'), value: country.processingTime },
            ].map(stat => (
              <div key={stat.label} style={{ textAlign: 'center', padding: '20px 16px', background: 'rgba(255,255,255,0.04)', borderRadius: 'var(--radius)', border: '1px solid rgba(255,255,255,0.08)' }}>
                <div style={{ fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--gold)', marginBottom: 8, fontWeight: 600 }}>{stat.label}</div>
                <div style={{ color: 'var(--white)', fontWeight: 600, fontSize: '0.95rem', lineHeight: 1.3 }}>{stat.value}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Employer guide for this country */}
      {guide && (
        <section style={{ background: 'var(--off-white)', padding: '28px 0', borderBottom: '1px solid var(--gray-100)' }}>
          <div className="container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 20, flexWrap: 'wrap' }}>
            <div>
              <div style={{ fontWeight: 700, color: 'var(--navy)', fontSize: '1.05rem' }}>{guide.flag} Employer guide: {guide.country}</div>
              <div style={{ color: 'var(--gray-500)', fontSize: '0.88rem', marginTop: 4 }}>
                Permits, costs, timelines and what to check before you hire.
                {guide.lang !== 'en' && (guide.en ? ' Available in English and Arabic.' : ' Written in the local language, with an English summary.')}
              </div>
            </div>
            <Link to={`/employer-guide/${slug}`} className="btn btn-navy">Read the guide {arrow}</Link>
          </div>
        </section>
      )}

      <section className="section">
        <div className="container">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 300px), 1fr))', gap: 48, alignItems: 'start' }}>

            {/* Left Column */}
            <div>
              <div style={{ marginBottom: 48 }}>
                <div className="label-tag" style={{ marginBottom: 16 }}>{tr('c.in_demand')}</div>
                <h2 className="section-title" style={{ marginBottom: 24 }}>{tr('c.top_sectors')}</h2>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {country.topSectors.map((sector, i) => (
                    <div key={sector} style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '14px 18px', background: 'var(--off-white)', borderRadius: 'var(--radius)', border: '1px solid var(--gray-100)' }}>
                      <div style={{ width: 28, height: 28, background: 'var(--navy)', color: 'var(--gold)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.75rem', fontWeight: 700, flexShrink: 0 }}>{i + 1}</div>
                      <span style={{ fontWeight: 500, color: 'var(--navy)', fontSize: '0.95rem' }}>{sector}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div style={{ marginBottom: 48 }}>
                <div className="label-tag" style={{ marginBottom: 16 }}>{tr('c.financials')}</div>
                <h2 className="section-title" style={{ marginBottom: 24 }}>{tr('c.salary_visa')}</h2>
                <div style={{ background: 'var(--off-white)', borderRadius: 'var(--radius-lg)', padding: 28, marginBottom: 16, border: '1px solid var(--gray-100)' }}>
                  <div style={{ fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--gold)', marginBottom: 8 }}>{tr('c.typical_salary')}</div>
                  <div style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--navy)', lineHeight: 1.4 }}>{country.salaryRange}</div>
                </div>
                <div style={{ background: 'var(--navy)', borderRadius: 'var(--radius-lg)', padding: 28, border: '1px solid rgba(201,168,76,0.2)' }}>
                  <div style={{ fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--gold)', marginBottom: 8 }}>{tr('c.visa_fee')}</div>
                  <div style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--white)', lineHeight: 1.4 }}>{country.visaFee}</div>
                  <div style={{ fontSize: '0.78rem', color: 'rgba(255,255,255,0.5)', marginTop: 8 }}>{tr('c.visa_fee_note')}</div>
                </div>
              </div>

              <div>
                <div className="label-tag" style={{ marginBottom: 16 }}>{tr('c.important')}</div>
                <h2 className="section-title" style={{ marginBottom: 20 }}>{tr('c.need_to_know')}</h2>
                <div style={{ background: 'rgba(201,168,76,0.06)', border: '1px solid rgba(201,168,76,0.2)', borderRadius: 'var(--radius-lg)', padding: 24 }}>
                  <p style={{ color: 'var(--text-body)', lineHeight: 1.75, margin: 0 }}>{country.notes}</p>
                </div>
                {country.flag_detail && (
                  <div style={{ marginTop: 16, background: 'var(--off-white)', border: '1px solid var(--gray-100)', borderRadius: 'var(--radius)', padding: 20, display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                    <span style={{ fontSize: '1.25rem', flexShrink: 0 }}>💡</span>
                    <p style={{ color: 'var(--gray-700)', fontSize: '0.9rem', lineHeight: 1.65, margin: 0 }}>{country.flag_detail}</p>
                  </div>
                )}
              </div>
            </div>

            {/* Right Column */}
            <div>
              <div style={{ marginBottom: 48, display: STR[urlLang] ? 'none' : undefined }}>
                <div className="label-tag" style={{ marginBottom: 16 }}>{tr('c.step_by_step')}</div>
                <h2 className="section-title" style={{ marginBottom: 24 }}>{tr('c.process')}</h2>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
                  {country.process.map((step, i) => (
                    <div key={step.title} style={{ display: 'flex', gap: 16, paddingBottom: 24, position: 'relative' }}>
                      {i < country.process.length - 1 && (
                        <div style={{ position: 'absolute', insetInlineStart: 20, top: 44, bottom: 0, width: 2, background: 'var(--gray-100)' }} />
                      )}
                      <div style={{ width: 40, height: 40, background: 'var(--navy)', color: 'var(--gold)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '0.85rem', flexShrink: 0, fontFamily: 'var(--font-display)', zIndex: 1 }}>{i + 1}</div>
                      <div style={{ paddingTop: 8 }}>
                        <h4 style={{ color: 'var(--navy)', marginBottom: 6, fontSize: '1rem', fontWeight: 600 }}>{step.title}</h4>
                        <p style={{ color: 'var(--gray-500)', fontSize: '0.875rem', lineHeight: 1.65, margin: 0 }}>{step.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <div className="label-tag" style={{ marginBottom: 16 }}>{tr('c.checklist')}</div>
                <h2 className="section-title" style={{ marginBottom: 24 }}>{tr('c.required_docs')}</h2>
                <div style={{ background: 'var(--off-white)', borderRadius: 'var(--radius-lg)', padding: 28, border: '1px solid var(--gray-100)' }}>
                  {country.documents.map(doc => (
                    <div key={doc} style={{ display: 'flex', gap: 12, alignItems: 'flex-start', padding: '10px 0', borderBottom: '1px solid var(--gray-100)' }}>
                      <span style={{ color: 'var(--gold)', fontWeight: 700, fontSize: '1rem', flexShrink: 0, marginTop: 1 }}>✓</span>
                      <span style={{ color: 'var(--text-body)', fontSize: '0.9rem', lineHeight: 1.5 }}>{doc}</span>
                    </div>
                  ))}
                  <div style={{ marginTop: 20, padding: '14px 16px', background: 'var(--navy)', borderRadius: 'var(--radius)', display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                    <span style={{ flexShrink: 0 }}>ℹ️</span>
                    <p style={{ color: 'rgba(255,255,255,0.7)', fontSize: '0.8rem', lineHeight: 1.5, margin: 0 }}>{tr('c.docs_note')}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="cta-band">
        <div className="container">
          <div className="cta-band-inner">
            <div>
              <h2>{country.ctaTitle || tr('c.cta_title', { name: country.name })}</h2>
              <p>{tr('c.cta_desc')}</p>
            </div>
            <Link to="/#contact" className="btn btn-navy">{tr('c.cta_btn')}</Link>
          </div>
        </div>
      </section>
    </>
  );
}
