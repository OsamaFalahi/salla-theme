import { useEffect, useState } from 'react';
import { useTwilight } from '@salla.sa/twilight-theme-engine/providers';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';

/*
 * Aseel's header strip and floating buttons. Every contact detail comes from the
 * store settings (`store.contacts`, `store.social`) -- nothing about the brand is
 * written in the theme. Merchants switch each piece on/off in the theme settings.
 */

type AseelSettings = {
  aseel_topbar?: boolean;
  aseel_topbar_message?: string;
  aseel_whatsapp_float?: boolean;
  aseel_back_to_top?: boolean;
  aseel_accent?: string;
};

/** A WhatsApp link from the store's contact (a URL or a bare number). */
function whatsappHref(value?: string): string | null {
  const v = value?.trim();
  if (!v) return null;
  if (/^https?:\/\//i.test(v)) return v;
  const digits = v.replace(/[^\d]/g, '');
  return digits ? `https://wa.me/${digits}` : null;
}

/** Slim bar above the main header: the store's phone and email, and an optional message. */
export function AseelTopbar() {
  const { store, theme } = useTwilight();
  const { t } = useTranslation();
  const s = (theme?.settings ?? {}) as AseelSettings;
  if (s.aseel_topbar === false) return null;

  const phone = store?.contacts?.mobile || store?.contacts?.phone;
  const email = store?.contacts?.email;
  const message = s.aseel_topbar_message?.trim();
  if (!phone && !email && !message) return null;

  return (
    <div className="aseel-topbar">
      <div className="container aseel-topbar__inner">
        <div className="aseel-topbar__contacts">
          {phone && (
            <a href={`tel:${phone.replace(/\s+/g, '')}`} aria-label={t('blocks.aseel.call', 'Call us')}>
              <i className="sicon-phone" aria-hidden="true" />
              <span dir="ltr">{phone}</span>
            </a>
          )}
          {email && (
            <a href={`mailto:${email}`} className="aseel-topbar__email">
              <i className="sicon-mail" aria-hidden="true" />
              <span>{email}</span>
            </a>
          )}
        </div>
        {message && <p className="aseel-topbar__message">{message}</p>}
      </div>
    </div>
  );
}

/** Floating WhatsApp button (store WhatsApp) and back-to-top button. */
export function AseelFloaters() {
  const { store, theme } = useTwilight();
  const { t } = useTranslation();
  const s = (theme?.settings ?? {}) as AseelSettings;
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    if (s.aseel_back_to_top === false) return;
    const onScroll = () => setShowTop(window.scrollY > 600);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [s.aseel_back_to_top]);

  const wa =
    s.aseel_whatsapp_float === false
      ? null
      : whatsappHref(store?.contacts?.whatsapp || store?.social?.whatsapp);

  const accent = /^#[0-9a-f]{3,8}$/i.test(s.aseel_accent ?? "") ? s.aseel_accent : null;

  return (
    <div className="aseel-floaters">
      {accent && <style>{`:root{--aseel-accent:${accent}}`}</style>}
      {s.aseel_back_to_top !== false && (
        <button
          type="button"
          className={`aseel-floaters__top${showTop ? ' is-visible' : ''}`}
          aria-label={t('blocks.aseel.back_to_top', 'Back to top')}
          tabIndex={showTop ? 0 : -1}
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        >
          <i className="sicon-keyboard_arrow_up" aria-hidden="true" />
        </button>
      )}
      {wa && (
        <a
          className="aseel-floaters__wa"
          href={wa}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={t('blocks.aseel.whatsapp', 'Chat on WhatsApp')}
        >
          <i className="sicon-whatsapp" aria-hidden="true" />
        </a>
      )}
    </div>
  );
}
