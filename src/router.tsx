import { QueryClient } from '@tanstack/react-query';
import { createRouter } from '@tanstack/react-router';
import { routerWithQueryClient } from '@tanstack/react-router-with-query';
import { routeTree } from './routeTree.gen';
import { DEV_TENANT, internalPath, localizedPath, resolveMarketFromUrl } from './tenants';
import { currentCspNonce } from './lib/tenant.functions';

// Onlyworld's bidirectional URL rewriting keeps a single internal route tree
// while search engines and visitors see native-language URLs on each domain.
export const getRouter = () => {
  const queryClient = new QueryClient({ defaultOptions: { queries: { staleTime: 60_000 } } });
  const router = createRouter({
    routeTree,
    context: { queryClient },
    ssr: { nonce: currentCspNonce() },
    scrollRestoration: true,
    defaultPreloadStaleTime: 0,
    rewrite: {
      input: ({ url }) => {
        const market = resolveMarketFromUrl(url) ?? DEV_TENANT;
        const path = internalPath(market, url.pathname);
        if (path === url.pathname) return undefined;
        const next = new URL(url); next.pathname = path; return next;
      },
      output: ({ url }) => {
        const market = resolveMarketFromUrl(url) ?? DEV_TENANT;
        const path = localizedPath(market, url.pathname);
        if (path === url.pathname) return undefined;
        const next = new URL(url); next.pathname = path; return next;
      },
    },
  });
  return routerWithQueryClient(router, queryClient);
};

declare module '@tanstack/react-router' { interface Register { router: ReturnType<typeof getRouter> } }
