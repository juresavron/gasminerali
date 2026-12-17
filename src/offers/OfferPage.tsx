import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import type { PageContentProps } from '../components/types';
import type { Market } from '../tenants';
import { getOffersCopy } from './copy';
import { getOfferDetailsCopy } from './detail-copy';
import { formatPublicationDate, offerInquiryDefaults, type StockOffer } from './model';
import './offers.css';

export function OfferFacts({ offer, market }: { offer: StockOffer; market: Market }) {
  const t = getOffersCopy(market.language);
  const details = getOfferDetailsCopy(market.locale);
  return <dl className="offer-specs">
    <div><dt>{t.quantity}</dt><dd>{offer.quantityTonnes} t</dd></div>
    <div><dt>{t.colour}</dt><dd>{t.clear}</dd></div>
    <div><dt>{t.terms}</dt><dd>{offer.deliveryTerms.join(' / ')}</dd></div>
    <div><dt>{t.use}</dt><dd>{t.application}</dd></div>
    <div><dt>{details.price}</dt><dd>{details.onRequest}</dd></div>
  </dl>;
}

export function OfferPage({ offer, market, copy, href, onInquiry }: PageContentProps & { offer: StockOffer; market: Market }) {
  const t = getOffersCopy(market.language);
  const details = getOfferDetailsCopy(market.locale);
  const inquire = () => onInquiry('buy', offer.material, offerInquiryDefaults(offer, t));
  return <article className="offer-detail section-wrap">
    <a className="back-link" href={href('/') + '#current-offers'}><ArrowLeft size={16} aria-hidden="true" />{t.heading}</a>
    <div className="offer-card offer-detail-card">
      <figure className="offer-photo">
        <img src={offer.image} alt={`${copy.design.illustrationLabel}: ${t.title}`} width="1200" height="900" fetchPriority="high" />
        <figcaption>{copy.design.illustrationLabel}</figcaption>
      </figure>
      <div className="offer-content">
        <div className="offer-meta">
          <span className="offer-status">{offer.available ? t.available : details.unavailable}</span>
          <p className="offer-published">{t.published} · <time dateTime={offer.publishedOn}>{formatPublicationDate(offer.publishedOn, market.locale)}</time></p>
        </div>
        <h1 id="page-heading">{t.title} · {offer.quantityTonnes} t</h1>
        <p className="offer-availability">{offer.available ? details.availability : details.unavailable}</p>
        <OfferFacts offer={offer} market={market} />
        {offer.available && <button className="button button-primary offer-inquiry" type="button" onClick={inquire}>{t.inquiry}<ArrowUpRight size={18} aria-hidden="true" /></button>}
        <p className="offer-reference">{details.reference}: <span>{offer.id}</span></p>
      </div>
    </div>
    <div className="offer-detail-guidance">
      <section aria-labelledby="offer-technical-heading"><h2 id="offer-technical-heading">{details.technicalTitle}</h2><p>{details.technicalBody}</p></section>
      <section aria-labelledby="offer-logistics-heading"><h2 id="offer-logistics-heading">{details.logisticsTitle}</h2><p>{details.logisticsBody}</p></section>
    </div>
    <section className="offer-quote" aria-labelledby="offer-quote-heading">
      <div><h2 id="offer-quote-heading">{details.quoteTitle}</h2><p>{details.quoteBody}</p></div>
      {offer.available && <button className="button button-primary offer-inquiry" type="button" onClick={inquire}>{t.inquiry}<ArrowUpRight size={18} aria-hidden="true" /></button>}
      <a className="material-card-link" href={href('/materials/preform-regrind')}>{copy.materials.find(material => material.slug === 'preform-regrind')!.name}<ArrowUpRight size={18} aria-hidden="true" /></a>
    </section>
  </article>;
}
