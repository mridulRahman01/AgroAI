'use client';
import { useState } from 'react';
import DashboardSidebar from '@/components/DashboardSidebar';
import DashboardTopbar from '@/components/DashboardTopbar';
import FarmerKPICards from './components/FarmerKPICards';
import FarmerAnalysisChart from './components/FarmerAnalysisChart';
import FarmerDiseaseDistribution from './components/FarmerDiseaseDistribution';
import FarmerAnalysisTable from './components/FarmerAnalysisTable';
import FarmerActivityFeed from './components/FarmerActivityFeed';
import { BarChart2, Table2, Activity, PieChart } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import PageTransition from '@/components/PageTransition';
import Icon from '@/components/ui/AppIcon';


const MOBILE_TABS = [
  { id: 'charts', label: 'চার্ট', icon: BarChart2 },
  { id: 'disease', label: 'রোগ', icon: PieChart },
  { id: 'table', label: 'বিশ্লেষণ', icon: Table2 },
  { id: 'activity', label: 'কার্যক্রম', icon: Activity },
];

export default function FarmerDashboardPage() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('charts');
  const { user, profile } = useAuth();

  const displayName =
    profile?.full_name ||
    user?.user_metadata?.full_name ||
    user?.user_metadata?.name ||
    user?.email?.split('@')?.[0] ||
    'কৃষক';

  const now = new Date();
  const timeStr = now?.toLocaleTimeString('bn-BD', { hour: '2-digit', minute: '2-digit', hour12: false });
  const subtitle = `স্বাগতম, ${displayName} • সর্বশেষ আপডেট: আজ ${timeStr}`;

  const renderMobileContent = () => {
    switch (activeTab) {
      case 'charts':
        return (
          <div className="px-3 pb-4 space-y-4">
            {/* Full-screen chart card on mobile */}
            <div className="rounded-2xl overflow-hidden shadow-sm border border-green-100 bg-white">
              <FarmerAnalysisChart />
            </div>
          </div>
        );
      case 'disease':
        return (
          <div className="px-3 pb-4 min-h-0">
            <div className="rounded-2xl overflow-hidden shadow-sm border border-green-100 bg-white">
              <FarmerDiseaseDistribution />
            </div>
          </div>
        );
      case 'table':
        return (
          <div className="px-3 pb-4 min-h-0">
            <div className="rounded-2xl overflow-hidden shadow-sm border border-green-100 bg-white">
              <FarmerAnalysisTable />
            </div>
          </div>
        );
      case 'activity':
        return (
          <div className="px-3 pb-4 min-h-0">
            <div className="rounded-2xl overflow-hidden shadow-sm border border-green-100 bg-white">
              <FarmerActivityFeed />
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <PageTransition className="flex min-h-screen bg-green-50">
      <div className="flex min-h-screen bg-green-50 w-full overflow-x-hidden">
        <DashboardSidebar role="farmer" mobileOpen={mobileMenuOpen} setMobileOpen={setMobileMenuOpen} />
        <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
          <DashboardTopbar
            title="আমার ফার্ম ড্যাশবোর্ড"
            subtitle={subtitle}
            role="farmer"
            mobileMenuOpen={mobileMenuOpen}
            setMobileMenuOpen={setMobileMenuOpen}
          />

          {/* ── MOBILE LAYOUT ── */}
          <div className="lg:hidden flex flex-col flex-1 min-h-0 pb-20">
            {/* KPI cards — horizontal scroll on mobile */}
            <div className="px-3 pt-3 pb-2 shrink-0">
              <FarmerKPICards />
            </div>

            {/* Swipeable tab content */}
            <div className="flex-1 overflow-y-auto overscroll-contain min-h-0 -webkit-overflow-scrolling-touch">
              {renderMobileContent()}
            </div>

            {/* Sticky bottom tab bar */}
            <nav className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-green-100 shadow-[0_-4px_24px_rgba(0,0,0,0.08)] safe-area-bottom">
              <div className="flex">
                {MOBILE_TABS?.map((tab) => {
                  const Icon = tab?.icon;
                  const isActive = activeTab === tab?.id;
                  return (
                    <button
                      key={tab?.id}
                      onClick={() => setActiveTab(tab?.id)}
                      className={`flex-1 flex flex-col items-center justify-center gap-0.5 min-h-[64px] py-2 transition-all duration-200 active:scale-90 relative ${
                        isActive ? 'text-green-700' : 'text-gray-400'
                      }`}
                      aria-label={tab?.label}
                    >
                      {/* Active indicator top bar */}
                      {isActive && (
                        <span className="absolute top-0 left-1/2 -translate-x-1/2 w-10 h-0.5 bg-green-500 rounded-full" />
                      )}
                      <div className={`w-11 h-9 flex items-center justify-center rounded-xl transition-all duration-300 ${
                        isActive ? 'bg-green-100 scale-110' : 'scale-100'
                      }`}>
                        <Icon size={20} strokeWidth={isActive ? 2.5 : 1.8} />
                      </div>
                      <span className={`text-[10px] font-semibold leading-none transition-all duration-200 ${isActive ? 'text-green-700' : 'text-gray-400'}`}>
                        {tab?.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </nav>
          </div>

          {/* ── DESKTOP LAYOUT ── */}
          <main className="hidden lg:block flex-1 p-6 lg:p-8 space-y-6 overflow-x-hidden">
            <FarmerKPICards />
            <div className="grid lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2">
                <FarmerAnalysisChart />
              </div>
              <div className="lg:col-span-1">
                <FarmerDiseaseDistribution />
              </div>
            </div>
            <div className="grid lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2">
                <FarmerAnalysisTable />
              </div>
              <div className="lg:col-span-1">
                <FarmerActivityFeed />
              </div>
            </div>
          </main>
        </div>
      </div>
    </PageTransition>
  );
}