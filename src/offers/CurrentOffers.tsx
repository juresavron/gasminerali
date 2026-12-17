import { useEffect, useState } from 'react';
import type { PageContentProps } from '../components/types';
import type { Market } from '../tenants';
import { getOffersCopy } from './copy';
import { currentOffers, formatPublicationDate, isPublishedToday, offerInquiryDefaults } from './model';
import { getOfferDetailsCopy } from './detail-copy';
import { offerPath } from './routes';
import { OfferFacts } from './OfferPage';
import './offers.css';

export function CurrentOffers({ market, copy, href, onInquiry }: PageContentProps & { market: Market }) {
  const t = getOffersCopy(market.language);
  const details = getOfferDetailsCopy(market.locale);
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
          <h3 id={`offer-${offer.id}`}><a href={href(offerPath(offer.id))}>{t.title}</a></h3>
          <p className="offer-availability">{details.availability}</p>
          <OfferFacts offer={offer} market={market} />
          <div className="offer-actions">
            <button className="button button-primary offer-inquiry" type="button" onClick={() => onInquiry('buy', offer.material, offerInquiryDefaults(offer, t))}>{t.inquiry}</button>
            <a className="material-card-link" href={href(offerPath(offer.id))}>{details.details}</a>
          </div>
        </div>
      </article>)}
    </div>
  </section>;
}
