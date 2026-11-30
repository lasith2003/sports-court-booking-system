// ================================================================
// CourtHub — SearchClient (Client Component)
// Interactive court search with filter sidebar + results grid
// ================================================================

'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { courtsApi } from '@/lib/api';
import { SPORT_LABELS, SPORT_EMOJIS, getTodayStr } from '@/lib/utils';
import { CourtCard } from '@/components/customer/CourtCard';
import type { Court, CourtSearchParams } from '@/types';
import { SportType } from '@/types';
import styles from './search.module.css';

// ── Sport filter options ────────────────────────────────────────

const SPORT_OPTIONS = Object.values(SportType).map((s) => ({
  value: s,
  label: SPORT_LABELS[s] ?? s,
  emoji: SPORT_EMOJIS[s] ?? '🏅',
}));

// ── Skeleton Cards ──────────────────────────────────────────────

function SkeletonCard() {
  return <div className={styles.skeletonCard} />;
}

// ── Empty State ─────────────────────────────────────────────────

function EmptyState({ onReset }: { onReset: () => void }) {
  return (
    <div className={styles.emptyState}>
      <div className={styles.emptyIcon}>🔍</div>
      <h3 className={styles.emptyTitle}>No courts found</h3>
      <p className={styles.emptyDesc}>
        Try adjusting your filters or searching a different city.
      </p>
      <button className={styles.emptyReset} onClick={onReset}>
        Clear All Filters
      </button>
    </div>
  );
}

// ── Main Client Component ───────────────────────────────────────

