// ================================================================
// CourtHub — SlotPicker Component
// Date tabs + hourly slot grid for court booking
// ================================================================

'use client';

import { useState, useEffect, useCallback } from 'react';
import { cn, getNextDays, formatDayTab, formatTime, parseSlots, formatPrice, getDurationHours } from '@/lib/utils';
import { courtsApi } from '@/lib/api';
import type { TimeSlot } from '@/types';
import styles from './customer.module.css';

interface SlotPickerProps {
  courtId: string;
  openingTime: string;    // "06:00"
  closingTime: string;    // "22:00"
  pricePerHour: string | number;
  onSelectionChange: (selection: SlotSelection | null) => void;
}

export interface SlotSelection {
  date: string;      // "YYYY-MM-DD"
  startTime: string; // "HH:mm"
  endTime: string;   // "HH:mm"
  totalPrice: number;
  durationHours: number;
}

// ── Helpers ────────────────────────────────────────────────────────

const DAYS_AHEAD = 8;

export function SlotPicker({
  courtId,
  openingTime,
  closingTime,
  pricePerHour,
  onSelectionChange,
}: SlotPickerProps) {
  const days = getNextDays(DAYS_AHEAD);
  const allSlots = parseSlots(openingTime, closingTime);
  const priceNum = typeof pricePerHour === 'string' ? parseFloat(pricePerHour) : pricePerHour;

  const [selectedDate, setSelectedDate] = useState<string>(days[0]);
  const [availability, setAvailability] = useState<TimeSlot[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(false);

  // Multi-slot selection: track first and last selected slot index
  const [selectedStart, setSelectedStart] = useState<number | null>(null);
  const [selectedEnd, setSelectedEnd] = useState<number | null>(null);

  // ── Fetch availability on date change ─────────────────────────

  const fetchAvailability = useCallback(async (date: string) => {
    setLoadingSlots(true);
    setSelectedStart(null);
    setSelectedEnd(null);
    onSelectionChange(null);
    try {
      const { data } = await courtsApi.getAvailability(courtId, date);
      setAvailability(data);
    } catch {
      setAvailability([]);
    } finally {
      setLoadingSlots(false);
    }
  }, [courtId, onSelectionChange]);

  useEffect(() => {
    fetchAvailability(selectedDate);
  }, [selectedDate, fetchAvailability]);

  // ── Derive slot state from availability API ────────────────────

  const isSlotAvailable = (start: string): boolean => {
    const match = availability.find((s) => s.startTime === start);
    return match ? match.isAvailable : true; // optimistic if no data
  };

  // ── Handle slot click (consecutive multi-select) ───────────────

  const handleSlotClick = (slotIndex: number) => {
    const slotStart = allSlots[slotIndex].start;
    if (!isSlotAvailable(slotStart)) return;

    if (selectedStart === null) {
      // First click — start selection
      setSelectedStart(slotIndex);
      setSelectedEnd(slotIndex);
    } else if (slotIndex === selectedStart && slotIndex === selectedEnd) {
      // Click same single slot → deselect
      setSelectedStart(null);
      setSelectedEnd(null);
      onSelectionChange(null);
      return;
    } else {
      // Extend selection — check all slots in range are available
      const from = Math.min(selectedStart, slotIndex);
      const to = Math.max(selectedStart, slotIndex);
      const allAvailable = allSlots.slice(from, to + 1).every((s) => isSlotAvailable(s.start));
      if (!allAvailable) return;
      setSelectedStart(from);
      setSelectedEnd(to);
    }
  };

  // ── Compute selection details + notify parent ──────────────────

  useEffect(() => {
    if (selectedStart === null || selectedEnd === null) {
      onSelectionChange(null);
      return;
    }
    const from = Math.min(selectedStart, selectedEnd);
    const to = Math.max(selectedStart, selectedEnd);
    const startTime = allSlots[from].start;
    const endTime = allSlots[to].end;
    const durationHours = getDurationHours(startTime, endTime);
    const totalPrice = priceNum * durationHours;

    onSelectionChange({ date: selectedDate, startTime, endTime, totalPrice, durationHours });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedStart, selectedEnd, selectedDate]);

  // ── Derived state ─────────────────────────────────────────────

  const from = selectedStart !== null && selectedEnd !== null ? Math.min(selectedStart, selectedEnd) : null;
  const to = selectedStart !== null && selectedEnd !== null ? Math.max(selectedStart, selectedEnd) : null;

  const hasSelection = from !== null && to !== null;
  const selectionStartTime = hasSelection ? allSlots[from!].start : null;
  const selectionEndTime = hasSelection ? allSlots[to!].end : null;
  const durationHours = hasSelection ? getDurationHours(selectionStartTime!, selectionEndTime!) : 0;
  const totalPrice = priceNum * durationHours;

  return (
    <div className={styles.slotPicker}>
      {/* ── Date Tabs ── */}
      <div className={styles.dateTabs} role="tablist" aria-label="Select date">
        {days.map((day, i) => (
          <button
            key={day}
            role="tab"
            aria-selected={day === selectedDate}
            className={cn(styles.dateTab, day === selectedDate && styles.dateTabActive)}
            onClick={() => setSelectedDate(day)}
          >
            <span className={styles.dateTabLabel}>{formatDayTab(day, i)}</span>
            <span className={styles.dateTabDay}>
              {new Date(day + 'T00:00:00').toLocaleDateString('en-LK', { day: 'numeric', month: 'short' })}
            </span>
          </button>
        ))}
      </div>

      {/* ── Slot Grid ── */}
      {loadingSlots ? (
        <div className={styles.slotLoading}>
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className={styles.slotSkeleton} />
          ))}
        </div>
      ) : (
        <div className={styles.slotGrid} role="group" aria-label="Available time slots">
          {allSlots.map((slot, i) => {
            const available = isSlotAvailable(slot.start);
            const isInRange = from !== null && to !== null && i >= from && i <= to;
            return (
              <button
                key={slot.start}
                className={cn(
                  styles.slotBtn,
                  available ? styles.slotAvailable : styles.slotBooked,
                  isInRange && styles.slotSelected,
                )}
                onClick={() => handleSlotClick(i)}
                disabled={!available}
                aria-pressed={isInRange}
                aria-label={`${formatTime(slot.start)} to ${formatTime(slot.end)}, ${available ? 'available' : 'booked'}`}
              >
                <span className={styles.slotTime}>{formatTime(slot.start)}</span>
                <span className={styles.slotEndTime}>→ {formatTime(slot.end)}</span>
                <span className={styles.slotStatus}>
                  {isInRange ? '✓ Selected' : available ? 'Available' : 'Booked'}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* ── Selection Summary ── */}
      {hasSelection && (
        <div className={styles.slotSummary}>
          <div className={styles.slotSummaryText}>
            <span className={styles.slotSummaryLabel}>Selected</span>
            <span className={styles.slotSummaryValue}>
              {formatTime(selectionStartTime!)} → {formatTime(selectionEndTime!)}
              &nbsp;({durationHours} hr{durationHours > 1 ? 's' : ''})
            </span>
          </div>
          <span className={styles.slotSummaryPrice}>{formatPrice(totalPrice)}</span>
        </div>
      )}
    </div>
  );
}
