import { createFileRoute, notFound } from '@tanstack/react-router';
import App from '../App';
import { articlePublicationDate, getArticle } from '../blog/model';
import { buildSeo } from '../lib/seo';

export const Route = createFileRoute('/blog_/$slug')({
  beforeLoad: ({ params, context }) => {
    if (!getArticle(context.market.locale, params.slug)) throw notFound();
  },
  head: ({ match, params }) => {
    const { market, requestUrl } = match.context;
    const article = getArticle(market.locale, params.slug);
    if (!article) return { meta: [{ name: 'robots', content: 'noindex, nofollow' }] };
    const seo = buildSeo({ market, url: requestUrl, path: `/blog/${article.id}`, title: `${article.title} · Gas Minerali`, description: article.description, type: 'article' });
    const published = articlePublicationDate(article);
    return { ...seo, meta: [
      ...seo.meta,
      ...(published ? [{ property: 'article:published_time', content: published }] : []),
      ...(article.updatedAt ? [{ property: 'article:modified_time', content: article.updatedAt }] : []),
    ] };
  },
  component: () => {
    const { market, requestUrl } = Route.useRouteContext();
    const { slug } = Route.useParams();
    return <App market={market} requestUrl={requestUrl} page="article" articleId={slug} />;
  },
});
