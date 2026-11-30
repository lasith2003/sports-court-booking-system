// ================================================================
// CourtHub — Owner Daily Schedule & Calendar View
// Visual hourly grid showing court occupancy, booked slots, and revenue
// ================================================================

'use client';

import { useState, useMemo } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Calendar,
  Building2,
  CheckCircle2,
  Clock,
  DollarSign,
  User,
} from 'lucide-react';
import type { Venue, Booking, Court } from '@/types';
import { formatDate, formatPrice, formatTime, getTodayStr } from '@/lib/utils';
import styles from './owner.module.css';

interface OwnerScheduleCalendarProps {
  venues: Venue[];
  bookings: Booking[];
}

export function OwnerScheduleCalendar({
  venues,
  bookings,
}: OwnerScheduleCalendarProps) {
  const today = getTodayStr();
  const [selectedVenueId, setSelectedVenueId] = useState<string>(
    venues[0]?.id ?? ''
  );
  const [selectedDate, setSelectedDate] = useState<string>(today);

  // Active venue
  const activeVenue = useMemo(
    () => venues.find((v) => v.id === selectedVenueId) ?? venues[0],
    [venues, selectedVenueId]
  );

  const courts: Court[] = activeVenue?.courts ?? [];

  // Determine opening and closing hours for the active venue
  const { startHour, endHour, hoursList } = useMemo(() => {
    if (!courts.length) {
      return { startHour: 6, endHour: 22, hoursList: [] };
    }

    let minH = 24;
    let maxH = 0;

    courts.forEach((c) => {
      const openH = parseInt(c.openingTime?.split(':')[0] || '6', 10);
      const closeH = parseInt(c.closingTime?.split(':')[0] || '22', 10);
      if (openH < minH) minH = openH;
      if (closeH > maxH) maxH = closeH;
    });

    if (minH >= maxH) {
      minH = 6;
      maxH = 22;
    }

    const list: string[] = [];
    for (let h = minH; h < maxH; h++) {
      list.push(`${h.toString().padStart(2, '0')}:00`);
    }

    return { startHour: minH, endHour: maxH, hoursList: list };
  }, [courts]);

  // Bookings on selected date for the active venue courts
  const dayBookings = useMemo(() => {
    return bookings.filter((b) => {
      if (b.status === 'CANCELLED') return false;
      const bDate = b.date?.split('T')[0];
      return (
        bDate === selectedDate &&
        courts.some((c) => c.id === b.courtId)
      );
    });
  }, [bookings, selectedDate, courts]);

  // Daily statistics
  const stats = useMemo(() => {
    const totalSlots = courts.length * hoursList.length;
    const bookedSlots = dayBookings.length;
    const occupancyRate =
      totalSlots > 0 ? Math.round((bookedSlots / totalSlots) * 100) : 0;
    const dayRevenue = dayBookings
      .filter((b) => b.status === 'CONFIRMED' || b.status === 'COMPLETED')
      .reduce((sum, b) => sum + Number(b.totalPrice), 0);

    return {
      totalSlots,
      bookedSlots,
      occupancyRate,
      dayRevenue,
    };
  }, [courts.length, hoursList.length, dayBookings]);

  // Date navigation helpers
  const handlePrevDay = () => {
    const d = new Date(selectedDate + 'T00:00:00');
    d.setDate(d.getDate() - 1);
    setSelectedDate(d.toISOString().split('T')[0]);
  };

  const handleNextDay = () => {
    const d = new Date(selectedDate + 'T00:00:00');
    d.setDate(d.getDate() + 1);
    setSelectedDate(d.toISOString().split('T')[0]);
  };

  const handleToday = () => {
    setSelectedDate(today);
  };

  if (!venues.length) {
    return null;
  }

  return (
    <div className={styles.scheduleCard}>
      {/* ── Schedule Header & Controls ── */}
      <div className={styles.scheduleHeader}>
        <div>
          <h2 className={styles.scheduleTitle}>📅 Daily Court Schedule</h2>
          <p className={styles.scheduleSubtitle}>
            Live court occupancy grid and booking schedule for {activeVenue?.name}
          </p>
        </div>

        {/* Venue Switcher */}
        {venues.length > 1 && (
          <div className={styles.venuePicker}>
            <Building2 size={16} />
            <select
              value={selectedVenueId}
              onChange={(e) => setSelectedVenueId(e.target.value)}
              className={styles.venueSelect}
            >
              {venues.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.name}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* ── Date Navigation & Overview Pills ── */}
      <div className={styles.scheduleToolbar}>
        <div className={styles.dateNav}>
          <button
            onClick={handlePrevDay}
            className={styles.dateNavBtn}
            title="Previous Day"
          >
            <ChevronLeft size={18} />
          </button>

          <div className={styles.dateDisplay}>
            <Calendar size={16} />
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => e.target.value && setSelectedDate(e.target.value)}
              className={styles.dateInput}
            />
            <span className={styles.dateFormatted}>{formatDate(selectedDate)}</span>
          </div>

          <button
            onClick={handleNextDay}
            className={styles.dateNavBtn}
            title="Next Day"
          >
            <ChevronRight size={18} />
          </button>

          {selectedDate !== today && (
            <button onClick={handleToday} className={styles.todayBtn}>
              Today
            </button>
          )}
        </div>

        {/* Day Stats Pills */}
        <div className={styles.dayStats}>
          <div className={styles.statPill}>
            <Clock size={14} />
            <span>
              <strong>{stats.bookedSlots}</strong> / {stats.totalSlots} slots ({stats.occupancyRate}%)
            </span>
          </div>

          <div className={styles.statPillRevenue}>
            <DollarSign size={14} />
            <span>
              Day Revenue: <strong>{formatPrice(stats.dayRevenue)}</strong>
            </span>
          </div>
        </div>
      </div>

      {/* ── Visual Grid ── */}
      {courts.length === 0 ? (
        <div className={styles.emptyState}>
          <p className={styles.emptyTitle}>No courts added to this venue yet.</p>
        </div>
      ) : (
        <div className={styles.calendarGridWrapper}>
          <table className={styles.calendarTable}>
            <thead>
              <tr>
                <th className={styles.timeColHeader}>Time</th>
                {courts.map((court) => (
                  <th key={court.id} className={styles.courtColHeader}>
                    <div className={styles.courtHeaderTitle}>{court.name}</div>
                    <div className={styles.courtHeaderMeta}>
                      <span>{court.sportType}</span>
                      <span>·</span>
                      <span>{formatPrice(court.pricePerHour)}/hr</span>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {hoursList.map((timeStr) => {
                const hourNum = parseInt(timeStr.split(':')[0], 10);
                const nextHourStr = `${(hourNum + 1).toString().padStart(2, '0')}:00`;

                return (
                  <tr key={timeStr}>
                    {/* Time Column */}
                    <td className={styles.timeCell}>
                      <span className={styles.timeLabel}>
                        {formatTime(timeStr)}
                      </span>
                    </td>

                    {/* Court Slots */}
                    {courts.map((court) => {
                      // Check court operating bounds
                      const courtOpenH = parseInt(court.openingTime?.split(':')[0] || '6', 10);
                      const courtCloseH = parseInt(court.closingTime?.split(':')[0] || '22', 10);

                      if (hourNum < courtOpenH || hourNum >= courtCloseH) {
                        return (
                          <td key={court.id} className={styles.slotClosed}>
                            <span className={styles.closedLabel}>Closed</span>
                          </td>
                        );
                      }

                      // Find matching booking
                      const booking = dayBookings.find(
                        (b) =>
                          b.courtId === court.id &&
                          b.startTime <= timeStr &&
                          b.endTime >= nextHourStr
                      );

                      if (booking) {
                        const isConfirmed =
                          booking.status === 'CONFIRMED' ||
                          booking.status === 'COMPLETED';

                        return (
                          <td
                            key={court.id}
                            className={`${styles.slotBooked} ${
                              isConfirmed
                                ? styles.slotConfirmed
                                : styles.slotPending
                            }`}
                          >
                            <div className={styles.bookingCellContent}>
                              <div className={styles.bookingTopRow}>
                                <span className={styles.bookingStatusBadge}>
                                  {isConfirmed ? (
                                    <>
                                      <CheckCircle2 size={12} /> Confirmed
                                    </>
                                  ) : (
                                    '⏳ Pending'
                                  )}
                                </span>
                                <span className={styles.bookingPrice}>
                                  {formatPrice(Number(booking.totalPrice))}
                                </span>
                              </div>

                              <div className={styles.customerRow}>
                                <User size={12} />
                                <span className={styles.customerName}>
                                  {booking.customer?.name ||
                                    booking.customerId.slice(0, 8)}
                                </span>
                              </div>
                            </div>
                          </td>
                        );
                      }

                      return (
                        <td key={court.id} className={styles.slotAvailable}>
                          <span className={styles.availableBadge}>Available</span>
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
