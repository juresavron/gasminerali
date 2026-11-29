import { ArrowUp, ArrowUpRight } from 'lucide-react';
import { Brand } from './Brand';
import type { PageContentProps } from './types';
import type { Market } from '../tenants';
import { getPrivacyCopy } from '../lib/privacy-copy';
import { getBusinessProfile } from '../lib/business';
import { getBlogCopy } from '../blog/copy';
import { WhatsAppContact } from './WhatsAppContact';
import './footer.css';

const labels: Record<string, { credits: string; admin: string; navigation: string; top: string }> = {
  sl: { credits: 'Fotografije in viri', admin: 'Poslovni portal', navigation: 'Povezave v nogi', top: 'Nazaj na vrh' },
  en: { credits: 'Photo credits', admin: 'Admin portal', navigation: 'Footer navigation', top: 'Back to top' },
  it: { credits: 'Crediti fotografici', admin: 'Portale amministrativo', navigation: 'Navigazione a piè di pagina', top: 'Torna in alto' },
  hu: { credits: 'Fotóforrások', admin: 'Adminisztráció', navigation: 'Lábléc navigáció', top: 'Vissza a tetejére' },
  hr: { credits: 'Izvori fotografija', admin: 'Poslovni portal', navigation: 'Navigacija u podnožju', top: 'Povratak na vrh' },
  cs: { credits: 'Zdroje fotografií', admin: 'Správa portálu', navigation: 'Navigace v zápatí', top: 'Zpět nahoru' },
  sk: { credits: 'Zdroje fotografií', admin: 'Správa portálu', navigation: 'Navigácia v pätičke', top: 'Späť nahor' },
  sr: { credits: 'Izvori fotografija', admin: 'Poslovni portal', navigation: 'Navigacija u podnožju', top: 'Nazad na vrh' },
  de: { credits: 'Bildnachweise', admin: 'Verwaltungsportal', navigation: 'Navigation im Fußbereich', top: 'Nach oben' },
};

type SiteFooterProps = Pick<PageContentProps, 'copy' | 'href'> & {
  market: Market;
};

export function SiteFooter({ copy: t, href, market }: SiteFooterProps) {
  const anchor = (id: string) => href('/') + '#' + id;
  const text = labels[market.language] ?? labels.en;
  const business = getBusinessProfile();

  return <footer className="site-footer section-wrap" id="company">
    <div className="footer-top">
      <div className="footer-brand">
        <a className="footer-brand-link" href={href('/')} aria-label="Gas Minerali"><Brand /></a>
        <p>{t.footer}</p>
        <address className="footer-company">
          {business.legalName && <strong>{business.legalName}</strong>}
          {business.address && <span>{business.address}</span>}
          {business.privacyEmail && <a href={`mailto:${business.privacyEmail}`}>{business.privacyEmail}<ArrowUpRight size={14} aria-hidden="true" /></a>}
          <WhatsAppContact />
        </address>
      </div>
      <nav className="footer-links" aria-label={text.navigation}>
        <a href={anchor('materials')}>{t.nav.materials}</a>
        <a href={href('/sell-pet')}>{t.nav.sellers}</a>
        <a href={href('/buy-pet')}>{t.nav.buyers}</a>
        <a href={href('/blog')}>{getBlogCopy(market.language).nav}</a>
        <a href="#company">{t.nav.contact}</a>
      </nav>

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
  </footer>;
}
