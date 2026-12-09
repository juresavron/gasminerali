import type { MaterialSlug, SiteCopy } from '../i18n/copy';
import type { InquiryRole, InquiryDefaults } from '../InquiryForm';

export type MaterialValue = 'flakes' | 'regrind' | 'preforms';

const materialValues: Record<MaterialSlug, MaterialValue> = {
  'pet-flakes': 'flakes',
  'preform-regrind': 'regrind',
  'pet-preforms': 'preforms',
};

export const materialValue = (slug: MaterialSlug): MaterialValue => materialValues[slug];
export type PageKind = 'home' | 'sell' | 'buy' | 'material' | 'blog' | 'article' | 'offer';
export type PageContentProps = {
  copy: SiteCopy;
  href: (path: string) => string;
  onInquiry: (role: InquiryRole, material?: MaterialValue, defaults?: InquiryDefaults) => void;
};
