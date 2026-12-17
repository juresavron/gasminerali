import { HomeHero, InnerHero } from './PageHero';
import { MaterialCatalog, MaterialSpecifications } from './MaterialCatalog';
import { TradePartners, TradeContact } from './TradingSections';
import { materialValue, type PageContentProps } from './types';
import type { ReactNode } from 'react';
import { MaterialDetails } from './MaterialDetails';

/** Three sections: what GAS trades, the materials, and the two commercial journeys. */
export function HomePage({ blog, offers, guide, ...content }: PageContentProps & { blog?: ReactNode; offers?: ReactNode; guide?: ReactNode }) {
  return <>
    <HomeHero {...content} />
    {offers}
    <MaterialCatalog {...content} />
    <TradePartners {...content} />
    {guide}
    {blog}
  </>;
}

/** Keep every inquiry action on a commercial landing page in the visitor's chosen role. */
export function TradePage({ role, offers, guide, ...content }: PageContentProps & { role: 'sell' | 'buy'; offers?: ReactNode; guide?: ReactNode }) {
  return <>
    <InnerHero {...content} page={role} materialIndex={0} />
    {offers}
    <MaterialCatalog {...content} inquiryRole={role} enableInquiry excludePurchaseOnly={role === 'buy'} />
    {guide}
    <TradeContact copy={content.copy} onInquiry={content.onInquiry} role={role} />
  </>;
}

/** Separate known identity, lot requirements, and discovery of the other material. */
export function MaterialPage({ materialIndex, locale, offers, guide, ...content }: PageContentProps & { materialIndex: number; locale: string; offers?: ReactNode; guide?: ReactNode }) {
  const material = content.copy.materials[materialIndex];

  return <>
    <InnerHero {...content} page="material" materialIndex={materialIndex} />
    {offers}
    <MaterialDetails copy={content.copy} material={material} locale={locale} />
    <MaterialSpecifications copy={content.copy} material={material} />
    {guide}
    <MaterialCatalog {...content} excludeSlug={material.slug} />
    <TradeContact copy={content.copy} onInquiry={content.onInquiry} material={materialValue(material.slug)} role={material.purchaseOnly ? 'sell' : undefined} />
  </>;
}