export default function SearchClient() {
  const searchParams = useSearchParams();
  const router = useRouter();

  // ── Filter State ─────────────────────────────────────────────
  const [selectedSport, setSelectedSport] = useState<string>(
    searchParams.get('sport') ?? ''
  );
  const [city, setCity] = useState<string>(searchParams.get('city') ?? '');
  const [minPrice, setMinPrice] = useState<string>(searchParams.get('minPrice') ?? '');
  const [maxPrice, setMaxPrice] = useState<string>(searchParams.get('maxPrice') ?? '');
  const [drawerOpen, setDrawerOpen] = useState(false);

  // ── Results State ─────────────────────────────────────────────
  const [courts, setCourts] = useState<Court[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);

  // Debounce timer for city/price text inputs
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // ── Fetch courts ──────────────────────────────────────────────

  const fetchCourts = useCallback(async (params: CourtSearchParams) => {
    setLoading(true);
    try {
      const cleanParams: CourtSearchParams = {};
      if (params.sportType) cleanParams.sportType = params.sportType;
      if (params.city) cleanParams.city = params.city;
      if (params.minPrice) cleanParams.minPrice = params.minPrice;
      if (params.maxPrice) cleanParams.maxPrice = params.maxPrice;
      cleanParams.limit = 24;

      const { data } = await courtsApi.search(cleanParams);
      const courtList = Array.isArray(data)
        ? data
        : Array.isArray((data as any)?.data)
          ? (data as any).data
          : [];
      const totalCount =
        (data as any)?.meta?.total ?? (data as any)?.total ?? courtList.length;
      setCourts(courtList);
      setTotal(totalCount);
    } catch {
      setCourts([]);
      setTotal(0);
    } finally {
      setLoading(false);
    }
  }, []);

  // Trigger fetch on filter changes (debounced for text inputs)
  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      fetchCourts({
        sportType: selectedSport ? (selectedSport as SportType) : undefined,
        city: city || undefined,
        minPrice: minPrice ? Number(minPrice) : undefined,
        maxPrice: maxPrice ? Number(maxPrice) : undefined,
      });
    }, 300);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedSport, city, minPrice, maxPrice]);

  // ── Reset filters ─────────────────────────────────────────────

  const resetFilters = () => {
    setSelectedSport('');
    setCity('');
    setMinPrice('');
    setMaxPrice('');
  };

  // Active filter chips
  const activeFilters: { label: string; onRemove: () => void }[] = [];
  if (selectedSport) activeFilters.push({
    label: `${SPORT_EMOJIS[selectedSport]} ${SPORT_LABELS[selectedSport] ?? selectedSport}`,
    onRemove: () => setSelectedSport(''),
  });
  if (city) activeFilters.push({ label: `📍 ${city}`, onRemove: () => setCity('') });
  if (minPrice) activeFilters.push({ label: `Min Rs. ${minPrice}`, onRemove: () => setMinPrice('') });
  if (maxPrice) activeFilters.push({ label: `Max Rs. ${maxPrice}`, onRemove: () => setMaxPrice('') });

  // ── Filter sidebar content (shared for desktop and mobile) ────

  const FilterPanel = () => (
    <aside className={styles.filterPanel}>
      <div className={styles.filterHeader}>
        <h2 className={styles.filterTitle}>Filters</h2>
        {activeFilters.length > 0 && (
          <button className={styles.clearBtn} onClick={resetFilters}>
            Clear all
          </button>
        )}
      </div>

      {/* Sport Type */}
      <div className={styles.filterSection}>
        <h3 className={styles.filterSectionTitle}>Sport Type</h3>
        <div className={styles.sportChips}>
          {SPORT_OPTIONS.map((s) => (
            <button
              key={s.value}
              className={`${styles.sportChip} ${selectedSport === s.value ? styles.sportChipActive : ''}`}
              onClick={() => setSelectedSport(selectedSport === s.value ? '' : s.value)}
            >
              <span>{s.emoji}</span>
              <span>{s.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* City */}
      <div className={styles.filterSection}>
        <h3 className={styles.filterSectionTitle}>City</h3>
        <div className={styles.inputWrap}>
          <svg className={styles.inputIcon} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
            <circle cx="12" cy="10" r="3" />
          </svg>
          <input
            id="city-filter"
            type="text"
            className={styles.filterInput}
            placeholder="e.g. Colombo"
            value={city}
            onChange={(e) => setCity(e.target.value)}
          />
        </div>
      </div>

      {/* Price Range */}
      <div className={styles.filterSection}>
        <h3 className={styles.filterSectionTitle}>Price Range (Rs./hr)</h3>
        <div className={styles.priceRow}>
          <div className={styles.inputWrap}>
            <input
              id="min-price-filter"
              type="number"
              className={styles.filterInput}
              placeholder="Min"
              value={minPrice}
              min={0}
              onChange={(e) => setMinPrice(e.target.value)}
            />
          </div>
          <span className={styles.priceSep}>—</span>
          <div className={styles.inputWrap}>
            <input
              id="max-price-filter"
              type="number"
              className={styles.filterInput}
              placeholder="Max"
              value={maxPrice}
              min={0}
              onChange={(e) => setMaxPrice(e.target.value)}
            />
          </div>
        </div>
      </div>
    </aside>
  );

  return (
    <div className={styles.searchPage}>
      {/* ── Page Header ── */}
      <div className={styles.searchHeader}>
        <div className="container">
          <div className={styles.searchHeaderInner}>
            <div>
              <h1 className={styles.searchTitle}>Find Your Court</h1>
              <p className={styles.searchSubtitle}>
                {loading
                  ? 'Searching...'
                  : `${total} court${total !== 1 ? 's' : ''} found`}
              </p>
            </div>

            {/* Mobile filter toggle */}
            <button
              className={styles.mobileFilterBtn}
              onClick={() => setDrawerOpen(true)}
              aria-label="Open filters"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="4" x2="20" y1="6" y2="6" />
                <line x1="4" x2="20" y1="12" y2="12" />
                <line x1="4" x2="20" y1="18" y2="18" />
              </svg>
              Filters
              {activeFilters.length > 0 && (
                <span className={styles.filterBadgeCount}>{activeFilters.length}</span>
              )}
            </button>
          </div>

          {/* Active filter chips */}
          {activeFilters.length > 0 && (
            <div className={styles.activeChips}>
              {activeFilters.map((f) => (
                <span key={f.label} className={styles.activeChip}>
                  {f.label}
                  <button className={styles.activeChipRemove} onClick={f.onRemove} aria-label={`Remove ${f.label} filter`}>
                    ×
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* ── Mobile Filter Drawer ── */}
      {drawerOpen && (
        <>
          <div className={styles.drawerOverlay} onClick={() => setDrawerOpen(false)} />
          <div className={styles.drawer}>
            <div className={styles.drawerHeader}>
              <span className={styles.drawerTitle}>Filters</span>
              <button className={styles.drawerClose} onClick={() => setDrawerOpen(false)} aria-label="Close filters">×</button>
            </div>
            <div className={styles.drawerBody}>
              <FilterPanel />
            </div>
            <div className={styles.drawerFooter}>
              <button className={styles.applyBtn} onClick={() => setDrawerOpen(false)}>
                Show {total} Results
              </button>
            </div>
          </div>
        </>
      )}

      {/* ── Main Layout ── */}
      <div className={`container ${styles.searchLayout}`}>
        {/* Desktop Filter Sidebar */}
        <div className={styles.sidebarWrap}>
          <FilterPanel />
        </div>

        {/* Results Grid */}
        <div className={styles.resultsArea}>
          {loading ? (
            <div className={styles.resultsGrid}>
              {Array.from({ length: 6 }).map((_, i) => (
                <SkeletonCard key={i} />
              ))}
            </div>
          ) : courts.length === 0 ? (
            <EmptyState onReset={resetFilters} />
          ) : (
            <div className={styles.resultsGrid}>
              {courts.map((court, i) => (
                <CourtCard key={court.id} court={court} index={i} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
