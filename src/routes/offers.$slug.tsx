import { createFileRoute, notFound } from '@tanstack/react-router';
import App from '../App';
import { getOffer } from '../offers/model';
import { getOffersCopy } from '../offers/copy';
import { getOfferDetailsCopy } from '../offers/detail-copy';
import { offerPath } from '../offers/routes';
import { getCopy } from '../i18n/copy';
import { buildSeo } from '../lib/seo';

export const Route = createFileRoute('/offers/$slug')({
  beforeLoad: ({ params }) => { if (!getOffer(params.slug)) throw notFound(); },
  head: ({ match, params }) => {
    const market = match.context.market;
    const offer = getOffer(params.slug);
    if (!offer) return { meta: [{ name: 'robots', content: 'noindex, nofollow' }] };
    const t = getOffersCopy(market.language);
    const details = getOfferDetailsCopy(market.locale);
    return buildSeo({ market, url: match.context.requestUrl, path: offerPath(offer.id),
      title: `${t.title} · ${offer.quantityTonnes} t | Gas Minerali`,
      description: offer.available ? `${t.application}. ${offer.deliveryTerms.join(' / ')}. ${details.availability}` : details.unavailable,
      image: { path: offer.image, width: 1200, height: 900, alt: `${getCopy(market.locale).design.illustrationLabel}: ${t.title}` },
    });
  },
  component: () => {
    const { market, requestUrl } = Route.useRouteContext();
    const { slug } = Route.useParams();
    return <App market={market} requestUrl={requestUrl} page="offer" offerId={slug} />;
  },
});
