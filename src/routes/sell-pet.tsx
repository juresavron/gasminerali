import { createFileRoute } from '@tanstack/react-router';
import App from '../App';
import { getCopy } from '../i18n/copy';
import { buildSeo } from '../lib/seo';
export const Route = createFileRoute('/sell-pet')({
  head: ({ match }) => { const market = match.context.market; const t = getCopy(market.language); return buildSeo({url:match.context.requestUrl,market,path:'/sell-pet',title:t.seo.sellTitle,description:t.seo.sellDescription}); },
  component: () => { const { market, requestUrl } = Route.useRouteContext(); return <App requestUrl={requestUrl} market={market} page="sell" />; },
});
