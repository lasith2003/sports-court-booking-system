// ================================================================
// CourtHub — User Profile & Settings Page
// View account details, update name, and change password
// ================================================================

'use client';

import { useState, useEffect } from 'react';
import { useRequireAuth } from '@/hooks/useRequireAuth';
import { useAuth } from '@/context/AuthContext';
import { usersApi } from '@/lib/api';
import { useToast } from '@/components/ui/Toast';
import type { User } from '@/types';
import styles from './profile.module.css';

export default function ProfilePage() {
  const { user: authUser, isLoading: authLoading } = useRequireAuth();
  const { success: toastSuccess, error: toastError } = useToast();

  const [profile, setProfile] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  // Form 1: Edit Profile Name
  const [name, setName] = useState('');
  const [updatingName, setUpdatingName] = useState(false);

  // Form 2: Change Password
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [updatingPassword, setUpdatingPassword] = useState(false);

  useEffect(() => {
    if (authLoading) return;

    usersApi
      .getMe()
      .then(({ data }) => {
        setProfile(data);
        setName(data.name);
      })
      .catch(() => {
        toastError('Failed to load profile details');
      })
      .finally(() => setLoading(false));
  }, [authLoading]);

  // ── Handle Name Update ──────────────────────────────────────────
  const handleUpdateName = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || name.trim().length < 2) {
      toastError('Name must be at least 2 characters long');
      return;
    }

    setUpdatingName(true);
    try {
      const { data } = await usersApi.updateProfile({ name: name.trim() });
      setProfile(data);
      toastSuccess('Profile updated successfully! 🎉');
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Failed to update profile';
      toastError(Array.isArray(msg) ? msg[0] : msg);
    } finally {
      setUpdatingName(false);
    }
  };

  // ── Handle Password Change ──────────────────────────────────────
  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!currentPassword) {
      toastError('Please enter your current password');
      return;
    }

    if (newPassword.length < 8) {
      toastError('New password must be at least 8 characters long');
      return;
    }

    if (newPassword !== confirmPassword) {
      toastError('New passwords do not match');
      return;
    }

    setUpdatingPassword(true);
    try {
      const { data } = await usersApi.changePassword({
        currentPassword,
        newPassword,
      });
      toastSuccess(data.message || 'Password changed successfully! 🔒');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Failed to change password';
      toastError(Array.isArray(msg) ? msg[0] : msg);
    } finally {
      setUpdatingPassword(false);
    }
  };

  if (authLoading || loading) {
    return (
      <div className={`container ${styles.profilePage}`}>
        <p style={{ color: 'var(--color-text-secondary)' }}>Loading profile details...</p>
      </div>
    );
  }

  const role = profile?.role ?? authUser?.role;
  const roleClass =
    role === 'ADMIN'
      ? styles.roleBadge_admin
      : role === 'VENUE_OWNER'
      ? styles.roleBadge_owner
      : '';

  return (
    <div className={`container ${styles.profilePage}`}>
      {/* ── Page Header ── */}
      <div className={styles.pageHeader}>
        <h1 className={styles.pageTitle}>Account Settings</h1>
        <p className={styles.pageSubtitle}>
          Manage your personal details and security preferences.
        </p>
      </div>

      <div className={styles.profileLayout}>
        {/* ── Left Sidebar: Identity Card ── */}
        <aside className={styles.identityCard}>
          <div className={styles.avatarLarge}>
            {(profile?.name ?? 'U').charAt(0).toUpperCase()}
          </div>
          <h2 className={styles.userName}>{profile?.name}</h2>
          <p className={styles.userEmail}>{profile?.email}</p>

          <span className={`${styles.roleBadge} ${roleClass}`}>
            {role?.replace('_', ' ')}
          </span>

          <div className={styles.identityDivider} />

          <div className={styles.metaList}>
            <div className={styles.metaItem}>
              <span className={styles.metaLabel}>Account ID</span>
              <span className={styles.metaValue}>
                {profile?.id ? `${profile.id.slice(0, 8)}…` : '—'}
              </span>
            </div>
            <div className={styles.metaItem}>
              <span className={styles.metaLabel}>Member Since</span>
              <span className={styles.metaValue}>
                {profile?.createdAt
                  ? new Date(profile.createdAt).toLocaleDateString(undefined, {
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric',
                    })
                  : '—'}
              </span>
            </div>
          </div>
        </aside>

        {/* ── Right Content: Forms Stack ── */}
        <div className={styles.formsStack}>
          {/* Card 1: Personal Info */}
          <section className={styles.formCard}>
            <div className={styles.formCardHeader}>
              <h3 className={styles.formCardTitle}>Personal Information</h3>
              <p className={styles.formCardDesc}>
                Update your display name visible across CourtHub.
              </p>
            </div>

            <form onSubmit={handleUpdateName} className={styles.formGrid}>
              <div className={styles.inputGroup}>
                <label className={styles.inputLabel} htmlFor="profile-name">
                  Full Name
                </label>
                <input
                  id="profile-name"
                  type="text"
                  className={styles.inputField}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your full name"
                  required
                />
              </div>

              <div className={styles.inputGroup}>
                <label className={styles.inputLabel} htmlFor="profile-email">
                  Email Address
                </label>
                <input
                  id="profile-email"
                  type="email"
                  className={styles.inputField}
                  value={profile?.email ?? ''}
                  disabled
                />
                <span className={styles.inputHint}>
                  Email address is linked to your account and cannot be changed.
                </span>
              </div>

              <button
                type="submit"
                className={styles.submitBtn}
                disabled={updatingName || name === profile?.name}
              >
                {updatingName ? 'Saving Changes...' : 'Save Changes'}
              </button>
            </form>
          </section>

          {/* Card 2: Security & Password */}
          <section className={styles.formCard}>
            <div className={styles.formCardHeader}>
              <h3 className={styles.formCardTitle}>Security & Password</h3>
              <p className={styles.formCardDesc}>
                Ensure your account is using a long, random password to stay secure.
              </p>
            </div>

            <form onSubmit={handleChangePassword} className={styles.formGrid}>
              <div className={styles.inputGroup}>
                <label className={styles.inputLabel} htmlFor="current-password">
                  Current Password
                </label>
                <input
                  id="current-password"
                  type="password"
                  className={styles.inputField}
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                />
              </div>

              <div className={styles.inputGroup}>
                <label className={styles.inputLabel} htmlFor="new-password">
                  New Password
                </label>
                <input
                  id="new-password"
                  type="password"
                  className={styles.inputField}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="••••••••"
                  minLength={8}
                  required
                />
                <span className={styles.inputHint}>
                  Must be at least 8 characters long.
                </span>
              </div>

              <div className={styles.inputGroup}>
                <label className={styles.inputLabel} htmlFor="confirm-password">
                  Confirm New Password
                </label>
                <input
                  id="confirm-password"
                  type="password"
                  className={styles.inputField}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="••••••••"
                  minLength={8}
                  required
                />
              </div>

              <button
                type="submit"
                className={styles.submitBtn}
                disabled={updatingPassword}
              >
                {updatingPassword ? 'Updating Password...' : 'Update Password'}
              </button>
            </form>
          </section>
        </div>
      </div>
    </div>
  );
}
