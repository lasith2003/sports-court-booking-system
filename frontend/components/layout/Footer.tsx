// ================================================================
// CourtHub — Footer
// ================================================================

import Link from 'next/link';
import { Zap, Mail } from 'lucide-react';
import styles from './layout.module.css';

const GithubIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
    <path d="M9 18c-4.51 2-5-2-7-2" />
  </svg>
);

const TwitterIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M22 4s-.7 2.1-2 3.4c1.6 10-9.4 17.3-18 11.6 2.2.1 4.4-.6 6-2C3 15.5.5 9.6 3 5c2.2 2.6 5.6 4.1 9 4-.9-4.2 4-6.6 7-3.8 1.1 0 3-1.2 3-1.2z" />
  </svg>
);

const InstagramIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
    <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
  </svg>
);

const SPORT_LINKS = [
  { label: 'Badminton Courts', href: '/search?sport=BADMINTON' },
  { label: 'Tennis Courts',    href: '/search?sport=TENNIS' },
  { label: 'Futsal Courts',    href: '/search?sport=FUTSAL' },
  { label: 'Basketball Courts',href: '/search?sport=BASKETBALL' },
  { label: 'Cricket Grounds',  href: '/search?sport=CRICKET' },
];

const PLATFORM_LINKS = [
  { label: 'How It Works',   href: '/#how-it-works' },
  { label: 'List Your Venue',href: '/register' },
  { label: 'Sign In',        href: '/login' },
  { label: 'Register',       href: '/register' },
];

const SOCIAL_LINKS = [
  { label: 'GitHub',    href: '#', icon: <GithubIcon /> },
  { label: 'Twitter',   href: '#', icon: <TwitterIcon /> },
  { label: 'Instagram', href: '#', icon: <InstagramIcon /> },
  { label: 'Email',     href: 'mailto:hello@courthub.app', icon: <Mail size={18} /> },
];

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className={styles.footer}>
      {/* ── Gradient top border ── */}
      <div className={styles.footerGradientBorder} />

      <div className={styles.footerInner}>
        {/* ── Brand column ── */}
        <div className={styles.footerBrand}>
          <div className={styles.footerLogo}>
            <div className={styles.footerLogoIcon}><Zap size={18} /></div>
            <span className={styles.footerLogoText}>CourtHub</span>
          </div>
          <p className={styles.footerTagline}>
            Discover and book premium sports courts near you. Instant booking,
            real-time availability.
          </p>
          <div className={styles.footerSocial}>
            {SOCIAL_LINKS.map((s) => (
              <a
                key={s.label}
                href={s.href}
                className={styles.footerSocialLink}
                aria-label={s.label}
                target="_blank"
                rel="noopener noreferrer"
              >
                {s.icon}
              </a>
            ))}
          </div>
        </div>

        {/* ── Sports links ── */}
        <div className={styles.footerCol}>
          <h3 className={styles.footerColTitle}>Sports</h3>
          <ul className={styles.footerLinkList}>
            {SPORT_LINKS.map((l) => (
              <li key={l.label}>
                <Link href={l.href} className={styles.footerLink}>{l.label}</Link>
              </li>
            ))}
          </ul>
        </div>

        {/* ── Platform links ── */}
        <div className={styles.footerCol}>
          <h3 className={styles.footerColTitle}>Platform</h3>
          <ul className={styles.footerLinkList}>
            {PLATFORM_LINKS.map((l) => (
              <li key={l.label}>
                <Link href={l.href} className={styles.footerLink}>{l.label}</Link>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* ── Bottom bar ── */}
      <div className={styles.footerBottom}>
        <p className={styles.footerCopy}>
          &copy; {year} CourtHub. All rights reserved.
        </p>
        <p className={styles.footerBuilt}>
          Built with ❤️ for sports lovers
        </p>
      </div>
    </footer>
  );
}
