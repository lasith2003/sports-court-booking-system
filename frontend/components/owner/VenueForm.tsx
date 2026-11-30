// ================================================================
// CourtHub — VenueForm Component
// Create / Edit Venue modal form with react-hook-form + Zod
// ================================================================

'use client';

import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { venuesApi } from '@/lib/api';
import { ImageUpload } from '@/components/ui';
import type { Venue } from '@/types';
import styles from './owner.module.css';

// ── Schema ────────────────────────────────────────────────────────

const venueSchema = z.object({
  name:        z.string().min(2, 'Name must be at least 2 characters'),
  address:     z.string().min(5, 'Address is required'),
  city:        z.string().min(2, 'City is required'),
  description: z.string().optional(),
  imageUrl:    z.string().optional().or(z.literal('')),
});

type VenueFormValues = z.infer<typeof venueSchema>;

// ── Props ─────────────────────────────────────────────────────────

interface VenueFormProps {
  venue?: Venue;           // If provided → edit mode; else → create mode
  onSuccess: (v: Venue) => void;
  onClose: () => void;
}

// ── Component ─────────────────────────────────────────────────────

export function VenueForm({ venue, onSuccess, onClose }: VenueFormProps) {
  const isEdit = !!venue;

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<VenueFormValues>({
    resolver: zodResolver(venueSchema),
    defaultValues: {
      name:        venue?.name ?? '',
      address:     venue?.address ?? '',
      city:        venue?.city ?? '',
      description: venue?.description ?? '',
      imageUrl:    venue?.imageUrl ?? '',
    },
  });

  // Sync form when venue prop changes
  useEffect(() => {
    if (venue) {
      reset({
        name:        venue.name,
        address:     venue.address,
        city:        venue.city,
        description: venue.description ?? '',
        imageUrl:    venue.imageUrl ?? '',
      });
    }
  }, [venue, reset]);

  const onSubmit = async (values: VenueFormValues) => {
    const payload = {
      name:        values.name,
      address:     values.address,
      city:        values.city,
      description: values.description || undefined,
      imageUrl:    values.imageUrl || undefined,
    };

    const { data } = isEdit
      ? await venuesApi.update(venue!.id, payload)
      : await venuesApi.create(payload);

    onSuccess(data);
  };

  return (
    <div className={styles.modalOverlay} onClick={onClose}>
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
        <h2 className={styles.modalTitle}>
          {isEdit ? '✏️ Edit Venue' : '🏢 Add New Venue'}
        </h2>
        <p className={styles.modalSubtitle}>
          {isEdit
            ? 'Update your venue details below.'
            : 'Fill in the details to create a new venue.'}
        </p>

        <form onSubmit={handleSubmit(onSubmit)}>
          <div className={styles.formGrid}>
            {/* Name */}
            <div className={`${styles.formGroup} ${styles.formGridFull}`}>
              <label className={styles.formLabel}>Venue Name *</label>
              <input
                id="venue-name"
                className={styles.formInput}
                placeholder="e.g. Champions Sports Complex"
                {...register('name')}
              />
              {errors.name && <p className={styles.formError}>{errors.name.message}</p>}
            </div>

            {/* Address */}
            <div className={`${styles.formGroup} ${styles.formGridFull}`}>
              <label className={styles.formLabel}>Address *</label>
              <input
                id="venue-address"
                className={styles.formInput}
                placeholder="e.g. 123 Main Street, Colombo 03"
                {...register('address')}
              />
              {errors.address && <p className={styles.formError}>{errors.address.message}</p>}
            </div>

            {/* City */}
            <div className={styles.formGroup}>
              <label className={styles.formLabel}>City *</label>
              <input
                id="venue-city"
                className={styles.formInput}
                placeholder="e.g. Colombo"
                {...register('city')}
              />
              {errors.city && <p className={styles.formError}>{errors.city.message}</p>}
            </div>

            {/* Image Upload */}
            <div className={`${styles.formGroup} ${styles.formGridFull}`}>
              <ImageUpload
                value={watch('imageUrl')}
                onChange={(url) => setValue('imageUrl', url)}
                label="Venue Photo"
                hint="Upload a photo of your venue (JPG, PNG, max 5MB)"
              />
              {errors.imageUrl && <p className={styles.formError}>{errors.imageUrl.message}</p>}
            </div>

            {/* Description */}
            <div className={`${styles.formGroup} ${styles.formGridFull}`}>
              <label className={styles.formLabel}>Description</label>
              <textarea
                id="venue-description"
                className={styles.formTextarea}
                placeholder="Brief description of the venue..."
                rows={3}
                {...register('description')}
              />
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
              id="venue-submit-btn"
              type="submit"
              className={styles.btnPrimary}
              disabled={isSubmitting}
            >
              {isSubmitting ? '⏳ Saving...' : isEdit ? 'Save Changes' : 'Create Venue'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
