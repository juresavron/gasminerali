import { ArrowLeft, ArrowUpRight, Check } from 'lucide-react';
import { materialValue, type PageContentProps, type PageKind } from './types';
import { MaterialPhoto } from './MaterialPhoto';

export function HomeHero({ copy, onInquiry }: PageContentProps) {
  return <section className="hero section-wrap" aria-labelledby="page-heading">
    <div className="hero-copy">
      <p className="eyebrow">{copy.design.tradingLabel}</p>
      <h1 id="page-heading">{copy.heroTitle[0]}<br /><span className="hero-title-accent">{copy.heroTitle[1]}</span></h1>
      <p className="hero-description">{copy.heroDescription}</p>
      <div className="hero-actions">
        <button type="button" className="button button-primary" onClick={() => onInquiry('sell')}>{copy.sellCta}<ArrowUpRight size={18} aria-hidden="true" /></button>
        <button type="button" className="button button-outline" onClick={() => onInquiry('buy')}>{copy.buyCta}<ArrowUpRight size={18} aria-hidden="true" /></button>
      </div>
    </div>
    <figure className="hero-material">
      <img className="hero-image" src="/media/pet-material.webp" alt={copy.materials[0].name} width="1800" height="1200" fetchPriority="high" />
    </figure>
  </section>;
}

type InnerHeroProps = PageContentProps & { page: Exclude<PageKind, 'home'>; materialIndex: number };

export function InnerHero({ copy, href, onInquiry, page, materialIndex }: InnerHeroProps) {
  const material = copy.materials[materialIndex];
  const flow = page === 'sell' ? copy.flow.sell : copy.flow.buy;
  const isMaterial = page === 'material';
  const selected = isMaterial ? materialValue(material.slug) : undefined;
  const primaryRole = page === 'sell' || (isMaterial && material.purchaseOnly) ? 'sell' : 'buy';

  return <section className="inner-hero section-wrap" aria-labelledby="page-heading">
    <a href={href('/')} className="back-link"><ArrowLeft size={16} aria-hidden="true" />{copy.back}</a>
    <div className={'inner-grid' + (isMaterial ? ' material-intro' : '')}>
      <div className="inner-copy">
        <p className="eyebrow">{isMaterial ? copy.design.materialIndex : page === 'sell' ? copy.sellers.eyebrow : copy.buyers.eyebrow}</p>
        <h1 id="page-heading">{isMaterial ? material.name : flow.title}</h1>
        <p className="inner-description">{isMaterial ? material.description : flow.description}</p>
        {!isMaterial && <ul className="inner-properties">{flow.details.map(detail => <li key={detail}><Check size={17} aria-hidden="true" />{detail}</li>)}</ul>}
        <div className="hero-actions">
          <button type="button" className="button button-primary" onClick={() => onInquiry(primaryRole, selected)}>{primaryRole === 'sell' ? copy.sellCta : copy.buyCta}<ArrowUpRight size={18} aria-hidden="true" /></button>
          {isMaterial && !material.purchaseOnly && <button type="button" className="button button-outline" onClick={() => onInquiry('sell', selected)}>{copy.sellCta}<ArrowUpRight size={18} aria-hidden="true" /></button>}
        </div>
      </div>
      {isMaterial ? <div className="material-aside">
        <MaterialPhoto material={material} illustrationLabel={copy.design.illustrationLabel} priority />
        <dl className="material-facts">
          <div><dt>{copy.spec.polymer}</dt><dd>PET</dd></div>
          <div><dt>{copy.spec.form}</dt><dd>{material.formLabel ?? material.name}</dd></div>
        </dl>
      </div> : <figure className="inner-material">
        <img src="/media/pet-material.webp" alt={copy.materials[0].name} width="1800" height="1200" fetchPriority="high" />
      </figure>}
    </div>
  </section>;
}
