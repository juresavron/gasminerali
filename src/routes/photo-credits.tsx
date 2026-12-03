import { createFileRoute } from '@tanstack/react-router';
import { ArrowLeft } from 'lucide-react';
import { getPrivacyCopy } from '../lib/privacy-copy';
import { isDevelopmentHost, localizedPath } from '../tenants';
import '../credits.css';

export const Route = createFileRoute('/photo-credits')({
  head: () => ({ meta: [{ title: 'Photo credits · Gas Minerali' }, { name: 'robots', content: 'noindex, follow' }] }),
  component: PhotoCredits,
});

function CreditLink({ href, children, newTabLabel }: { href: string; children: string; newTabLabel: string }) {
  return <a className="credits-external" href={href} target="_blank" rel="noopener noreferrer" aria-label={`${children} (${newTabLabel})`}>{children}</a>;
}

function PhotoCredits() {
  const { market, requestUrl } = Route.useRouteContext();
  const navigation = getPrivacyCopy(market.language);
  const home = localizedPath(market, '/') + (isDevelopmentHost(new URL(requestUrl).hostname) ? `?market=${market.id}` : '');
  return <main className="credits-page" id="main" aria-labelledby="credits-title" tabIndex={-1}>
    <header className="credits-header">
      <a className="credits-back" href={home}><ArrowLeft size={17} aria-hidden="true" />{navigation.backLabel}</a>
      <span className="credits-brand">Gas Minerali</span>
    </header>
    <div className="credits-intro">
      <h1 id="credits-title"><span lang="sl">Fotografije</span><span aria-hidden="true"> / </span><span lang="en">Photo credits</span></h1>
      <p lang="sl">Fotografije in ilustracije prikazujejo materiale, industrijo in naravo. So ilustrativne in ne prikazujejo zaloge, obratov ali zaposlenih podjetja Gas Minerali.</p>
      <p lang="en">Photographs and illustrations depict materials, industry and nature. They do not depict Gas Minerali inventory, facilities or employees. Image files are resized and converted to WebP. Page layouts may crop the images or add colour overlays.</p>
    </div>
    <div className="credits-list" lang="en">
      <section className="credits-item" aria-labelledby="credits-pet-title">
        <h2 id="credits-pet-title">PET flakes</h2>
        <p><CreditLink href="https://commons.wikimedia.org/wiki/File:FLAKES.jpg" newTabLabel={navigation.opensInNewTab}>FLAKES.jpg</CreditLink><span> — TOP PLASTIC.</span></p>
        <p>Licensed under <CreditLink href="https://creativecommons.org/licenses/by-sa/4.0/" newTabLabel={navigation.opensInNewTab}>Creative Commons Attribution–ShareAlike 4.0 International</CreditLink></p>
        <p>The resized WebP version remains available under that same license.</p>
      </section>
      <section id="preform-regrind" className="credits-item" aria-labelledby="credits-regrind-title">
        <h2 id="credits-regrind-title">Preform regrind illustration</h2>
        <p>Original AI-generated material illustration created with OpenAI on 29 November 2026.</p>
        <p>This is a conceptual illustration, not a photograph of Gas Minerali stock or a particular lot. It is labelled as an illustrative image wherever it appears.</p>
      </section>
      <section id="preforms" className="credits-item" aria-labelledby="credits-preforms-title">
        <h2 id="credits-preforms-title">PET preforms illustration</h2>
        <p>AI-assisted catalog illustration created with OpenAI on 3 December 2026 using the credited reference photograph. It illustrates the material form and does not depict Gas Minerali stock. It is labelled as an illustrative image wherever it appears.</p>
        <p><CreditLink href="https://commons.wikimedia.org/wiki/File:PET-Beh%C3%A4ltnis_20230517_HOF03488_RAW-Export.png" newTabLabel={navigation.opensInNewTab}>PET preform photograph</CreditLink><span> — PantheraLeo1359531.</span></p>
        <p><CreditLink href="https://creativecommons.org/licenses/by/4.0/" newTabLabel={navigation.opensInNewTab}>Creative Commons Attribution 4.0 International</CreditLink></p>
        <p>The reference photograph was recomposed into a studio arrangement with three preforms and converted to WebP.</p>
      </section>
      <section id="industrial" className="credits-item" aria-labelledby="credits-industrial-title">
        <h2 id="credits-industrial-title">Recycling industry</h2>
        <p><CreditLink href="https://commons.wikimedia.org/wiki/File:STEINERT_UniSort_PR.jpg" newTabLabel={navigation.opensInNewTab}>STEINERT UniSort PR</CreditLink><span> — STEINERT.</span></p>
        <p><CreditLink href="https://creativecommons.org/licenses/by/4.0/" newTabLabel={navigation.opensInNewTab}>Creative Commons Attribution 4.0 International</CreditLink></p>
      </section>
      <section id="landscape" className="credits-item" aria-labelledby="credits-landscape-title">
        <h2 id="credits-landscape-title">Aerial river landscape</h2>
        <p><CreditLink href="https://commons.wikimedia.org/wiki/File:Aerial_Shot_of_Devil%27s_Bend,_Economy_River,_Nova_Scotia.jpg" newTabLabel={navigation.opensInNewTab}>Aerial Shot of Devil’s Bend, Economy River, Nova Scotia</CreditLink><span> — NSEasternShoreChemist.</span></p>
        <p><CreditLink href="https://creativecommons.org/licenses/by/4.0/" newTabLabel={navigation.opensInNewTab}>Creative Commons Attribution 4.0 International</CreditLink></p>
      </section>
    </div>
    <footer className="credits-footer"><a className="credits-back" href={home}><ArrowLeft size={17} aria-hidden="true" />{navigation.backLabel}</a></footer>
  </main>;
}
