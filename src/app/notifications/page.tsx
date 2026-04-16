'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import DashboardSidebar from '@/components/DashboardSidebar';
import DashboardTopbar from '@/components/DashboardTopbar';
import { useAuth } from '@/contexts/AuthContext';
import { createClient } from '@/lib/supabase/client';
import { toast } from 'sonner';
import { Bell, BellOff, CheckCheck, Trash2, Filter, Calendar, ChevronDown, Leaf, Eye, X, RefreshCw, Archive, MapPin, TrendingUp, Stethoscope, ShieldAlert, BarChart2,  } from 'lucide-react';

interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  diseaseType: string;
  cropType: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  analysisId: string | null;
  isRead: boolean;
  isDismissed: boolean;
  isArchived: boolean;
  notificationType: 'analysis' | 'reminder' | 'alert';
  region: string;
  confidenceScore: number | null;
  treatmentOutcome: string | null;
  createdAt: string;
}

const severityConfig: Record<string, { label: string; color: string; bg: string; border: string }> = {
  low: { label: 'কম', color: 'text-green-700', bg: 'bg-green-100', border: 'border-green-200' },
  medium: { label: 'মাঝারি', color: 'text-amber-700', bg: 'bg-amber-100', border: 'border-amber-200' },
  high: { label: 'বেশি', color: 'text-orange-700', bg: 'bg-orange-100', border: 'border-orange-200' },
  critical: { label: 'সংকট', color: 'text-red-700', bg: 'bg-red-100', border: 'border-red-200' },
};

const typeConfig: Record<string, { label: string; icon: React.ReactNode; color: string; bg: string }> = {
  analysis: { label: 'বিশ্লেষণ', icon: <BarChart2 size={14} />, color: 'text-blue-600', bg: 'bg-blue-50' },
  reminder: { label: 'চিকিৎসা', icon: <Stethoscope size={14} />, color: 'text-purple-600', bg: 'bg-purple-50' },
  alert: { label: 'প্রাদুর্ভাব', icon: <ShieldAlert size={14} />, color: 'text-red-600', bg: 'bg-red-50' },
};

const cropNameBn: Record<string, string> = {
  rice: 'ধান', potato: 'আলু', tomato: 'টমেটো', wheat: 'গম', onion: 'পেঁয়াজ', chili: 'মরিচ',
};

const cropEmoji: Record<string, string> = {
  rice: '🌾', potato: '🥔', tomato: '🍅', wheat: '🌿', onion: '🧅', chili: '🌶️',
};

function formatTimestamp(dateStr: string): string {
  const date = new Date(dateStr);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return 'এইমাত্র';
  if (diffMins < 60) return `${diffMins} মিনিট আগে`;
  if (diffHours < 24) return `${diffHours} ঘণ্টা আগে`;
  if (diffDays === 1) return 'গতকাল';
  if (diffDays < 7) return `${diffDays} দিন আগে`;
  return date.toLocaleDateString('bn-BD', { day: 'numeric', month: 'short', year: 'numeric' });
}

function NotificationSkeleton() {
  return (
    <div className="bg-white rounded-2xl border border-green-100 p-4 animate-pulse">
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-xl bg-gray-200 shrink-0" />
        <div className="flex-1 space-y-2">
          <div className="h-4 bg-gray-200 rounded w-3/4" />
          <div className="h-3 bg-gray-200 rounded w-full" />
          <div className="h-3 bg-gray-200 rounded w-1/2" />
        </div>
      </div>
    </div>
  );
}

type ViewMode = 'active' | 'archived';

