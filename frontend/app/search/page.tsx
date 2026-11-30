// ================================================================
// CourtHub — Search Page (Server entry)
// Wraps SearchClient in Suspense for useSearchParams compatibility
// ================================================================

import { Suspense } from 'react';
import type { Metadata } from 'next';
import SearchClient from './SearchClient';
import styles from './search.module.css';

export const metadata: Metadata = {
  title: 'Find Courts',
  description: 'Search and filter sports courts by sport type, city, date, and price. Find and book instantly.',
};

function SearchFallback() {
  return (
    <div className={styles.fallback}>
      <div className={styles.fallbackSpinner} />
      <p>Loading courts...</p>
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense fallback={<SearchFallback />}>
      <SearchClient />
    </Suspense>
  );
}
