'use client';
import { useEffect, useState, useCallback } from 'react';
import DashboardSidebar from '@/components/DashboardSidebar';
import DashboardTopbar from '@/components/DashboardTopbar';
import { createClient } from '@/lib/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';
import {
  Users,
  Search,
  Filter,
  CheckSquare,
  Square,
  UserCheck,
  UserX,
  Shield,
  Leaf,
  RefreshCw,
  ChevronDown,
  MoreVertical,
  Mail,
  Clock,
  Activity,
  AlertCircle,
  Loader2,
  X,
} from 'lucide-react';

interface FarmerUser {
  id: string;
  email: string;
  full_name: string;
  role: 'farmer' | 'admin';
  is_active: boolean;
  created_at: string;
  updated_at: string;
  region: string;
  phone: string;
  last_activity: string | null;
  analysis_count: number;
}

type FilterStatus = 'all' | 'active' | 'inactive';
type FilterRole = 'all' | 'farmer' | 'admin';
type BulkRole = 'farmer' | 'admin';

interface ConfirmModal {
  type: 'deactivate' | 'reactivate' | 'role_change' | 'bulk_deactivate' | 'bulk_reactivate' | 'bulk_role';
  user?: FarmerUser;
  newRole?: 'farmer' | 'admin';
  bulkRole?: BulkRole;
  count?: number;
}

function AnimatedModal({ children, onClose }: { children: React.ReactNode; onClose: () => void }) {
  const [exiting, setExiting] = useState(false);

  const handleClose = () => {
    setExiting(true);
    setTimeout(onClose, 180);
  };

  return (
    <div
      className={`fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4 ${exiting ? 'animate-[backdropFadeOut_0.18s_ease-in_forwards]' : 'animate-[backdropFadeIn_0.2s_ease-out_forwards]'}`}
      onClick={handleClose}
    >
      <div
        className={`bg-white rounded-2xl shadow-2xl w-full max-w-md relative ${exiting ? 'animate-[modalSlideOut_0.18s_ease-in_forwards]' : 'animate-[modalSlideIn_0.25s_cubic-bezier(0.34,1.56,0.64,1)_forwards]'}`}
        onClick={(e) => e.stopPropagation()}
      >
        {children}
      </div>
    </div>
  );
}

