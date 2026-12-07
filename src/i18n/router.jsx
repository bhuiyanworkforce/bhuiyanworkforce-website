// Drop-in replacements for the react-router-dom pieces the site uses, so every internal
// link and redirect stays in the visitor's language. Components import from here instead of
// 'react-router-dom'; the paths they write stay English.
import React from 'react';
import {
  Link as RRLink,
  Navigate as RRNavigate,
  useNavigate as useRRNavigate,
  useLocation,
} from 'react-router-dom';
import { useLang } from './LanguageContext';
import { localizeTo } from './localize.js';
import { resolvePath } from '../routes.js';
import { pageKeyFor, preloadPage } from '../pageLoaders.jsx';
import { ensureGuides } from '../data/countryGuides.jsx';

export { useLocation };

// Start fetching the code (and, for guide/country pages, the guide text) for a link the moment a visitor shows
// intent (finger down, pointer over, keyboard focus). By the time the click lands the page is usually ready,
// so navigation does not sit on a blank screen waiting for a chunk.
function warm(href) {
  if (typeof href !== 'string' || !href.startsWith('/')) return;
  try {
    const { lang, route, status } = resolvePath(href.split('#')[0].split('?')[0]);
    if (status !== 'ok') return;
    preloadPage(pageKeyFor(route, lang));
    if (route.type === 'guide' || route.type === 'country') ensureGuides();
  } catch { /* warming is optional */ }
}

export const Link = React.forwardRef(function Link({ to, onPointerEnter, onTouchStart, onFocus, ...rest }, ref) {
  const { urlLang } = useLang();
  const href = localizeTo(to, urlLang);
  const wrap = (handler) => (e) => { warm(href); if (handler) handler(e); };
  return (
    <RRLink
      ref={ref}
      to={href}
      onPointerEnter={wrap(onPointerEnter)}
      onTouchStart={wrap(onTouchStart)}
      onFocus={wrap(onFocus)}
      {...rest}
    />
  );
});

export function Navigate({ to, ...rest }) {
  const { urlLang } = useLang();
  return <RRNavigate to={localizeTo(to, urlLang)} {...rest} />;
}

export function useNavigate() {
  const navigate = useRRNavigate();
  const { urlLang } = useLang();
  return (to, options) => navigate(typeof to === 'string' ? localizeTo(to, urlLang) : to, options);
}

// Pages read their slug from here. The slug is always the English slug (the canonical id),
// resolved from the URL by the shared route module.
export function useParams() {
  return useLang().params;
}
