import { createFileRoute, notFound } from '@tanstack/react-router';
import App from '../App';
import { getCopy } from '../i18n/copy';
import { buildSeo } from '../lib/seo';
export const Route = createFileRoute('/materials/$slug')({
  beforeLoad: ({ params }) => { if (!['pet-flakes','preform-regrind','pet-preforms'].includes(params.slug)) throw notFound(); },
  head: ({ match, params }) => {
    const market = match.context.market; const t = getCopy(market.locale);
    const material = t.materials.find(m => m.slug === params.slug);
    if (!material) return {meta:[{name:'robots',content:'noindex, nofollow'}]};
    return buildSeo({ url: match.context.requestUrl, market, path:`/materials/${params.slug}`, title:`${material.name}${market.id === 'de' ? ' in Deutschland' : market.id === 'at' ? ' in Österreich' : ''} · Gas Minerali`, description:t.seo.materialDescriptions[material.slug] });
  },
  component: () => { const {market,requestUrl} = Route.useRouteContext(); const {slug} = Route.useParams(); return <App requestUrl={requestUrl} market={market} page="material" materialSlug={slug} />; },
});