export default function NotificationsPage() {
  const router = useRouter();
  const { user, profile } = useAuth();
  const supabase = createClient();
  const role = (profile?.role as 'farmer' | 'admin') || 'farmer';

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<ViewMode>('active');
  const [filterType, setFilterType] = useState<'all' | 'analysis' | 'reminder' | 'alert'>('all');
  const [filterDate, setFilterDate] = useState<'all' | 'today' | 'week' | 'month'>('all');
  const [filterRead, setFilterRead] = useState<'all' | 'unread' | 'read'>('all');
  const [showFilters, setShowFilters] = useState(false);

  const fetchNotifications = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const query = supabase
        .from('notifications')
        .select('*')
        .eq('user_id', user.id)
        .eq('is_dismissed', false)
        .order('created_at', { ascending: false });

      if (viewMode === 'archived') {
        query.eq('is_archived', true);
      } else {
        query.eq('is_archived', false);
      }

      const { data, error } = await query;

      if (error) {
        toast.error('বিজ্ঞপ্তি লোড করতে সমস্যা হয়েছে।');
        return;
      }

      setNotifications(
        (data || []).map((n) => ({
          id: n.id,
          userId: n.user_id,
          title: n.title,
          message: n.message,
          diseaseType: n.disease_type,
          cropType: n.crop_type,
          severity: n.severity,
          analysisId: n.analysis_id,
          isRead: n.is_read,
          isDismissed: n.is_dismissed,
          isArchived: n.is_archived ?? false,
          notificationType: n.notification_type,
          region: n.region ?? '',
          confidenceScore: n.confidence_score ?? null,
          treatmentOutcome: n.treatment_outcome ?? null,
          createdAt: n.created_at,
        }))
      );
    } finally {
      setLoading(false);
    }
  }, [user, viewMode]);

  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  // Realtime subscription
  useEffect(() => {
    if (!user) return;
    const channel = supabase
      .channel('notifications-realtime')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'notifications', filter: `user_id=eq.${user.id}` }, () => {
        fetchNotifications();
      })
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [user, fetchNotifications]);

  const handleMarkRead = async (id: string) => {
    const { error } = await supabase
      .from('notifications')
      .update({ is_read: true })
      .eq('id', id);
    if (!error) {
      setNotifications((prev) => prev.map((n) => n.id === id ? { ...n, isRead: true } : n));
      toast.success('পড়া হিসেবে চিহ্নিত করা হয়েছে।');
    }
  };

  const handleDismiss = async (id: string) => {
    const { error } = await supabase
      .from('notifications')
      .update({ is_dismissed: true })
      .eq('id', id);
    if (!error) {
      setNotifications((prev) => prev.filter((n) => n.id !== id));
      toast.success('বিজ্ঞপ্তি মুছে ফেলা হয়েছে।');
    }
  };

  const handleArchive = async (id: string) => {
    const { error } = await supabase
      .from('notifications')
      .update({ is_archived: true, is_read: true })
      .eq('id', id);
    if (!error) {
      setNotifications((prev) => prev.filter((n) => n.id !== id));
      toast.success('বিজ্ঞপ্তি আর্কাইভ করা হয়েছে।');
    }
  };

  const handleUnarchive = async (id: string) => {
    const { error } = await supabase
      .from('notifications')
      .update({ is_archived: false })
      .eq('id', id);
    if (!error) {
      setNotifications((prev) => prev.filter((n) => n.id !== id));
      toast.success('বিজ্ঞপ্তি পুনরুদ্ধার করা হয়েছে।');
    }
  };

  const handleMarkAllRead = async () => {
    const unreadIds = notifications.filter((n) => !n.isRead).map((n) => n.id);
    if (unreadIds.length === 0) { toast.info('সব বিজ্ঞপ্তি ইতিমধ্যে পড়া হয়েছে।'); return; }
    const { error } = await supabase
      .from('notifications')
      .update({ is_read: true })
      .in('id', unreadIds);
    if (!error) {
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      toast.success(`${unreadIds.length}টি বিজ্ঞপ্তি পড়া হিসেবে চিহ্নিত করা হয়েছে।`);
    }
  };

  const handleArchiveAll = async () => {
    const activeIds = notifications.filter((n) => !n.isArchived).map((n) => n.id);
    if (activeIds.length === 0) return;
    const { error } = await supabase
      .from('notifications')
      .update({ is_archived: true, is_read: true })
      .in('id', activeIds);
    if (!error) {
      setNotifications([]);
      toast.success('সব বিজ্ঞপ্তি আর্কাইভ করা হয়েছে।');
    }
  };

  const handleDismissAll = async () => {
    const { error } = await supabase
      .from('notifications')
      .update({ is_dismissed: true })
      .eq('user_id', user?.id)
      .eq('is_dismissed', false);
    if (!error) {
      setNotifications([]);
      toast.success('সব বিজ্ঞপ্তি মুছে ফেলা হয়েছে।');
    }
  };

  const handleViewAnalysis = (analysisId: string | null) => {
    if (analysisId) {
      router.push('/crop-analysis-page');
    } else {
      toast.info('এই বিজ্ঞপ্তির জন্য কোনো বিশ্লেষণ নেই।');
    }
  };

  // Apply filters
  const filtered = notifications.filter((n) => {
    if (filterType !== 'all' && n.notificationType !== filterType) return false;
    if (filterRead === 'unread' && n.isRead) return false;
    if (filterRead === 'read' && !n.isRead) return false;
    if (filterDate !== 'all') {
      const date = new Date(n.createdAt);
      const now = new Date();
      if (filterDate === 'today') return date.toDateString() === now.toDateString();
      if (filterDate === 'week') return (now.getTime() - date.getTime()) <= 7 * 86400000;
      if (filterDate === 'month') return (now.getTime() - date.getTime()) <= 30 * 86400000;
    }
    return true;
  });

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  // Summary counts for tabs
  const outbreakCount = notifications.filter((n) => n.notificationType === 'alert' && !n.isRead).length;
  const analysisCount = notifications.filter((n) => n.notificationType === 'analysis' && !n.isRead).length;
  const treatmentCount = notifications.filter((n) => n.notificationType === 'reminder' && !n.isRead).length;

  return (
    <div className="flex min-h-screen bg-gray-50">
      <DashboardSidebar role={role} mobileOpen={mobileMenuOpen} setMobileOpen={setMobileMenuOpen} />
      <div className="flex-1 flex flex-col min-w-0">
        <DashboardTopbar
          title="বিজ্ঞপ্তি"
          subtitle="রোগ প্রাদুর্ভাব, বিশ্লেষণ ও চিকিৎসা আপডেট"
          role={role}
          mobileMenuOpen={mobileMenuOpen}
          setMobileMenuOpen={setMobileMenuOpen}
        />

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-4xl mx-auto w-full">

          {/* Summary cards */}
          <div className="grid grid-cols-3 gap-3 mb-6">
            <button
              onClick={() => { setFilterType('alert'); setViewMode('active'); }}
              className={`rounded-2xl border p-3 text-left transition-all hover:shadow-md ${filterType === 'alert' ? 'border-red-300 bg-red-50' : 'bg-white border-green-100'}`}
            >
              <div className="flex items-center gap-2 mb-1">
                <ShieldAlert size={16} className="text-red-500 shrink-0" />
                <span className="text-xs font-semibold text-gray-600 truncate">প্রাদুর্ভাব</span>
              </div>
              <p className="text-2xl font-bold text-red-600">{outbreakCount}</p>
              <p className="text-xs text-gray-400">অপঠিত সতর্কতা</p>
            </button>
            <button
              onClick={() => { setFilterType('analysis'); setViewMode('active'); }}
              className={`rounded-2xl border p-3 text-left transition-all hover:shadow-md ${filterType === 'analysis' ? 'border-blue-300 bg-blue-50' : 'bg-white border-green-100'}`}
            >
              <div className="flex items-center gap-2 mb-1">
                <TrendingUp size={16} className="text-blue-500 shrink-0" />
                <span className="text-xs font-semibold text-gray-600 truncate">বিশ্লেষণ</span>
              </div>
              <p className="text-2xl font-bold text-blue-600">{analysisCount}</p>
              <p className="text-xs text-gray-400">নতুন ফলাফল</p>
            </button>
            <button
              onClick={() => { setFilterType('reminder'); setViewMode('active'); }}
              className={`rounded-2xl border p-3 text-left transition-all hover:shadow-md ${filterType === 'reminder' ? 'border-purple-300 bg-purple-50' : 'bg-white border-green-100'}`}
            >
              <div className="flex items-center gap-2 mb-1">
                <Stethoscope size={16} className="text-purple-500 shrink-0" />
                <span className="text-xs font-semibold text-gray-600 truncate">চিকিৎসা</span>
              </div>
              <p className="text-2xl font-bold text-purple-600">{treatmentCount}</p>
              <p className="text-xs text-gray-400">আপডেট</p>
            </button>
          </div>

          {/* Header row */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
            <div className="flex items-center gap-3">
              {/* View mode tabs */}
              <div className="flex items-center bg-white border border-green-100 rounded-xl p-1 gap-1">
                <button
                  onClick={() => setViewMode('active')}
                  className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors flex items-center gap-1.5 ${
                    viewMode === 'active' ? 'bg-green-600 text-white' : 'text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  <Bell size={13} />
                  সক্রিয়
                  {unreadCount > 0 && viewMode !== 'active' && (
                    <span className="w-4 h-4 rounded-full bg-red-500 text-white text-xs flex items-center justify-center">{unreadCount}</span>
                  )}
                </button>
                <button
                  onClick={() => setViewMode('archived')}
                  className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors flex items-center gap-1.5 ${
                    viewMode === 'archived' ? 'bg-green-600 text-white' : 'text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  <Archive size={13} />
                  আর্কাইভ
                </button>
              </div>
              {unreadCount > 0 && viewMode === 'active' && (
                <span className="text-xs text-green-600 font-medium">{unreadCount}টি অপঠিত</span>
              )}
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              <button
                onClick={() => fetchNotifications()}
                className="min-h-[36px] px-3 flex items-center gap-1.5 text-sm text-gray-600 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors"
              >
                <RefreshCw size={13} />
                রিফ্রেশ
              </button>
              {viewMode === 'active' && (
                <>
                  <button
                    onClick={handleMarkAllRead}
                    className="min-h-[36px] px-3 flex items-center gap-1.5 text-sm text-green-700 bg-green-50 border border-green-200 rounded-xl hover:bg-green-100 transition-colors"
                  >
                    <CheckCheck size={13} />
                    সব পড়া
                  </button>
                  <button
                    onClick={handleArchiveAll}
                    className="min-h-[36px] px-3 flex items-center gap-1.5 text-sm text-blue-700 bg-blue-50 border border-blue-200 rounded-xl hover:bg-blue-100 transition-colors"
                  >
                    <Archive size={13} />
                    সব আর্কাইভ
                  </button>
                  <button
                    onClick={handleDismissAll}
                    className="min-h-[36px] px-3 flex items-center gap-1.5 text-sm text-red-600 bg-red-50 border border-red-200 rounded-xl hover:bg-red-100 transition-colors"
                  >
                    <Trash2 size={13} />
                    সব মুছুন
                  </button>
                </>
              )}
            </div>
          </div>

          {/* Filter bar */}
          <div className="bg-white rounded-2xl border border-green-100 p-4 mb-5 shadow-sm">
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center gap-2 text-sm font-semibold text-gray-700 w-full sm:w-auto"
            >
              <Filter size={15} className="text-green-600" />
              ফিল্টার করুন
              <ChevronDown size={14} className={`transition-transform ${showFilters ? 'rotate-180' : ''}`} />
              {filterType !== 'all' && (
                <span className="ml-1 px-2 py-0.5 rounded-full bg-green-100 text-green-700 text-xs font-medium">সক্রিয়</span>
              )}
            </button>

            {showFilters && (
              <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-4">
                {/* Type filter */}
                <div>
                  <label className="block text-xs font-semibold text-gray-500 mb-1.5 uppercase tracking-wide">ধরন</label>
                  <div className="flex flex-wrap gap-1.5">
                    {(['all', 'alert', 'analysis', 'reminder'] as const).map((t) => (
                      <button
                        key={t}
                        onClick={() => setFilterType(t)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                          filterType === t ? 'bg-green-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                        }`}
                      >
                        {t === 'all' ? 'সব' : typeConfig[t]?.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Date filter */}
                <div>
                  <label className="block text-xs font-semibold text-gray-500 mb-1.5 uppercase tracking-wide flex items-center gap-1">
                    <Calendar size={11} /> তারিখ
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {(['all', 'today', 'week', 'month'] as const).map((d) => (
                      <button
                        key={d}
                        onClick={() => setFilterDate(d)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                          filterDate === d ? 'bg-green-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                        }`}
                      >
                        {d === 'all' ? 'সব' : d === 'today' ? 'আজ' : d === 'week' ? 'এই সপ্তাহ' : 'এই মাস'}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Read status filter */}
                <div>
                  <label className="block text-xs font-semibold text-gray-500 mb-1.5 uppercase tracking-wide">অবস্থা</label>
                  <div className="flex flex-wrap gap-1.5">
                    {(['all', 'unread', 'read'] as const).map((r) => (
                      <button
                        key={r}
                        onClick={() => setFilterRead(r)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                          filterRead === r ? 'bg-green-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                        }`}
                      >
                        {r === 'all' ? 'সব' : r === 'unread' ? 'অপঠিত' : 'পঠিত'}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Results count */}
          {!loading && (
            <p className="text-xs text-gray-400 mb-3 px-1">
              {filtered.length}টি বিজ্ঞপ্তি পাওয়া গেছে
              {viewMode === 'archived' && ' (আর্কাইভ)'}
            </p>
          )}

          {/* Notification list */}
          <div className="space-y-3">
            {loading ? (
              Array.from({ length: 4 }).map((_, i) => <NotificationSkeleton key={i} />)
            ) : filtered.length === 0 ? (
              <div className="bg-white rounded-2xl border border-green-100 p-12 text-center shadow-sm">
                <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-4">
                  {viewMode === 'archived' ? <Archive size={28} className="text-gray-400" /> : <BellOff size={28} className="text-gray-400" />}
                </div>
                <p className="text-gray-500 font-medium">
                  {viewMode === 'archived' ? 'কোনো আর্কাইভ বিজ্ঞপ্তি নেই' : 'কোনো বিজ্ঞপ্তি নেই'}
                </p>
                <p className="text-sm text-gray-400 mt-1">
                  {viewMode === 'archived' ? 'আর্কাইভ করা বিজ্ঞপ্তি এখানে দেখাবে' : 'ফিল্টার পরিবর্তন করুন বা নতুন বিশ্লেষণ করুন'}
                </p>
              </div>
            ) : (
              filtered.map((notif) => {
                const sev = severityConfig[notif.severity] || severityConfig.low;
                const typ = typeConfig[notif.notificationType] || typeConfig.analysis;
                const emoji = cropEmoji[notif.cropType] || '🌱';
                const cropBn = cropNameBn[notif.cropType] || notif.cropType;

                return (
                  <div
                    key={notif.id}
                    className={`bg-white rounded-2xl border transition-all shadow-sm ${
                      !notif.isRead && viewMode === 'active'
                        ? `${sev.border} shadow-sm`
                        : 'border-green-100'
                    } ${notif.isArchived ? 'opacity-80' : ''}`}
                  >
                    <div className="p-4">
                      <div className="flex items-start gap-3">
                        {/* Icon */}
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-lg shrink-0 ${sev.bg}`}>
                          {emoji}
                        </div>

                        {/* Content */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2 flex-wrap">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="text-sm font-semibold text-gray-900">{notif.title}</span>
                              {!notif.isRead && viewMode === 'active' && (
                                <span className="w-2 h-2 rounded-full bg-green-500 shrink-0" />
                              )}
                            </div>
                            <span className="text-xs text-gray-400 shrink-0">{formatTimestamp(notif.createdAt)}</span>
                          </div>

                          <p className="text-sm text-gray-600 mt-0.5 leading-snug">{notif.message}</p>

                          {/* Tags row */}
                          <div className="flex items-center gap-2 mt-2 flex-wrap">
                            {/* Type badge */}
                            <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-xs font-medium ${typ.bg} ${typ.color}`}>
                              {typ.icon}
                              {typ.label}
                            </span>

                            {/* Severity */}
                            <span className={`inline-flex items-center px-2 py-0.5 rounded-lg text-xs font-semibold ${sev.bg} ${sev.color}`}>
                              {sev.label}
                            </span>

                            {/* Crop */}
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-green-50 text-xs text-green-700 font-medium">
                              <Leaf size={10} />
                              {cropBn}
                            </span>

                            {/* Region */}
                            {notif.region && (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-gray-100 text-xs text-gray-600 font-medium">
                                <MapPin size={10} />
                                {notif.region}
                              </span>
                            )}

                            {/* Confidence score */}
                            {notif.confidenceScore !== null && (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-blue-50 text-xs text-blue-700 font-medium">
                                <TrendingUp size={10} />
                                {notif.confidenceScore}% নিশ্চিত
                              </span>
                            )}

                            {/* Treatment outcome */}
                            {notif.treatmentOutcome && (
                              <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-xs font-medium ${
                                notif.treatmentOutcome === 'সফল' ? 'bg-green-50 text-green-700' : 'bg-orange-50 text-orange-700'
                              }`}>
                                <Stethoscope size={10} />
                                চিকিৎসা: {notif.treatmentOutcome}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Action buttons */}
                      <div className="flex items-center gap-2 mt-3 pt-3 border-t border-gray-50 flex-wrap">
                        {notif.analysisId && (
                          <button
                            onClick={() => handleViewAnalysis(notif.analysisId)}
                            className="min-h-[36px] px-3 flex items-center gap-1.5 text-xs font-medium text-green-700 bg-green-50 rounded-lg hover:bg-green-100 transition-colors"
                          >
                            <Eye size={12} />
                            বিশ্লেষণ দেখুন
                          </button>
                        )}
                        {!notif.isRead && viewMode === 'active' && (
                          <button
                            onClick={() => handleMarkRead(notif.id)}
                            className="min-h-[36px] px-3 flex items-center gap-1.5 text-xs font-medium text-blue-700 bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors"
                          >
                            <CheckCheck size={12} />
                            পড়া চিহ্নিত
                          </button>
                        )}

                        <div className="ml-auto flex items-center gap-2">
                          {viewMode === 'active' ? (
                            <>
                              <button
                                onClick={() => handleArchive(notif.id)}
                                className="min-h-[36px] px-3 flex items-center gap-1.5 text-xs font-medium text-indigo-600 bg-indigo-50 rounded-lg hover:bg-indigo-100 transition-colors"
                              >
                                <Archive size={12} />
                                আর্কাইভ
                              </button>
                              <button
                                onClick={() => handleDismiss(notif.id)}
                                className="min-h-[36px] px-3 flex items-center gap-1.5 text-xs font-medium text-red-600 bg-red-50 rounded-lg hover:bg-red-100 transition-colors"
                              >
                                <X size={12} />
                                মুছুন
                              </button>
                            </>
                          ) : (
                            <button
                              onClick={() => handleUnarchive(notif.id)}
                              className="min-h-[36px] px-3 flex items-center gap-1.5 text-xs font-medium text-green-700 bg-green-50 rounded-lg hover:bg-green-100 transition-colors"
                            >
                              <Bell size={12} />
                              পুনরুদ্ধার
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
