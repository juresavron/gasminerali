import { useCallback, useState } from 'react';
import { useRouter } from '@tanstack/react-router';
import InquiryForm, { type InquiryRole, type InquiryDefaults } from './InquiryForm';
import { getCopy } from './i18n/copy';
import { localizedPath, isDevelopmentHost, type Market } from './tenants';
import { jsonLd, organizationSchema, websiteSchema } from './lib/seo';
import { SiteHeader } from './components/SiteHeader';
import { SiteFooter } from './components/SiteFooter';
import { HomePage, TradePage, MaterialPage } from './components/PublicPages';
import type { MaterialValue, PageKind } from './components/types';
import { getSystemCopy } from './lib/system-copy';
import { ArticlePage, BlogPage, BlogPreview, MaterialGuide, TradeGuides } from './blog/BlogPages';
import { getArticle, articleSchema } from './blog/model';
import { WhatsAppContact } from './components/WhatsAppContact';
import { NewsletterSignup } from './newsletter/NewsletterSignup';
import { TrafficTracker } from './analytics/TrafficTracker';
import { sendTraffic } from './analytics/client';
import { CurrentOffers } from './offers/CurrentOffers';
import { PetGuide } from './components/PetGuide';
import { RegionalMaterialGuide } from './components/RegionalMaterialGuide';
import { OfferPage } from './offers/OfferPage';
import { getOffer } from './offers/model';
import { offerPageSchema } from './offers/schema';

type Props = { market: Market; page?: PageKind; materialSlug?: string; articleId?: string; offerId?: string; requestUrl: string };

export default function App({ market, page = 'home', materialSlug, articleId, offerId, requestUrl }: Props) {
  const copy = getCopy(market.locale);
  const nonce = useRouter().options.ssr?.nonce;
  const preview = isDevelopmentHost(new URL(requestUrl).hostname);
  const materialIndex = Math.max(0, copy.materials.findIndex(material => material.slug === materialSlug));
  const [inquiry, setInquiry] = useState<{ role: InquiryRole; material?: MaterialValue; defaults?: InquiryDefaults } | null>(null);
  const closeInquiry = useCallback(() => setInquiry(null), []);
  const href = (path: string) => localizedPath(market, path) + (preview ? '?market=' + market.id : '');
  const onInquiry = (role: InquiryRole, material?: MaterialValue, defaults?: InquiryDefaults) => {
    if (!preview) sendTraffic(new URL(requestUrl).pathname, role === 'sell' ? 'seller_open' : 'buyer_open');
    setInquiry({ role, material, defaults });
  };
  const content = { copy, href, onInquiry };
  const schemas = [organizationSchema(market), websiteSchema(market)];
  const article = articleId ? getArticle(market.locale, articleId) : undefined;
  const offer = offerId ? getOffer(offerId) : undefined;
  const structuredData = article ? [...schemas, articleSchema(market, article)] : offer ? [...schemas, offerPageSchema(market, offer)] : schemas;

  return <>
    <a href="#main" className="skip-link">{getSystemCopy(market.language).skip}</a>
    <TrafficTracker market={market} requestUrl={requestUrl} />
    <SiteHeader market={market} page={page} copy={copy} href={href} overlayOpen={Boolean(inquiry)} />
    <main id="main" tabIndex={-1}>
      {page === 'home' ? <HomePage {...content} guide={<PetGuide language={market.locale} page="home" href={href} />} offers={<CurrentOffers {...content} market={market} />} blog={<BlogPreview {...content} market={market} />} />
        : page === 'blog' ? <BlogPage {...content} market={market} />
        : page === 'article' && article ? <ArticlePage {...content} market={market} article={article} />
        : page === 'offer' && offer ? <OfferPage {...content} market={market} offer={offer} />
        : page === 'material' ? <MaterialPage {...content} materialIndex={materialIndex} locale={market.locale} offers={materialSlug === 'preform-regrind' ? <CurrentOffers {...content} market={market} /> : undefined} guide={<><RegionalMaterialGuide locale={market.locale} slug={copy.materials[materialIndex].slug} href={href} /><MaterialGuide {...content} market={market} materialSlug={copy.materials[materialIndex].slug} /></>} />
        : page === 'sell' || page === 'buy' ? <TradePage {...content} role={page} guide={<>
          {page === 'buy' && <PetGuide language={market.locale} page="buy" href={href} />}
          <TradeGuides {...content} market={market} role={page} />
        </>} offers={page === 'buy' ? <CurrentOffers {...content} market={market} /> : undefined} /> : null}
    </main>
    <NewsletterSignup market={market} privacyHref={href('/privacy')} />
    <SiteFooter copy={copy} href={href} market={market} />
    {!inquiry && <WhatsAppContact floating />}
    {inquiry && <InquiryForm role={inquiry.role} language={market.language} initialMaterial={inquiry.material} initialDetails={inquiry.defaults} onClose={closeInquiry} privacyHref={href('/privacy')} />}
    <script nonce={nonce} type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(structuredData) }} />
  </>;
}
