import { createFileRoute } from '@tanstack/react-router';
import App from '../App';
import { getBlogCopy } from '../blog/copy';
import { buildSeo } from '../lib/seo';

export const Route = createFileRoute('/blog')({
  head: ({ match }) => {
    const { market, requestUrl } = match.context;
    const blog = getBlogCopy(market.locale);
    return buildSeo({ market, url: requestUrl, path: '/blog', title: `${market.language === 'de' ? blog.title : blog.nav} · Gas Minerali`, description: blog.description });
  },
  component: () => {
    const { market, requestUrl } = Route.useRouteContext();
    return <App market={market} requestUrl={requestUrl} page="blog" />;
  },
});
