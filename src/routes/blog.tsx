import { createFileRoute } from '@tanstack/react-router';
import App from '../App';
import { getBlogCopy } from '../blog/copy';
import { buildSeo } from '../lib/seo';

export const Route = createFileRoute('/blog')({
  head: ({ match }) => {
    const { market, requestUrl } = match.context;
    const blog = getBlogCopy(market.locale);
    const title = ['cs', 'de', 'hr', 'hu', 'it', 'sl'].includes(market.language) ? blog.title : blog.nav;
    return buildSeo({ market, url: requestUrl, path: '/blog', title: `${title} · Gas Minerali`, description: blog.description });
  },
  component: () => {
    const { market, requestUrl } = Route.useRouteContext();
    return <App market={market} requestUrl={requestUrl} page="blog" />;
  },
});
