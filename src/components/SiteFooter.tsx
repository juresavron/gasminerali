import { ArrowUp, ArrowUpRight } from 'lucide-react';
import { Brand } from './Brand';
import type { PageContentProps } from './types';
import type { Market } from '../tenants';
import { getPrivacyCopy } from '../lib/privacy-copy';
import { getBusinessProfile } from '../lib/business';
import { getBlogCopy } from '../blog/copy';
import { WhatsAppContact } from './WhatsAppContact';
import './footer.css';

const labels: Record<string, { credits: string; admin: string; navigation: string; links: string; top: string }> = {
  sl: { credits: 'Fotografije in viri', admin: 'Poslovni portal', navigation: 'Povezave v nogi', links: 'Povezave', top: 'Nazaj na vrh' },
  en: { credits: 'Photo credits', admin: 'Admin portal', navigation: 'Footer navigation', links: 'Explore', top: 'Back to top' },
  it: { credits: 'Crediti fotografici', admin: 'Portale amministrativo', navigation: 'Navigazione a piè di pagina', links: 'Collegamenti', top: 'Torna in alto' },
  hu: { credits: 'Fotóforrások', admin: 'Adminisztráció', navigation: 'Lábléc navigáció', links: 'Hivatkozások', top: 'Vissza a tetejére' },
  hr: { credits: 'Izvori fotografija', admin: 'Poslovni portal', navigation: 'Navigacija u podnožju', links: 'Poveznice', top: 'Povratak na vrh' },
  cs: { credits: 'Zdroje fotografií', admin: 'Správa portálu', navigation: 'Navigace v zápatí', links: 'Odkazy', top: 'Zpět nahoru' },
  sk: { credits: 'Zdroje fotografií', admin: 'Správa portálu', navigation: 'Navigácia v pätičke', links: 'Odkazy', top: 'Späť nahor' },
  sr: { credits: 'Izvori fotografija', admin: 'Poslovni portal', navigation: 'Navigacija u podnožju', links: 'Veze', top: 'Nazad na vrh' },
  de: { credits: 'Bildnachweise', admin: 'Verwaltungsportal', navigation: 'Navigation im Fußbereich', links: 'Entdecken', top: 'Nach oben' },
};

type SiteFooterProps = Pick<PageContentProps, 'copy' | 'href'> & {
  market: Market;
};

export function SiteFooter({ copy: t, href, market }: SiteFooterProps) {
  const text = labels[market.language] ?? labels.en;
  const business = getBusinessProfile();

  return <footer className="site-footer" id="company">
    <div className="footer-inner section-wrap">
    <div className="footer-top">
      <div className="footer-brand">
        <a className="footer-brand-link" href={href('/')} aria-label="Gas Minerali"><Brand inverse /></a>
        <p>{t.footer}</p>
        <address className="footer-company">
          {business.legalName && <strong>{business.legalName}</strong>}
          {business.address && <span>{business.address}</span>}
        </address>
      </div>
      <nav className="footer-navigation" aria-label={text.navigation}>
        <div className="footer-link-group">
          <h2>{t.nav.materials}</h2>
          <div className="footer-links">{t.materials.map(material => <a key={material.slug} href={href(`/materials/${material.slug}`)}>{material.name}</a>)}</div>
        </div>
        <div className="footer-link-group">
          <h2>{text.links}</h2>
          <div className="footer-links">
            <a href={href('/sell-pet')}>{t.nav.sellers}</a>
            <a href={href('/buy-pet')}>{t.nav.buyers}</a>
            <a href={href('/blog')}>{getBlogCopy(market.language).nav}</a>
          </div>
        </div>
      </nav>
      <section className="footer-contact" aria-labelledby="footer-contact-title">
        <h2 id="footer-contact-title">{t.nav.contact}</h2>
        {business.privacyEmail && <a className="footer-email" href={`mailto:${business.privacyEmail}`}>{business.privacyEmail}<ArrowUpRight size={16} aria-hidden="true" /></a>}
        <WhatsAppContact />
      </section>
    </div>
    <div className="footer-bottom">
      <span>© {new Date().getUTCFullYear()} Gas Minerali. {t.rights}</span>
      <div className="footer-utility">
        <a href={href('/privacy')}>{getPrivacyCopy(market.language).linkLabel}</a>
        <a href={href('/photo-credits')}>{text.credits}</a>
        <a href={href('/admin')}>{text.admin}<ArrowUpRight size={12} aria-hidden="true" /></a>
        <a className="footer-back" href="#main" aria-label={text.top}><ArrowUp size={18} aria-hidden="true" /></a>
      </div>
    </div>
    </div>
  </footer>;
}
