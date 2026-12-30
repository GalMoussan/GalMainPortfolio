'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const CONSENT_KEY = 'cookie-consent';

/** The bar's copy; the Hebrew services page gets its own (the policy it links to is in English). */
const labels = {
  en: { text: 'Analytics load only if you accept.', policy: 'Cookie Policy', decline: 'Decline', accept: 'Accept', declineAria: 'Decline cookies', acceptAria: 'Accept cookies' },
  he: { text: 'כלי הניתוח נטענים רק אם תאשרו.', policy: 'מדיניות עוגיות', decline: 'לא תודה', accept: 'אישור', declineAria: 'דחיית עוגיות', acceptAria: 'אישור עוגיות' },
};

export function CookieConsent() {
  const [showBanner, setShowBanner] = useState(false);
  const hebrew = usePathname().startsWith('/he/');
  const t = labels[hebrew ? 'he' : 'en'];

  useEffect(() => {
    if (localStorage.getItem(CONSENT_KEY)) return;
    // Nothing loads before consent, so the bar can wait for the first scroll: the opening screen
    // (headline, picker, nav capsule) is never covered.
    const reveal = () => {
      if (window.scrollY <= 0) return;
      setShowBanner(true);
      window.removeEventListener('scroll', reveal);
    };
    reveal();
    window.addEventListener('scroll', reveal, { passive: true });
    return () => window.removeEventListener('scroll', reveal);
  }, []);

  const handleAccept = () => {
    localStorage.setItem(CONSENT_KEY, 'accepted');
    setShowBanner(false);
    // Reload to load analytics
    window.location.reload();
  };

  const handleDecline = () => {
    localStorage.setItem(CONSENT_KEY, 'declined');
    setShowBanner(false);
  };

  if (!showBanner) {
    return null;
  }

  return (
    <div
      lang={hebrew ? 'he' : undefined}
      dir={hebrew ? 'rtl' : undefined}
      // One slim row: under the header on phones (the nav capsule owns the bottom), bottom centre on
      // larger screens, where the capsule has docked at the top by the time the bar appears.
      className="fixed inset-x-3 top-[76px] z-40 flex items-center gap-3 rounded-[14px] border border-white/10 bg-[rgba(36,38,51,0.94)] py-2 pl-4 pr-2 shadow-[0_12px_32px_rgba(12,13,18,0.4)] md:inset-x-auto md:bottom-5 md:left-1/2 md:top-auto md:-translate-x-1/2 md:rounded-full md:whitespace-nowrap"
      role="dialog"
      aria-live="polite"
      aria-label="Cookie consent"
    >
      <p className="m-0 flex-1 text-[12px] leading-[1.45] text-[var(--linen-dim)]">
        {t.text}{' '}
        <Link href="/cookie-policy" className="prose-link">
          {t.policy}
        </Link>
      </p>

      <div className="flex shrink-0 gap-1.5">
        <button
          onClick={handleDecline}
          className="rounded-full border border-[rgba(243,236,225,0.3)] px-3 py-1 font-sans text-[12px] font-medium text-[var(--linen-dim)] transition-colors duration-200 hover:border-[rgba(243,236,225,0.6)] hover:text-[var(--linen)]"
          aria-label={t.declineAria}
        >
          {t.decline}
        </button>
        <button
          onClick={handleAccept}
          className="rounded-full bg-[var(--amber)] px-3 py-1 font-sans text-[12px] font-semibold text-[#1c1b20] transition-shadow duration-300 hover:shadow-[0_0_0_4px_var(--amber-tint)]"
          aria-label={t.acceptAria}
        >
          {t.accept}
        </button>
      </div>
    </div>
  );
}
