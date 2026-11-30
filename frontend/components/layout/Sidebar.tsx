// ================================================================
// CourtHub — Sidebar
// Responsive sidebar for Owner / Admin / User dashboards
// ================================================================

'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Zap,
  ChevronLeft,
  ChevronRight,
  LogOut,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import styles from './layout.module.css';

export interface SidebarItem {
  href: string;
  label: string;
  icon: React.ReactNode;
}

export interface SidebarGroup {
  title?: string;
  items: SidebarItem[];
}

interface SidebarProps {
  groups: SidebarGroup[];
  headerTitle?: string;
}

export function Sidebar({ groups, headerTitle = 'CourtHub' }: SidebarProps) {
  const [collapsed, setCollapsed] = useState(false);
  const pathname = usePathname();
  const { user, logout } = useAuth();

  return (
    <aside className={`${styles.sidebar} ${collapsed ? styles.sidebarCollapsed : ''}`}>
      <div className={styles.sidebarHeader}>
        <Link href="/" className={styles.sidebarBrand}>
          <div className={styles.footerLogoIcon}>
            <Zap size={18} />
          </div>
          {!collapsed && (
            <span className={styles.sidebarBrandText}>{headerTitle}</span>
          )}
        </Link>
        <button
          className={styles.sidebarToggleBtn}
          onClick={() => setCollapsed(!collapsed)}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
        </button>
      </div>

      <nav className={styles.sidebarNav}>
        {groups.map((group, gIdx) => (
          <div key={gIdx}>
            {!collapsed && group.title && (
              <div className={styles.sidebarGroupTitle}>{group.title}</div>
            )}
            {group.items.map((item) => {
              const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`${styles.sidebarLink} ${isActive ? styles.sidebarLinkActive : ''}`}
                  title={collapsed ? item.label : undefined}
                >
                  <span className={styles.sidebarLinkIcon}>{item.icon}</span>
                  {!collapsed && <span>{item.label}</span>}
                </Link>
              );
            })}
          </div>
        ))}
      </nav>

      {user && (
        <div className={styles.sidebarFooter}>
          {!collapsed && (
            <div className={styles.drawerUserEmail}>{user.email}</div>
          )}
          <button
            className={styles.drawerLogout}
            onClick={logout}
            title={collapsed ? 'Sign Out' : undefined}
          >
            <LogOut size={16} />
            {!collapsed && <span>Sign Out</span>}
          </button>
        </div>
      )}
    </aside>
  );
}
