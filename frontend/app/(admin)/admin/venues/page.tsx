// ================================================================
// CourtHub — Admin Venues Management Page
// View all venues (with owner info), search by city, delete
// ================================================================

'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import Link from 'next/link';
import { useRequireRole } from '@/hooks/useRequireRole';
import { adminApi } from '@/lib/api';
import { Role } from '@/types';
import type { Venue } from '@/types';
import { Spinner } from '@/components/ui';
import { useToast } from '@/components/ui/Toast';
import styles from '@/components/admin/admin.module.css';

type VenueWithMeta = Venue & {
  owner?: { id: string; name: string; email: string };
  _count?: { courts: number };
};

export default function AdminVenuesPage() {
  const { isLoading: authLoading } = useRequireRole([Role.ADMIN]);
  const { toast } = useToast();

  const [venues, setVenues]     = useState<VenueWithMeta[]>([]);
  const [loading, setLoading]   = useState(true);
  const [error, setError]       = useState<string | null>(null);
  const [search, setSearch]     = useState('');
  const [deleting, setDeleting] = useState<string | null>(null);
  const [confirmId, setConfirmId] = useState<string | null>(null);

  const fetchVenues = useCallback(async () => {
    try {
      setLoading(true);
      const { data } = await adminApi.getVenues();
      setVenues(data as VenueWithMeta[]);
    } catch {
      setError('Failed to load venues');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!authLoading) fetchVenues();
  }, [authLoading, fetchVenues]);

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    if (!q) return venues;
    return venues.filter((v) =>
      v.name.toLowerCase().includes(q) ||
      v.city.toLowerCase().includes(q) ||
      (v.owner?.name ?? '').toLowerCase().includes(q)
    );
  }, [venues, search]);

  const handleDelete = async (id: string) => {
    const venueToDelete = venues.find((v) => v.id === id);
    try {
      setDeleting(id);
      await adminApi.deleteVenue(id);
      setVenues((prev) => prev.filter((v) => v.id !== id));
      setConfirmId(null);
      toast('success', 'Venue Deleted', `${venueToDelete?.name ?? 'Venue'} has been removed.`);
    } catch {
      toast('error', 'Delete Failed', 'Failed to delete venue.');
    } finally {
      setDeleting(null);
    }
  };

  const confirmVenue = venues.find((v) => v.id === confirmId);

  if (authLoading || loading) {
    return (
      <div className={styles.loadingWrap}>
        <Spinner size="lg" />
        <span>Loading venues…</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className={styles.emptyState}>
        <span className={styles.emptyIcon}>⚠️</span>
        <p className={styles.emptyTitle}>{error}</p>
        <button onClick={fetchVenues} className={styles.btnCancel}>Retry</button>
      </div>
    );
  }

  return (
    <>
      {/* ── Page Header ─────────────────────────────────────────── */}
      <div className={styles.pageHeader}>
        <h1 className={styles.pageTitle}>Venue Management</h1>
        <p className={styles.pageSubtitle}>
          {venues.length} venues on the platform · review and remove venues
        </p>
      </div>

      {/* ── Search ───────────────────────────────────────────────── */}
      <div className={styles.searchBar}>
        <input
          id="venue-search"
          type="text"
          className={styles.searchInput}
          placeholder="Search by name, city or owner…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <span style={{ color: 'var(--color-text-muted)', fontSize: '0.85rem' }}>
          {filtered.length} result{filtered.length !== 1 ? 's' : ''}
        </span>
      </div>

      {/* ── Table ────────────────────────────────────────────────── */}
      {filtered.length === 0 ? (
        <div className={styles.emptyState}>
          <span className={styles.emptyIcon}>🏢</span>
          <p className={styles.emptyTitle}>No venues found</p>
          <p className={styles.emptyText}>Try a different search term</p>
        </div>
      ) : (
        <div className={styles.tableWrapper}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Venue</th>
                <th>City</th>
                <th>Owner</th>
                <th>Courts</th>
                <th>Created</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((venue) => (
                <tr key={venue.id}>
                  <td>
                    <div className={styles.cellStack}>
                      <Link
                        href={`/search?venue=${venue.id}`}
                        className={styles.cellPrimary}
                        style={{ textDecoration: 'none', color: 'var(--color-primary)' }}
                      >
                        {venue.name}
                      </Link>
                      {venue.address && (
                        <span className={styles.cellMuted}>{venue.address}</span>
                      )}
                    </div>
                  </td>
                  <td className={styles.cellPrimary}>{venue.city}</td>
                  <td>
                    {venue.owner ? (
                      <div className={styles.cellStack}>
                        <span className={styles.cellPrimary}>{venue.owner.name}</span>
                        <span className={styles.cellMuted}>{venue.owner.email}</span>
                      </div>
                    ) : (
                      <span className={styles.cellMuted}>—</span>
                    )}
                  </td>
                  <td className={styles.cellPrimary}>
                    {venue._count?.courts ?? 0}
                  </td>
                  <td className={styles.cellMuted}>
                    {new Date(venue.createdAt).toLocaleDateString('en-US', {
                      year: 'numeric', month: 'short', day: 'numeric',
                    })}
                  </td>
                  <td>
                    <div className={styles.actionGroup}>
                      <button
                        id={`delete-venue-${venue.id}`}
                        className={styles.btnIconDanger}
                        title="Delete venue"
                        disabled={deleting === venue.id}
                        onClick={() => setConfirmId(venue.id)}
                      >
                        🗑
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* ── Delete Confirm Modal ─────────────────────────────────── */}
      {confirmId && confirmVenue && (
        <div className={styles.confirmOverlay} onClick={() => setConfirmId(null)}>
          <div className={styles.confirmModal} onClick={(e) => e.stopPropagation()}>
            <span className={styles.confirmIcon}>🏢</span>
            <h2 className={styles.confirmTitle}>Remove Venue?</h2>
            <p className={styles.confirmText}>
              This will permanently remove <strong>&ldquo;{confirmVenue.name}&rdquo;</strong> in{' '}
              <strong>{confirmVenue.city}</strong> along with all its courts and booking data.
              This cannot be undone.
            </p>
            <div className={styles.confirmActions}>
              <button
                className={styles.btnCancel}
                onClick={() => setConfirmId(null)}
                disabled={!!deleting}
              >
                Cancel
              </button>
              <button
                className={styles.btnDanger}
                onClick={() => handleDelete(confirmId)}
                disabled={!!deleting}
              >
                {deleting === confirmId ? <Spinner size="sm" /> : '🗑'} Remove
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
