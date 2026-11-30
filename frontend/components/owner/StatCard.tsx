// ================================================================
// CourtHub — StatCard Component
// Owner dashboard KPI card with icon, label, value and sub-text
// ================================================================

import styles from './owner.module.css';

interface StatCardProps {
  icon: string;
  label: string;
  value: string | number;
  sub?: string;
  color?: string; // CSS color value, e.g. '#7c3aed' or 'var(--color-primary)'
}

export function StatCard({ icon, label, value, sub, color = 'var(--color-primary)' }: StatCardProps) {
  return (
    <div
      className={styles.statCard}
      style={{ '--stat-color': color } as React.CSSProperties}
    >
      <div className={styles.statIconWrap}>{icon}</div>
      <div className={styles.statBody}>
        <p className={styles.statLabel}>{label}</p>
        <p className={styles.statValue}>{value}</p>
        {sub && <p className={styles.statSub}>{sub}</p>}
      </div>
    </div>
  );
}
