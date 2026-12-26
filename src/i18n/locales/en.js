// English head/SEO strings. Phase 1a holds only what getPageHead needs; the
// UI string tables (nav, footer, buttons) are added in Phase 1b.
// Wording is carried over from the existing site (index.html and the per-page
// useEffect code) so English output does not change.

const NAME = 'Bhuiyan Workforce Ltd.';

// Some service names already end in a job noun; don't print "Workers Workers".
const workerName = (name) => (/(Workers|Staff|Guards|Operators|Pullers)$/.test(name) ? name : `${name} Workers`);

export default {
  code: 'en',
  // Pages that have an English URL. English has everything, so this is the
  // wildcard 'all'. Other locales list their translated pages explicitly.
  translated: 'all',
  head: {
    siteName: NAME,
    ogImageAlt: 'Bhuiyan Workforce Ltd. — ethical global recruitment from Bangladesh',
    orgDescription:
      'Ethical international manpower recruitment company connecting skilled Bangladeshi workers with employers across 25+ countries in the Middle East, Europe, Asia, and Africa.',
    siteDescription:
      'Ethical global recruitment from Bangladesh — connecting skilled workers with employers across 25+ countries.',
    breadcrumb: {
      home: 'Home',
      countries: 'Countries',
      services: 'Services',
      blog: 'Blog',
      faq: 'FAQ',
      employerGuide: "Employer's Guide",
    },
    pages: {
      "founder": {
        "title": "Founder — Bhuiyan Workforce Ltd.",
        "description": "MD Rezaul Kabir Bhuiyan, founder and CEO of Bhuiyan Workforce Ltd.: his background, why he started the company and the principles it works by."
      },
      employers: {
        title: 'Hire Bangladeshi Workers | Manpower Agency in Bangladesh',
        description: 'How to hire skilled and semi-skilled workers from Bangladesh: the steps, trades, documents and how to send your requirement to Bhuiyan Workforce.',
      },
      home: {
        title: 'Hire Workers from Bangladesh | Bhuiyan Workforce',
        description:
          'Bhuiyan Workforce Ltd. connects skilled Bangladeshi workers with employers across 25+ countries. Ethical, BMET-compliant, transparent global recruitment.',
        ogDescription:
          'Connecting skilled Bangladeshi workers with employers across 25+ countries. Middle East, Europe, Asia & Africa. BMET-compliant and transparent.',
        keywords:
          'hire skilled construction workers from Bangladesh, ethical recruitment agency for Saudi Arabia, manpower supply Bangladesh to Europe, Bangladesh to Gulf workers, overseas employment agency Dhaka, manpower export Bangladesh 2026, recruit Bangladeshi workers Poland Romania, construction workers Gulf countries Bangladesh',
      },
      countries: {
        title: 'Countries We Deploy To — Bhuiyan Workforce Ltd.',
        description: 'Full details on deploying Bangladeshi workers to 25+ countries across the Middle East, Europe, Asia, and Africa.',
      },
      about: {
        title: 'About Us — Bhuiyan Workforce Ltd.',
        description: 'Learn about Bhuiyan Workforce Ltd., our story, team, and commitment to ethical recruitment and worker welfare.',
      },
      faq: {
        title: 'FAQ — Bhuiyan Workforce Ltd.',
        description: 'Answers to common questions from employers and workers about our manpower recruitment process, fees, and compliance.',
      },
      blog: {
        title: 'Blog — Bhuiyan Workforce Ltd.',
        description: 'Industry insights on overseas employment, ethical recruitment, Gulf labour markets, and European workforce trends.',
      },
      apply: {
        title: 'Apply for Work Abroad — Bhuiyan Workforce Ltd.',
        description: 'Register your interest in overseas employment with Bhuiyan Workforce Ltd.',
      },
      'worker-guide': {
        title: 'Worker Guide: Working Abroad from Bangladesh — Bhuiyan Workforce Ltd.',
        description:
          'Guide for Bangladeshi workers: how overseas recruitment works, step by step, what it should cost, what you must never pay and how to check that an agency is genuine.',
      },
      capabilities: {
        title: 'Capabilities — Bhuiyan Workforce Ltd.',
        description: 'Our full capabilities, worker categories, and deployment destinations.',
      },
      'employer-guide': {
        // New in Phase 1a: this page previously inherited the homepage title.
        title: "Hire Bangladeshi Workers: Employer Guide | Bhuiyan Workforce",
        description:
          'Employer guides for hiring Bangladeshi workers: BMET clearance, visa requirements by country, compliance, trade testing, contracts and mobilisation timelines.',
      },
      privacy: {
        title: 'Privacy Policy — Bhuiyan Workforce Ltd.',
        description: 'How Bhuiyan Workforce Ltd. collects, uses, and protects your personal information in accordance with Bangladesh law.',
      },
      terms: {
        title: 'Terms of Service — Bhuiyan Workforce Ltd.',
        description: 'Terms and conditions governing use of the Bhuiyan Workforce Ltd. website and recruitment services, governed by the laws of Bangladesh.',
      },
    },
    notFound: { title: `Page Not Found — ${NAME}`, description: 'The page you are looking for does not exist.' },
    // Entity templates. Non-English locales provide per-slug overrides in
    // `countries`, `services`, `posts`, `guides` instead of templates.
    templates: {
      country: (c) => ({
        title: `Hire Bangladeshi Workers for ${c.name} | Bhuiyan Workforce`,
        description: `Hire Bangladeshi workers for ${c.name}: ${(c.topSectors || []).slice(0, 3).join(', ')}. BMET-compliant recruitment and documentation support.`,
      }),
      service: (s) => ({
        title: `${workerName(s.name)} from Bangladesh | Bhuiyan Workforce`,
        description: `Hire ${workerName(s.name)} from Bangladesh. ${s.shortDesc}`,
      }),
      post: (p) => ({ title: `${p.title} — ${NAME}`, description: p.excerpt }),
      guide: (g) => ({
        title: `Hiring Bangladeshi Workers in ${g.country}: Employer Guide`,
        description: `Complete employer guide for hiring Bangladeshi workers for ${g.country}. Covers recruitment process, visa requirements, documentation, and employer obligations. BMET-compliant.`,
      }),
    },
    // Country names for areaServed in Organization JSON-LD. Keep in the same
    // order as the existing index.html block.
    areaServed: [
      'Saudi Arabia', 'United Arab Emirates', 'Qatar', 'Kuwait', 'Oman', 'Bahrain', 'Jordan',
      'Malaysia', 'Singapore', 'Maldives', 'Italy', 'Portugal', 'Greece', 'Romania', 'Poland',
      'Hungary', 'Croatia', 'Czech Republic', 'Lithuania', 'Latvia', 'Estonia', 'Bulgaria',
      'Bosnia and Herzegovina', 'Cyprus', 'Serbia', 'Slovakia', 'Slovenia', 'Armenia', 'Georgia',
      'Montenegro', 'North Macedonia', 'Seychelles', 'Mauritius',
    ],
  },
};