export default function AdminUserManagementPage() {
  const { user } = useAuth();
  const supabase = createClient();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [users, setUsers] = useState<FarmerUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState<FilterStatus>('all');
  const [filterRole, setFilterRole] = useState<FilterRole>('all');
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [bulkLoading, setBulkLoading] = useState(false);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [showBulkRoleDropdown, setShowBulkRoleDropdown] = useState(false);
  const [confirmModal, setConfirmModal] = useState<ConfirmModal | null>(null);

  const fetchUsers = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const { data: profiles, error } = await supabase
        .from('user_profiles')
        .select('id, email, full_name, role, is_active, created_at, updated_at, region, phone')
        .order('created_at', { ascending: false });

      if (error) throw error;

      const { data: analysisData } = await supabase
        .from('crop_analysis_records')
        .select('user_id, created_at')
        .order('created_at', { ascending: false });

      const lastActivityMap: Record<string, string> = {};
      const countMap: Record<string, number> = {};
      (analysisData || []).forEach((rec) => {
        if (!lastActivityMap[rec.user_id]) {
          lastActivityMap[rec.user_id] = rec.created_at;
        }
        countMap[rec.user_id] = (countMap[rec.user_id] || 0) + 1;
      });

      const enriched: FarmerUser[] = (profiles || []).map((p) => ({
        ...p,
        last_activity: lastActivityMap[p.id] || null,
        analysis_count: countMap[p.id] || 0,
      }));

      setUsers(enriched);
    } catch (err: any) {
      toast.error('Failed to load users: ' + (err?.message || 'Unknown error'));
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  useEffect(() => {
    const handler = () => {
      setOpenMenuId(null);
      setShowBulkRoleDropdown(false);
    };
    document.addEventListener('click', handler);
    return () => document.removeEventListener('click', handler);
  }, []);

  const filteredUsers = users.filter((u) => {
    const matchesSearch =
      u.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.full_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.region?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus =
      filterStatus === 'all' ||
      (filterStatus === 'active' && u.is_active) ||
      (filterStatus === 'inactive' && !u.is_active);
    const matchesRole = filterRole === 'all' || u.role === filterRole;
    return matchesSearch && matchesStatus && matchesRole;
  });

  const allSelected =
    filteredUsers.length > 0 && filteredUsers.every((u) => selectedIds.has(u.id));
  const someSelected = filteredUsers.some((u) => selectedIds.has(u.id));

  const toggleSelectAll = () => {
    if (allSelected) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(filteredUsers.map((u) => u.id)));
    }
  };

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleToggleActive = async (targetUser: FarmerUser) => {
    setConfirmModal(null);
    setActionLoading(targetUser.id);
    try {
      const { error } = await supabase
        .from('user_profiles')
        .update({ is_active: !targetUser.is_active, updated_at: new Date().toISOString() })
        .eq('id', targetUser.id);
      if (error) throw error;

      await supabase.from('admin_audit_logs').insert({
        admin_id: user?.id,
        admin_email: user?.email ?? '',
        action: targetUser.is_active ? 'user_deactivated' : 'user_reactivated',
        affected_user_ids: [targetUser.id],
        affected_user_emails: [targetUser.email],
        details: {
          user_name: targetUser.full_name,
          previous_status: targetUser.is_active,
          new_status: !targetUser.is_active,
        },
      });

      toast.success(
        targetUser.is_active
          ? `${targetUser.full_name || targetUser.email} deactivated`
          : `${targetUser.full_name || targetUser.email} reactivated`,
        {
          description: targetUser.is_active
            ? 'User access has been revoked. Audit log recorded.' :'User access has been restored. Audit log recorded.',
          duration: 4000,
        }
      );
      setUsers((prev) =>
        prev.map((u) =>
          u.id === targetUser.id ? { ...u, is_active: !targetUser.is_active } : u
        )
      );
    } catch (err: any) {
      toast.error('Action failed: ' + (err?.message || 'Unknown error'));
    } finally {
      setActionLoading(null);
      setOpenMenuId(null);
    }
  };

  const handleChangeRole = async (targetUser: FarmerUser, newRole: 'farmer' | 'admin') => {
    if (targetUser.role === newRole) return;
    setConfirmModal(null);
    setActionLoading(targetUser.id);
    try {
      const { error } = await supabase
        .from('user_profiles')
        .update({ role: newRole, updated_at: new Date().toISOString() })
        .eq('id', targetUser.id);
      if (error) throw error;

      await supabase.from('admin_audit_logs').insert({
        admin_id: user?.id,
        admin_email: user?.email ?? '',
        action: 'role_changed',
        affected_user_ids: [targetUser.id],
        affected_user_emails: [targetUser.email],
        details: {
          user_name: targetUser.full_name,
          previous_role: targetUser.role,
          new_role: newRole,
        },
      });

      toast.success(`${targetUser.full_name || targetUser.email} role changed to ${newRole}`, {
        description: `Role updated from ${targetUser.role} → ${newRole}. Audit log recorded.`,
        duration: 4000,
      });
      setUsers((prev) =>
        prev.map((u) => (u.id === targetUser.id ? { ...u, role: newRole } : u))
      );
    } catch (err: any) {
      toast.error('Role update failed: ' + (err?.message || 'Unknown error'));
    } finally {
      setActionLoading(null);
      setOpenMenuId(null);
    }
  };

  const handleBulkRoleUpdate = async (newRole: BulkRole) => {
    if (selectedIds.size === 0) return;
    setConfirmModal(null);
    setBulkLoading(true);
    setShowBulkRoleDropdown(false);
    try {
      const ids = Array.from(selectedIds);
      const { error } = await supabase
        .from('user_profiles')
        .update({ role: newRole, updated_at: new Date().toISOString() })
        .in('id', ids);
      if (error) throw error;

      const affectedEmails = users
        .filter((u) => selectedIds.has(u.id))
        .map((u) => u.email);
      await supabase.from('admin_audit_logs').insert({
        admin_id: user?.id,
        admin_email: user?.email ?? '',
        action: 'bulk_role_update',
        affected_user_ids: ids,
        affected_user_emails: affectedEmails,
        details: {
          new_role: newRole,
          count: ids.length,
        },
      });

      toast.success(`${ids.length} user(s) updated to role: ${newRole}`, {
        description: `Bulk role change to "${newRole}" applied. Audit log recorded.`,
        duration: 4000,
      });
      setUsers((prev) =>
        prev.map((u) => (selectedIds.has(u.id) ? { ...u, role: newRole } : u))
      );
      setSelectedIds(new Set());
    } catch (err: any) {
      toast.error('Bulk role update failed: ' + (err?.message || 'Unknown error'));
    } finally {
      setBulkLoading(false);
    }
  };

  const handleBulkDeactivate = async () => {
    if (selectedIds.size === 0) return;
    setConfirmModal(null);
    setBulkLoading(true);
    try {
      const ids = Array.from(selectedIds);
      const { error } = await supabase
        .from('user_profiles')
        .update({ is_active: false, updated_at: new Date().toISOString() })
        .in('id', ids);
      if (error) throw error;

      const affectedEmails = users
        .filter((u) => selectedIds.has(u.id))
        .map((u) => u.email);
      await supabase.from('admin_audit_logs').insert({
        admin_id: user?.id,
        admin_email: user?.email ?? '',
        action: 'bulk_deactivate',
        affected_user_ids: ids,
        affected_user_emails: affectedEmails,
        details: { count: ids.length },
      });

      toast.success(`${ids.length} user(s) deactivated`, {
        description: 'Selected users can no longer log in. Audit log recorded.',
        duration: 4000,
      });
      setUsers((prev) =>
        prev.map((u) => (selectedIds.has(u.id) ? { ...u, is_active: false } : u))
      );
      setSelectedIds(new Set());
    } catch (err: any) {
      toast.error('Bulk deactivate failed: ' + (err?.message || 'Unknown error'));
    } finally {
      setBulkLoading(false);
    }
  };

  const handleBulkReactivate = async () => {
    if (selectedIds.size === 0) return;
    setConfirmModal(null);
    setBulkLoading(true);
    try {
      const ids = Array.from(selectedIds);
      const { error } = await supabase
        .from('user_profiles')
        .update({ is_active: true, updated_at: new Date().toISOString() })
        .in('id', ids);
      if (error) throw error;

      const affectedEmails = users
        .filter((u) => selectedIds.has(u.id))
        .map((u) => u.email);
      await supabase.from('admin_audit_logs').insert({
        admin_id: user?.id,
        admin_email: user?.email ?? '',
        action: 'bulk_reactivate',
        affected_user_ids: ids,
        affected_user_emails: affectedEmails,
        details: { count: ids.length },
      });

      toast.success(`${ids.length} user(s) reactivated`, {
        description: 'Selected users can now log in again. Audit log recorded.',
        duration: 4000,
      });
      setUsers((prev) =>
        prev.map((u) => (selectedIds.has(u.id) ? { ...u, is_active: true } : u))
      );
      setSelectedIds(new Set());
    } catch (err: any) {
      toast.error('Bulk reactivate failed: ' + (err?.message || 'Unknown error'));
    } finally {
      setBulkLoading(false);
    }
  };

  const formatDate = (dateStr: string | null) => {
    if (!dateStr) return 'Never';
    const date = new Date(dateStr);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);
    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
  };

  const stats = {
    total: users.length,
    active: users.filter((u) => u.is_active).length,
    inactive: users.filter((u) => !u.is_active).length,
    farmers: users.filter((u) => u.role === 'farmer').length,
    admins: users.filter((u) => u.role === 'admin').length,
  };

  /* ── Confirmation Modal Content ── */
  const renderModalContent = () => {
    if (!confirmModal) return null;
    const { type, user: targetUser, newRole, bulkRole, count } = confirmModal;

    if (type === 'deactivate' && targetUser) {
      return (
        <>
          <div className="flex items-center gap-3 p-5 border-b border-gray-100">
            <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center shrink-0">
              <UserX size={18} className="text-red-600" />
            </div>
            <div>
              <h3 className="font-bold text-gray-800 text-base">Deactivate User</h3>
              <p className="text-xs text-gray-500 mt-0.5">This will revoke their access immediately</p>
            </div>
            <button onClick={() => setConfirmModal(null)} className="ml-auto text-gray-400 hover:text-gray-600 transition-colors">
              <X size={18} />
            </button>
          </div>
          <div className="p-5">
            <p className="text-sm text-gray-700">
              Are you sure you want to deactivate{' '}
              <span className="font-semibold text-gray-900">{targetUser.full_name || targetUser.email}</span>?
              They will no longer be able to log in.
            </p>
          </div>
          <div className="flex gap-2 p-5 pt-0 justify-end">
            <button onClick={() => setConfirmModal(null)} className="px-4 py-2 text-sm font-semibold text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-xl transition-colors">
              Cancel
            </button>
            <button
              onClick={() => handleToggleActive(targetUser)}
              disabled={!!actionLoading}
              className="px-4 py-2 text-sm font-semibold text-white bg-red-600 hover:bg-red-700 rounded-xl transition-colors flex items-center gap-1.5 disabled:opacity-60"
            >
              {actionLoading ? <Loader2 size={14} className="animate-spin" /> : <UserX size={14} />}
              Deactivate
            </button>
          </div>
        </>
      );
    }

    if (type === 'reactivate' && targetUser) {
      return (
        <>
          <div className="flex items-center gap-3 p-5 border-b border-gray-100">
            <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center shrink-0">
              <UserCheck size={18} className="text-green-600" />
            </div>
            <div>
              <h3 className="font-bold text-gray-800 text-base">Reactivate User</h3>
              <p className="text-xs text-gray-500 mt-0.5">Restore their access to the platform</p>
            </div>
            <button onClick={() => setConfirmModal(null)} className="ml-auto text-gray-400 hover:text-gray-600 transition-colors">
              <X size={18} />
            </button>
          </div>
          <div className="p-5">
            <p className="text-sm text-gray-700">
              Reactivate{' '}
              <span className="font-semibold text-gray-900">{targetUser.full_name || targetUser.email}</span>?
              They will regain full platform access.
            </p>
          </div>
          <div className="flex gap-2 p-5 pt-0 justify-end">
            <button onClick={() => setConfirmModal(null)} className="px-4 py-2 text-sm font-semibold text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-xl transition-colors">
              Cancel
            </button>
            <button
              onClick={() => handleToggleActive(targetUser)}
              disabled={!!actionLoading}
              className="px-4 py-2 text-sm font-semibold text-white bg-green-600 hover:bg-green-700 rounded-xl transition-colors flex items-center gap-1.5 disabled:opacity-60"
            >
              {actionLoading ? <Loader2 size={14} className="animate-spin" /> : <UserCheck size={14} />}
              Reactivate
            </button>
          </div>
        </>
      );
    }

    if (type === 'role_change' && targetUser && newRole) {
      return (
        <>
          <div className="flex items-center gap-3 p-5 border-b border-gray-100">
            <div className="w-10 h-10 rounded-full bg-amber-100 flex items-center justify-center shrink-0">
              <Shield size={18} className="text-amber-600" />
            </div>
            <div>
              <h3 className="font-bold text-gray-800 text-base">Change Role</h3>
              <p className="text-xs text-gray-500 mt-0.5">Update user permissions</p>
            </div>
            <button onClick={() => setConfirmModal(null)} className="ml-auto text-gray-400 hover:text-gray-600 transition-colors">
              <X size={18} />
            </button>
          </div>
          <div className="p-5">
            <p className="text-sm text-gray-700">
              Change{' '}
              <span className="font-semibold text-gray-900">{targetUser.full_name || targetUser.email}</span>'s
              role from{' '}
              <span className={`font-semibold ${targetUser.role === 'admin' ? 'text-amber-600' : 'text-green-600'}`}>
                {targetUser.role}
              </span>{' '}
              to{' '}
              <span className={`font-semibold ${newRole === 'admin' ? 'text-amber-600' : 'text-green-600'}`}>
                {newRole}
              </span>?
            </p>
          </div>
          <div className="flex gap-2 p-5 pt-0 justify-end">
            <button onClick={() => setConfirmModal(null)} className="px-4 py-2 text-sm font-semibold text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-xl transition-colors">
              Cancel
            </button>
            <button
              onClick={() => handleChangeRole(targetUser, newRole)}
              disabled={!!actionLoading}
              className="px-4 py-2 text-sm font-semibold text-white bg-amber-500 hover:bg-amber-600 rounded-xl transition-colors flex items-center gap-1.5 disabled:opacity-60"
            >
              {actionLoading ? <Loader2 size={14} className="animate-spin" /> : <Shield size={14} />}
              Confirm Change
            </button>
          </div>
        </>
      );
    }

    if (type === 'bulk_deactivate') {
      return (
        <>
          <div className="flex items-center gap-3 p-5 border-b border-gray-100">
            <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center shrink-0">
              <UserX size={18} className="text-red-600" />
            </div>
            <div>
              <h3 className="font-bold text-gray-800 text-base">Bulk Deactivate</h3>
              <p className="text-xs text-gray-500 mt-0.5">Deactivate multiple users at once</p>
            </div>
            <button onClick={() => setConfirmModal(null)} className="ml-auto text-gray-400 hover:text-gray-600 transition-colors">
              <X size={18} />
            </button>
          </div>
          <div className="p-5">
            <p className="text-sm text-gray-700">
              Deactivate{' '}
              <span className="font-semibold text-gray-900">{count} selected user{count !== 1 ? 's' : ''}</span>?
              They will lose platform access immediately.
            </p>
          </div>
          <div className="flex gap-2 p-5 pt-0 justify-end">
            <button onClick={() => setConfirmModal(null)} className="px-4 py-2 text-sm font-semibold text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-xl transition-colors">
              Cancel
            </button>
            <button
              onClick={handleBulkDeactivate}
              disabled={bulkLoading}
              className="px-4 py-2 text-sm font-semibold text-white bg-red-600 hover:bg-red-700 rounded-xl transition-colors flex items-center gap-1.5 disabled:opacity-60"
            >
              {bulkLoading ? <Loader2 size={14} className="animate-spin" /> : <UserX size={14} />}
              Deactivate All
            </button>
          </div>
        </>
      );
    }

    if (type === 'bulk_reactivate') {
      return (
        <>
          <div className="flex items-center gap-3 p-5 border-b border-gray-100">
            <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center shrink-0">
              <UserCheck size={18} className="text-green-600" />
            </div>
            <div>
              <h3 className="font-bold text-gray-800 text-base">Bulk Reactivate</h3>
              <p className="text-xs text-gray-500 mt-0.5">Restore access for multiple users</p>
            </div>
            <button onClick={() => setConfirmModal(null)} className="ml-auto text-gray-400 hover:text-gray-600 transition-colors">
              <X size={18} />
            </button>
          </div>
          <div className="p-5">
            <p className="text-sm text-gray-700">
              Reactivate{' '}
              <span className="font-semibold text-gray-900">{count} selected user{count !== 1 ? 's' : ''}</span>?
              They will regain full platform access.
            </p>
          </div>
          <div className="flex gap-2 p-5 pt-0 justify-end">
            <button onClick={() => setConfirmModal(null)} className="px-4 py-2 text-sm font-semibold text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-xl transition-colors">
              Cancel
            </button>
            <button
              onClick={handleBulkReactivate}
              disabled={bulkLoading}
              className="px-4 py-2 text-sm font-semibold text-white bg-green-600 hover:bg-green-700 rounded-xl transition-colors flex items-center gap-1.5 disabled:opacity-60"
            >
              {bulkLoading ? <Loader2 size={14} className="animate-spin" /> : <UserCheck size={14} />}
              Activate All
            </button>
          </div>
        </>
      );
    }

    if (type === 'bulk_role' && bulkRole) {
      return (
        <>
          <div className="flex items-center gap-3 p-5 border-b border-gray-100">
            <div className="w-10 h-10 rounded-full bg-amber-100 flex items-center justify-center shrink-0">
              <Shield size={18} className="text-amber-600" />
            </div>
            <div>
              <h3 className="font-bold text-gray-800 text-base">Bulk Role Change</h3>
              <p className="text-xs text-gray-500 mt-0.5">Update roles for multiple users</p>
            </div>
            <button onClick={() => setConfirmModal(null)} className="ml-auto text-gray-400 hover:text-gray-600 transition-colors">
              <X size={18} />
            </button>
          </div>
          <div className="p-5">
            <p className="text-sm text-gray-700">
              Set{' '}
              <span className="font-semibold text-gray-900">{count} selected user{count !== 1 ? 's' : ''}</span>{' '}
              to role{' '}
              <span className={`font-semibold ${bulkRole === 'admin' ? 'text-amber-600' : 'text-green-600'}`}>
                {bulkRole}
              </span>?
            </p>
          </div>
          <div className="flex gap-2 p-5 pt-0 justify-end">
            <button onClick={() => setConfirmModal(null)} className="px-4 py-2 text-sm font-semibold text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-xl transition-colors">
              Cancel
            </button>
            <button
              onClick={() => handleBulkRoleUpdate(bulkRole)}
              disabled={bulkLoading}
              className="px-4 py-2 text-sm font-semibold text-white bg-amber-500 hover:bg-amber-600 rounded-xl transition-colors flex items-center gap-1.5 disabled:opacity-60"
            >
              {bulkLoading ? <Loader2 size={14} className="animate-spin" /> : <Shield size={14} />}
              Confirm
            </button>
          </div>
        </>
      );
    }

    return null;
  };

  return (
    <div className="flex min-h-screen bg-green-50">
      <DashboardSidebar role="admin" mobileOpen={mobileMenuOpen} setMobileOpen={setMobileMenuOpen} />
      <div className="flex-1 flex flex-col min-w-0">
        <DashboardTopbar
          title="User Management"
          subtitle="Manage farmers and admin accounts"
          role="admin"
          mobileMenuOpen={mobileMenuOpen}
          setMobileMenuOpen={setMobileMenuOpen}
        />
        <main className="flex-1 p-4 sm:p-6 lg:p-8 space-y-6">

          {/* Stats Row */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            {[
              { label: 'Total Users', value: stats.total, icon: Users, color: 'text-gray-700', bg: 'bg-white' },
              { label: 'Active', value: stats.active, icon: UserCheck, color: 'text-green-700', bg: 'bg-green-50' },
              { label: 'Inactive', value: stats.inactive, icon: UserX, color: 'text-red-600', bg: 'bg-red-50' },
              { label: 'Farmers', value: stats.farmers, icon: Leaf, color: 'text-emerald-700', bg: 'bg-emerald-50' },
              { label: 'Admins', value: stats.admins, icon: Shield, color: 'text-amber-700', bg: 'bg-amber-50' },
            ].map((s, i) => (
              <div key={i} className={`${s.bg} border border-gray-200 rounded-2xl p-4 flex items-center gap-3`}>
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center bg-white border border-gray-100`}>
                  <s.icon size={16} className={s.color} />
                </div>
                <div>
                  <p className={`text-xl font-bold tabular-nums ${s.color}`}>{s.value}</p>
                  <p className="text-xs text-gray-500">{s.label}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Filters & Search */}
          <div className="bg-white border border-gray-200 rounded-2xl p-4 flex flex-col sm:flex-row gap-3 items-start sm:items-center">
            <div className="relative flex-1 w-full">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Search by name, email, or region..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-300 bg-gray-50"
              />
            </div>
            <div className="flex gap-2 flex-wrap">
              <div className="flex items-center gap-1.5 bg-gray-50 border border-gray-200 rounded-xl px-3 py-2">
                <Filter size={13} className="text-gray-400" />
                <select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value as FilterStatus)}
                  className="text-sm bg-transparent focus:outline-none text-gray-700 cursor-pointer"
                >
                  <option value="all">All Status</option>
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
              </div>
              <div className="flex items-center gap-1.5 bg-gray-50 border border-gray-200 rounded-xl px-3 py-2">
                <Shield size={13} className="text-gray-400" />
                <select
                  value={filterRole}
                  onChange={(e) => setFilterRole(e.target.value as FilterRole)}
                  className="text-sm bg-transparent focus:outline-none text-gray-700 cursor-pointer"
                >
                  <option value="all">All Roles</option>
                  <option value="farmer">Farmers</option>
                  <option value="admin">Admins</option>
                </select>
              </div>
              <button
                onClick={fetchUsers}
                className="flex items-center gap-1.5 bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-sm text-gray-600 hover:bg-green-50 hover:border-green-200 transition-colors"
              >
                <RefreshCw size={13} />
                Refresh
              </button>
            </div>
          </div>

          {/* Bulk Actions Bar */}
          {someSelected && (
            <div className="bg-green-700 text-white rounded-2xl px-5 py-3 flex flex-wrap items-center gap-3 animate-[bulkBarSlideIn_0.3s_cubic-bezier(0.34,1.4,0.64,1)_forwards]">
              <span className="text-sm font-semibold">{selectedIds.size} selected</span>
              <div className="flex gap-2 flex-wrap ml-auto">
                <button
                  onClick={() => setConfirmModal({ type: 'bulk_reactivate', count: selectedIds.size })}
                  disabled={bulkLoading}
                  className="flex items-center gap-1.5 bg-white/20 hover:bg-white/30 text-white text-xs font-semibold px-3 py-2 rounded-lg transition-colors disabled:opacity-50"
                >
                  <UserCheck size={13} /> Activate All
                </button>
                <button
                  onClick={() => setConfirmModal({ type: 'bulk_deactivate', count: selectedIds.size })}
                  disabled={bulkLoading}
                  className="flex items-center gap-1.5 bg-white/20 hover:bg-white/30 text-white text-xs font-semibold px-3 py-2 rounded-lg transition-colors disabled:opacity-50"
                >
                  <UserX size={13} /> Deactivate All
                </button>
                <div className="relative" onClick={(e) => e.stopPropagation()}>
                  <button
                    onClick={() => setShowBulkRoleDropdown((v) => !v)}
                    disabled={bulkLoading}
                    className="flex items-center gap-1.5 bg-white/20 hover:bg-white/30 text-white text-xs font-semibold px-3 py-2 rounded-lg transition-colors disabled:opacity-50"
                  >
                    <Shield size={13} /> Set Role <ChevronDown size={12} />
                  </button>
                  {showBulkRoleDropdown && (
                    <div className="absolute right-0 top-full mt-1 bg-white border border-gray-200 rounded-xl shadow-lg z-20 min-w-[130px] overflow-hidden animate-[dropdownSlideIn_0.18s_cubic-bezier(0.34,1.4,0.64,1)_forwards] origin-top-right">
                      <button
                        onClick={() => {
                          setShowBulkRoleDropdown(false);
                          setConfirmModal({ type: 'bulk_role', bulkRole: 'farmer', count: selectedIds.size });
                        }}
                        className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-gray-700 hover:bg-green-50 transition-colors"
                      >
                        <Leaf size={13} className="text-green-600" /> Farmer
                      </button>
                      <button
                        onClick={() => {
                          setShowBulkRoleDropdown(false);
                          setConfirmModal({ type: 'bulk_role', bulkRole: 'admin', count: selectedIds.size });
                        }}
                        className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-gray-700 hover:bg-amber-50 transition-colors"
                      >
                        <Shield size={13} className="text-amber-600" /> Admin
                      </button>
                    </div>
                  )}
                </div>
                {bulkLoading && <Loader2 size={16} className="animate-spin text-white" />}
              </div>
            </div>
          )}

          {/* Table */}
          <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden">
            <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Users size={16} className="text-green-600" />
                <h2 className="text-sm font-bold text-gray-800">
                  User List
                  <span className="ml-2 text-xs font-normal text-gray-400">
                    ({filteredUsers.length} of {users.length})
                  </span>
                </h2>
              </div>
            </div>

            {loading ? (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-gray-50 border-b border-gray-100">
                      <th className="px-4 py-3 w-10" />
                      {['User', 'Email', 'Role', 'Status', 'Last Activity', 'Analyses', 'Actions'].map((col, i) => (
                        <th key={i} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                          {col}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {[1, 2, 3, 4, 5, 6].map(i => (
                      <tr key={i}>
                        <td className="px-4 py-3"><div className="skeleton-shimmer w-4 h-4 rounded" /></td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            <div className="skeleton-shimmer w-8 h-8 rounded-full shrink-0" />
                            <div className="space-y-1.5">
                              <div className="skeleton-shimmer h-3.5 rounded w-28" />
                              <div className="skeleton-shimmer h-3 rounded w-20" />
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3 hidden sm:table-cell"><div className="skeleton-shimmer h-3 rounded w-36" /></td>
                        <td className="px-4 py-3"><div className="skeleton-shimmer h-5 rounded-full w-16" /></td>
                        <td className="px-4 py-3"><div className="skeleton-shimmer h-5 rounded-full w-14" /></td>
                        <td className="px-4 py-3 hidden md:table-cell"><div className="skeleton-shimmer h-3 rounded w-16" /></td>
                        <td className="px-4 py-3 hidden lg:table-cell"><div className="skeleton-shimmer h-3 rounded w-8" /></td>
                        <td className="px-4 py-3"><div className="skeleton-shimmer h-7 rounded-lg w-7 ml-auto" /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : filteredUsers.length === 0 ? (
              <div className="p-12 flex flex-col items-center gap-3 text-center">
                <AlertCircle size={32} className="text-gray-300" />
                <p className="text-sm font-semibold text-gray-500">No users found</p>
                <p className="text-xs text-gray-400">Try adjusting your search or filters</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-gray-50 border-b border-gray-100">
                      <th className="px-4 py-3 text-left w-10">
                        <button
                          onClick={toggleSelectAll}
                          className="text-gray-400 hover:text-green-600 transition-colors"
                          aria-label="Select all"
                        >
                          {allSelected ? (
                            <CheckSquare size={16} className="text-green-600" />
                          ) : (
                            <Square size={16} />
                          )}
                        </button>
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">User</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider hidden sm:table-cell">Email</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Role</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Status</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider hidden md:table-cell">Last Activity</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider hidden lg:table-cell">Analyses</th>
                      <th className="px-4 py-3 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {filteredUsers.map((u) => {
                      const isSelected = selectedIds.has(u.id);
                      const isLoading = actionLoading === u.id;
                      const initials = u.full_name?.charAt(0)?.toUpperCase() || u.email?.charAt(0)?.toUpperCase() || '?';
                      return (
                        <tr
                          key={u.id}
                          className={`hover:bg-gray-50 transition-colors ${isSelected ? 'bg-green-50/50' : ''}`}
                        >
                          <td className="px-4 py-3">
                            <button
                              onClick={() => toggleSelect(u.id)}
                              className="text-gray-400 hover:text-green-600 transition-colors"
                              aria-label={`Select ${u.full_name}`}
                            >
                              {isSelected ? (
                                <CheckSquare size={16} className="text-green-600" />
                              ) : (
                                <Square size={16} />
                              )}
                            </button>
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-3">
                              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0 ${u.role === 'admin' ? 'bg-amber-500' : 'bg-green-600'}`}>
                                {initials}
                              </div>
                              <div className="min-w-0">
                                <p className="font-semibold text-gray-800 truncate max-w-[140px]">
                                  {u.full_name || 'Unknown'}
                                </p>
                                <p className="text-xs text-gray-400 truncate max-w-[140px] sm:hidden">
                                  {u.email}
                                </p>
                                {u.region && (
                                  <p className="text-xs text-gray-400 truncate max-w-[140px]">{u.region}</p>
                                )}
                              </div>
                            </div>
                          </td>
                          <td className="px-4 py-3 hidden sm:table-cell">
                            <div className="flex items-center gap-1.5 text-gray-600">
                              <Mail size={12} className="text-gray-400 shrink-0" />
                              <span className="truncate max-w-[180px] text-xs">{u.email}</span>
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            <span className={`inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full ${
                              u.role === 'admin' ? 'bg-amber-100 text-amber-700' : 'bg-green-100 text-green-700'
                            }`}>
                              {u.role === 'admin' ? <Shield size={10} /> : <Leaf size={10} />}
                              {u.role === 'admin' ? 'Admin' : 'Farmer'}
                            </span>
                          </td>
                          <td className="px-4 py-3">
                            <span className={`inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full ${
                              u.is_active ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-600'
                            }`}>
                              <span className={`w-1.5 h-1.5 rounded-full ${u.is_active ? 'bg-emerald-500' : 'bg-red-400'}`} />
                              {u.is_active ? 'Active' : 'Inactive'}
                            </span>
                          </td>
                          <td className="px-4 py-3 hidden md:table-cell">
                            <div className="flex items-center gap-1.5 text-gray-500">
                              <Clock size={12} className="text-gray-400 shrink-0" />
                              <span className="text-xs">{formatDate(u.last_activity)}</span>
                            </div>
                          </td>
                          <td className="px-4 py-3 hidden lg:table-cell">
                            <div className="flex items-center gap-1.5 text-gray-500">
                              <Activity size={12} className="text-gray-400 shrink-0" />
                              <span className="text-xs font-semibold tabular-nums">{u.analysis_count}</span>
                            </div>
                          </td>
                          <td className="px-4 py-3 text-right">
                            <div className="relative flex justify-end" onClick={(e) => e.stopPropagation()}>
                              {isLoading ? (
                                <Loader2 size={16} className="animate-spin text-green-500" />
                              ) : (
                                <button
                                  onClick={() => setOpenMenuId(openMenuId === u.id ? null : u.id)}
                                  className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-100 transition-colors text-gray-500"
                                  aria-label="Actions"
                                >
                                  <MoreVertical size={15} />
                                </button>
                              )}
                              {openMenuId === u.id && (
                                <div className="absolute right-0 top-full mt-1 bg-white border border-gray-200 rounded-xl shadow-lg z-20 min-w-[170px] overflow-hidden animate-[dropdownSlideIn_0.18s_cubic-bezier(0.34,1.4,0.64,1)_forwards] origin-top-right">
                                  <button
                                    onClick={() => {
                                      setOpenMenuId(null);
                                      setConfirmModal({
                                        type: u.is_active ? 'deactivate' : 'reactivate',
                                        user: u,
                                      });
                                    }}
                                    className={`w-full flex items-center gap-2 px-4 py-2.5 text-sm transition-colors ${
                                      u.is_active ? 'text-red-600 hover:bg-red-50' : 'text-green-700 hover:bg-green-50'
                                    }`}
                                  >
                                    {u.is_active ? (
                                      <><UserX size={13} /> Deactivate</>
                                    ) : (
                                      <><UserCheck size={13} /> Reactivate</>
                                    )}
                                  </button>
                                  <div className="border-t border-gray-100" />
                                  <button
                                    onClick={() => {
                                      setOpenMenuId(null);
                                      setConfirmModal({
                                        type: 'role_change',
                                        user: u,
                                        newRole: u.role === 'farmer' ? 'admin' : 'farmer',
                                      });
                                    }}
                                    className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-gray-700 hover:bg-amber-50 transition-colors"
                                  >
                                    {u.role === 'farmer' ? (
                                      <><Shield size={13} className="text-amber-600" /> Make Admin</>
                                    ) : (
                                      <><Leaf size={13} className="text-green-600" /> Make Farmer</>
                                    )}
                                  </button>
                                </div>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </main>
      </div>

      {/* Animated Confirmation Modal */}
      {confirmModal && (
        <AnimatedModal onClose={() => setConfirmModal(null)}>
          {renderModalContent()}
        </AnimatedModal>
      )}
    </div>
  );
}
