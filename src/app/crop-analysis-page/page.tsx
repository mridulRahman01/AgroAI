'use client';
import { useState } from 'react';
import DashboardSidebar from '@/components/DashboardSidebar';
import DashboardTopbar from '@/components/DashboardTopbar';
import CropAnalysisMain from './components/CropAnalysisMain';
import PageTransition from '@/components/PageTransition';
import { useAuth } from '@/contexts/AuthContext';
import { WifiOff } from 'lucide-react';
import { useEffect } from 'react';

export default function CropAnalysisPage() {
  const { profile } = useAuth();
  const role = (profile?.role as 'farmer' | 'admin') || 'farmer';
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isOffline, setIsOffline] = useState(false);

  useEffect(() => {
    const update = () => setIsOffline(!navigator.onLine);
    update();
    window.addEventListener('online', update);
    window.addEventListener('offline', update);
    return () => {
      window.removeEventListener('online', update);
      window.removeEventListener('offline', update);
    };
  }, []);

  return (
    <PageTransition className="flex min-h-screen bg-green-50">
      <DashboardSidebar role={role} mobileOpen={mobileMenuOpen} setMobileOpen={setMobileMenuOpen} />
      <div className="flex-1 flex flex-col min-w-0">
        <DashboardTopbar
          title="ফসল বিশ্লেষণ"
          subtitle="AI দিয়ে ফসলের রোগ শনাক্ত করুন"
          role={role}
          mobileMenuOpen={mobileMenuOpen}
          setMobileMenuOpen={setMobileMenuOpen}
        />

        {/* Offline banner */}
        {isOffline && (
          <div className="mx-3 mt-3 sm:mx-6 sm:mt-4 flex items-center gap-3 bg-amber-50 border border-amber-200 rounded-2xl px-4 py-3">
            <WifiOff size={18} className="text-amber-600 shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-amber-800">অফলাইন মোড</p>
              <p className="text-xs text-amber-600">ইন্টারনেট সংযোগ নেই। পূর্বের বিশ্লেষণ ফলাফল দেখতে ইতিহাস ট্যাব ব্যবহার করুন।</p>
            </div>
          </div>
        )}

        <main className="flex-1 p-3 sm:p-6 lg:p-8">
          <CropAnalysisMain />
        </main>
      </div>
    </PageTransition>
  );
}