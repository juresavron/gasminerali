import { ArrowLeft, ArrowUpRight, ChevronDown, Clock3, Check } from 'lucide-react';
import { useState } from 'react';
import type { Market } from '../tenants';
import { MaterialPhoto } from '../components/MaterialPhoto';
import { materialValue, type PageContentProps } from '../components/types';
import { getBlogCopy } from './copy';
import { formattedDate, PUBLISHED_DATE, readingMinutes } from './model';
import type { Article } from './types';
import type { MaterialSlug } from '../i18n/copy';
import './blog.css';

type BlogProps = PageContentProps & { market: Market };

export function MaterialGuide({ market, href, materialSlug }: BlogProps & { materialSlug: MaterialSlug }) {
  const text = getBlogCopy(market.locale);
  const article = text.articles.find(item => item.material === materialSlug)!;
  return <section className="material-guide section-wrap" aria-labelledby="material-guide-title"><div><span className="eyebrow">{text.eyebrow}</span><h2 id="material-guide-title">{article.title}</h2><p>{article.description}</p></div><a className="button button-outline" href={href(`/blog/${article.id}`)}>{text.read}<ArrowUpRight size={18} aria-hidden="true" /></a></section>;
}

function ArticleCards({ articles, market, copy, href, compact = false }: BlogProps & { articles: Article[]; compact?: boolean }) {
  const text = getBlogCopy(market.locale);
  return <div className={'blog-grid' + (compact ? ' blog-grid-compact' : '')}>
    {articles.map(article => {
      const material = copy.materials.find(item => item.slug === article.material)!;
      return <article className="blog-card" key={article.id}>
        {!compact && <MaterialPhoto material={material} illustrationLabel={copy.design.illustrationLabel} />}
        <div className="blog-card-meta"><span>{article.category}</span><span><Clock3 size={14} aria-hidden="true" />{readingMinutes(article)} {text.minute}</span></div>
        <h3><a href={href(`/blog/${article.id}`)}>{article.title}<ArrowUpRight size={20} aria-hidden="true" /></a></h3>
        <p>{article.description}</p>
        <a className="blog-read" href={href(`/blog/${article.id}`)} aria-label={`${text.read}: ${article.title}`}>{text.read}<ArrowUpRight size={16} aria-hidden="true" /></a>
      </article>;
    })}
  </div>;
}

export function BlogPreview(props: BlogProps) {
  const text = getBlogCopy(props.market.locale);
  return <section className="blog-preview section-wrap" aria-labelledby="blog-preview-title">
    <div className="blog-section-heading">
      <div><span className="eyebrow">{text.eyebrow}</span><h2 id="blog-preview-title">{text.title}</h2></div>
      <a className="button button-outline" href={props.href('/blog')}>{text.all}<ArrowUpRight size={18} aria-hidden="true" /></a>
    </div>
    <ArticleCards {...props} articles={text.articles} compact />
  </section>;
}

function BlogContact({ market, copy, onInquiry }: BlogProps) {
  const text = getBlogCopy(market.locale);
  return <section className="blog-contact" id="contact" aria-labelledby="blog-contact-title">
    <div><span className="eyebrow">GAS MINERALI</span><h2 id="blog-contact-title">{text.ctaTitle}</h2><p>{text.ctaText}</p></div>
    <div className="blog-contact-actions">
      <button className="button button-primary" type="button" onClick={() => onInquiry('sell')}>{copy.sellCta}<ArrowUpRight size={18} aria-hidden="true" /></button>
      <button className="button button-outline" type="button" onClick={() => onInquiry('buy')}>{copy.buyCta}<ArrowUpRight size={18} aria-hidden="true" /></button>
    </div>
  </section>;
}

