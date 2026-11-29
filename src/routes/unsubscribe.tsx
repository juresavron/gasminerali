import { useEffect, useState, type FormEvent } from 'react';
import { createFileRoute } from '@tanstack/react-router';
import { ArrowLeft } from 'lucide-react';
import { getNewsletterCopy } from '../newsletter/copy';
import { isUnsubscribeToken } from '../newsletter/model';
import { getBusinessProfile } from '../lib/business';
import { isDevelopmentHost } from '../tenants';
import '../privacy.css';
import '../newsletter/newsletter.css';

export const Route = createFileRoute('/unsubscribe')({
  head: ({ match }) => ({ meta: [{ title: `${getNewsletterCopy(match.context.market.language).unsubscribeTitle} | Gas Minerali` }, { name: 'robots', content: 'noindex, nofollow' }] }),
  component: UnsubscribePage,
});

function UnsubscribePage() {
  const { market, requestUrl } = Route.useRouteContext();
  const t = getNewsletterCopy(market.language);
  const [token, setToken] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const [state, setState] = useState<'idle' | 'pending' | 'success'>('idle');
  const [error, setError] = useState('');
  useEffect(() => { setToken(new URLSearchParams(window.location.hash.slice(1)).get('token')); setReady(true); }, []);
  async function unsubscribe(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!isUnsubscribeToken(token) || state !== 'idle') return;
    setState('pending'); setError('');
    try {
      const response = await fetch('/api/newsletter/unsubscribe', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ token }), signal: AbortSignal.timeout(15000) });
      const data = await response.json();
      if (!response.ok || data?.accepted !== true) throw new Error('Unsubscribe not confirmed');
      setState('success');
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    } catch { setError(t.error); setState('idle'); }
  }
  const contact = getBusinessProfile().privacyEmail;
  const home = '/' + (isDevelopmentHost(new URL(requestUrl).hostname) ? `?market=${market.id}` : '');
  return <main className="privacy-page newsletter-unsubscribe" id="main">
    <header className="privacy-page-header"><a className="privacy-back" href={home}><ArrowLeft size={17} aria-hidden="true" />{t.back}</a><span className="privacy-brand">Gas Minerali</span></header>
    <div className="privacy-intro"><h1>{t.unsubscribeTitle}</h1><p role={state === 'success' ? 'status' : undefined}>{state === 'success' ? t.unsubscribed : t.unsubscribeText}</p></div>
    {state !== 'success' && (ready && !isUnsubscribeToken(token) ? <p className="newsletter-error" role="alert">{t.invalidLink} {contact && <a href={`mailto:${contact}`}>{contact}</a>}</p>
      : <form onSubmit={event => void unsubscribe(event)}><button className="button button-primary" type="submit" disabled={!ready || !isUnsubscribeToken(token) || state === 'pending'}>{state === 'pending' ? `${t.unsubscribeButton} …` : t.unsubscribeButton}</button>{error && <p className="newsletter-error" role="alert">{error}</p>}</form>)}
  </main>;
}
