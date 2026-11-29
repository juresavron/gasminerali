import { createRootRouteWithContext, HeadContent, Outlet, Scripts, notFound } from '@tanstack/react-router';
import type { QueryClient } from '@tanstack/react-query';
import { resolveCurrentTenant, currentRequestUrl } from '../lib/tenant.functions';
import { getSystemCopy } from '../lib/system-copy';
import { isDevelopmentHost, localizedPath } from '../tenants';
import '../styles.css';

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  beforeLoad: () => {
    const market = resolveCurrentTenant();
    if (!market) throw notFound();
    return { market, requestUrl: currentRequestUrl() };
  },
  head: () => ({ meta: [
    { charSet: 'utf-8' },
    { name: 'viewport', content: 'width=device-width, initial-scale=1' },
    { name: 'theme-color', content: '#0077ad' },
  ], links: [{ rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' }] }),
  component: Root,
  notFoundComponent: () => <ErrorPage kind="missing" />,
  errorComponent: ({ reset }) => <ErrorPage kind="failed" reset={reset} />,
});

function Root() {
  const { market } = Route.useRouteContext();
  return <html lang={market?.locale ?? 'en'}><head><HeadContent /></head><body><Outlet /><Scripts /></body></html>;
}

function ErrorPage({ kind, reset }: { kind: 'missing' | 'failed'; reset?: () => void }) {
  const market = resolveCurrentTenant();
  const copy = getSystemCopy(market?.language ?? 'en');
  const title = kind === 'missing' ? copy.missing : copy.failed;
  const preview = isDevelopmentHost(new URL(currentRequestUrl()).hostname);
  const home = market ? localizedPath(market, '/') + (preview ? `?market=${market.id}` : '') : '/';
  return <main className="error-page" id="main" tabIndex={-1}>
    <title>{title} | Gas Minerali</title><meta name="robots" content="noindex, nofollow" />
    <span className="eyebrow">GAS MINERALI{kind === 'missing' ? ' / 404' : ''}</span>
    <h1>{title}</h1><p>{kind === 'missing' ? copy.missingDescription : copy.failedDescription}</p>
    {reset ? <button className="button button-primary" onClick={reset}>{copy.retry}</button>
      : <a className="button button-primary" href={home}>{copy.home}</a>}
  </main>;
}
