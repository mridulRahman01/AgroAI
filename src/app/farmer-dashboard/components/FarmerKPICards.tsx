'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Leaf, AlertTriangle, CheckCircle, Eye, TrendingUp, TrendingDown, ArrowRight } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';
import { KPICardsSkeleton } from '@/components/ui/SkeletonLoader';

interface KPIData {
  totalAnalyses: number;
  detectedDiseases: number;
  successfulTreatments: number;
  cropsMonitored: number;
  thisMonthAnalyses: number;
  thisWeekDiseases: number;
}

export default function FarmerKPICards() {
  const { user } = useAuth();
  const supabase = createClient();
  const [kpiData, setKpiData] = useState<KPIData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    fetchKPIs();

    const channel = supabase
      .channel('farmer-kpi-realtime')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'crop_analysis_records',
          filter: `user_id=eq.${user.id}`,
        },
        (payload) => {
          fetchKPIs();
          if (payload.eventType === 'INSERT') {
            toast('নতুন ফসল বিশ্লেষণ রেকর্ড হয়েছে', {
              description: 'New crop analysis recorded',
              duration: 6000,
              action: {
                label: 'Scroll to Latest',
                onClick: () => {
                  const el = document.getElementById('farmer-analysis-table');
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

  const fetchKPIs = async () => {
    setLoading(true);
    try {
      const { data: records, error } = await supabase
        .from('crop_analysis_records')
        .select('id, severity, crop_type, status, created_at')
        .eq('user_id', user?.id);

      if (error || !records) {
        toast.error('KPI ডেটা লোড করতে ব্যর্থ হয়েছে।');
        setKpiData({ totalAnalyses: 0, detectedDiseases: 0, successfulTreatments: 0, cropsMonitored: 0, thisMonthAnalyses: 0, thisWeekDiseases: 0 });
        return;
      }

      const now = new Date();
      const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
      const weekStart = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

      const totalAnalyses = records?.length || 0;
      const detectedDiseases = records?.filter(r => r?.severity !== 'low')?.length || 0;
      const successfulTreatments = records?.filter(r => r?.status === 'completed')?.length || 0;
      const cropsMonitored = new Set(records?.map(r => r?.crop_type))?.size || 0;
      const thisMonthAnalyses = records?.filter(r => new Date(r?.created_at) >= monthStart)?.length || 0;
      const thisWeekDiseases = records?.filter(r => new Date(r?.created_at) >= weekStart && r?.severity !== 'low')?.length || 0;

      setKpiData({ totalAnalyses, detectedDiseases, successfulTreatments, cropsMonitored, thisMonthAnalyses, thisWeekDiseases });
    } catch {
      toast.error('KPI ডেটা লোড করতে ব্যর্থ হয়েছে।');
      setKpiData({ totalAnalyses: 0, detectedDiseases: 0, successfulTreatments: 0, cropsMonitored: 0, thisMonthAnalyses: 0, thisWeekDiseases: 0 });
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <KPICardsSkeleton count={4} />;
  }

  const successRate = kpiData && kpiData.totalAnalyses > 0
    ? Math.round((kpiData.successfulTreatments / kpiData.totalAnalyses) * 100)
    : 0;

  const kpis = [
    {
      label: 'মোট বিশ্লেষণ', labelEn: 'Total Analyses',
      value: String(kpiData?.totalAnalyses || 0),
      change: `+${kpiData?.thisMonthAnalyses || 0} এই মাসে`, trend: 'up',
      icon: Leaf, color: 'bg-green-50 border-green-200', iconColor: 'bg-green-100 text-green-600', valueColor: 'text-green-700',
      href: '/crop-analysis-page',
    },
    {
      label: 'শনাক্তকৃত রোগ', labelEn: 'Detected Diseases',
      value: String(kpiData?.detectedDiseases || 0),
      change: `+${kpiData?.thisWeekDiseases || 0} এই সপ্তাহে`, trend: 'up',
      icon: AlertTriangle, color: 'bg-red-50 border-red-200', iconColor: 'bg-red-100 text-red-600', valueColor: 'text-red-600',
      href: '/crop-analysis-page', alert: true,
    },
    {
      label: 'সফল চিকিৎসা', labelEn: 'Successful Treatments',
      value: String(kpiData?.successfulTreatments || 0),
      change: `${successRate}% সাফল্যের হার`, trend: 'up',
      icon: CheckCircle, color: 'bg-emerald-50 border-emerald-200', iconColor: 'bg-emerald-100 text-emerald-600', valueColor: 'text-emerald-700',
      href: '/farmer-dashboard',
    },
    {
      label: 'পর্যবেক্ষিত ফসল', labelEn: 'Crops Monitored',
      value: String(kpiData?.cropsMonitored || 0),
      change: 'ধান, আলু, টমেটো...', trend: 'neutral',
      icon: Eye, color: 'bg-blue-50 border-blue-200', iconColor: 'bg-blue-100 text-blue-600', valueColor: 'text-blue-700',
      href: '/crop-analysis-page',
    },
  ];

  return (
    <div className="grid grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4">
      {kpis?.map((kpi, i) => (
        <Link
          key={i}
          href={kpi?.href}
          className={`card border ${kpi?.color} p-4 sm:p-5 group hover:-translate-y-0.5 transition-transform duration-200 ${kpi?.alert ? 'ring-1 ring-red-200' : ''}`}
        >
          <div className="flex items-start justify-between mb-3 sm:mb-4">
            <div className={`w-11 h-11 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center ${kpi?.iconColor}`}>
              <kpi.icon size={22} />
            </div>
            {kpi?.alert && (
              <span className="text-xs bg-red-100 text-red-600 font-bold px-2 py-0.5 rounded-full border border-red-200 animate-pulse">
                সতর্ক
              </span>
            )}
            <ArrowRight size={14} className="text-gray-300 group-hover:text-gray-500 transition-colors mt-1" />
          </div>
          <p className={`text-2xl sm:text-3xl font-bold tabular-nums mb-1 ${kpi?.valueColor}`}>{kpi?.value}</p>
          <p className="text-xs sm:text-sm font-semibold text-gray-700 mb-1">{kpi?.label}</p>
          <div className="flex items-center gap-1">
            {kpi?.trend === 'up' && <TrendingUp size={12} className="text-green-500" />}
            {kpi?.trend === 'down' && <TrendingDown size={12} className="text-red-500" />}
            <p className="text-xs text-gray-400 truncate">{kpi?.change}</p>
          </div>
        </Link>
      ))}
    </div>
  );
}