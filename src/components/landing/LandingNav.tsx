'use client';

import { useEffect, useRef, useState, type RefObject } from 'react';
import { useMessages } from '@/i18n/useMessages';
import { Icon } from './Icon';
import { PLAY_HREF } from './landingContent';

/** Scrolled this far (px), the floating nav turns compact and wide. */
const SCROLLED_AT = 24;

/**
 * Whether the page is scrolled past `threshold`. A passive listener; state
 * only changes when the threshold is crossed, so it doesn't re-render on
 * every scroll event.
 */
function useScrolled(threshold: number): boolean {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const update = () => setScrolled(window.scrollY > threshold);
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, [threshold]);
  return scrolled;
}

/**
 * Closes the phone menu on Escape (focus returns to its toggle) or on a tap
 * anywhere outside the nav, as a disclosure menu should.
 */
function useDismiss(
  open: boolean,
  close: () => void,
  nav: RefObject<HTMLElement | null>,
  toggle: RefObject<HTMLButtonElement | null>,
) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      close();
      toggle.current?.focus();
    };
    const onPointer = (e: PointerEvent) => {
      if (!nav.current?.contains(e.target as Node)) close();
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onPointer);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('pointerdown', onPointer);
    };
  }, [open, close, nav, toggle]);
}

/**
 * The floating nav: logo, the landing's sections and Play. On the landing
 * itself (`base` '') the links jump within the page; elsewhere (`base` '/')
 * they lead back to those sections of the front page.
 */
export function LandingNav({ base = '' }: { base?: '' | '/' }) {
  const t = useMessages().landing;
  const [menuOpen, setMenuOpen] = useState(false);
  const close = () => setMenuOpen(false);
  const scrolled = useScrolled(SCROLLED_AT);
  const navRef = useRef<HTMLElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  useDismiss(menuOpen, close, navRef, toggleRef);
  const links = [
    ['gameplay', t.nav.gameplay],
    ['modes', t.nav.modes],
    ['worlds', t.nav.world],
    ['garage', t.nav.garage],
    ['controls', t.nav.controls],
  ] as const;

  return (
    <nav ref={navRef} className={`nav ${scrolled ? 'scrolled' : ''}`} aria-label={t.nav.label}>
      <a href={base || '#top'} className="nav-logo" aria-label={t.nav.home}>
        <Icon name="logo-nav.svg" w={132} h={58} />
      </a>
      <button
        ref={toggleRef}
        type="button"
        className="menu-toggle"
        onClick={() => setMenuOpen(!menuOpen)}
        aria-expanded={menuOpen}
        aria-label={t.nav.toggle}
      >
        <span />
        <span />
        <span />
      </button>
      <div className={`nav-links ${menuOpen ? 'open' : ''}`}>
        {links.map(([id, label]) => (
          <a key={id} href={`${base}#${id}`} onClick={close}>
            {label}
          </a>
        ))}
      </div>
      <a className="pixel-btn nav-play" href={PLAY_HREF}>
        {t.play}
        <Icon name="icon-play.svg" w={16} h={16} />
      </a>
    </nav>
  );
}
