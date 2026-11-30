// ================================================================
// CourtHub — Full Landing Page
// Sections: Hero, Featured Sports, How It Works, Stats, CTA
// ================================================================

import Image from "next/image";
import Link from "next/link";
import styles from "./page.module.css";

// ── Data ───────────────────────────────────────────────────────────

const SPORTS = [
  {
    name: "Badminton",
    img: "/images/hero-badminton.jpg",
    href: "/search?sport=BADMINTON",
    courts: "120+",
    desc: "Indoor & outdoor shuttlecock action",
  },
  {
    name: "Futsal",
    img: "/images/hero-futsal.jpg",
    href: "/search?sport=FUTSAL",
    courts: "85+",
    desc: "Fast-paced 5-a-side football",
  },
  {
    name: "Tennis",
    img: "/images/hero-tennis.jpg",
    href: "/search?sport=TENNIS",
    courts: "95+",
    desc: "Hard, clay & grass court rallies",
  },
  {
    name: "Basketball",
    img: "/images/hero-basketball.jpg",
    href: "/search?sport=BASKETBALL",
    courts: "110+",
    desc: "Full-size & half-court hoops",
  },
  {
    name: "Cricket",
    img: "/images/hero-cricket.jpg",
    href: "/search?sport=CRICKET",
    courts: "90+",
    desc: "Nets, turf pitches & indoor",
  },
];

const STEPS = [
  {
    step: "01",
    title: "Search",
    desc: "Browse courts by sport, location, date, and price. Filter to find your perfect match.",
    icon: (
      <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="11" cy="11" r="8" />
        <line x1="21" y1="21" x2="16.65" y2="16.65" />
      </svg>
    ),
  },
  {
    step: "02",
    title: "Book",
    desc: "Pick your time slot, confirm availability in real-time, and reserve in seconds.",
    icon: (
      <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <rect width="18" height="18" x="3" y="4" rx="2" ry="2" />
        <line x1="16" x2="16" y1="2" y2="6" />
        <line x1="8" x2="8" y1="2" y2="6" />
        <line x1="3" x2="21" y1="10" y2="10" />
        <path d="m9 16 2 2 4-4" />
      </svg>
    ),
  },
  {
    step: "03",
    title: "Play",
    desc: "Show up and play! Get instant confirmation and reminders before your session.",
    icon: (
      <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10" />
        <path d="m9 12 2 2 4-4" />
      </svg>
    ),
  },
];

const STATS = [
  { value: "500+", label: "Courts", desc: "Across Sri Lanka" },
  { value: "50+", label: "Venues", desc: "Trusted partners" },
  { value: "10K+", label: "Bookings", desc: "And counting" },
  { value: "5", label: "Sports", desc: "Major disciplines" },
];

// ── Page Component ─────────────────────────────────────────────────

