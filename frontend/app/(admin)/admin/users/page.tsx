// ================================================================
// CourtHub — Admin Users Management Page
// View all users, filter by role, delete with confirmation
// ================================================================

'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { useRequireRole } from '@/hooks/useRequireRole';
import { adminApi, usersApi } from '@/lib/api';
import { Role } from '@/types';
import type { User } from '@/types';
import { Spinner } from '@/components/ui';
import { useToast } from '@/components/ui/Toast';
import styles from '@/components/admin/admin.module.css';

type RoleFilter = 'ALL' | 'ADMIN' | 'VENUE_OWNER' | 'CUSTOMER';

const ROLE_TABS: { key: RoleFilter; label: string }[] = [
  { key: 'ALL',         label: 'All Users' },
  { key: 'ADMIN',       label: 'Admins' },
  { key: 'VENUE_OWNER', label: 'Venue Owners' },
  { key: 'CUSTOMER',    label: 'Customers' },
];

function roleBadge(role: string) {
  if (role === 'ADMIN')       return styles.badgeAdmin;
  if (role === 'VENUE_OWNER') return styles.badgeOwner;
  return styles.badgeCustomer;
}

function roleLabel(role: string) {
  if (role === 'VENUE_OWNER') return 'Owner';
  return role.charAt(0) + role.slice(1).toLowerCase();
}