export function BlogPage(props: BlogProps) {
  const text = getBlogCopy(props.market.locale);
  return <div className="blog-page section-wrap">
    <header className="blog-index-heading"><span className="eyebrow">{text.eyebrow}</span><h1>{text.title}</h1><p>{text.description}</p></header>
    <section aria-labelledby="blog-articles-title"><h2 className="blog-list-title" id="blog-articles-title">{text.all}<span>{String(text.articles.length).padStart(2, '0')}</span></h2><ArticleCards {...props} articles={text.articles} /></section>
    <BlogContact {...props} />
  </div>;
}

export function ArticlePage({ article, ...props }: BlogProps & { article: Article }) {
  const [contentsOpen, setContentsOpen] = useState(false);
  const { market, href, copy, onInquiry } = props;
  const text = getBlogCopy(market.locale);
  const material = copy.materials.find(item => item.slug === article.material)!;
  return <div className="blog-article-page section-wrap">
    <a className="blog-back" href={href('/blog')}><ArrowLeft size={16} aria-hidden="true" />{text.back}</a>
    <article>
      <header className="blog-article-heading">
        <span className="blog-category">{article.category}</span><h1>{article.title}</h1>
        <p className="blog-deck">{article.description}</p>
        <div className="blog-byline"><span>GAS MINERALI</span><time dateTime={PUBLISHED_DATE} aria-label={`${text.published}: ${formattedDate(market.locale)}`}>{formattedDate(market.locale)}</time><span><Clock3 size={15} aria-hidden="true" />{readingMinutes(article)} {text.minute}</span>{article.updatedAt && <span>{text.updated}: <time dateTime={article.updatedAt}>{formattedDate(market.locale, article.updatedAt)}</time></span>}</div>
      </header>
      <div className="blog-article-layout">
        <div className="blog-article-body">
          <MaterialPhoto material={material} illustrationLabel={copy.design.illustrationLabel} priority />
          <p className="blog-intro">{article.intro}</p>
          {article.sections.map((section, index) => <section id={`section-${index + 1}`} key={section.title}>
            <h2>{section.title}</h2><p>{section.text}</p>
            {section.points && <ul className="blog-checklist">{section.points.map(point => <li key={point}><Check size={17} aria-hidden="true" /><span>{point}</span></li>)}</ul>}
          </section>)}
          <aside className="blog-takeaway" aria-labelledby="blog-takeaway-title"><span className="eyebrow" id="blog-takeaway-title">{text.takeaway}</span><p>{article.takeaway}</p></aside>
          {article.id === 'pet-flakes-quality' && <div className="blog-sources"><h2>{text.sources}</h2><a href="https://www.epbp.org/design-guidelines">{text.sourceNote}<ArrowUpRight size={16} aria-hidden="true" /></a></div>}
        </div>
        <aside className="blog-sidebar" aria-label={text.contents}>
          <nav className={'blog-contents' + (contentsOpen ? ' contents-open' : '')}>
            <h2>{text.contents}</h2>
            <button className="blog-contents-toggle" type="button" aria-expanded={contentsOpen} aria-controls="article-contents" onClick={() => setContentsOpen(open => !open)}>{text.contents}<ChevronDown size={18} aria-hidden="true" /></button>
            <ol id="article-contents">{article.sections.map((section, index) => <li key={section.title}><a href={`#section-${index + 1}`}><span>0{index + 1}</span>{section.title}</a></li>)}</ol>
          </nav>
          <div className="blog-sidebar-material"><span className="eyebrow">{text.materialLink}</span><a href={href(`/materials/${article.material}`)}>{material.name}<ArrowUpRight size={18} aria-hidden="true" /></a>
            <button type="button" className="button button-primary" onClick={() => onInquiry('sell', materialValue(article.material))}>{copy.sellCta}<ArrowUpRight size={16} aria-hidden="true" /></button>
          </div>
        </aside>
      </div>
    </article>
    <section className="blog-related" aria-labelledby="blog-related-title"><h2 id="blog-related-title">{text.related}</h2><ArticleCards {...props} articles={text.articles.filter(item => item.id !== article.id)} /></section>
    <BlogContact {...props} />
  </div>;
}
