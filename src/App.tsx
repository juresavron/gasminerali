import { useCallback, useState } from 'react';
import { useRouter } from '@tanstack/react-router';
import InquiryForm, { type InquiryRole } from './InquiryForm';
import { getCopy } from './i18n/copy';
import { localizedPath, isDevelopmentHost, type Market } from './tenants';
import { jsonLd, organizationSchema, websiteSchema } from './lib/seo';
import { SiteHeader } from './components/SiteHeader';
import { SiteFooter } from './components/SiteFooter';
import { HomePage, TradePage, MaterialPage } from './components/PublicPages';
import type { MaterialValue, PageKind } from './components/types';
import { getSystemCopy } from './lib/system-copy';

type Props = { market: Market; page?: PageKind; materialSlug?: string; requestUrl: string };

export default function App({ market, page = 'home', materialSlug, requestUrl }: Props) {
  const copy = getCopy(market.language);
  const nonce = useRouter().options.ssr?.nonce;
  const preview = isDevelopmentHost(new URL(requestUrl).hostname);
  const materialIndex = Math.max(0, copy.materials.findIndex(material => material.slug === materialSlug));
  const [inquiry, setInquiry] = useState<{ role: InquiryRole; material?: MaterialValue } | null>(null);
  const closeInquiry = useCallback(() => setInquiry(null), []);
  const href = (path: string) => localizedPath(market, path) + (preview ? '?market=' + market.id : '');
  const onInquiry = (role: InquiryRole, material?: MaterialValue) => {
    setInquiry({ role, material });
  };
  const content = { copy, href, onInquiry };
  const schemas = [organizationSchema(market), websiteSchema(market)];

  return <>
    <a href="#main" className="skip-link">{getSystemCopy(market.language).skip}</a>
    <SiteHeader market={market} page={page} copy={copy} href={href} overlayOpen={Boolean(inquiry)} />
    <main id="main" tabIndex={-1}>
      {page === 'home' ? <HomePage {...content} />
        : page === 'material' ? <MaterialPage {...content} materialIndex={materialIndex} />
        : <TradePage {...content} role={page} />}
    </main>
    <SiteFooter copy={copy} href={href} market={market} />
    {inquiry && <InquiryForm role={inquiry.role} language={market.language} initialMaterial={inquiry.material} onClose={closeInquiry} privacyHref={href('/privacy')} />}
    <script nonce={nonce} type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(schemas) }} />
  </>;
}
