import { createFileRoute } from '@tanstack/react-router';
import { ArrowLeft } from 'lucide-react';
import { businessProfileIssues, getBusinessProfile, isBusinessProfileComplete } from '../lib/business';
import { getPrivacyCopy } from '../lib/privacy-copy';
import { isDevelopmentHost, localizedPath } from '../tenants';
import '../privacy.css';

export const Route = createFileRoute('/privacy')({
  head: ({ match }) => {
    const copy = getPrivacyCopy(match.context.market.language);
    return { meta: [
      { title: `${copy.title} | Gas Minerali` },
      { name: 'description', content: copy.intro },
      { name: 'robots', content: 'noindex, follow' },
    ] };
  },
  component: PrivacyPage,
});

function PrivacyPage() {
  const { market, requestUrl } = Route.useRouteContext();
  const copy = getPrivacyCopy(market.language);
  const profile = getBusinessProfile();
  const incomplete = !isBusinessProfileComplete(profile);
  const missing = businessProfileIssues(profile);
  const fieldNames = { legalName: copy.nameLabel, address: copy.addressLabel, privacyEmail: copy.emailLabel };
  const home = localizedPath(market, '/') + (isDevelopmentHost(new URL(requestUrl).hostname) ? `?market=${market.id}` : '');

  return <main className="privacy-page" id="main" aria-labelledby="privacy-page-title" tabIndex={-1}>
    <header className="privacy-page-header">
      <a className="privacy-back" href={home}><ArrowLeft size={17} aria-hidden="true" />{copy.backLabel}</a>
      <span className="privacy-brand">Gas Minerali</span>
    </header>
    <div className="privacy-intro">
      {incomplete && <span className="privacy-draft-label">{copy.draftLabel}</span>}
      <h1 id="privacy-page-title">{copy.title}</h1>
      <p>{copy.intro}</p>
    </div>

    {incomplete && <aside className="privacy-draft" aria-label={copy.draftLabel}>
      <p>{copy.draftNotice}</p>
      <ul>{missing.map(field => <li key={field}>{fieldNames[field]}</li>)}</ul>
    </aside>}

    <section className="privacy-controller" aria-labelledby="privacy-controller-title">
      <h2 id="privacy-controller-title">{copy.controllerHeading}</h2>
      <dl>
        {profile.legalName && <div><dt>{copy.nameLabel}</dt><dd>{profile.legalName}</dd></div>}
        {profile.address && <div><dt>{copy.addressLabel}</dt><dd className="privacy-postal-address">{profile.address}</dd></div>}
        {profile.privacyEmail && <div><dt>{copy.emailLabel}</dt><dd><a href={`mailto:${encodeURIComponent(profile.privacyEmail)}`}>{profile.privacyEmail}</a></dd></div>}
      </dl>
    </section>

    <div className="privacy-sections">{copy.sections.map((section, index) => <section key={section.heading} aria-labelledby={`privacy-section-${index}`}>
      <h2 id={`privacy-section-${index}`}>{section.heading}</h2>
      {section.paragraphs.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
    </section>)}</div>
    <footer className="privacy-page-footer"><a href={home}><ArrowLeft size={17} aria-hidden="true" />{copy.backLabel}</a></footer>
  </main>;
}
