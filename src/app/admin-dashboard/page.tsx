'use client';
import { useState } from 'react';
import DashboardSidebar from '@/components/DashboardSidebar';
import DashboardTopbar from '@/components/DashboardTopbar';
import SwipeTabs from '@/components/ui/SwipeTabs';
import AdminKPICards from './components/AdminKPICards';
import AdminDiseaseBarChart from './components/AdminDiseaseBarChart';
import AdminFarmerGrowthChart from './components/AdminFarmerGrowthChart';
import AdminAnalysisVolumeChart from './components/AdminAnalysisVolumeChart';
import AdminLogsTable from './components/AdminLogsTable';
import AdminSystemHealth from './components/AdminSystemHealth';
import AdminDiseaseLocationMap from './components/AdminDiseaseLocationMap';
import AdminFeedbackStats from './components/AdminFeedbackStats';
import AdminExportSection from './components/AdminExportSection';
import AdminTreatmentSuccess from './components/AdminTreatmentSuccess';
import AdminRegionalStats from './components/AdminRegionalStats';
import AdminDiseaseHeatmap from './components/AdminDiseaseHeatmap';
import { BarChart2, Users, Table2, MapPin, FlaskConical, Globe } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import PageTransition from '@/components/PageTransition';

export default function AdminDashboardPage() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { user, profile } = useAuth();

  const displayName =
    profile?.full_name ||
    user?.user_metadata?.full_name ||
    user?.user_metadata?.name ||
    user?.email?.split('@')?.[0] ||
    'Admin';

  const now = new Date();
  const dateStr = now?.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
  const timeStr = now?.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false });
  const adminSubtitle = `Welcome, ${displayName} • Last sync: ${dateStr}, ${timeStr}`;

  return (
    <PageTransition className="flex min-h-screen bg-green-50">
      <div className="flex min-h-screen bg-green-50 w-full">
        <DashboardSidebar role="admin" mobileOpen={mobileMenuOpen} setMobileOpen={setMobileMenuOpen} />
        <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
          <DashboardTopbar
            title="Admin Overview"
            subtitle={adminSubtitle}
            role="admin"
            mobileMenuOpen={mobileMenuOpen}
            setMobileMenuOpen={setMobileMenuOpen}
          />
          <main className="flex-1 p-4 sm:p-6 lg:p-8 space-y-6 overflow-x-hidden">
            {/* KPI cards always visible */}
            <AdminKPICards />

            {/* Desktop: grid layout */}
            <div className="hidden lg:block space-y-6">
              <div className="grid lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 min-w-0">
                  <AdminAnalysisVolumeChart />
                </div>
                <div className="lg:col-span-1 min-w-0">
                  <AdminSystemHealth />
                </div>
              </div>
              <div className="grid lg:grid-cols-2 gap-6">
                <div className="min-w-0"><AdminDiseaseBarChart /></div>
                <div className="min-w-0"><AdminFarmerGrowthChart /></div>
              </div>
              <div className="grid lg:grid-cols-2 gap-6">
                <div className="min-w-0"><AdminFeedbackStats /></div>
                <div className="min-w-0"><AdminRegionalStats /></div>
              </div>
              <div className="grid lg:grid-cols-2 gap-6">
                <div className="min-w-0"><AdminDiseaseLocationMap /></div>
                <div className="min-w-0"><AdminTreatmentSuccess /></div>
              </div>
              <AdminDiseaseHeatmap />
              <AdminExportSection />
              <AdminLogsTable />
            </div>

            {/* Mobile: swipeable tabs */}
            <div className="lg:hidden">
              <SwipeTabs
                tabBarClassName="bg-white rounded-2xl p-1 shadow-sm border border-green-100 mb-4"
                tabs={[
                  {
                    id: 'overview',
                    label: (
                      <span className="flex items-center gap-1.5 text-xs">
                        <BarChart2 size={14} />
                        ওভারভিউ
                      </span>
                    ),
                    content: (
                      <div className="space-y-4">
                        <AdminAnalysisVolumeChart />
                        <AdminSystemHealth />
                      </div>
                    ),
                  },
                  {
                    id: 'charts',
                    label: (
                      <span className="flex items-center gap-1.5 text-xs">
                        <Users size={14} />
                        চার্ট
                      </span>
                    ),
                    content: (
                      <div className="space-y-4">
                        <AdminDiseaseBarChart />
                        <AdminFarmerGrowthChart />
                      </div>
                    ),
                  },
                  {
                    id: 'regional',
                    label: (
                      <span className="flex items-center gap-1.5 text-xs">
                        <Globe size={14} />
                        অঞ্চল
                      </span>
                    ),
                    content: (
                      <div className="space-y-4">
                        <AdminRegionalStats />
                        <AdminDiseaseLocationMap />
                        <AdminDiseaseHeatmap />
                      </div>
                    ),
                  },
                  {
                    id: 'feedback',
                    label: (
                      <span className="flex items-center gap-1.5 text-xs">
                        <MapPin size={14} />
                        ফিডব্যাক
                      </span>
                    ),
                    content: (
                      <div className="space-y-4">
                        <AdminFeedbackStats />
                        <AdminTreatmentSuccess />
                      </div>
                    ),
                  },
                  {
                    id: 'treatment',
                    label: (
                      <span className="flex items-center gap-1.5 text-xs">
                        <FlaskConical size={14} />
                        এক্সপোর্ট
                      </span>
                    ),
                    content: (
                      <div className="space-y-4">
                        <AdminExportSection />
                      </div>
                    ),
                  },
                  {
                    id: 'logs',
                    label: (
                      <span className="flex items-center gap-1.5 text-xs">
                        <Table2 size={14} />
                        লগস
                      </span>
                    ),
                    content: <AdminLogsTable />,
                  },
                ]}
              />
            </div>
          </main>
        </div>
      </div>
    </PageTransition>
  );
}