export default function Home() {
  return (
    <>
      {/* ════════════════════════════════════════════════════════════
          SECTION 1 — HERO
          ════════════════════════════════════════════════════════════ */}
      <section className={styles.hero} id="hero">
        {/* Background Image */}
        <div className={styles.heroBg}>
          <Image
            src="/images/hero-main.jpg"
            alt="Aerial view of illuminated sports courts at night"
            fill
            priority
            quality={90}
            sizes="100vw"
            style={{ objectFit: "cover" }}
          />
          <div className={styles.heroOverlay} />
        </div>

        {/* Content */}
        <div className={`container ${styles.heroContent}`}>
          <div className={styles.badge}>
            <span className={styles.badgeDot} />
            Now booking 500+ courts across Sri Lanka
          </div>

          <h1 className={styles.title}>
            Book Your Perfect
            <span className="gradient-text"> Sports Court</span>
            <br />
            In Seconds
          </h1>

          <p className={styles.subtitle}>
            Discover premium badminton, tennis, futsal, basketball &amp; cricket
            courts. Real-time availability. Instant confirmation. Zero hassle.
          </p>

          <div className={styles.ctas}>
            <Link href="/search" className={styles.ctaPrimary}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="11" cy="11" r="8" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
              Find a Court
            </Link>
            <Link href="/register" className={styles.ctaSecondary}>
              Get Started Free
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="5" y1="12" x2="19" y2="12" />
                <polyline points="12 5 19 12 12 19" />
              </svg>
            </Link>
          </div>

          {/* Scroll indicator */}
          <div className={styles.scrollIndicator}>
            <div className={styles.scrollMouse}>
              <div className={styles.scrollWheel} />
            </div>
            <span className={styles.scrollText}>Scroll to explore</span>
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════════════════════════
          SECTION 2 — FEATURED SPORTS
          ════════════════════════════════════════════════════════════ */}
      <section className={`${styles.sportsSection} bg-mesh`} id="sports">
        <div className="container">
          <div className={styles.sectionHeader}>
            <span className={styles.sectionTag}>Popular Sports</span>
            <h2 className={styles.sectionTitle}>
              Find Courts for <span className="gradient-text">Every Sport</span>
            </h2>
            <p className={styles.sectionDesc}>
              From badminton to cricket — we&apos;ve got you covered with the
              best courts in your area.
            </p>
          </div>

          <div className={styles.sportsGrid}>
            {SPORTS.map((sport, i) => (
              <Link
                key={sport.name}
                href={sport.href}
                className={styles.sportCardFull}
                style={{ animationDelay: `${i * 0.1}s` }}
              >
                <div className={styles.sportCardImage}>
                  <Image
                    src={sport.img}
                    alt={`${sport.name} court`}
                    fill
                    sizes="(max-width: 768px) 100vw, 33vw"
                    style={{ objectFit: "cover" }}
                  />
                  <div className={styles.sportCardOverlay} />
                </div>
                <div className={styles.sportCardContent}>
                  <div className={styles.sportCardTop}>
                    <span className={styles.sportCardCount}>{sport.courts} courts</span>
                  </div>
                  <h3 className={styles.sportCardTitle}>{sport.name}</h3>
                  <p className={styles.sportCardDesc}>{sport.desc}</p>
                  <span className={styles.sportCardArrow}>
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <line x1="5" y1="12" x2="19" y2="12" />
                      <polyline points="12 5 19 12 12 19" />
                    </svg>
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════════════════════════
          SECTION 3 — HOW IT WORKS
          ════════════════════════════════════════════════════════════ */}
      <section className={styles.howSection} id="how-it-works">
        <div className="container">
          <div className={styles.sectionHeader}>
            <span className={styles.sectionTag}>How It Works</span>
            <h2 className={styles.sectionTitle}>
              Book a Court in{" "}
              <span className="gradient-text">3 Simple Steps</span>
            </h2>
            <p className={styles.sectionDesc}>
              No phone calls. No waiting. Just instant, real-time court booking.
            </p>
          </div>

          <div className={styles.stepsGrid}>
            {STEPS.map((s, i) => (
              <div
                key={s.step}
                className={styles.stepCard}
                style={{ animationDelay: `${i * 0.15}s` }}
              >
                <div className={styles.stepNumber}>{s.step}</div>
                <div className={styles.stepIconWrap}>{s.icon}</div>
                <h3 className={styles.stepTitle}>{s.title}</h3>
                <p className={styles.stepDesc}>{s.desc}</p>
                {i < STEPS.length - 1 && (
                  <div className={styles.stepConnector} aria-hidden="true" />
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════════════════════════
          SECTION 4 — STATS
          ════════════════════════════════════════════════════════════ */}
      <section className={styles.statsSection}>
        <div className="container">
          <div className={styles.statsGrid}>
            {STATS.map((s) => (
              <div key={s.label} className={styles.statCard}>
                <span className={styles.statValue}>{s.value}</span>
                <span className={styles.statLabel}>{s.label}</span>
                <span className={styles.statDesc}>{s.desc}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════════════════════════
          SECTION 5 — BOTTOM CTA
          ════════════════════════════════════════════════════════════ */}
      <section className={`${styles.ctaSection} bg-mesh`}>
        <div className="container">
          <div className={styles.ctaBox}>
            <h2 className={styles.ctaTitle}>
              Ready to Hit the Court?
            </h2>
            <p className={styles.ctaDesc}>
              Join thousands of sports enthusiasts who book courts the smart way.
              Free to use, instant confirmation, zero hassle.
            </p>
            <div className={styles.ctaButtons}>
              <Link href="/search" className={styles.ctaPrimary}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="11" cy="11" r="8" />
                  <line x1="21" y1="21" x2="16.65" y2="16.65" />
                </svg>
                Find a Court Now
              </Link>
              <Link href="/register" className={styles.ctaSecondary}>
                Create Free Account
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="5" y1="12" x2="19" y2="12" />
                  <polyline points="12 5 19 12 12 19" />
                </svg>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
