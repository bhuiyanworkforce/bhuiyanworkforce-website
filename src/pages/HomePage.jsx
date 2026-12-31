import React, { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { Link } from '../i18n/router';
import ContactTabs from '../components/ContactTabs';
import HeroGlobe from '../components/HeroGlobe';
const WorldMap = lazy(() => import('../components/WorldMap'));
import { SERVICES } from '../data/services';
import { COUNTRIES } from '../data/countries';
import { isPaused, statusText } from '../data/routeStatus.js';
import { useLang } from '../i18n/LanguageContext';
import { countryName, localizeService } from '../content';
import { t } from '../i18n/translations';
import { capabilitiesPdf, capabilitiesPdfName } from '../i18n/capabilitiesSheet';

// 1x1 transparent GIF. Allowed by the CSP (img-src includes data:).
const BLANK_GIF = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';

const go = (id) => {
  const el = document.getElementById(id);
  if (el) el.scrollIntoView({ behavior: 'smooth' });
  else globalThis.location.href = '/#' + id;
};


// aspect-ratio matches the map's own 900x500 viewBox, so swapping the placeholder for the map does not shift the page.
const mapPlaceholderStyle = { width: '100%', aspectRatio: '900 / 500', background: '#060f1e', borderRadius: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'rgba(255,255,255,0.3)', fontSize: '0.875rem' };

// Deterministic pseudo-random value in [0, 1) from integers only, so the server-rendered HTML and
// the browser render the same positions (Math.random() would cause a hydration mismatch).
const pseudo = (i, salt) => ((i * 7919 + salt * 104729 + 13) * 2654435761 % 1000003) / 1000003;

/* ── Particle Field ─────────────────────────────────────────────────────── */
function ParticleField() {
  const particles = React.useMemo(() => Array.from({ length: 24 }, (_, i) => ({
    id: i,
    x: pseudo(i, 1) * 100,
    y: pseudo(i, 2) * 100,
    size: 1.5 + pseudo(i, 3) * 2,
    dur: 4 + pseudo(i, 4) * 6,
    delay: pseudo(i, 5) * 4,
  })), []);
  return (
    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none' }}>
      {particles.map(p => (
        <div key={p.id} style={{
          position: 'absolute', insetInlineStart: `${p.x}%`, top: `${p.y}%`,
          width: p.size, height: p.size, borderRadius: '50%',
          background: 'rgba(201,168,76,0.55)',
          animation: `particleFloat ${p.dur}s ${p.delay}s ease-in-out infinite alternate`,
        }} />
      ))}
      <style dangerouslySetInnerHTML={{ __html: `
        @keyframes particleFloat {
          from { transform: translateY(0) translateX(0); opacity: 0.1; }
          to   { transform: translateY(-16px) translateX(8px); opacity: 0.45; }
        }
        @keyframes heroStreak {
          0%   { transform: scaleX(0); opacity: 0; transform-origin: left; }
          60%  { opacity: 1; }
          100% { transform: scaleX(1); opacity: 0.7; transform-origin: left; }
        }
        @keyframes heroStagger {
          from { opacity: 0; transform: translateY(24px); }
          to   { opacity: 1; transform: none; }
        }
        @keyframes imageFloat {
          0%, 100% { transform: translateY(0); }
          50%       { transform: translateY(-10px); }
        }
        /* Slide-in only, never opacity 0: the headline/paragraph is the LCP element on phones (the photo is hidden there),
           and hiding it for ~1s delayed LCP by the same amount. */
        .hero-left-item { animation: heroSlideIn 0.6s ease both; }
        .hero-left-item:nth-child(2) { animation-delay: 0.04s; }
        .hero-left-item:nth-child(3) { animation-delay: 0.08s; }
        .hero-left-item:nth-child(4) { animation-delay: 0.12s; }
        .hero-left-item:nth-child(5) { animation-delay: 0.16s; }
        /* Slide-in only (no opacity fade or delay): the hero photo is the LCP element, and hiding it for 1.3s delayed LCP by exactly that long */
        .hero-right-anim { animation: heroSlideIn 0.6s ease both; }
        @keyframes heroSlideIn { from { transform: translateY(18px); } to { transform: none; } }
        .hero-streak-line {
          position: absolute; top: 28%; left: 0; right: 0; height: 1.5px;
          background: linear-gradient(90deg, transparent, rgba(201,168,76,0.6) 40%, rgba(232,201,122,0.9) 65%, transparent);
          transform: scaleX(0); transform-origin: left;
          animation: heroStreak 1.6s 0.4s cubic-bezier(0.4,0,0.2,1) forwards;
        }
        .bw-pulse-dot {
          width: 8px; height: 8px; border-radius: 50%; background: var(--gold); flex-shrink: 0;
          animation: bwPulse 2s ease-in-out infinite;
        }
        @keyframes bwPulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50%       { opacity: 0.5; transform: scale(1.4); }
        }
        .bw-stat-glass {
          background: rgba(255,255,255,0.04);
          border: 1px solid rgba(255,255,255,0.08);
          border-radius: 12px; padding: 18px 14px; text-align: center;
        }
        .bw-stat-glass .num { font-family: var(--font-display); font-size: 1.8rem; font-weight: 900; color: var(--gold); line-height: 1; }
        .bw-stat-glass .lbl { font-size: 0.62rem; font-weight: 600; text-transform: uppercase; letter-spacing: 0.12em; color: rgba(255,255,255,0.5); margin-top: 6px; }
        .bw-hero-img-card {
          border-radius: 20px;
          border: 1px solid rgba(201,168,76,0.2);
          box-shadow: 0 32px 80px rgba(0,0,0,0.5);
          animation: imageFloat 6s ease-in-out infinite;
        }
        .bw-hero-img-clip { position: relative; border-radius: 19px; overflow: hidden; }
        .bw-badge-tr {
          position: absolute; top: -16px; inset-inline-end: -16px;
          background: linear-gradient(135deg, var(--gold), var(--gold-light));
          border-radius: 14px; padding: 12px 18px; text-align: center;
        }
        .bw-badge-bl {
          position: absolute; bottom: -16px; inset-inline-start: -16px;
          background: rgba(8,25,46,0.92); border: 1px solid rgba(201,168,76,0.25);
          border-radius: 14px; padding: 12px 18px; text-align: center;
          backdrop-filter: blur(8px);
        }
        .bw-badge-tr .num, .bw-badge-bl .num {
          font-family: var(--font-display); font-size: 1.5rem; font-weight: 900; line-height: 1;
        }
        .bw-badge-tr .num { color: var(--navy); }
        .bw-badge-bl .num { color: var(--gold); }
        .bw-badge-tr .lbl, .bw-badge-bl .lbl {
          font-size: 0.55rem; letter-spacing: 0.08em; text-transform: uppercase; margin-top: 3px;
        }
        .bw-badge-tr .lbl { color: rgba(15,39,68,0.8); }
        .bw-badge-bl .lbl { color: rgba(255,255,255,0.5); }
        .bw-founding-strip {
          background: linear-gradient(135deg, #c9a84c, #b8942a, #d4af5a);
          position: relative; overflow: hidden; padding: 28px 0;
        }
        .bw-founding-strip::before {
          content: ''; position: absolute; inset: 0;
          background: repeating-linear-gradient(45deg, transparent 20px, rgba(255,255,255,0.04) 21px);
        }
        .bw-founding-inner {
          display: flex; align-items: center; justify-content: space-between;
          gap: 24px; position: relative; flex-wrap: wrap;
        }
        .bw-limited-badge {
          background: rgba(15,39,68,0.85); color: var(--gold);
          font-size: 0.62rem; font-weight: 700; letter-spacing: 0.1em;
          text-transform: uppercase; padding: 4px 10px; border-radius: 4px; white-space: nowrap;
        }
        .bw-founding-btn {
          background: var(--navy); color: var(--gold); border: none;
          padding: 11px 24px; border-radius: 8px; font-family: var(--font-body);
          font-weight: 700; font-size: 0.88rem; cursor: pointer; white-space: nowrap;
          transition: background 0.2s;
        }
        .bw-founding-btn:hover { background: var(--navy-light); }
        .bw-founding-benefit {
          display: flex; align-items: flex-start; gap: 14px;
          background: white; border: 1px solid var(--gray-100);
          border-radius: var(--radius); padding: 16px 20px;
        }
        .bw-worker-cta {
          background: var(--navy); border-top: 1px solid rgba(255,255,255,0.06); padding: 48px 0;
        }
        .bw-globe {
          position: absolute; inset: 0; width: 100%; height: 100%;
          background: radial-gradient(ellipse at 50% 45%, #12335c 0%, #0a2040 55%, #071a33 100%);
          opacity: 0; transition: opacity 0.9s ease; cursor: grab; touch-action: pan-y;
        }
        .bw-globe.is-ready { opacity: 1; }
        .bw-hero-img-clip.is-globe { height: 380px; }
        .bw-hero-img-clip.is-globe img {
          position: absolute !important; inset-inline-end: 16px; bottom: 16px; z-index: 2;
          width: 140px !important; height: 96px !important; border-radius: 12px;
          border: 1.5px solid rgba(201,168,76,0.55); box-shadow: 0 8px 24px rgba(0,0,0,0.45);
          animation: bwInsetIn 0.5s ease both;
        }
        @keyframes bwInsetIn { from { opacity: 0; transform: scale(0.92); } to { opacity: 1; transform: none; } }
        @media (max-width: 900px) {
          .bw-hero-right { display: none !important; }
          .bw-hero-grid { grid-template-columns: 1fr !important; }
          .bw-founding-inner { flex-direction: column; align-items: flex-start; }
        }
      ` }} />
    </div>
  );
}

export default function HomePage() {
  const { lang, urlLang, arrow } = useLang();
  // The map needs the browser (topojson fetch, react-simple-maps), so the server and the first
  // client render both show the same placeholder. After hydration the map mounts only when the
  // placeholder is about to scroll into view, so the map chunk, the topojson fetch and the SVG
  // render stay off the main thread during the first seconds of the page load.
  const [mapReady, setMapReady] = useState(false);
  const mapBoxRef = useRef(null);
  // True once the hero globe has faded in; the photo then shrinks into a small inset.
  const [globeOn, setGlobeOn] = useState(false);
  useEffect(() => {
    const node = mapBoxRef.current;
    // No IntersectionObserver (very old browsers): keep the old behaviour and mount right away.
    if (!node || typeof IntersectionObserver === 'undefined') { setMapReady(true); return undefined; }
    const io = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) { setMapReady(true); io.disconnect(); }
    }, { rootMargin: '600px 0px' });
    io.observe(node);
    return () => io.disconnect();
  }, []);
  const tr = (key, vars) => t(key, lang, vars);

  return (
    <>
      {/* ── HERO ─────────────────────────────────────────────────────────────── */}
      <section className="hero" style={{ position: 'relative' }}>
        {/* Subtle gold streak */}
        <div className="hero-streak-line" />
        <ParticleField />

        <div className="container" style={{ width: '100%', position: 'relative', zIndex: 1 }}>
          <div className="bw-hero-grid hero-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 64, alignItems: 'center' }}>

            {/* Left */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
              <div className="hero-left-item hero-eyebrow">{t('home_eyebrow', lang)}</div>

              <h1 className="hero-left-item hero-title">
                {t('home_title1', lang)}<br />
                <span>{t('home_title2', lang)}</span>
              </h1>

              <p className="hero-left-item hero-desc">{t('home_desc', lang)}</p>

              <div className="hero-left-item hero-actions">
                <button className="btn btn-primary" onClick={() => go('contact')}>
                  {t('home_find_workers', lang)}
                </button>
                <Link to="/apply" className="btn btn-secondary">
                  {t('nav_apply', lang)}
                </Link>
              </div>

              <div className="hero-left-item">
                <a
                  href={capabilitiesPdf(urlLang)}
                  download={capabilitiesPdfName(urlLang)}
                  style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: '0.85rem', color: 'var(--gold-light)', fontWeight: 600, textDecoration: 'none' }}
                >
                  📄 {tr('h.download_pdf')}
                </a>
              </div>
            </div>

            {/* Right */}
            <div className="bw-hero-right hero-right-anim" style={{ position: 'relative' }}>
              <div className="bw-hero-img-card" style={{ position: 'relative' }}>
                <div className={`bw-hero-img-clip${globeOn ? ' is-globe' : ''}`}>
                {/* Phones (<=900px) never see this column (display:none), but an <img> in a hidden
                    parent is still downloaded. The first <source> hands those screens a 1px inline
                    GIF instead, so no photo bytes are requested. Desktop gets the WebP (preloaded in
                    index.html), with the JPEG as a fallback. */}
                <picture style={{ display: 'block' }}>
                  <source media="(max-width: 900px)" srcSet={BLANK_GIF} />
                  <source type="image/webp" srcSet="/hero-photo.webp" />
                  <img
                    src="/hero-photo.jpg"
                    onError={(e) => {
                      const img = e.currentTarget;
                      img.onerror = null;
                      img.parentNode.querySelectorAll('source').forEach((el) => el.remove());
                      img.src = '/hero-image.svg';
                    }}
                    alt={tr('h.hero_alt')}
                    style={{ width: '100%', height: 380, objectFit: 'cover', display: 'block' }}
                    fetchpriority="high"
                    decoding="async"
                    width="800"
                    height="380"
                  />
                </picture>
                <HeroGlobe onActive={setGlobeOn} />
                </div>
                <div className="bw-badge-tr">
                  <div className="num">24h</div>
                  <div className="lbl">{tr('h.badge_response')}</div>
                </div>
                <div className="bw-badge-bl">
                  <div className="num">7</div>
                  <div className="lbl">{tr('h.badge_shortlist')}</div>
                </div>
              </div>

              {/* Mini stats row */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2,1fr)', gap: 12, marginTop: 32 }}>
                {[
                  { num: '25+', lbl: t('home_stats_countries', lang) },
                  { num: '25',  lbl: t('home_stats_sectors', lang) },
                ].map(s => (
                  <div className="bw-stat-glass" key={s.lbl}>
                    <div className="num"><bdi dir="ltr">{s.num}</bdi></div>
                    <div className="lbl">{s.lbl}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
        <div className="hero-scroll" aria-hidden="true">{tr('h.scroll')}</div>
      </section>

      {/* ── FOUNDING EMPLOYER STRIP ──────────────────────────────────────────── */}
      <div className="bw-founding-strip">
        <div className="container">
          <div className="bw-founding-inner">
            <div style={{ display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
              <span className="bw-limited-badge">{tr('h.limited')}</span>
              <div>
                <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.05rem', fontWeight: 700, color: 'var(--navy)' }}>
                  {t('founding_tag', lang)} — {tr('h.slots_remaining')}
                </div>
                <div style={{ fontSize: '0.8rem', color: 'rgba(15,39,68,0.7)', marginTop: 2 }}>
                  {tr('h.founding_perks')}
                </div>
              </div>
            </div>
            <button className="bw-founding-btn" onClick={() => go('contact')}>
              {t('founding_cta', lang)}
            </button>
          </div>
        </div>
      </div>

      {/* ── CAPABILITIES DECK CTA ────────────────────────────────────────────── */}
      <section style={{ background: 'var(--navy)', borderBottom: '1px solid rgba(255,255,255,0.08)', padding: '32px 0' }}>
        <div className="container">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 24, flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
              <span style={{ fontSize: '2.2rem', flexShrink: 0 }}>📄</span>
              <div>
                <div className="label-tag" style={{ marginBottom: 6 }}>{tr('h.deck_tag')}</div>
                <p style={{ color: 'var(--white)', fontWeight: 600, margin: '0 0 4px', fontSize: '1rem' }}>
                  {tr('h.deck_title')}
                </p>
                <p style={{ color: 'rgba(255,255,255,0.55)', fontSize: '0.82rem', margin: 0 }}>
                  {tr('h.deck_desc')}
                </p>
              </div>
            </div>
            <a
              href={capabilitiesPdf(urlLang)}
              download={capabilitiesPdfName(urlLang)}
              className="btn btn-primary"
              style={{ flexShrink: 0 }}
            >
              {tr('h.download_pdf')}
            </a>
          </div>
        </div>
      </section>

      {/* ── SERVICES ─────────────────────────────────────────────────────────── */}
      <section className="section services" id="services">
        <div className="container">
          <div className="section-header">
            <div className="label-tag">{t('home_services_tag', lang)}</div>
            <h2 className="section-title">{t('home_services_title', lang)}</h2>
            <p className="section-subtitle">{t('home_services_sub', lang)}</p>
          </div>
          <div className="services-grid">
            {SERVICES.map(s => localizeService(s, lang)).map(s => (
              <Link key={s.slug} to={`/services/${s.slug}`} className="service-card" style={{ padding: 0, overflow: 'hidden' }}>
                {s.image && (
                  <div style={{ width: '100%', height: 180, overflow: 'hidden', flexShrink: 0 }}>
                    <img
                      src={s.image}
                      width={s.imageW}
                      height={s.imageH}
                      alt={s.name}
                      loading="lazy"
                      decoding="async"
                      style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block', transition: 'transform 0.4s ease' }}
                      onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.05)'}
                      onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
                    />
                  </div>
                )}
                <div style={{ padding: '28px 28px 24px' }}>
                  <div className="service-icon" aria-hidden="true">{s.icon}</div>
                  <h3>{s.name}</h3>
                  <p>{s.shortDesc}</p>
                  <span className="service-card-link">{t('common_view_det', lang)}</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ── COUNTRIES ────────────────────────────────────────────────────────── */}
      <section className="section countries">
        <div className="container">
          <div className="section-header">
            <div className="label-tag">{t('home_countries_tag', lang)}</div>
            <h2 className="section-title">{t('home_countries_title', lang)}</h2>
            <p className="section-subtitle">{t('home_countries_sub', lang)}</p>
          </div>
          <div className="countries-map-visual" ref={mapBoxRef}>
            {mapReady ? (
              <Suspense fallback={<div style={mapPlaceholderStyle}>{tr('h.map_loading')}</div>}>
                <WorldMap countries={COUNTRIES} />
              </Suspense>
            ) : (
              <div style={mapPlaceholderStyle}>{tr('h.map_loading')}</div>
            )}
            <div className="countries-grid" style={{ marginTop: 32 }}>
              {COUNTRIES.map(c => (
                <Link key={c.slug} to={`/countries/${c.slug}`} style={{ textDecoration: 'none' }}>
                  <div className="country-chip" style={{ cursor: 'pointer' }}>
                    <span className="flag" aria-hidden="true">{c.flag}</span>
                    {countryName(urlLang, c.slug, c.name)}
                    {isPaused(c.slug) && <span style={{ opacity: 0.7 }}> ({statusText(urlLang).badge})</span>}
                  </div>
                </Link>
              ))}
            </div>
          </div>
          <div style={{ textAlign: 'center', marginTop: 32 }}>
            <Link to="/countries" className="btn btn-outline">
              {t('home_view_countries', lang)}
            </Link>
          </div>
        </div>
      </section>

      {/* ── HOW WE WORK ──────────────────────────────────────────────────────── */}
      <section className="section how-we-work">
        <div className="container">
          <div className="section-header text-center" style={{ textAlign: 'center' }}>
            <div className="label-tag">{t('home_process_tag', lang)}</div>
            <h2 className="section-title" style={{ color: 'var(--white)' }}>{t('home_process_title', lang)}</h2>
            <p className="section-subtitle" style={{ color: 'rgba(255,255,255,0.6)', margin: '12px auto 0' }}>
              {t('home_process_sub', lang)}
            </p>
          </div>

          <div className="process-steps">
            {[
              { n: '01', title: tr('h.s1_t'), desc: tr('h.s1_d') },
              { n: '02', title: tr('h.s2_t'), desc: tr('h.s2_d') },
              { n: '03', title: tr('h.s3_t'), desc: tr('h.s3_d') },
              { n: '04', title: tr('h.s4_t'), desc: tr('h.s4_d') },
            ].map(step => (
              <div className="process-step" key={step.n}>
                <div className="process-step-num" aria-hidden="true">{step.n}</div>
                <h3>{step.title}</h3>
                <p>{step.desc}</p>
              </div>
            ))}
          </div>

          <div className="trust-badges">
            {[
              { icon: '🏛️', title: tr('h.b1_t'), body: tr('h.b1_d') },
              { icon: '🩺', title: tr('h.b2_t'), body: tr('h.b2_d') },
              { icon: '📋', title: tr('h.b3_t'), body: tr('h.b3_d') },
            ].map(b => (
              <div className="trust-badge" key={b.title}>
                <span className="trust-badge-icon" aria-hidden="true">{b.icon}</span>
                <div><h4>{b.title}</h4><p>{b.body}</p></div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── WHY CHOOSE US ────────────────────────────────────────────────────── */}
      <section className="section why-us" id="why-us">
        <div className="container">
          <div className="why-grid">
            <div className="why-image">
              <img
                src="/why-us-illustration.svg"
                alt={tr('h.why_alt')}
                loading="lazy"
              />
              <div className="why-image-overlay">
                {[
                  { num: '25+', lbl: tr('h.why_stat_countries') },
                  { num: '24h', lbl: t('home_stats_response', lang) },
                  { num: '25',  lbl: t('home_stats_sectors', lang) },
                ].map(s => (
                  <div className="why-image-stat" key={s.lbl}>
                    <div className="num"><bdi dir="ltr">{s.num}</bdi></div>
                    <div className="lbl">{s.lbl}</div>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <div className="label-tag">{tr('h.why_tag')}</div>
              <h2 className="section-title" style={{ marginBottom: 32 }}>{tr('h.why_title')}</h2>
              <div className="why-features">
                {[
                  { icon: '✅', title: tr('h.f1_t'), body: tr('h.f1_d') },
                  { icon: '⚡', title: tr('h.f2_t'), body: tr('h.f2_d') },
                  { icon: '🔍', title: tr('h.f3_t'), body: tr('h.f3_d') },
                  { icon: '🤝', title: tr('h.f4_t'), body: tr('h.f4_d') },
                  { icon: '🌍', title: tr('h.f5_t'), body: tr('h.f5_d') },
                ].map(f => (
                  <div className="why-feature" key={f.title}>
                    <div className="why-feature-icon" aria-hidden="true">{f.icon}</div>
                    <div><h4>{f.title}</h4><p>{f.body}</p></div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── WHY WE'RE DIFFERENT (COMPARISON) ────────────────────────────────── */}
      <section className="section" style={{ background: 'var(--off-white)' }}>
        <div className="container">
          <div className="section-header">
            <div className="label-tag">{tr('h.diff_tag')}</div>
            <h2 className="section-title">{tr('h.diff_title')}</h2>
            <p className="section-subtitle">{tr('h.diff_sub')}</p>
          </div>

          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 560 }}>
              <thead>
                <tr>
                  <th style={{ textAlign: 'start', padding: '14px 16px', fontSize: '0.8rem', color: 'var(--gray-500)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}></th>
                  <th style={{ textAlign: 'start', padding: '14px 16px', fontSize: '0.9rem', color: 'var(--navy)', fontWeight: 700, borderBottom: '2px solid var(--gold)' }}>Bhuiyan Workforce</th>
                  <th style={{ textAlign: 'start', padding: '14px 16px', fontSize: '0.9rem', color: 'var(--gray-500)', fontWeight: 600, borderBottom: '2px solid var(--gray-100)' }}>{tr('h.diff_common')}</th>
                </tr>
              </thead>
              <tbody>
                {[
                  { row: tr('h.r1'), us: tr('h.r1_us'), them: tr('h.r1_them') },
                  { row: tr('h.r2'), us: tr('h.r2_us'), them: tr('h.r2_them') },
                  { row: tr('h.r3'), us: tr('h.r3_us'), them: tr('h.r3_them') },
                  { row: tr('h.r5'), us: tr('h.r5_us'), them: tr('h.r5_them') },
                ].map((r, i) => (
                  <tr key={r.row} style={{ background: i % 2 === 0 ? 'var(--white)' : 'transparent' }}>
                    <td style={{ padding: '14px 16px', fontSize: '0.85rem', fontWeight: 600, color: 'var(--navy)' }}>{r.row}</td>
                    <td style={{ padding: '14px 16px', fontSize: '0.85rem', color: 'var(--gray-700)' }}>
                      <span style={{ color: 'var(--gold-dark, #b8923f)', marginInlineEnd: 6 }}>✓</span>{r.us}
                    </td>
                    <td style={{ padding: '14px 16px', fontSize: '0.85rem', color: 'var(--gray-500)' }}>{r.them}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* ── FOUNDING EMPLOYER PROGRAMME ──────────────────────────────────────── */}
      <section
        style={{ background: 'var(--off-white)', borderTop: '4px solid var(--gold)', borderBottom: '1px solid var(--gray-100)', padding: '64px 0' }}
        id="founding"
      >
        <div className="container">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 280px), 1fr))', gap: 64, alignItems: 'center' }}>
            <div>
              <div className="label-tag" style={{ marginBottom: 12 }}>{t('founding_tag', lang)}</div>
              <h2 className="section-title" style={{ marginBottom: 20 }}>{t('founding_title', lang)}</h2>
              <p style={{ color: 'var(--gray-500)', lineHeight: 1.8, fontSize: '1rem', marginBottom: 32 }}>
                {t('founding_desc', lang)}
              </p>
              <button className="btn btn-primary" onClick={() => go('contact')}>
                {t('founding_cta', lang)}
              </button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {/* Slot counter */}
              <div style={{
                background: 'var(--white)', border: '1px solid var(--gray-100)',
                borderRadius: 'var(--radius)', padding: '28px 32px',
                display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16,
              }}>
                <div>
                  <div style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--gold)', marginBottom: 8 }}>
                    {tr('h.slots_label')}
                  </div>
                  <div style={{ fontSize: '1.75rem', fontWeight: 900, color: 'var(--navy)', lineHeight: 1.15, fontFamily: 'var(--font-display)' }}>
                    {tr('h.slots_remaining')}
                  </div>
                </div>
                <div style={{ width: 64, height: 64, borderRadius: '50%', background: 'rgba(201,168,76,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.75rem', flexShrink: 0 }}>
                  🏆
                </div>
              </div>
              {/* Benefits */}
              {[
                { icon: '⚡', text: tr('h.fb1') },
                { icon: '📋', text: tr('h.fb2') },
                { icon: '🤝', text: tr('h.fb3') },
                { icon: '🔒', text: tr('h.fb4') },
              ].map(b => (
                <div key={b.text} className="bw-founding-benefit">
                  <span style={{ fontSize: '1.1rem', flexShrink: 0, marginTop: 1 }}>{b.icon}</span>
                  <span style={{ fontSize: '0.88rem', color: 'var(--navy)', fontWeight: 500, lineHeight: 1.5 }}>{b.text}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── CTA BAND ─────────────────────────────────────────────────────────── */}
      <section className="cta-band">
        <div className="container">
          <div className="cta-band-inner">
            <div>
              <h2>{tr('h.cta_title')}</h2>
              <p>{tr('h.cta_desc')}</p>
            </div>
            <button className="btn btn-navy" onClick={() => go('contact')} style={{ flexShrink: 0 }}>
              {t('common_contact', lang)} {arrow}
            </button>
          </div>
        </div>
      </section>

      {/* ── WORKER CTA ───────────────────────────────────────────────────────── */}
      <section className="bw-worker-cta">
        <div className="container">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 32, flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
              <span style={{ fontSize: '3rem', flexShrink: 0 }}>👷</span>
              <div>
                <div className="label-tag" style={{ marginBottom: 8 }}>{tr('h.wk_tag')}</div>
                <h3 style={{ fontFamily: 'var(--font-display)', color: 'var(--white)', fontSize: '1.3rem', margin: '0 0 6px' }}>
                  {tr('h.wk_title')}
                </h3>
                <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.875rem', margin: 0 }}>
                  {tr('h.wk_desc')}
                </p>
              </div>
            </div>
            <Link to="/apply" className="btn btn-primary" style={{ flexShrink: 0 }}>
              {t('nav_apply', lang)} {arrow}
            </Link>
          </div>
        </div>
      </section>

      {/* ── CONTACT ──────────────────────────────────────────────────────────── */}
      <section className="section contact" id="contact">
        <div className="container">
          <div className="section-header">
            <div className="label-tag">{tr('h.ct_tag')}</div>
            <h2 className="section-title">{tr('h.ct_title')}</h2>
            <p className="section-subtitle">{tr('h.ct_sub')}</p>
          </div>

          <div className="contact-grid">
            <div className="contact-info">
              <h3>{tr('h.ct_details')}</h3>
              <p>{tr('h.ct_intro')}</p>
              <div className="contact-items">
                {[
                  { icon: '📍', label: tr('h.ct_address'), content: <bdi dir="ltr">Kawtoli, Brahmanbaria, Bangladesh — 3400</bdi> },
                  { icon: '✉️', label: tr('h.ct_general'), content: <a href="mailto:info@bhuiyanworkforce.com"><bdi dir="ltr">info@bhuiyanworkforce.com</bdi></a> },
                  { icon: '🤝', label: tr('h.ct_partner'), content: <a href="mailto:partnerships@bhuiyanworkforce.com"><bdi dir="ltr">partnerships@bhuiyanworkforce.com</bdi></a> },
                  { icon: '👤', label: tr('h.ct_founder'), content: <a href="mailto:Rezaul@bhuiyanworkforce.com"><bdi dir="ltr">Rezaul@bhuiyanworkforce.com</bdi></a> },
                  { icon: '👷', label: tr('h.ct_workers'), content: (
                    <>
                      <a href="mailto:careers@bhuiyanworkforce.com"><bdi dir="ltr">careers@bhuiyanworkforce.com</bdi></a>
                      <a href="https://wa.me/8801978356710" target="_blank" rel="noopener noreferrer">WhatsApp: <bdi dir="ltr">+880 1978 356710</bdi></a>
                    </>
                  )},
                  { icon: '📞', label: tr('h.ct_phone'), content: <a href="tel:+8801864567912"><bdi dir="ltr">+880 1864 567912</bdi></a> },
                  { icon: '💬', label: tr('h.ct_wa'), content: <a href="https://wa.me/8801864567912" target="_blank" rel="noopener noreferrer">{tr('h.ct_wa_link')}</a> },
                  { icon: '🕐', label: tr('h.ct_response'), content: <span style={{ fontSize: '0.9rem', fontWeight: 500, color: 'var(--navy)' }}>{tr('h.ct_response_val')}</span> },
                ].map(item => (
                  <div className="contact-item" key={item.label}>
                    <div className="contact-item-icon" aria-hidden="true">{item.icon}</div>
                    <div className="contact-item-content">
                      <div className="label">{item.label}</div>
                      {item.content}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Real ContactForm — keeps Cloudflare Worker endpoint, file upload, validation */}
            <ContactTabs />
          </div>
        </div>
      </section>
    </>
  );
}
