import { useEffect, useState } from 'react';
import type { PageContentProps } from '../components/types';
import type { Market } from '../tenants';
import { getOffersCopy } from './copy';
import { currentOffers, formatPublicationDate, isPublishedToday } from './model';
import './offers.css';

export function CurrentOffers({ market, copy, onInquiry }: PageContentProps & { market: Market }) {
  const t = getOffersCopy(market.language);
  // Keep SSR/hydration identical, then refresh relative dates in the business timezone.
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
    const interval = window.setInterval(() => setNow(new Date()), 60_000);
    return () => window.clearInterval(interval);
  }, []);
  const offers = currentOffers.filter(offer => offer.available);
  if (!offers.length) return null;

  return <section className="offers-section section-wrap" id="current-offers" aria-labelledby="offers-heading">
    <div className="offers-heading">
      <h2 id="offers-heading">{t.heading}</h2>
      <p>{t.intro}</p>
    </div>
    <div className="offers-list">
      {offers.map(offer => <article className="offer-card" key={offer.id} aria-labelledby={`offer-${offer.id}`}>
        <figure className="offer-photo">
          <img src={offer.image} alt={`${copy.design.illustrationLabel}: ${t.title}`} width="1200" height="900" loading="lazy" decoding="async" />
          <figcaption>{copy.design.illustrationLabel}</figcaption>
        </figure>
        <div className="offer-content">
          <div className="offer-meta">
            <span className="offer-status">{t.available}</span>
            <p className="offer-published">{now && isPublishedToday(offer.publishedOn, now) ? t.today : t.published} · <time dateTime={offer.publishedOn}>{formatPublicationDate(offer.publishedOn, market.language)}</time></p>
          </div>
          <h3 id={`offer-${offer.id}`}>{t.title}</h3>
          <p className="offer-ready">{t.ready}</p>
          <dl className="offer-specs">
            <div><dt>{t.quantity}</dt><dd>{offer.quantityTonnes} t</dd></div>
            <div><dt>{t.colour}</dt><dd>{t.clear}</dd></div>
            <div><dt>{t.terms}</dt><dd>{offer.deliveryTerms.join(' / ')}</dd></div>
            <div><dt>{t.use}</dt><dd>{t.application}</dd></div>
          </dl>
          <button className="button button-primary offer-inquiry" type="button" onClick={() => onInquiry('buy', offer.material, {
            quantityTonnes: offer.quantityTonnes, color: offer.color,
            notes: `${t.title} · ${offer.quantityTonnes} t · ${offer.publishedOn}\n${t.ready}. ${offer.deliveryTerms.join(' / ')}. ${t.application}.`,
          })}>{t.inquiry}</button>
        </div>
      </article>)}
    </div>
  </section>;
}
