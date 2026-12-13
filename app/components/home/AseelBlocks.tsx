import { memo } from 'react';
import { Link, Image } from '@salla.sa/twilight-theme-engine/common';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';

/*
 * Aseel's own home blocks. Every text, image and link is merchant-authored in the
 * theme editor (see `twilight.json`); the brand itself (name, logo, colors, contacts)
 * is never written here -- it comes from the store settings.
 * Styling: `04-components/aseel.scss`.
 */

/** A link target: internal paths go through the engine router, everything else is a plain anchor. */
function SmartLink({
  to,
  className,
  children,
}: {
  to?: string;
  className?: string;
  children: React.ReactNode;
}) {
  if (!to) return <span className={className}>{children}</span>;
  if (/^(https?:|tel:|mailto:|\/\/)/i.test(to)) {
    return (
      <a href={to} className={className} target="_blank" rel="noopener noreferrer">
        {children}
      </a>
    );
  }
  return (
    <Link to={to} className={className}>
      {children}
    </Link>
  );
}

/* ------------------------------------------------------------------ trust bar */

interface TrustItem {
  icon?: string;
  title?: string;
  text?: string;
}

export const TrustBar = memo(function TrustBar({ data }: { data: { items?: TrustItem[] } }) {
  const items = (data.items ?? []).filter((i) => i.title || i.text);
  if (!items.length) return null;
  return (
    <div className="container">
      <ul className="aseel-trust">
        {items.map((item, i) => (
          <li key={i} className="aseel-trust__item">
            {item.icon && <i className={`aseel-trust__icon ${item.icon}`} aria-hidden="true" />}
            <div>
              {item.title && <b className="aseel-trust__title">{item.title}</b>}
              {item.text && <span className="aseel-trust__text">{item.text}</span>}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
});

/* -------------------------------------------------------------- feature split */

interface FeatureSplitData {
  eyebrow?: string;
  title?: string;
  description?: string;
  image?: string;
  image_first?: boolean;
  points?: { text?: string }[];
  button_text?: string;
  button_url?: string;
}

export const FeatureSplit = memo(function FeatureSplit({ data }: { data: FeatureSplitData }) {
  const points = (data.points ?? []).filter((p) => p.text);
  const imageFirst = data.image_first !== false;
  return (
    <div className="container">
      <div className={`aseel-split${imageFirst ? '' : ' aseel-split--reverse'}`}>
        {data.image && (
          <div className="aseel-split__media">
            <Image src={data.image} alt={data.title || ''} width={800} height={800} />
          </div>
        )}
        <div className="aseel-split__body">
          {data.eyebrow && <span className="aseel-eyebrow">{data.eyebrow}</span>}
          {data.title && <h2 className="aseel-heading">{data.title}</h2>}
          {data.description && <p className="aseel-split__text">{data.description}</p>}
          {points.length > 0 && (
            <ul className="aseel-split__points">
              {points.map((p, i) => (
                <li key={i}>
                  <i className="sicon-check-circle" aria-hidden="true" />
                  {p.text}
                </li>
              ))}
            </ul>
          )}
          {data.button_text && (
            <SmartLink to={data.button_url || '/'} className="aseel-btn">
              {data.button_text}
            </SmartLink>
          )}
        </div>
      </div>
    </div>
  );
});

/* ------------------------------------------------------------------- branches */

interface BranchItem {
  image?: string;
  name?: string;
  address?: string;
  hours?: string;
  phone?: string;
  map?: string;
}

export const Branches = memo(function Branches({
  data,
}: {
  data: { title?: string; subtitle?: string; branches?: BranchItem[] };
}) {
  const { t } = useTranslation();
  const branches = (data.branches ?? []).filter((b) => b.name);
  if (!branches.length) return null;
  return (
    <div className="container">
      {(data.title || data.subtitle) && (
        <header className="aseel-head">
          {data.title && <h2 className="aseel-heading">{data.title}</h2>}
          {data.subtitle && <p className="aseel-head__sub">{data.subtitle}</p>}
        </header>
      )}
      <div className="aseel-branches">
        {branches.map((b, i) => (
          <article key={i} className="aseel-branch">
            {b.image && (
              <div className="aseel-branch__img">
                <Image src={b.image} alt={b.name || ''} width={600} height={400} />
              </div>
            )}
            <div className="aseel-branch__body">
              <h3>{b.name}</h3>
              {b.address && (
                <p>
                  <i className="sicon-location" aria-hidden="true" />
                  {b.address}
                </p>
              )}
              {b.hours && (
                <p>
                  <i className="sicon-clock" aria-hidden="true" />
                  {b.hours}
                </p>
              )}
              {b.phone && (
                <p>
                  <i className="sicon-phone" aria-hidden="true" />
                  <a href={`tel:${b.phone.replace(/\s+/g, '')}`} dir="ltr">
                    {b.phone}
                  </a>
                </p>
              )}
              {b.map && (
                <SmartLink to={b.map} className="aseel-link">
                  {t('blocks.aseel.open_map', 'Open in maps')}
                </SmartLink>
              )}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
});

/* ------------------------------------------------------------------ cta banner */

interface CtaData {
  image?: string;
  title?: string;
  description?: string;
  button_text?: string;
  button_url?: string;
  dark_overlay?: boolean;
}

export const CtaBanner = memo(function CtaBanner({ data }: { data: CtaData }) {
  if (!data.title && !data.description) return null;
  return (
    <div className="container">
      <section className={`aseel-cta${data.dark_overlay !== false ? ' aseel-cta--overlay' : ''}`}>
        {data.image && (
          <Image
            src={data.image}
            alt=""
            className="aseel-cta__bg"
            width={1600}
            height={600}
            objectFit="cover"
          />
        )}
        <div className="aseel-cta__body">
          {data.title && <h2>{data.title}</h2>}
          {data.description && <p>{data.description}</p>}
          {data.button_text && (
            <SmartLink to={data.button_url || '/'} className="aseel-btn aseel-btn--light">
              {data.button_text}
            </SmartLink>
          )}
        </div>
      </section>
    </div>
  );
});
