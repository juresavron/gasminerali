import { useEffect, useRef, useState, type FormEvent } from 'react';
import { ArrowUpRight, Check, Mail } from 'lucide-react';
import type { Market } from '../tenants';
import { isInquiryEmail } from '../lib/inquiry-email';
import { getNewsletterCopy, NEWSLETTER_CONSENT_VERSION } from './copy';
import './newsletter.css';

export function NewsletterSignup({ market, privacyHref }: { market: Market; privacyHref: string }) {
  const t = getNewsletterCopy(market.language);
  const [email, setEmail] = useState('');
  const [consent, setConsent] = useState(false);
  const [state, setState] = useState<'idle' | 'pending' | 'success'>('idle');
  const [error, setError] = useState('');
  const pending = useRef(false);
  const token = useRef<string | null>(null);
  const controller = useRef<AbortController | null>(null);
  const mounted = useRef(true);
  const success = useRef<HTMLDivElement>(null);
  useEffect(() => { mounted.current = true; return () => { mounted.current = false; controller.current?.abort(); }; }, []);
  useEffect(() => { if (state === 'success') success.current?.focus(); }, [state]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending.current) return;
    setError('');
    if (!isInquiryEmail(email.trim())) { setError(t.invalid); return; }
    if (!consent) { setError(t.consentRequired); return; }
    const website = new FormData(event.currentTarget).get('website');
    pending.current = true;
    setState('pending');
    try {
      token.current ??= Array.from(crypto.getRandomValues(new Uint8Array(32)), byte => byte.toString(16).padStart(2, '0')).join('');
      const abort = new AbortController();
      controller.current = abort;
      const timeout = setTimeout(() => abort.abort(), 15000);
      try {
        const response = await fetch('/api/newsletter/subscribe', {
          method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: abort.signal,
          body: JSON.stringify({ email: email.trim(), consent, consentVersion: NEWSLETTER_CONSENT_VERSION, unsubscribeToken: token.current, website }),
        });
        const receipt: unknown = await response.json();
        if (!response.ok || !receipt || typeof receipt !== 'object' || !('accepted' in receipt) || receipt.accepted !== true) throw new Error('Signup not confirmed');
        if (mounted.current) { setEmail(''); setConsent(false); setState('success'); }
      } finally { clearTimeout(timeout); }
    } catch { if (mounted.current) { setError(t.error); setState('idle'); } }
    finally { pending.current = false; }
  }

  return <section className="newsletter-section section-wrap" id="weekly-availability" aria-labelledby="newsletter-title">
    <div className="newsletter-panel">
      <div className="newsletter-copy"><span className="eyebrow"><Mail size={17} aria-hidden="true" />{t.eyebrow}</span><h2 id="newsletter-title">{t.title}</h2><p>{t.description}</p></div>
      {state === 'success' ? <div className="newsletter-success" ref={success} tabIndex={-1} role="status"><Check size={24} aria-hidden="true" /><div><h3>{t.success}</h3><p>{t.successDetail}</p></div></div> : <form className="newsletter-form" onSubmit={event => void submit(event)} aria-busy={state === 'pending'}>
        <label htmlFor="newsletter-email">{t.email}</label>
        <div className="newsletter-fields"><input id="newsletter-email" name="email" type="email" autoComplete="email" inputMode="email" placeholder={t.placeholder} maxLength={254} required value={email} onChange={event => setEmail(event.target.value)} aria-describedby={error ? 'newsletter-error' : undefined} disabled={state === 'pending'} /><button className="button button-primary" type="submit" disabled={state === 'pending'}>{state === 'pending' ? t.pending : t.button}<ArrowUpRight size={18} aria-hidden="true" /></button></div>
        <div hidden aria-hidden="true"><label>Website<input name="website" type="text" tabIndex={-1} autoComplete="off" /></label></div>
        <label className="newsletter-consent"><input type="checkbox" name="consent" required checked={consent} onChange={event => setConsent(event.target.checked)} disabled={state === 'pending'} /><span>{t.consent}</span></label>
        <a className="newsletter-privacy" href={privacyHref} target="_blank" rel="noopener noreferrer">{t.privacy}<ArrowUpRight size={14} aria-hidden="true" /></a>
        {error && <p className="newsletter-error" id="newsletter-error" role="alert">{error}</p>}
      </form>}
    </div>
  </section>;
}
