// ================================================================
// CourtHub — Venue Detail + Courts Management Page
// Owner: View venue info, Add/Edit/Delete courts
// ================================================================

'use client';

import { useState, useEffect, use } from 'react';
import { useRequireRole } from '@/hooks/useRequireRole';
import { useToast } from '@/components/ui/Toast';
import { venuesApi, courtsApi } from '@/lib/api';
import { CourtForm } from '@/components/owner/CourtForm';
import { VenueForm } from '@/components/owner/VenueForm';
import { Role } from '@/types';
import { SPORT_LABELS, SPORT_EMOJIS, formatPrice } from '@/lib/utils';
import type { Venue, Court } from '@/types';
import styles from '@/components/owner/owner.module.css';

// ── Delete Confirm ────────────────────────────────────────────────

function DeleteConfirm({
  name,
  onConfirm,
  onClose,
}: {
  name: string;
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
        <h3 className={styles.confirmTitle}>Delete Court?</h3>
        <p className={styles.confirmDesc}>
          Delete <strong>{name}</strong>? All future bookings for this court will be affected.
          This cannot be undone.
        </p>
        <div className={styles.modalActions}>
          <button className={styles.btnSecondary} onClick={onClose}>Cancel</button>
          <button id="confirm-delete-court-btn" className={styles.btnDanger} onClick={onConfirm}>
            Yes, Delete
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Page ─────────────────────────────────────────────────────────

interface PageProps {
  params: Promise<{ id: string }>;
}

export default function VenueDetailPage({ params }: PageProps) {
  const { id } = use(params);
  const { isLoading: authLoading } = useRequireRole(Role.VENUE_OWNER);
  const { success, error } = useToast();

  const [venue, setVenue]         = useState<Venue | null>(null);
  const [courts, setCourts]       = useState<Court[]>([]);
  const [loading, setLoading]     = useState(true);
  const [showCourtForm, setShowCourtForm]   = useState(false);
  const [showVenueForm, setShowVenueForm]   = useState(false);
  const [editCourt, setEditCourt]           = useState<Court | undefined>();
  const [deleteTarget, setDeleteTarget]     = useState<Court | null>(null);

  // ── Fetch venue ───────────────────────────────────────────────

  useEffect(() => {
    if (authLoading) return;
    const load = async () => {
      try {
        const { data } = await venuesApi.getOne(id);
        setVenue(data);
        setCourts(data.courts ?? []);
      } catch {
        error('Failed to load venue');
      } finally {
        setLoading(false);
      }
    };
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authLoading, id]);

  // ── Handlers ─────────────────────────────────────────────────

  const handleCourtSuccess = (c: Court) => {
    if (editCourt) {
      setCourts((prev) => prev.map((x) => (x.id === c.id ? c : x)));
      success('Court updated!');
    } else {
      setCourts((prev) => [...prev, c]);
      success('Court added!');
    }
    setShowCourtForm(false);
    setEditCourt(undefined);
  };

  const handleVenueSuccess = (v: Venue) => {
    setVenue(v);
    success('Venue updated!');
    setShowVenueForm(false);
  };

  const handleDeleteCourt = async () => {
    if (!deleteTarget) return;
    try {
      await courtsApi.delete(deleteTarget.id);
      setCourts((prev) => prev.filter((c) => c.id !== deleteTarget.id));
      success('Court deleted');
    } catch {
      error('Failed to delete court');
    } finally {
      setDeleteTarget(null);
    }
  };

  // ── Render ────────────────────────────────────────────────────

  if (authLoading || loading) {
    return <div className={styles.loadingPage}><div className={styles.spinner} /></div>;
  }

  if (!venue) {
    return (
      <div className={styles.emptyState}>
        <div className={styles.emptyIcon}>⚠️</div>
        <h3 className={styles.emptyTitle}>Venue not found</h3>
      </div>
    );
  }

  return (
    <div>
      {/* Venue Info */}
      <div className={styles.sectionCard}>
        <div className={styles.sectionHeader}>
          <div>
            <h1 className={styles.pageTitle}>{venue.name}</h1>
            <p className={styles.pageSubtitle}>📍 {venue.address}, {venue.city}</p>
          </div>
          <button
            id="edit-venue-btn"
            className={styles.btnSecondary}
            onClick={() => setShowVenueForm(true)}
          >
            ✏️ Edit Venue
          </button>
        </div>
        {venue.description && (
          <p style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem', margin: 0 }}>
            {venue.description}
          </p>
        )}
      </div>

      {/* Courts Section */}
      <div className={styles.sectionCard}>
        <div className={styles.sectionHeader}>
          <h2 className={styles.sectionTitle}>
            🏟️ Courts &nbsp;
            <span style={{ color: 'var(--color-text-muted)', fontWeight: 400, fontSize: '0.9rem' }}>
              ({courts.length})
            </span>
          </h2>
          <button
            id="add-court-btn"
            className={styles.btnPrimary}
            onClick={() => { setEditCourt(undefined); setShowCourtForm(true); }}
          >
            + Add Court
          </button>
        </div>

        {courts.length === 0 ? (
          <div className={styles.emptyState} style={{ padding: '2.5rem 1rem' }}>
            <div className={styles.emptyIcon}>🏟️</div>
            <h3 className={styles.emptyTitle}>No courts yet</h3>
            <p className={styles.emptyDesc}>Add courts to this venue so customers can book them.</p>
            <button
              className={styles.btnPrimary}
              onClick={() => { setEditCourt(undefined); setShowCourtForm(true); }}
            >
              + Add First Court
            </button>
          </div>
        ) : (
          <div>
            {courts.map((court) => {
              const sportEmoji = SPORT_EMOJIS[court.sportType] ?? '🏅';
              const sportLabel = SPORT_LABELS[court.sportType] ?? court.sportType;
              return (
                <div key={court.id} className={styles.courtRow}>
                  {/* Icon */}
                  <div className={styles.courtRowImg}>{sportEmoji}</div>

                  {/* Info */}
                  <div className={styles.courtRowInfo}>
                    <p className={styles.courtRowName}>{court.name}</p>
                    <p className={styles.courtRowMeta}>
                      {sportLabel} &nbsp;·&nbsp; {formatPrice(Number(court.pricePerHour))}/hr
                      &nbsp;·&nbsp; {court.openingTime} – {court.closingTime}
                    </p>
                  </div>

                  {/* Actions */}
                  <div className={styles.courtRowActions}>
                    <button
                      id={`edit-court-${court.id}`}
                      className={styles.btnIcon}
                      onClick={() => { setEditCourt(court); setShowCourtForm(true); }}
                      title="Edit court"
                    >
                      ✏️
                    </button>
                    <button
                      id={`delete-court-${court.id}`}
                      className={`${styles.btnIcon} ${styles.btnIconDanger}`}
                      onClick={() => setDeleteTarget(court)}
                      title="Delete court"
                    >
                      🗑️
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Court Form Modal */}
      {showCourtForm && (
        <CourtForm
          venueId={venue.id}
          court={editCourt}
          onSuccess={handleCourtSuccess}
          onClose={() => { setShowCourtForm(false); setEditCourt(undefined); }}
        />
      )}

      {/* Venue Edit Modal */}
      {showVenueForm && (
        <VenueForm
          venue={venue}
          onSuccess={handleVenueSuccess}
          onClose={() => setShowVenueForm(false)}
        />
      )}

      {/* Delete Court Confirm */}
      {deleteTarget && (
        <DeleteConfirm
          name={deleteTarget.name}
          onConfirm={handleDeleteCourt}
          onClose={() => setDeleteTarget(null)}
        />
      )}
    </div>
  );
}
