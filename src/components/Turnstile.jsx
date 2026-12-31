import { useEffect, useRef } from 'react';
import PropTypes from 'prop-types';

// Cloudflare Turnstile bot check. Paste the widget's SITE key between the quotes.
// (The SECRET key goes only into the contact-form worker, never into this file.)
// While this is empty the form works as before, without the check.
export const TURNSTILE_SITE_KEY = '0x4AAAAAAHKwVfpWcBqkFo8F';

const SCRIPT = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';

export default function Turnstile({ onToken, onError }) {
  const box = useRef(null);

  useEffect(() => {
    let id;
    let stopped = false;
    const render = () => {
      if (stopped || id !== undefined || !box.current) return;
      id = window.turnstile.render(box.current, {
        sitekey: TURNSTILE_SITE_KEY,
        size: 'flexible',
        callback: onToken,
        'expired-callback': () => onToken(''),
        'error-callback': () => { onToken(''); onError(); },
      });
    };

    let script = document.querySelector(`script[src="${SCRIPT}"]`);
    if (window.turnstile) render();
    else {
      if (!script) {
        script = document.createElement('script');
        script.src = SCRIPT;
        script.async = true;
        document.head.appendChild(script);
      }
      script.addEventListener('load', render);
      script.addEventListener('error', onError);
    }

    return () => {
      stopped = true;
      script?.removeEventListener('load', render);
      script?.removeEventListener('error', onError);
      if (id !== undefined) window.turnstile.remove(id);
      onToken('');
    };
  }, [onToken, onError]);

  return <div ref={box} />;
}

Turnstile.propTypes = { onToken: PropTypes.func.isRequired, onError: PropTypes.func.isRequired };
