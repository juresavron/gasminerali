import { isIP } from 'node:net';
import { parseMarketDomains, isDevelopmentHost } from '../src/tenants/domain-config.ts';
import { parsePublicSupabaseConfig, resolveServerSupabaseConfig } from '../src/integrations/supabase/config.ts';
import { parseBusinessProfile, businessProfileIssues } from '../src/lib/business.ts';

/** Reject documentation, local and obvious placeholder hosts at the release gate. */
export function isProductionHostname(hostname) {
  const host = hostname.toLowerCase().replace(/\.$/, '');
  const unbracketed = host.replace(/^\[|\]$/g, '');
  if (isIP(unbracketed) || isDevelopmentHost(host)) return false;
  if (!/^(?=.{1,253}$)(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/.test(host)) return false;
  if (/(?:^|\.)(?:example|invalid|test|localhost|local|internal|lan|home)$/.test(host)) return false;
  if (/(?:^|\.)(?:example\.(?:com|net|org)|yourdomain\.[^.]+|yourcompany\.[^.]+|placeholder\.[^.]+)$/.test(host)) return false;
  return true;
}

function isProductionUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && !url.username && !url.password && !url.port
      && !url.search && !url.hash && url.pathname === '/' && isProductionHostname(url.hostname);
  } catch { return false; }
}

/**
 * Static configuration validation only. Results deliberately contain variable
 * names and fixed messages, never configuration or credential values.
 */
export function validateProductionConfig(env) {
  const issues = [];
  let configuredMarkets = 0;
  try {
    const domains = parseMarketDomains(env.VITE_MARKET_DOMAINS);
    configuredMarkets = Object.keys(domains).length;
    if (!configuredMarkets) issues.push({ variable: 'VITE_MARKET_DOMAINS', message: 'Configure at least one owned production hostname for a supported market.' });
    else if (Object.values(domains).some(host => !isProductionHostname(host))) {
      issues.push({ variable: 'VITE_MARKET_DOMAINS', message: 'Use owned public production hostnames, without reserved, placeholder, local or preview domains.' });
    }
  } catch {
    issues.push({ variable: 'VITE_MARKET_DOMAINS', message: 'Use a JSON object of supported market ids and unique hostnames; omit schemes, paths, ports and credentials.' });
  }

  const url = env.VITE_SUPABASE_URL?.trim();
  const key = env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim();
  if (!url) issues.push({ variable: 'VITE_SUPABASE_URL', message: 'Provide the dedicated Gas Minerali production project HTTPS URL.' });
  if (!key) issues.push({ variable: 'VITE_SUPABASE_PUBLISHABLE_KEY', message: 'Provide that project’s public publishable key or legacy anon key; never a private/service-role key.' });
  const publicConfig = url && key ? parsePublicSupabaseConfig(url, key) : null;
  if (url && key && !publicConfig) {
    issues.push({ variable: 'VITE_SUPABASE_URL / VITE_SUPABASE_PUBLISHABLE_KEY', message: 'Use a complete valid public project pair; credentials, paths and privileged keys are not accepted.' });
  } else if (publicConfig) {
    if (!isProductionUrl(publicConfig.url)) issues.push({ variable: 'VITE_SUPABASE_URL', message: 'Production requires a public HTTPS project root, without a local, reserved, preview or custom-port URL.' });
    if (/^sb_publishable_(?:test_public_key|example|placeholder|your_key|replace_me)$/i.test(publicConfig.key)) {
      issues.push({ variable: 'VITE_SUPABASE_PUBLISHABLE_KEY', message: 'Replace the placeholder with the dedicated project’s actual public key.' });
    }
  }

  if (env.SUPABASE_URL || env.SUPABASE_PUBLISHABLE_KEY) {
    const runtime = resolveServerSupabaseConfig(
      { url: env.SUPABASE_URL, key: env.SUPABASE_PUBLISHABLE_KEY },
      { url: env.VITE_SUPABASE_URL, key: env.VITE_SUPABASE_PUBLISHABLE_KEY },
    );
    if (!runtime || !isProductionUrl(runtime.url)) {
      issues.push({ variable: 'SUPABASE_URL / SUPABASE_PUBLISHABLE_KEY', message: 'Optional runtime settings must be a complete public HTTPS pair for the same project as the browser settings.' });
    }
  }

  const businessVariables = { legalName: 'VITE_COMPANY_LEGAL_NAME', address: 'VITE_COMPANY_ADDRESS', privacyEmail: 'VITE_PRIVACY_EMAIL' };
  const businessMessages = {
    legalName: 'Provide the confirmed legal controller name, without placeholder text.',
    address: 'Provide the controller’s actual full business address; placeholder text is not accepted.',
    privacyEmail: 'Provide a valid working privacy contact email; reserved and placeholder addresses are not accepted.',
  };
  for (const field of businessProfileIssues(parseBusinessProfile(env))) {
    issues.push({ variable: businessVariables[field], message: businessMessages[field] });
  }
  return { ok: issues.length === 0, configuredMarkets, issues };
}
