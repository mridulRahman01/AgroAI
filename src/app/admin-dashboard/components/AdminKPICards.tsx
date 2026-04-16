'use client';
import { useEffect, useState } from 'react';
import { Users, Leaf, Activity, AlertTriangle, CheckCircle, TrendingUp } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';

interface AdminKPIData {
  totalFarmers: number;
  totalAnalyses: number;
  avgConfidence: number;
  criticalCases: number;
  completedTreatments: number;
  todayAnalyses: number;
}

export default function AdminKPICards() {
  const { user } = useAuth();
  const supabase = createClient();
  const [kpiData, setKpiData] = useState<AdminKPIData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    fetchAdminKPIs();

    const channel = supabase
      .channel('admin-kpi-realtime')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'crop_analysis_records',
        },
        (payload) => {
          fetchAdminKPIs();
          if (payload.eventType === 'INSERT') {
            toast('New crop analysis recorded', {
              description: 'A new crop analysis has been submitted by a farmer.',
              duration: 6000,
              action: {
                label: 'Scroll to Latest',
                onClick: () => {
                  const el = document.getElementById('admin-logs-table');
                  if (el) {
                    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
                  } else {
                    window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
                  }
                },
              },
            });
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user]);

  const fetchAdminKPIs = async () => {
    setLoading(true);
    try {
      const [farmersResult, analysisResult] = await Promise.all([
        supabase
          .from('user_profiles')
          .select('id', { count: 'exact', head: true })
          .eq('role', 'farmer'),
        supabase
          .from('crop_analysis_records')
          .select('id, confidence, severity, status, created_at'),
      ]);

      const totalFarmers = farmersResult?.count || 0;
      const records = analysisResult?.data || [];
      const totalAnalyses = records?.length || 0;
      const avgConfidence = totalAnalyses > 0
        ? Math.round(records?.reduce((sum, r) => sum + (r?.confidence || 0), 0) / totalAnalyses)
        : 0;
      const criticalCases = records?.filter(r => r?.severity === 'critical' || r?.severity === 'high')?.length || 0;
      const completedTreatments = records?.filter(r => r?.status === 'completed')?.length || 0;
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const todayAnalyses = records?.filter(r => new Date(r?.created_at) >= today)?.length || 0;

      setKpiData({ totalFarmers, totalAnalyses, avgConfidence, criticalCases, completedTreatments, todayAnalyses });
    } catch {
      toast.error('Admin KPI data failed to load. Please refresh.');
      setKpiData({ totalFarmers: 0, totalAnalyses: 0, avgConfidence: 0, criticalCases: 0, completedTreatments: 0, todayAnalyses: 0 });
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div>
        <div className="mb-4 bg-gray-50 border border-gray-200 rounded-2xl px-5 py-3 flex items-center gap-3">
          <div className="skeleton-shimmer w-8 h-8 rounded-xl shrink-0" />
          <div className="flex-1 space-y-2">
            <div className="skeleton-shimmer h-4 rounded w-1/3" />
            <div className="skeleton-shimmer h-3 rounded w-2/3" />
          </div>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
          {[1, 2, 3, 4, 5, 6].map(i => (
            <div key={i} className="card border border-green-100 p-4">
              <div className="skeleton-shimmer w-9 h-9 rounded-xl mb-3" />
              <div className="skeleton-shimmer h-7 rounded w-16 mb-1" />
              <div className="skeleton-shimmer h-3 rounded w-20 mb-2" />
              <div className="skeleton-shimmer h-4 rounded w-12" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  const successRate = kpiData && kpiData.totalAnalyses > 0
    ? ((kpiData.completedTreatments / kpiData.totalAnalyses) * 100).toFixed(1)
    : '0';

  const kpis = [
    {
      label: 'Total Farmers', labelBn: 'মোট কৃষক',
      value: kpiData?.totalFarmers?.toLocaleString() || '0',
      change: 'Registered farmers', trend: '+', trendUp: true,
      icon: Users, color: 'bg-white border-green-100', iconBg: 'bg-green-100', iconColor: 'text-green-600',
    },
    {
      label: 'Total Analyses', labelBn: 'মোট বিশ্লেষণ',
      value: kpiData?.totalAnalyses?.toLocaleString() || '0',
      change: `+${kpiData?.todayAnalyses || 0} today`, trend: '+', trendUp: true,
      icon: Leaf, color: 'bg-white border-green-100', iconBg: 'bg-blue-100', iconColor: 'text-blue-600',
    },
    {
      label: 'AI Accuracy Rate', labelBn: 'নির্ভুলতার হার',
      value: `${kpiData?.avgConfidence || 0}%`,
      change: 'Avg confidence score', trend: '+', trendUp: true,
      icon: Activity, color: 'bg-white border-green-100', iconBg: 'bg-emerald-100', iconColor: 'text-emerald-600',
    },
    {
      label: 'Critical Cases', labelBn: 'সংকটজনক কেস',
      value: String(kpiData?.criticalCases || 0),
      change: 'High & critical severity', trend: 'ALERT', trendUp: false,
      icon: AlertTriangle, color: 'bg-red-50 border-red-200', iconBg: 'bg-red-100', iconColor: 'text-red-600', alert: true,
    },
    {
      label: 'Treatment Success', labelBn: 'চিকিৎসা সাফল্য',
      value: `${successRate}%`,
      change: `${kpiData?.completedTreatments || 0} completed`, trend: '+', trendUp: true,
      icon: CheckCircle, color: 'bg-white border-green-100', iconBg: 'bg-teal-100', iconColor: 'text-teal-600',
    },
    {
      label: "Today\'s Analyses", labelBn: 'আজকের বিশ্লেষণ',
      value: String(kpiData?.todayAnalyses || 0),
      change: 'Analyses today', trend: '+', trendUp: true,
      icon: TrendingUp, color: 'bg-white border-amber-100', iconBg: 'bg-amber-100', iconColor: 'text-amber-600',
    },
  ];

  return (
    <div>
      {(kpiData?.criticalCases || 0) > 0 && (
        <div className="mb-4 bg-red-50 border border-red-200 rounded-2xl px-5 py-3 flex items-center gap-3">
          <div className="w-8 h-8 bg-red-100 rounded-xl flex items-center justify-center shrink-0">
            <AlertTriangle size={16} className="text-red-600" />
          </div>
          <div className="flex-1">
            <p className="text-sm font-bold text-red-700">⚠️ Disease Alert</p>
            <p className="text-xs text-red-600">{kpiData?.criticalCases} critical/high severity cases detected across the platform.</p>
          </div>
          <button className="text-xs font-semibold text-red-600 hover:text-red-800 bg-white border border-red-200 px-3 py-1.5 rounded-lg transition-colors whitespace-nowrap">
            View Details
          </button>
        </div>
      )}
      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        {kpis?.map((kpi, i) => (
          <div
            key={i}
            className={`card border p-4 ${kpi?.color} ${kpi?.alert ? 'ring-1 ring-red-300' : ''}`}
          >
            <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${kpi?.iconBg} mb-3`}>
              <kpi.icon size={17} className={kpi?.iconColor} />
            </div>
            <p className={`text-2xl font-bold tabular-nums mb-0.5 ${kpi?.alert ? 'text-red-600' : 'text-gray-900'}`}>
              {kpi?.value}
            </p>
            <p className="text-xs font-semibold text-gray-600 mb-2 leading-tight">{kpi?.label}</p>
            <div className="flex items-center gap-1">
              <span className={`text-xs font-bold px-1.5 py-0.5 rounded-full ${
                kpi?.alert ? 'bg-red-100 text-red-600' : kpi?.trendUp ? 'bg-green-100 text-green-700' : 'bg-red-50 text-red-600'
              }`}>
                {kpi?.trend}
              </span>
            </div>
            <p className="text-xs text-gray-400 mt-1 leading-tight truncate" title={kpi?.change}>{kpi?.change}</p>
          </div>
        ))}
      </div>
    </div>
  );
}