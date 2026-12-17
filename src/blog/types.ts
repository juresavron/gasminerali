import type { MaterialSlug } from '../i18n/copy';
import type { ArticleId } from './routes';

export type ArticleSection = { title: string; text: string; points?: string[] };
export type Article = {
  id: ArticleId;
  material: MaterialSlug;
  category: string;
  title: string;
  description: string;
  intro: string;
  takeaway: string;
  sections: ArticleSection[];
  publishedAt?: string;
  inquiryRole?: 'buy' | 'sell';
  relatedLinks?: { path: string; label: string }[];
  updatedAt?: string;
};
export type BlogCopy = {
  nav: string; eyebrow: string; title: string; description: string;
  all: string; read: string; back: string; contents: string; related: string;
  takeaway: string; minute: string; published: string; sources: string;
  sourceNote: string; ctaTitle: string; ctaText: string; materialLink: string;
  articles: Article[];
  updated?: string;
};
