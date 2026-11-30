// ================================================================
// CourtHub — Navbar
// Responsive top nav: logo, role-based links, user menu, mobile drawer
// ================================================================

'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Zap,
  Search,
  CalendarCheck,
  LayoutDashboard,
  Building2,
  Shield,
  LogOut,
  ChevronDown,
  Menu,
  X,
  User,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { NotificationBell } from './NotificationBell';
import styles from './layout.module.css';

// ── Nav link definition ───────────────────────────────────────────

interface NavLink {
  href: string;
  label: string;
  icon: React.ReactNode;
}

const CUSTOMER_LINKS: NavLink[] = [
  { href: '/search',   label: 'Find Courts',  icon: <Search size={16} /> },
  { href: '/bookings', label: 'My Bookings',  icon: <CalendarCheck size={16} /> },
];

const VENUE_OWNER_LINKS: NavLink[] = [
  { href: '/dashboard', label: 'Dashboard',  icon: <LayoutDashboard size={16} /> },
  { href: '/venues',    label: 'My Venues',  icon: <Building2 size={16} /> },
  { href: '/courts',   label: 'My Courts',   icon: <Search size={16} /> },
];

const ADMIN_LINKS: NavLink[] = [
  { href: '/admin/dashboard', label: 'Admin Panel', icon: <Shield size={16} /> },
];

function getNavLinks(role?: string): NavLink[] {
  if (role === 'CUSTOMER')    return CUSTOMER_LINKS;
  if (role === 'VENUE_OWNER') return VENUE_OWNER_LINKS;
  if (role === 'ADMIN')       return ADMIN_LINKS;
  return [];
}

// ── Component ─────────────────────────────────────────────────────

export function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const pathname = usePathname();
  const [menuOpen, setMenuOpen]       = useState(false);
  const [drawerOpen, setDrawerOpen]   = useState(false);
  const [scrolled, setScrolled]       = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const navLinks = getNavLinks(user?.role);

  // Track scroll for blur effect
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Close user menu on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  // Close drawer on route change
  useEffect(() => { setDrawerOpen(false); }, [pathname]);

  const handleLogout = async () => {
    setMenuOpen(false);
    await logout();
  };

  return (
    <>
      <header className={`${styles.navbar} ${scrolled ? styles.navbar_scrolled : ''}`}>
        <div className={styles.navInner}>
          {/* ── Logo ── */}
          <Link href="/" className={styles.navLogo}>
            <div className={styles.navLogoIcon}>
              <Zap size={18} />
            </div>
            <span className={styles.navLogoText}>CourtHub</span>
          </Link>

          {/* ── Desktop Nav Links ── */}
          {isAuthenticated && navLinks.length > 0 && (
            <nav className={styles.navLinks} aria-label="Main navigation">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`${styles.navLink} ${pathname.startsWith(link.href) ? styles.navLink_active : ''}`}
                >
                  {link.icon}
                  {link.label}
                </Link>
              ))}
            </nav>
          )}

          {/* ── Right section ── */}
          <div className={styles.navRight}>
            {isAuthenticated ? (
              <>
                <NotificationBell />
                {/* User menu */}
                <div className={styles.userMenu} ref={menuRef}>
                <button
                  className={styles.userMenuTrigger}
                  onClick={() => setMenuOpen((o) => !o)}
                  aria-expanded={menuOpen}
                  aria-haspopup="true"
                  id="user-menu-btn"
                >
                  <div className={styles.userAvatar}>
                    <User size={16} />
                  </div>
                  <span className={styles.userName}>
                    {user?.name?.split(' ')[0]}
                  </span>
                  <ChevronDown
                    size={14}
                    className={`${styles.chevron} ${menuOpen ? styles.chevron_open : ''}`}
                  />
                </button>

                {menuOpen && (
                  <div className={styles.userDropdown} role="menu">
                    <div className={styles.userDropdownHeader}>
                      <p className={styles.userDropdownName}>{user?.name}</p>
                      <p className={styles.userDropdownEmail}>{user?.email}</p>
                    </div>
                    <div className={styles.userDropdownDivider} />
                    <Link
                      href="/profile"
                      className={styles.userDropdownItem}
                      onClick={() => setMenuOpen(false)}
                      role="menuitem"
                    >
                      <User size={15} />
                      Profile & Settings
                    </Link>
                    <div className={styles.userDropdownDivider} />
                    <button
                      className={styles.userDropdownItem_danger}
                      onClick={handleLogout}
                      role="menuitem"
                    >
                      <LogOut size={15} />
                      Sign out
                    </button>
                  </div>
                )}
              </div>
            </>
            ) : (
              /* Auth links */
              <div className={styles.authButtons}>
                <Link href="/login" className={styles.navLoginBtn}>
                  Sign in
                </Link>
                <Link href="/register" className={styles.navRegisterBtn}>
                  Get Started
                </Link>
              </div>
            )}

            {/* Mobile hamburger */}
            <button
              className={styles.hamburger}
              onClick={() => setDrawerOpen((o) => !o)}
              aria-label="Toggle mobile menu"
              aria-expanded={drawerOpen}
            >
              {drawerOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>
      </header>

      {/* ── Mobile Drawer ── */}
      {drawerOpen && (
        <div
          className={styles.drawerOverlay}
          onClick={() => setDrawerOpen(false)}
          aria-hidden="true"
        />
      )}
      <aside className={`${styles.drawer} ${drawerOpen ? styles.drawer_open : ''}`}>
        <div className={styles.drawerHeader}>
          <div className={styles.navLogo}>
            <div className={styles.navLogoIcon}><Zap size={16} /></div>
            <span className={styles.navLogoText}>CourtHub</span>
          </div>
          <button
            className={styles.drawerClose}
            onClick={() => setDrawerOpen(false)}
            aria-label="Close menu"
          >
            <X size={20} />
          </button>
        </div>

        <nav className={styles.drawerLinks}>
          {isAuthenticated && (
            <Link
              href="/profile"
              className={`${styles.drawerLink} ${pathname === '/profile' ? styles.drawerLink_active : ''}`}
            >
              <User size={16} />
              Profile & Settings
            </Link>
          )}
          {isAuthenticated && navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`${styles.drawerLink} ${pathname.startsWith(link.href) ? styles.drawerLink_active : ''}`}
            >
              {link.icon}
              {link.label}
            </Link>
          ))}
          {!isAuthenticated && (
            <>
              <Link href="/login" className={styles.drawerLink}>Sign in</Link>
              <Link href="/register" className={styles.drawerLink}>Get Started</Link>
            </>
          )}
        </nav>

        {isAuthenticated && (
          <div className={styles.drawerFooter}>
            <div className={styles.drawerUser}>
              <div className={styles.drawerUserAvatar}><User size={18} /></div>
              <div>
                <p className={styles.drawerUserName}>{user?.name}</p>
                <p className={styles.drawerUserEmail}>{user?.email}</p>
              </div>
            </div>
            <button className={styles.drawerLogout} onClick={handleLogout}>
              <LogOut size={16} />
              Sign out
            </button>
          </div>
        )}
      </aside>
    </>
  );
}