export default function AdminUsersPage() {
  const { isLoading: authLoading } = useRequireRole([Role.ADMIN]);
  const { toast } = useToast();

  const [users, setUsers]       = useState<(User & { _count?: { bookings: number } })[]>([]);
  const [loading, setLoading]   = useState(true);
  const [error, setError]       = useState<string | null>(null);
  const [filter, setFilter]     = useState<RoleFilter>('ALL');
  const [search, setSearch]     = useState('');
  const [deleting, setDeleting] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [confirmId, setConfirmId] = useState<string | null>(null);

  const fetchUsers = useCallback(async () => {
    try {
      setLoading(true);
      const { data } = await adminApi.getUsers();
      setUsers(data as (User & { _count?: { bookings: number } })[]);
    } catch {
      setError('Failed to load users');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!authLoading) fetchUsers();
  }, [authLoading, fetchUsers]);

  const filtered = useMemo(() => {
    return users.filter((u) => {
      const matchRole = filter === 'ALL' || u.role === filter;
      const q = search.toLowerCase();
      const matchSearch = !q ||
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q);
      return matchRole && matchSearch;
    });
  }, [users, filter, search]);

  const handleRoleChange = async (userId: string, newRole: string) => {
    try {
      setUpdatingId(userId);
      await usersApi.updateRole(userId, newRole);
      setUsers((prev) =>
        prev.map((u) => (u.id === userId ? { ...u, role: newRole as Role } : u))
      );
      toast('success', 'Role Updated', `User role changed to ${roleLabel(newRole)}.`);
    } catch {
      toast('error', 'Update Failed', 'Failed to update user role.');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleDelete = async (id: string) => {
    const userToDelete = users.find((u) => u.id === id);
    try {
      setDeleting(id);
      await adminApi.deleteUser(id);
      setUsers((prev) => prev.filter((u) => u.id !== id));
      setConfirmId(null);
      toast('success', 'User Deleted', `${userToDelete?.name ?? 'User'} has been removed.`);
    } catch {
      toast('error', 'Delete Failed', 'Failed to delete user.');
    } finally {
      setDeleting(null);
    }
  };

  const confirmUser = users.find((u) => u.id === confirmId);

  if (authLoading || loading) {
    return (
      <div className={styles.loadingWrap}>
        <Spinner size="lg" />
        <span>Loading users…</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className={styles.emptyState}>
        <span className={styles.emptyIcon}>⚠️</span>
        <p className={styles.emptyTitle}>{error}</p>
        <button onClick={fetchUsers} className={styles.btnCancel}>Retry</button>
      </div>
    );
  }

  return (
    <>
      {/* ── Page Header ─────────────────────────────────────────── */}
      <div className={styles.pageHeader}>
        <h1 className={styles.pageTitle}>User Management</h1>
        <p className={styles.pageSubtitle}>
          {users.length} registered accounts · manage roles and remove users
        </p>
      </div>

      {/* ── Filter Tabs ──────────────────────────────────────────── */}
      <div className={styles.filterTabs}>
        {ROLE_TABS.map(({ key, label }) => (
          <button
            key={key}
            id={`user-filter-${key.toLowerCase()}`}
            className={`${styles.filterTab} ${filter === key ? styles.filterTabActive : ''}`}
            onClick={() => setFilter(key)}
          >
            {label}
          </button>
        ))}
      </div>

      {/* ── Search ───────────────────────────────────────────────── */}
      <div className={styles.searchBar}>
        <input
          id="user-search"
          type="text"
          className={styles.searchInput}
          placeholder="Search by name or email…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <span style={{ color: 'var(--color-text-muted)', fontSize: '0.85rem' }}>
          {filtered.length} result{filtered.length !== 1 ? 's' : ''}
        </span>
      </div>

      {/* ── Table ────────────────────────────────────────────────── */}
      {filtered.length === 0 ? (
        <div className={styles.emptyState}>
          <span className={styles.emptyIcon}>👤</span>
          <p className={styles.emptyTitle}>No users found</p>
          <p className={styles.emptyText}>Try adjusting the filter or search term</p>
        </div>
      ) : (
        <div className={styles.tableWrapper}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>User</th>
                <th>Role</th>
                <th>Bookings</th>
                <th>Joined</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((user) => (
                <tr key={user.id}>
                  <td>
                    <div className={styles.cellStack}>
                      <span className={styles.cellPrimary}>{user.name}</span>
                      <span className={styles.cellMuted}>{user.email}</span>
                    </div>
                  </td>
                  <td>
                    <select
                      className={`${styles.roleSelect} ${roleBadge(user.role)}`}
                      value={user.role}
                      onChange={(e) => handleRoleChange(user.id, e.target.value)}
                      disabled={updatingId === user.id}
                      aria-label="Change user role"
                    >
                      <option value="CUSTOMER">Customer</option>
                      <option value="VENUE_OWNER">Venue Owner</option>
                      <option value="ADMIN">Admin</option>
                    </select>
                  </td>
                  <td className={styles.cellPrimary}>
                    {(user as User & { _count?: { bookings: number } })._count?.bookings ?? 0}
                  </td>
                  <td className={styles.cellMuted}>
                    {new Date(user.createdAt).toLocaleDateString('en-US', {
                      year: 'numeric', month: 'short', day: 'numeric',
                    })}
                  </td>
                  <td>
                    <div className={styles.actionGroup}>
                      <button
                        id={`delete-user-${user.id}`}
                        className={styles.btnIconDanger}
                        title="Delete user"
                        disabled={deleting === user.id || user.role === 'ADMIN'}
                        onClick={() => setConfirmId(user.id)}
                      >
                        🗑
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* ── Delete Confirm Modal ─────────────────────────────────── */}
      {confirmId && confirmUser && (
        <div className={styles.confirmOverlay} onClick={() => setConfirmId(null)}>
          <div className={styles.confirmModal} onClick={(e) => e.stopPropagation()}>
            <span className={styles.confirmIcon}>🗑️</span>
            <h2 className={styles.confirmTitle}>Delete User?</h2>
            <p className={styles.confirmText}>
              This will permanently delete <strong>{confirmUser.name}</strong> ({confirmUser.email}).
              All their bookings will also be removed. This cannot be undone.
            </p>
            <div className={styles.confirmActions}>
              <button
                className={styles.btnCancel}
                onClick={() => setConfirmId(null)}
                disabled={!!deleting}
              >
                Cancel
              </button>
              <button
                className={styles.btnDanger}
                onClick={() => handleDelete(confirmId)}
                disabled={!!deleting}
              >
                {deleting === confirmId ? <Spinner size="sm" /> : '🗑'} Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
