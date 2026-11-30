// ================================================================
// CourtHub — LayoutWrapper
// Conditionally hides Navbar + Footer for dashboard routes (/owner, /admin)
// Must be 'use client' to access usePathname
// ================================================================

'use client';

import { usePathname } from 'next/navigation';
import { Navbar } from './Navbar';
import { Footer } from './Footer';

interface LayoutWrapperProps {
  children: React.ReactNode;
}

const DASHBOARD_PREFIXES = ['/owner', '/admin'];

export function LayoutWrapper({ children }: LayoutWrapperProps) {
  const pathname = usePathname();
  const isDashboard = DASHBOARD_PREFIXES.some((prefix) =>
    pathname.startsWith(prefix)
  );

  return (
    <>
      {!isDashboard && <Navbar />}
      <main style={{ flex: 1 }}>{children}</main>
      {!isDashboard && <Footer />}
    </>
  );
}
