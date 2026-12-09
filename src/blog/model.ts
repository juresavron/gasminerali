import type { Market } from '../tenants/types';
import { canonicalUrl } from '../lib/seo';
import { getBlogCopy } from './copy';
import type { Article } from './types';

// Actual first publication; never automatically reset to the current day.
export const PUBLISHED_DATE = '2026-11-29';
export function articlePublicationDate(article: Article): string | null {
  return article.publishedAt === undefined ? PUBLISHED_DATE : article.publishedAt;
}

export function getArticle(language: string, id: string): Article | undefined {
  return getBlogCopy(language).articles.find(article => article.id === id);
}
export function readingMinutes(article: Article): number {
  const words = [article.intro, ...article.sections.flatMap(section => [section.title, section.text, ...(section.points ?? [])]), article.takeaway].join(' ').trim().split(/\s+/).length;
  return Math.max(1, Math.ceil(words / 180));
}
export function formattedDate(locale: string, date = PUBLISHED_DATE): string {
  return new Intl.DateTimeFormat(locale, { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(`${date}T12:00:00Z`));
}
export function articleSchema(market: Market, article: Article) {
  const url = canonicalUrl(market, `/blog/${article.id}`);
  const home = canonicalUrl(market);
  const datePublished = articlePublicationDate(article);
  return {
    '@context': 'https://schema.org', '@type': 'BlogPosting', headline: article.title,
    description: article.description, inLanguage: market.locale,
    ...(datePublished ? { datePublished } : {}),
    ...(article.updatedAt ? { dateModified: article.updatedAt } : {}),
    author: { '@type': 'Organization', name: 'Gas Minerali', ...(home ? { '@id': `${home}#organization` } : {}) },
    publisher: { '@type': 'Organization', name: 'Gas Minerali', ...(home ? { '@id': `${home}#organization` } : {}) },
    ...(url ? { url, mainEntityOfPage: { '@type': 'WebPage', '@id': url } } : {}),
  };
}
