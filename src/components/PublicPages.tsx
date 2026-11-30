import { HomeHero, InnerHero } from './PageHero';
import { MaterialCatalog, MaterialSpecifications } from './MaterialCatalog';
import { TradePartners, TradeContact } from './TradingSections';
import { materialValue, type PageContentProps } from './types';
import type { ReactNode } from 'react';

/** Three sections: what GAS trades, the materials, and the two commercial journeys. */
export function HomePage({ blog, ...content }: PageContentProps & { blog?: ReactNode }) {
  return <>
    <HomeHero {...content} />
    <MaterialCatalog {...content} />
    <TradePartners {...content} />
    {blog}
  </>;
}

/** Keep every inquiry action on a commercial landing page in the visitor's chosen role. */
export function TradePage({ role, ...content }: PageContentProps & { role: 'sell' | 'buy' }) {
  return <>
    <InnerHero {...content} page={role} materialIndex={0} />
    <MaterialCatalog {...content} inquiryRole={role} enableInquiry excludePurchaseOnly={role === 'buy'} />
    <TradeContact copy={content.copy} onInquiry={content.onInquiry} role={role} />
  </>;
}

/** Separate known identity, lot requirements, and discovery of the other material. */
export function MaterialPage({ materialIndex, guide, ...content }: PageContentProps & { materialIndex: number; guide?: ReactNode }) {
  const material = content.copy.materials[materialIndex];

  return <>
    <InnerHero {...content} page="material" materialIndex={materialIndex} />
    <MaterialSpecifications copy={content.copy} material={material} />
    {guide}
    <MaterialCatalog {...content} excludeSlug={material.slug} />
    <TradeContact copy={content.copy} onInquiry={content.onInquiry} material={materialValue(material.slug)} role={material.purchaseOnly ? 'sell' : undefined} />
  </>;
}
