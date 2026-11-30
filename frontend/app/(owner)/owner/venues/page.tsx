// ================================================================
// CourtHub — My Venues Page
// Owner: List, Create, Edit, Delete venues
// ================================================================

'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRequireRole } from '@/hooks/useRequireRole';
import { useToast } from '@/components/ui/Toast';
import { venuesApi } from '@/lib/api';
import { VenueForm } from '@/components/owner/VenueForm';
import { Role } from '@/types';
import type { Venue } from '@/types';
import styles from '@/components/owner/owner.module.css';

// ── Confirm Delete Modal ──────────────────────────────────────────

function DeleteConfirm({
  venueName,
  onConfirm,
  onClose,
}: {
  venueName: string;
  onConfirm: () => void;
  onClose: () => void;
}) {
  return (
    <div className={styles.modalOverlay} onClick={onClose}>
      <div
        className={`${styles.modal} ${styles.confirmModal}`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className={styles.confirmIcon}>🗑️</div>
        <h3 className={styles.confirmTitle}>Delete Venue?</h3>
        <p className={styles.confirmDesc}>
          Are you sure you want to delete <strong>{venueName}</strong>? All courts and bookings
          associated with this venue will also be removed. This cannot be undone.
        </p>
        <div className={styles.modalActions}>
          <button className={styles.btnSecondary} onClick={onClose}>
            Cancel
          </button>
          <button id="confirm-delete-venue-btn" className={styles.btnDanger} onClick={onConfirm}>
            Yes, Delete
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Page ─────────────────────────────────────────────────────────

export default function MyVenuesPage() {
  const { isLoading: authLoading } = useRequireRole(Role.VENUE_OWNER);
  const { success, error } = useToast();

  const [venues, setVenues]       = useState<Venue[]>([]);
  const [loading, setLoading]     = useState(true);
  const [showForm, setShowForm]   = useState(false);
  const [editVenue, setEditVenue] = useState<Venue | undefined>();
  const [deleteTarget, setDeleteTarget] = useState<Venue | null>(null);

  // ── Fetch venues ──────────────────────────────────────────────

  const fetchVenues = async () => {
    setLoading(true);
    try {
      const { data } = await venuesApi.getMyVenues();
      setVenues(data);
    } catch {
      error('Failed to load venues');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!authLoading) fetchVenues();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authLoading]);

  // ── Handlers ─────────────────────────────────────────────────

  const handleFormSuccess = (v: Venue) => {
    if (editVenue) {
      setVenues((prev) => prev.map((x) => (x.id === v.id ? v : x)));
      success('Venue updated successfully!');
    } else {
      setVenues((prev) => [v, ...prev]);
      success('Venue created successfully!');
    }
    setShowForm(false);
    setEditVenue(undefined);
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await venuesApi.delete(deleteTarget.id);
      setVenues((prev) => prev.filter((v) => v.id !== deleteTarget.id));
      success(`"${deleteTarget.name}" deleted`);
    } catch {
      error('Failed to delete venue');
    } finally {
      setDeleteTarget(null);
    }
  };

  // ── Render ────────────────────────────────────────────────────

  if (authLoading || loading) {
    return (
      <div className={styles.loadingPage}>
        <div className={styles.spinner} />
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <div className={styles.pageHeaderRow}>
        <div>
          <h1 className={styles.pageTitle}>My Venues</h1>
          <p className={styles.pageSubtitle}>{venues.length} venue{venues.length !== 1 ? 's' : ''} registered</p>
        </div>
        <button
          id="add-venue-btn"
          className={styles.btnPrimary}
          onClick={() => { setEditVenue(undefined); setShowForm(true); }}
        >
          + Add Venue
        </button>
      </div>

      {/* Venue Grid */}
      {venues.length === 0 ? (
        <div className={styles.emptyState}>
          <div className={styles.emptyIcon}>🏢</div>
          <h3 className={styles.emptyTitle}>No venues yet</h3>
          <p className={styles.emptyDesc}>
            Add your first venue to start listing courts and receiving bookings.
          </p>
          <button
            className={styles.btnPrimary}
            onClick={() => { setEditVenue(undefined); setShowForm(true); }}
          >
            + Add Your First Venue
          </button>
        </div>
      ) : (
        <div className={styles.venueGrid}>
          {venues.map((venue) => (
            <div key={venue.id} className={styles.venueCard}>
              {/* Image or placeholder */}
              {venue.imageUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={venue.imageUrl}
                  alt={venue.name}
                  className={styles.venueCardImg}
                  style={{ display: 'block' }}
                />
              ) : (
                <div className={styles.venueCardImg}>🏢</div>
              )}

              <div className={styles.venueCardBody}>
                <h3 className={styles.venueCardName}>{venue.name}</h3>
                <p className={styles.venueCardMeta}>
                  📍 {venue.address}, {venue.city}
                  {venue.courts && (
                    <> &nbsp;·&nbsp; 🏟️ {venue.courts.length} court{venue.courts.length !== 1 ? 's' : ''}</>
                  )}
                </p>

                <div className={styles.venueCardActions}>
                  <Link
                    href={`/owner/venues/${venue.id}`}
                    className={styles.btnSecondary}
                    style={{ textDecoration: 'none', fontSize: '0.8rem', padding: '0.45rem 0.9rem' }}
                  >
                    Manage Courts →
                  </Link>
                  <button
                    id={`edit-venue-${venue.id}`}
                    className={styles.btnIcon}
                    onClick={() => { setEditVenue(venue); setShowForm(true); }}
                    title="Edit venue"
                  >
                    ✏️
                  </button>
                  <button
                    id={`delete-venue-${venue.id}`}
                    className={`${styles.btnIcon} ${styles.btnIconDanger}`}
                    onClick={() => setDeleteTarget(venue)}
                    title="Delete venue"
                  >
                    🗑️
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Venue Form Modal */}
      {showForm && (
        <VenueForm
          venue={editVenue}
          onSuccess={handleFormSuccess}
          onClose={() => { setShowForm(false); setEditVenue(undefined); }}
        />
      )}

      {/* Delete Confirm Modal */}
      {deleteTarget && (
        <DeleteConfirm
          venueName={deleteTarget.name}
          onConfirm={handleDelete}
          onClose={() => setDeleteTarget(null)}
        />
      )}
    </div>
  );
}
