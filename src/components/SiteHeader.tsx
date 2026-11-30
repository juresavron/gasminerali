import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import type { SiteCopy } from '../i18n/copy';
import type { Market } from '../tenants';
import { Brand } from './Brand';
import { acquireOverlayLock } from '../lib/overlay-lock';
import { getBlogCopy } from '../blog/copy';
import { getOffersCopy } from '../offers/copy';
import type { PageKind } from './types';
import './header.css';

export type SiteHeaderProps = {
  market: Market;
  page: PageKind;
  copy: SiteCopy;
  href: (path: string) => string;
  overlayOpen?: boolean;
};

const navigationLabels: Readonly<Record<string, { navigation: string; open: string; close: string }>> = {
  sl: { navigation: 'Glavna navigacija', open: 'Odpri meni', close: 'Zapri meni' },
  it: { navigation: 'Navigazione principale', open: 'Apri menu', close: 'Chiudi menu' },
  hu: { navigation: 'Fő navigáció', open: 'Menü megnyitása', close: 'Menü bezárása' },
  hr: { navigation: 'Glavna navigacija', open: 'Otvori izbornik', close: 'Zatvori izbornik' },
  cs: { navigation: 'Hlavní navigace', open: 'Otevřít nabídku', close: 'Zavřít nabídku' },
  sk: { navigation: 'Hlavná navigácia', open: 'Otvoriť ponuku', close: 'Zavrieť ponuku' },
  sr: { navigation: 'Glavna navigacija', open: 'Otvori meni', close: 'Zatvori meni' },
  de: { navigation: 'Hauptnavigation', open: 'Menü öffnen', close: 'Menü schließen' },
  en: { navigation: 'Main navigation', open: 'Open menu', close: 'Close menu' },
};

/** One consistent navigation surface, with only the mobile disclosure state. */
export function SiteHeader({ market, page, copy: t, href, overlayOpen = false }: SiteHeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const labels = navigationLabels[market.language] ?? navigationLabels.en;
  const headerRef = useRef<HTMLElement>(null);
  const menuButton = useRef<HTMLButtonElement>(null);
  const navigationRef = useRef<HTMLElement>(null);
  const modalClosedMenu = useRef(false);
  const anchor = (id: string) => href('/') + '#' + id;
  const closeMenu = useCallback((restoreFocus = false) => {
    setMobileOpen(false);
    if (restoreFocus) menuButton.current?.focus({ preventScroll: true });
  }, []);

  useEffect(() => {
    if (overlayOpen) {
      if (mobileOpen) modalClosedMenu.current = true;
      closeMenu();
    } else if (modalClosedMenu.current) {
      modalClosedMenu.current = false;
      const active = document.activeElement;
      const hiddenNavigationFocus = active instanceof HTMLElement
        && navigationRef.current?.contains(active) && !active.getClientRects().length;
      if (active === document.body || hiddenNavigationFocus) menuButton.current?.focus({ preventScroll: true });
    }
  }, [overlayOpen, mobileOpen, closeMenu]);

  useEffect(() => {
    if (!mobileOpen || overlayOpen) return;
    const releaseLock = acquireOverlayLock();
    const frame = window.requestAnimationFrame(() => {
      navigationRef.current?.querySelector<HTMLAnchorElement>('a')?.focus({ preventScroll: true });
    });
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        closeMenu(true);
      }
    };
    const closeOutside = (event: PointerEvent | FocusEvent) => {
      if (event.target instanceof Node && !headerRef.current?.contains(event.target)) closeMenu();
    };
    const desktop = window.matchMedia('(min-width: 1201px)');
    const closeOnResize = () => { if (desktop.matches) closeMenu(); };
    window.addEventListener('keydown', closeOnEscape);
    document.addEventListener('pointerdown', closeOutside);
    document.addEventListener('focusin', closeOutside);
    desktop.addEventListener('change', closeOnResize);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener('keydown', closeOnEscape);
      document.removeEventListener('pointerdown', closeOutside);
      document.removeEventListener('focusin', closeOutside);
      desktop.removeEventListener('change', closeOnResize);
      releaseLock();
    };
  }, [mobileOpen, overlayOpen, closeMenu]);

  return <header ref={headerRef} className={'site-header header-pinned ' + (page === 'home' ? 'header-home' : 'header-inner') + (mobileOpen ? ' menu-open' : '')}>
    <a href={href('/')} className="brand-link" aria-label="Gas Minerali"><Brand /></a>
    <div id="header-navigation" className="header-navigation">
      <nav ref={navigationRef} id="main-navigation" className={'main-nav' + (mobileOpen ? ' nav-open' : '')} aria-label={labels.navigation}>
        <a href={anchor('materials')} onClick={() => closeMenu()}>{t.nav.materials}</a>
        <a href={anchor('current-offers')} onClick={() => closeMenu()}>{getOffersCopy(market.language).nav}</a>
        <a href={href('/sell-pet')} onClick={() => closeMenu()} aria-current={page === 'sell' ? 'page' : undefined}>{t.nav.sellers}</a>
        <a href={href('/buy-pet')} onClick={() => closeMenu()} aria-current={page === 'buy' ? 'page' : undefined}>{t.nav.buyers}</a>
        <a href={href('/blog')} onClick={() => closeMenu()} aria-current={page === 'blog' || page === 'article' ? 'page' : undefined}>{getBlogCopy(market.language).nav}</a>
      </nav>
      <a href="#contact" className="header-contact" onClick={() => closeMenu()}>{t.nav.contact}<ArrowUpRight size={16} aria-hidden="true" /></a>
    </div>
    <button ref={menuButton} className="mobile-toggle" type="button" aria-controls="header-navigation" aria-expanded={mobileOpen} aria-label={mobileOpen ? labels.close : labels.open} disabled={overlayOpen} onClick={() => { if (!overlayOpen) mobileOpen ? closeMenu(true) : setMobileOpen(true); }}>{mobileOpen ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}</button>
  </header>;
}

export default SiteHeader;
