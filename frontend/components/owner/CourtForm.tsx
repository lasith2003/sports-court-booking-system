// ================================================================
// CourtHub — CourtForm Component
// Create / Edit Court modal form with react-hook-form + Zod
// ================================================================

'use client';

import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { courtsApi } from '@/lib/api';
import { ImageUpload } from '@/components/ui';
import { SportType } from '@/types';
import type { Court } from '@/types';
import styles from './owner.module.css';

// ── Schema ────────────────────────────────────────────────────────

const courtSchema = z.object({
  name:         z.string().min(2, 'Court name is required'),
  sportType:    z.nativeEnum(SportType, { message: 'Sport type is required' }),
  pricePerHour: z.number({ message: 'Price is required' }).min(1, 'Price must be at least 1'),
  openingTime:  z.string().regex(/^\d{2}:\d{2}$/, 'Must be HH:MM format'),
  closingTime:  z.string().regex(/^\d{2}:\d{2}$/, 'Must be HH:MM format'),
  imageUrl:     z.string().optional().or(z.literal('')),
});

// Explicitly typed so resolver matches the form field values
interface CourtFormValues {
  name: string;
  sportType: SportType;
  pricePerHour: number;
  openingTime: string;
  closingTime: string;
  imageUrl?: string;
}

// ── Sport Type labels ─────────────────────────────────────────────

const SPORT_OPTIONS: { value: SportType; label: string }[] = [
  { value: SportType.BADMINTON,   label: '🏸 Badminton' },
  { value: SportType.TENNIS,      label: '🎾 Tennis' },
  { value: SportType.FUTSAL,      label: '⚽ Futsal' },
  { value: SportType.BASKETBALL,  label: '🏀 Basketball' },
  { value: SportType.SQUASH,      label: '🟡 Squash' },
  { value: SportType.CRICKET_NET, label: '🏏 Cricket Net' },
];

// ── Props ─────────────────────────────────────────────────────────

interface CourtFormProps {
  venueId: string;
  court?: Court;           // If provided → edit mode; else → create mode
  onSuccess: (c: Court) => void;
  onClose: () => void;
}

// ── Component ─────────────────────────────────────────────────────

export function CourtForm({ venueId, court, onSuccess, onClose }: CourtFormProps) {
  const isEdit = !!court;

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<CourtFormValues>({
    resolver: zodResolver(courtSchema),
    defaultValues: {
      name:         court?.name ?? '',
      sportType:    court?.sportType ?? SportType.BADMINTON,
      pricePerHour: court ? Number(court.pricePerHour) : 500,
      openingTime:  court?.openingTime ?? '06:00',
      closingTime:  court?.closingTime ?? '22:00',
      imageUrl:     court?.imageUrl ?? '',
    },
  });

  useEffect(() => {
    if (court) {
      reset({
        name:         court.name,
        sportType:    court.sportType,
        pricePerHour: Number(court.pricePerHour),
        openingTime:  court.openingTime,
        closingTime:  court.closingTime,
        imageUrl:     court.imageUrl ?? '',
      });
    }
  }, [court, reset]);

  const onSubmit = async (values: CourtFormValues) => {
    const payload = {
      name:         values.name,
      sportType:    values.sportType,
      pricePerHour: values.pricePerHour,
      openingTime:  values.openingTime,
      closingTime:  values.closingTime,
      imageUrl:     values.imageUrl || undefined,
    };

    const { data } = isEdit
      ? await courtsApi.update(court!.id, payload)
      : await courtsApi.create(venueId, payload);

    onSuccess(data);
  };

  return (
    <div className={styles.modalOverlay} onClick={onClose}>
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
        <h2 className={styles.modalTitle}>
          {isEdit ? '✏️ Edit Court' : '🏟️ Add New Court'}
        </h2>
        <p className={styles.modalSubtitle}>
          {isEdit
            ? 'Update court details below.'
            : 'Configure the new court for this venue.'}
        </p>

        <form onSubmit={handleSubmit(onSubmit)}>
          <div className={styles.formGrid}>
            {/* Court Name */}
            <div className={`${styles.formGroup} ${styles.formGridFull}`}>
              <label className={styles.formLabel}>Court Name *</label>
              <input
                id="court-name"
                className={styles.formInput}
                placeholder="e.g. Court A – Badminton"
                {...register('name')}
              />
              {errors.name && <p className={styles.formError}>{errors.name.message}</p>}
            </div>

            {/* Sport Type */}
            <div className={styles.formGroup}>
              <label className={styles.formLabel}>Sport Type *</label>
              <select
                id="court-sport"
                className={styles.formSelect}
                {...register('sportType')}
              >
                {SPORT_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </select>
              {errors.sportType && <p className={styles.formError}>{errors.sportType.message}</p>}
            </div>

            {/* Price Per Hour */}
            <div className={styles.formGroup}>
              <label className={styles.formLabel}>Price / Hour (Rs.) *</label>
              <input
                id="court-price"
                type="number"
                min="1"
                step="50"
                className={styles.formInput}
                placeholder="500"
                {...register('pricePerHour', { valueAsNumber: true })}
              />
              {errors.pricePerHour && <p className={styles.formError}>{errors.pricePerHour.message}</p>}
            </div>

            {/* Opening Time */}
            <div className={styles.formGroup}>
              <label className={styles.formLabel}>Opening Time *</label>
              <input
                id="court-open"
                type="time"
                className={styles.formInput}
                {...register('openingTime')}
              />
              {errors.openingTime && <p className={styles.formError}>{errors.openingTime.message}</p>}
            </div>

            {/* Closing Time */}
            <div className={styles.formGroup}>
              <label className={styles.formLabel}>Closing Time *</label>
              <input
                id="court-close"
                type="time"
                className={styles.formInput}
                {...register('closingTime')}
              />
              {errors.closingTime && <p className={styles.formError}>{errors.closingTime.message}</p>}
            </div>

            {/* Image Upload */}
            <div className={`${styles.formGroup} ${styles.formGridFull}`}>
              <ImageUpload
                value={watch('imageUrl')}
                onChange={(url) => setValue('imageUrl', url)}
                label="Court Photo"
                hint="Upload a photo of this court (JPG, PNG, max 5MB)"
              />
              {errors.imageUrl && <p className={styles.formError}>{errors.imageUrl.message}</p>}
            </div>
          </div>

          <div className={styles.modalActions}>
            <button
              type="button"
              className={styles.btnSecondary}
              onClick={onClose}
              disabled={isSubmitting}
            >
              Cancel
            </button>
            <button
              id="court-submit-btn"
              type="submit"
              className={styles.btnPrimary}
              disabled={isSubmitting}
            >
              {isSubmitting ? '⏳ Saving...' : isEdit ? 'Save Changes' : 'Add Court'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
