import { createIsomorphicFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { resolveMarketFromUrl, type Market } from "../tenants";

/** Compile server request access out of the browser bundle. */
export const resolveCurrentTenant: () => Market | null = createIsomorphicFn()
  .server(() => resolveMarketFromUrl(new URL(getRequest().url)))
  .client(() => resolveMarketFromUrl(new URL(window.location.href)));

export const currentRequestUrl: () => string = createIsomorphicFn()
  .server(() => getRequest().url)
  .client(() => window.location.href);

/** The Worker owns this header; the browser restores the SSR nonce for navigation. */
export const currentCspNonce: () => string | undefined = createIsomorphicFn()
  .server(() => getRequest().headers.get('x-gas-csp-nonce') ?? undefined)
  .client(() => document.querySelector<HTMLMetaElement>('meta[property="csp-nonce"]')?.content);
