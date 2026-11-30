import { createFileRoute } from '@tanstack/react-router';
import App from '../App';
import { getCopy } from '../i18n/copy';
import { buildSeo } from '../lib/seo';
export const Route = createFileRoute('/')({
  head: ({ match }) => {
    const market = match.context.market;
    const t = getCopy(market.language);
    return buildSeo({ url: match.context.requestUrl, market, path: '/', title: t.seo.homeTitle, description: t.seo.homeDescription });
  },
  component: () => { const { market, requestUrl } = Route.useRouteContext(); return <App requestUrl={requestUrl} market={market} />; },
});
