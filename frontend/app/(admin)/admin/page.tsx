// ================================================================
// CourtHub — Admin Overview Dashboard
// Platform-wide KPI stats + booking breakdown + quick navigation
// ================================================================

'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { useRequireRole } from '@/hooks/useRequireRole';
import { adminApi } from '@/lib/api';
import { Role } from '@/types';
import type { AdminStats } from '@/types';
import { Spinner } from '@/components/ui';
import { formatPrice } from '@/lib/utils';
import styles from '@/components/admin/admin.module.css';

export default function AdminOverviewPage() {
  const { isLoading: authLoading } = useRequireRole([Role.ADMIN]);

  const [stats, setStats] = useState<AdminStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchStats = useCallback(async () => {
    try {
      setLoading(true);
      const { data } = await adminApi.getStats();
      setStats(data);
    } catch {
      setError('Failed to load platform statistics');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!authLoading) fetchStats();
  }, [authLoading, fetchStats]);

  if (authLoading || loading) {
    return (
      <div className={styles.loadingWrap}>
        <Spinner size="lg" />
        <span>Loading statistics…</span>
      </div>
    );
  }

  if (error || !stats) {
    return (
      <div className={styles.emptyState}>
        <span className={styles.emptyIcon}>⚠️</span>
        <p className={styles.emptyTitle}>{error ?? 'No data'}</p>
        <button onClick={fetchStats} className={styles.btnCancel}>Retry</button>
      </div>
    );
  }

  const totalPaid = Number(stats.revenue.totalPaid);
  const total = stats.bookings.total || 1; // avoid div/0

  return (
    <>
      {/* ── Page Header ─────────────────────────────────────────── */}
      <div className={styles.pageHeader}>
        <h1 className={styles.pageTitle}>Platform Overview</h1>
        <p className={styles.pageSubtitle}>
          Real-time metrics across CourtHub — users, venues, courts, bookings &amp; revenue
        </p>
      </div>

      {/* ── KPI Stat Cards ──────────────────────────────────────── */}
      <div className={styles.statsGrid}>
        <StatCard
          icon="👥"
          label="Total Users"
          value={stats.users}
          sub="Registered accounts"
          color="#6366f1"
        />
        <StatCard
          icon="🏢"
          label="Venues"
          value={stats.venues}
          sub="Active venues"
          color="#8b5cf6"
        />
        <StatCard
          icon="🎾"
          label="Courts"
          value={stats.courts}
          sub="Bookable courts"
          color="#06b6d4"
        />
        <StatCard
          icon="📅"
          label="Total Bookings"
          value={stats.bookings.total}
          sub={`${stats.bookings.pending} pending`}
          color="#f59e0b"
        />
        <StatCard
          icon="💰"
          label="Revenue"
          value={formatPrice(totalPaid)}
          sub={`${stats.revenue.currency} total paid`}
          color="#10b981"
          isRevenue
        />
      </div>

      {/* ── Booking Breakdown ────────────────────────────────────── */}
      <div className={styles.breakdownCard}>
        <h2 className={styles.breakdownTitle}>📊 Booking Status Breakdown</h2>
        <div className={styles.breakdownRows}>
          {[
            { label: 'Pending',   count: stats.bookings.pending,   color: '#f59e0b' },
            { label: 'Confirmed', count: stats.bookings.confirmed, color: '#10b981' },
            { label: 'Cancelled', count: stats.bookings.cancelled, color: '#ef4444' },
          ].map(({ label, count, color }) => (
            <div key={label} className={styles.breakdownRow}>
              <span className={styles.breakdownLabel}>{label}</span>
              <div className={styles.progressBar}>
                <div
                  className={styles.progressFill}
                  style={{
                    width: `${Math.round((count / total) * 100)}%`,
                    ['--bar-color' as string]: color,
                  }}
                />
              </div>
              <span className={styles.breakdownCount}>{count}</span>
            </div>
          ))}
        </div>
      </div>

      {/* ── Quick Nav Cards ──────────────────────────────────────── */}
      <h2 className={styles.breakdownTitle} style={{ marginBottom: '1rem' }}>
        🔗 Quick Actions
      </h2>
      <div className={styles.quickNav}>
        {[
          { href: '/admin/users',    icon: '👥', label: 'Manage',    title: 'Users' },
          { href: '/admin/venues',   icon: '🏢', label: 'Manage',    title: 'Venues' },
          { href: '/admin/bookings', icon: '📅', label: 'View All',  title: 'Bookings' },
        ].map(({ href, icon, label, title }) => (
          <Link key={href} href={href} className={styles.quickNavCard}>
            <div className={styles.quickNavIcon}>{icon}</div>
            <div className={styles.quickNavText}>
              <p className={styles.quickNavLabel}>{label}</p>
              <p className={styles.quickNavTitle}>{title}</p>
            </div>
            <span className={styles.quickNavArrow}>→</span>
          </Link>
        ))}
      </div>
    </>
  );
}

// ── Internal StatCard ────────────────────────────────────────────

interface StatCardProps {
  icon: string;
  label: string;
  value: string | number;
  sub?: string;
  color?: string;
  isRevenue?: boolean;
}

function StatCard({ icon, label, value, sub, color = 'var(--color-primary)', isRevenue }: StatCardProps) {
  return (
    <div
      className={styles.statCard}
      style={{ ['--stat-color' as string]: color }}
    >
      <div className={styles.statIconWrap}>{icon}</div>
      <div className={styles.statBody}>
        <p className={styles.statLabel}>{label}</p>
        {isRevenue ? (
          <p className={styles.revenueValue}>{value}</p>
        ) : (
          <p className={styles.statValue}>{value}</p>
        )}
        {sub && <p className={styles.statSub}>{sub}</p>}
      </div>
    </div>
  );
}
