'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Bell, Search, Menu, X, ChevronDown, LogOut, Loader2, CheckCheck } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import BottomSheet from '@/components/ui/BottomSheet';
import PageLoader from '@/components/PageLoader';
import { toast } from 'sonner';

interface DashboardTopbarProps {
  title: string;
  subtitle?: string;
  role?: 'farmer' | 'admin';
  mobileMenuOpen?: boolean;
  setMobileMenuOpen?: (open: boolean) => void;
  onMenuClick?: () => void;
}

export default function DashboardTopbar({ title, subtitle, role = 'farmer', mobileMenuOpen = false, setMobileMenuOpen, onMenuClick }: DashboardTopbarProps) {
  const router = useRouter();
  const { user, profile, signOut } = useAuth();
  const [notifOpen, setNotifOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [showLoader, setShowLoader] = useState(false);
  const [readIds, setReadIds] = useState<number[]>([]);

  const notifications = [
    { id: 1, text: 'Rice Blast detected in your paddy field', time: '5 min ago', type: 'alert' },
    { id: 2, text: 'Treatment reminder: Apply fungicide today', time: '2 hrs ago', type: 'reminder' },
    { id: 3, text: 'Analysis completed successfully', time: 'Yesterday', type: 'success' },
  ];

  const isUnread = (id: number) => !readIds.includes(id);
  const unreadCount = notifications.filter((n) => isUnread(n.id)).length;

  const handleMarkAllRead = () => {
    setReadIds(notifications.map((n) => n.id));
    toast.success('সব বিজ্ঞপ্তি পড়া হিসেবে চিহ্নিত করা হয়েছে।');
  };

  const handleViewAll = () => {
    setNotifOpen(false);
    router.push('/notifications');
    toast.info('বিজ্ঞপ্তি ইতিহাস খোলা হচ্ছে...');
  };

  const handleNotifClick = (id: number) => {
    setReadIds((prev) => [...prev, id]);
  };

  const handleSignOut = async () => {
    setSigningOut(true);
    setShowLoader(true);
    try {
      await signOut();
      toast.success('সফলভাবে লগআউট হয়েছে।');
      router.push('/login');
      router.refresh();
    } catch {
      toast.error('লগআউট ব্যর্থ হয়েছে।');
      setShowLoader(false);
    } finally {
      setSigningOut(false);
    }
  };

  const handleMenuClick = () => {
    if (onMenuClick) {
      onMenuClick();
    } else {
      setMobileMenuOpen?.(!mobileMenuOpen);
    }
  };

  const displayName = profile?.full_name || user?.user_metadata?.full_name || (role === 'admin' ? 'Admin' : 'Farmer');
  const displayEmail = profile?.email || user?.email || '';
  const initials = displayName?.charAt(0)?.toUpperCase() || (role === 'admin' ? 'A' : 'F');

  const NotificationList = () => (
    <div className="divide-y divide-green-50">
      <div className="flex items-center justify-between px-5 py-3 border-b border-green-50">
        <span className="text-sm font-semibold text-gray-800">Notifications</span>
        <div className="flex items-center gap-1">
          <button
            onClick={handleMarkAllRead}
            className="min-h-[40px] min-w-[80px] flex items-center justify-center gap-1.5 text-xs text-green-600 font-medium hover:underline"
          >
            <CheckCheck size={13} />
            Mark all read
          </button>
          <button
            onClick={() => setNotifOpen(false)}
            className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg hover:bg-gray-100 transition-colors ml-1"
            aria-label="Close notifications"
          >
            <X size={16} className="text-gray-500" />
          </button>
        </div>
      </div>
      {notifications.map((n) => (
        <div
          key={n.id}
          onClick={() => handleNotifClick(n.id)}
          className={`px-5 py-4 hover:bg-green-50 transition-colors cursor-pointer ${isUnread(n.id) ? 'bg-green-50/50' : ''}`}
        >
          <div className="flex items-start gap-3">
            <div className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${isUnread(n.id) ? 'bg-green-500' : 'bg-gray-300'}`} />
            <div className="flex-1 min-w-0">
              <p className="text-sm text-gray-700 leading-snug">{n.text}</p>
              <p className="text-xs text-gray-400 mt-0.5">{n.time}</p>
            </div>
          </div>
        </div>
      ))}
      <div className="px-5 py-4 text-center">
        <button
          onClick={handleViewAll}
          className="min-h-[48px] w-full flex items-center justify-center text-sm text-green-600 font-medium hover:underline"
        >
          View all notifications
        </button>
      </div>
    </div>
  );

  return (
    <>
      {showLoader && <PageLoader message="লগআউট হচ্ছে" />}
      <header className="bg-white border-b border-green-100 px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between sticky top-0 z-40 shadow-sm">
      {/* Left: mobile menu + title */}
      <div className="flex items-center gap-4">
        <button
          className="lg:hidden min-w-[48px] min-h-[48px] flex items-center justify-center rounded-lg hover:bg-green-50 transition-all duration-200 hover:scale-110 active:scale-90"
          onClick={handleMenuClick}
          aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
        >
          {mobileMenuOpen ? <X size={20} className="text-gray-600 transition-transform duration-200 rotate-0" /> : <Menu size={20} className="text-gray-600" />}
        </button>
        <div className="fade-in">
          <h1 className="text-base font-bold text-gray-900 leading-tight">{title}</h1>
          {subtitle && <p className="text-xs text-gray-400 leading-tight">{subtitle}</p>}
        </div>
      </div>

      {/* Right: search, notifs, profile */}
      <div className="flex items-center gap-2">
        {/* Search */}
        <div className="hidden sm:flex items-center gap-2 bg-green-50 border border-green-100 rounded-xl px-3 py-2 w-48 lg:w-64 transition-all duration-200 focus-within:border-green-300 focus-within:shadow-sm focus-within:bg-white">
          <Search size={15} className="text-gray-400 shrink-0 transition-colors duration-200" />
          <input
            type="text"
            placeholder="Search crops, diseases..."
            className="bg-transparent text-sm text-gray-700 placeholder:text-gray-400 outline-none w-full"
            onKeyDown={(e) => {
              if (e.key === 'Enter' && (e.target as HTMLInputElement).value.trim()) {
                router.push('/crop-analysis-page');
              }
            }}
          />
        </div>

        {/* Notifications */}
        <div className="relative">
          <button
            onClick={() => setNotifOpen(!notifOpen)}
            className="relative min-w-[48px] min-h-[48px] flex items-center justify-center rounded-xl hover:bg-green-50 transition-all duration-200 hover:scale-110 active:scale-90"
            aria-label="Notifications"
          >
            <Bell size={18} className="text-gray-600 transition-transform duration-200 hover:rotate-12" />
            {unreadCount > 0 && (
              <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full animate-pulse" />
            )}
          </button>

          {/* Desktop dropdown */}
          {notifOpen && (
            <div className="hidden sm:block absolute right-0 top-full mt-2 w-80 bg-white rounded-2xl border border-green-100 shadow-xl z-50 scale-in overflow-hidden">
              <NotificationList />
            </div>
          )}
        </div>

        {/* Profile + Logout */}
        <div className="flex items-center gap-2 pl-2 border-l border-green-100">
          <div
            className="flex items-center gap-2 cursor-pointer group transition-all duration-200 hover:opacity-80 active:scale-95"
            onClick={() => router.push('/settings')}
            title="প্রোফাইল সেটিংস"
          >
            <div className="w-8 h-8 rounded-full bg-green-600 flex items-center justify-center text-white text-sm font-bold transition-all duration-200 group-hover:ring-2 group-hover:ring-green-300 group-hover:ring-offset-1">
              {initials}
            </div>
            <div className="hidden sm:block">
              <p className="text-xs font-semibold text-gray-800 leading-tight truncate max-w-[100px]">
                {displayName}
              </p>
              <p className="text-xs text-gray-400 leading-tight capitalize">{profile?.role || role}</p>
            </div>
            <ChevronDown size={14} className="text-gray-400 hidden sm:block group-hover:text-gray-600 transition-all duration-200 group-hover:translate-y-0.5" />
          </div>
          <button
            onClick={handleSignOut}
            disabled={signingOut}
            className="min-w-[48px] min-h-[48px] flex items-center justify-center rounded-xl hover:bg-red-50 transition-all duration-200 hover:scale-110 active:scale-90 group"
            title="লগআউট"
            aria-label="লগআউট"
          >
            {signingOut ? (
              <Loader2 size={16} className="animate-spin text-gray-400" />
            ) : (
              <LogOut size={16} className="text-gray-400 group-hover:text-red-500 transition-all duration-200 group-hover:translate-x-0.5" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile bottom sheet for notifications */}
      <BottomSheet
        open={notifOpen && typeof window !== 'undefined' && window.innerWidth < 640}
        onClose={() => setNotifOpen(false)}
        title="Notifications"
      >
        <NotificationList />
      </BottomSheet>
    </header>
    </>
  );
}