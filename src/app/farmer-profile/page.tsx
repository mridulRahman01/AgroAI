'use client';
import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import DashboardSidebar from '@/components/DashboardSidebar';
import DashboardTopbar from '@/components/DashboardTopbar';
import PageTransition from '@/components/PageTransition';
import { MapPin, Leaf, BarChart2, CheckCircle, Star, TrendingUp, Calendar, ChevronDown, ChevronUp, AlertTriangle } from 'lucide-react';

interface AnalysisRecord {
  id: string;
  crop_type: string;
  disease_name: string;
  disease_name_bn: string;
  severity: string;
  severity_percent: number;
  confidence: number;
  region: string;
  status: string;
  created_at: string;
}

interface TreatmentOutcome {
  id: string;
  disease_name_bn: string;
  crop_type: string;
  region: string;
  treatment_type: string;
  treatment_description: string;
  was_successful: boolean;
  notes: string;
  created_at: string;
}

interface AnalysisFeedback {
  id: string;
  rating: number;
  comment: string;
  created_at: string;
  analysis_record_id: string;
}

interface ProfileStats {
  totalAnalyses: number;
  successRate: number;
  treatedCrops: string[];
  region: string;
}

const SEVERITY_LABELS: Record<string, { label: string; color: string }> = {
  low: { label: 'কম', color: 'bg-green-100 text-green-700' },
  medium: { label: 'মাঝারি', color: 'bg-yellow-100 text-yellow-700' },
  high: { label: 'বেশি', color: 'bg-orange-100 text-orange-700' },
  critical: { label: 'জরুরি', color: 'bg-red-100 text-red-700' },
};

const CROP_LABELS: Record<string, string> = {
  rice: 'ধান', potato: 'আলু', tomato: 'টমেটো', wheat: 'গম',
  jute: 'পাট', maize: 'ভুট্টা', sugarcane: 'আখ', mustard: 'সরিষা',
};

const TREATMENT_LABELS: Record<string, string> = {
  chemical: 'রাসায়নিক', organic: 'জৈব', pesticide: 'কীটনাশক',
};

function StarRating({ rating }: { rating: number }) {
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map(s => (
        <Star
          key={s}
          size={13}
          className={s <= rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-200 fill-gray-200'}
        />
      ))}
    </div>
  );
}

export default function FarmerProfilePage() {
  const { user, profile } = useAuth();
  const supabase = createClient();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [analyses, setAnalyses] = useState<AnalysisRecord[]>([]);
  const [treatments, setTreatments] = useState<TreatmentOutcome[]>([]);
  const [feedbacks, setFeedbacks] = useState<AnalysisFeedback[]>([]);
  const [stats, setStats] = useState<ProfileStats>({ totalAnalyses: 0, successRate: 0, treatedCrops: [], region: '' });
  const [expandedRow, setExpandedRow] = useState<string | null>(null);

  const displayName = profile?.full_name || user?.user_metadata?.full_name || user?.email?.split('@')?.[0] || 'কৃষক';
  const initials = displayName?.charAt(0)?.toUpperCase() || 'K';

  useEffect(() => {
    if (!user) return;
    fetchAllData();
  }, [user]);

  const fetchAllData = async () => {
    setLoading(true);
    try {
      const [analysisRes, treatmentRes, feedbackRes] = await Promise.all([
        supabase
          .from('crop_analysis_records')
          .select('id, crop_type, disease_name, disease_name_bn, severity, severity_percent, confidence, region, status, created_at')
          .eq('user_id', user!.id)
          .order('created_at', { ascending: false }),
        supabase
          .from('treatment_outcomes')
          .select('id, disease_name_bn, crop_type, region, treatment_type, treatment_description, was_successful, notes, created_at')
          .eq('user_id', user!.id)
          .order('created_at', { ascending: false }),
        supabase
          .from('analysis_feedback')
          .select('id, rating, comment, created_at, analysis_record_id')
          .eq('user_id', user!.id)
          .order('created_at', { ascending: false }),
      ]);

      const analysisData: AnalysisRecord[] = analysisRes.data || [];
      const treatmentData: TreatmentOutcome[] = treatmentRes.data || [];
      const feedbackData: AnalysisFeedback[] = feedbackRes.data || [];

      setAnalyses(analysisData);
      setTreatments(treatmentData);
      setFeedbacks(feedbackData);

      // Compute stats
      const total = analysisData.length;
      const successful = treatmentData.filter(t => t.was_successful).length;
      const successRate = treatmentData.length > 0 ? Math.round((successful / treatmentData.length) * 100) : 0;
      const treatedCrops = [...new Set(analysisData.map(a => a.crop_type).filter(Boolean))];
      const region = profile?.region || analysisData.find(a => a.region)?.region || '';

      setStats({ totalAnalyses: total, successRate, treatedCrops, region });
    } catch {
      // silent fail — empty state shown
    } finally {
      setLoading(false);
    }
  };

  const avgRating = feedbacks.length > 0
    ? (feedbacks.reduce((sum, f) => sum + f.rating, 0) / feedbacks.length).toFixed(1)
    : '—';

  return (
    <PageTransition className="flex min-h-screen bg-green-50">
      <div className="flex min-h-screen bg-green-50">
        <DashboardSidebar role="farmer" mobileOpen={mobileMenuOpen} setMobileOpen={setMobileMenuOpen} />
        <div className="flex-1 flex flex-col min-w-0">
          <DashboardTopbar
            title="কৃষক প্রোফাইল"
            subtitle="আপনার বিশ্লেষণ ইতিহাস ও চিকিৎসা ফলাফল"
            role="farmer"
            mobileMenuOpen={mobileMenuOpen}
            setMobileMenuOpen={setMobileMenuOpen}
          />
          <main className="flex-1 p-4 sm:p-6 lg:p-8 space-y-6">

            {/* Profile Header Card */}
            <div className="bg-white rounded-2xl border border-green-100 shadow-sm p-6">
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                <div className="w-16 h-16 rounded-2xl bg-green-600 flex items-center justify-center text-white text-2xl font-bold shrink-0">
                  {initials}
                </div>
                <div className="flex-1 min-w-0">
                  <h2 className="text-xl font-bold text-gray-800">{displayName}</h2>
                  <p className="text-sm text-gray-500">{profile?.email || user?.email || ''}</p>
                  {stats.region && (
                    <div className="flex items-center gap-1.5 mt-1">
                      <MapPin size={13} className="text-green-500" />
                      <span className="text-sm text-green-700 font-medium">{stats.region}</span>
                    </div>
                  )}
                </div>
                <div className="flex items-center gap-1.5 px-3 py-1.5 bg-green-50 border border-green-200 rounded-xl text-xs font-semibold text-green-700">
                  <Leaf size={13} />
                  কৃষক পোর্টাল
                </div>
              </div>
            </div>

            {/* Stats Row */}
            {loading ? (
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {[1, 2, 3, 4].map(i => (
                  <div key={i} className="bg-white rounded-2xl border border-green-100 p-5">
                    <div className="skeleton-shimmer w-10 h-10 rounded-xl mb-3" />
                    <div className="skeleton-shimmer h-7 rounded w-16 mb-2" />
                    <div className="skeleton-shimmer h-4 rounded w-24" />
                  </div>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white rounded-2xl border border-green-100 shadow-sm p-5">
                  <div className="w-10 h-10 rounded-xl bg-green-100 flex items-center justify-center mb-3">
                    <BarChart2 size={20} className="text-green-600" />
                  </div>
                  <p className="text-3xl font-bold text-green-700 tabular-nums">{stats.totalAnalyses}</p>
                  <p className="text-sm font-semibold text-gray-600 mt-0.5">মোট বিশ্লেষণ</p>
                  <p className="text-xs text-gray-400 mt-0.5">Total Analyses</p>
                </div>

                <div className="bg-white rounded-2xl border border-emerald-100 shadow-sm p-5">
                  <div className="w-10 h-10 rounded-xl bg-emerald-100 flex items-center justify-center mb-3">
                    <TrendingUp size={20} className="text-emerald-600" />
                  </div>
                  <p className="text-3xl font-bold text-emerald-700 tabular-nums">{stats.successRate}%</p>
                  <p className="text-sm font-semibold text-gray-600 mt-0.5">সাফল্যের হার</p>
                  <p className="text-xs text-gray-400 mt-0.5">Treatment Success Rate</p>
                </div>

                <div className="bg-white rounded-2xl border border-blue-100 shadow-sm p-5">
                  <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center mb-3">
                    <Leaf size={20} className="text-blue-600" />
                  </div>
                  <div className="flex flex-wrap gap-1 mb-1">
                    {stats.treatedCrops.length > 0 ? stats.treatedCrops.slice(0, 3).map(c => (
                      <span key={c} className="text-xs bg-blue-50 text-blue-700 border border-blue-200 px-2 py-0.5 rounded-full font-medium">
                        {CROP_LABELS[c] || c}
                      </span>
                    )) : <span className="text-sm text-gray-400">—</span>}
                  </div>
                  <p className="text-sm font-semibold text-gray-600">চিকিৎসাকৃত ফসল</p>
                  <p className="text-xs text-gray-400 mt-0.5">Treated Crops</p>
                </div>

                <div className="bg-white rounded-2xl border border-yellow-100 shadow-sm p-5">
                  <div className="w-10 h-10 rounded-xl bg-yellow-100 flex items-center justify-center mb-3">
                    <Star size={20} className="text-yellow-500" />
                  </div>
                  <p className="text-3xl font-bold text-yellow-600 tabular-nums">{avgRating}</p>
                  <p className="text-sm font-semibold text-gray-600 mt-0.5">গড় রেটিং</p>
                  <p className="text-xs text-gray-400 mt-0.5">Avg. Feedback Rating</p>
                </div>
              </div>
            )}

            {/* Analysis History Table */}
            <div className="bg-white rounded-2xl border border-green-100 shadow-sm overflow-hidden">
              <div className="px-5 py-4 border-b border-green-50 flex items-center gap-2">
                <BarChart2 size={18} className="text-green-600" />
                <h3 className="font-bold text-gray-800">বিশ্লেষণ ইতিহাস</h3>
                <span className="ml-auto text-xs bg-green-50 text-green-700 border border-green-200 px-2.5 py-1 rounded-full font-semibold">
                  {analyses.length} টি রেকর্ড
                </span>
              </div>

              {loading ? (
                <div className="p-6 space-y-3">
                  {[1, 2, 3].map(i => <div key={i} className="skeleton-shimmer h-12 rounded-xl" />)}
                </div>
              ) : analyses.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-16 text-gray-400">
                  <AlertTriangle size={36} className="mb-3 text-gray-300" />
                  <p className="text-sm font-medium">কোনো বিশ্লেষণ রেকর্ড পাওয়া যায়নি</p>
                  <p className="text-xs mt-1">No analysis records found</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="bg-green-50 text-left">
                        <th className="px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">তারিখ</th>
                        <th className="px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">ফসল</th>
                        <th className="px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">রোগ</th>
                        <th className="px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">তীব্রতা</th>
                        <th className="px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">আস্থা</th>
                        <th className="px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">অঞ্চল</th>
                        <th className="px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide"></th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                      {analyses.map(record => {
                        const sev = SEVERITY_LABELS[record.severity] || { label: record.severity, color: 'bg-gray-100 text-gray-600' };
                        const isExpanded = expandedRow === record.id;
                        const relatedFeedback = feedbacks.find(f => f.analysis_record_id === record.id);
                        return (
                          <>
                            <tr
                              key={record.id}
                              className="hover:bg-green-50/50 transition-colors cursor-pointer"
                              onClick={() => setExpandedRow(isExpanded ? null : record.id)}
                            >
                              <td className="px-4 py-3 text-gray-600 whitespace-nowrap">
                                {new Date(record.created_at).toLocaleDateString('bn-BD', { day: '2-digit', month: 'short', year: 'numeric' })}
                              </td>
                              <td className="px-4 py-3">
                                <span className="font-medium text-gray-800">
                                  {CROP_LABELS[record.crop_type] || record.crop_type}
                                </span>
                              </td>
                              <td className="px-4 py-3 text-gray-700">
                                {record.disease_name_bn || record.disease_name || '—'}
                              </td>
                              <td className="px-4 py-3">
                                <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold ${sev.color}`}>
                                  {sev.label}
                                </span>
                              </td>
                              <td className="px-4 py-3">
                                <div className="flex items-center gap-2">
                                  <div className="w-16 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                                    <div
                                      className="h-full bg-green-500 rounded-full"
                                      style={{ width: `${record.confidence}%` }}
                                    />
                                  </div>
                                  <span className="text-xs text-gray-500 tabular-nums">{record.confidence}%</span>
                                </div>
                              </td>
                              <td className="px-4 py-3 text-gray-600">{record.region || '—'}</td>
                              <td className="px-4 py-3">
                                {isExpanded
                                  ? <ChevronUp size={15} className="text-gray-400" />
                                  : <ChevronDown size={15} className="text-gray-400" />}
                              </td>
                            </tr>
                            {isExpanded && (
                              <tr key={`${record.id}-expanded`} className="bg-green-50/30">
                                <td colSpan={7} className="px-6 py-4">
                                  <div className="grid sm:grid-cols-2 gap-4">
                                    <div>
                                      <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">তীব্রতার শতাংশ</p>
                                      <div className="flex items-center gap-2">
                                        <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
                                          <div
                                            className="h-full bg-orange-400 rounded-full"
                                            style={{ width: `${record.severity_percent}%` }}
                                          />
                                        </div>
                                        <span className="text-sm font-bold text-orange-600">{record.severity_percent}%</span>
                                      </div>
                                    </div>
                                    {relatedFeedback && (
                                      <div>
                                        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">আপনার ফিডব্যাক</p>
                                        <StarRating rating={relatedFeedback.rating} />
                                        {relatedFeedback.comment && (
                                          <p className="text-xs text-gray-600 mt-1 italic">"{relatedFeedback.comment}"</p>
                                        )}
                                      </div>
                                    )}
                                  </div>
                                </td>
                              </tr>
                            )}
                          </>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Past Treatment Feedback */}
            <div className="grid lg:grid-cols-2 gap-6">
              {/* Treatment Outcomes */}
              <div className="bg-white rounded-2xl border border-green-100 shadow-sm overflow-hidden">
                <div className="px-5 py-4 border-b border-green-50 flex items-center gap-2">
                  <CheckCircle size={18} className="text-emerald-600" />
                  <h3 className="font-bold text-gray-800">চিকিৎসার ফলাফল</h3>
                  <span className="ml-auto text-xs bg-emerald-50 text-emerald-700 border border-emerald-200 px-2.5 py-1 rounded-full font-semibold">
                    {treatments.length} টি
                  </span>
                </div>
                {loading ? (
                  <div className="p-4 space-y-3">
                    {[1, 2, 3].map(i => <div key={i} className="skeleton-shimmer h-16 rounded-xl" />)}
                  </div>
                ) : treatments.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-12 text-gray-400">
                    <CheckCircle size={32} className="mb-2 text-gray-200" />
                    <p className="text-sm">কোনো চিকিৎসা ফলাফল নেই</p>
                  </div>
                ) : (
                  <div className="divide-y divide-gray-50 max-h-80 overflow-y-auto">
                    {treatments.map(t => (
                      <div key={t.id} className="px-5 py-3.5 hover:bg-green-50/40 transition-colors">
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="font-semibold text-gray-800 text-sm">{t.disease_name_bn || '—'}</span>
                              <span className="text-xs bg-blue-50 text-blue-700 border border-blue-200 px-2 py-0.5 rounded-full">
                                {CROP_LABELS[t.crop_type] || t.crop_type}
                              </span>
                              <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">
                                {TREATMENT_LABELS[t.treatment_type] || t.treatment_type}
                              </span>
                            </div>
                            {t.treatment_description && (
                              <p className="text-xs text-gray-500 mt-0.5 truncate">{t.treatment_description}</p>
                            )}
                            {t.notes && (
                              <p className="text-xs text-gray-400 mt-0.5 italic">"{t.notes}"</p>
                            )}
                          </div>
                          <div className="shrink-0 flex flex-col items-end gap-1">
                            <span className={`inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full ${
                              t.was_successful ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-600'
                            }`}>
                              {t.was_successful ? <CheckCircle size={11} /> : <AlertTriangle size={11} />}
                              {t.was_successful ? 'সফল' : 'ব্যর্থ'}
                            </span>
                            <span className="text-xs text-gray-400">
                              {new Date(t.created_at).toLocaleDateString('bn-BD', { day: '2-digit', month: 'short' })}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Analysis Feedback */}
              <div className="bg-white rounded-2xl border border-green-100 shadow-sm overflow-hidden">
                <div className="px-5 py-4 border-b border-green-50 flex items-center gap-2">
                  <Star size={18} className="text-yellow-500" />
                  <h3 className="font-bold text-gray-800">বিশ্লেষণ ফিডব্যাক</h3>
                  <span className="ml-auto text-xs bg-yellow-50 text-yellow-700 border border-yellow-200 px-2.5 py-1 rounded-full font-semibold">
                    {feedbacks.length} টি
                  </span>
                </div>
                {loading ? (
                  <div className="p-4 space-y-3">
                    {[1, 2, 3].map(i => <div key={i} className="skeleton-shimmer h-16 rounded-xl" />)}
                  </div>
                ) : feedbacks.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-12 text-gray-400">
                    <Star size={32} className="mb-2 text-gray-200" />
                    <p className="text-sm">কোনো ফিডব্যাক পাওয়া যায়নি</p>
                  </div>
                ) : (
                  <div className="divide-y divide-gray-50 max-h-80 overflow-y-auto">
                    {feedbacks.map(f => (
                      <div key={f.id} className="px-5 py-3.5 hover:bg-yellow-50/30 transition-colors">
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex-1 min-w-0">
                            <StarRating rating={f.rating} />
                            {f.comment && (
                              <p className="text-sm text-gray-700 mt-1">"{f.comment}"</p>
                            )}
                          </div>
                          <div className="flex items-center gap-1 shrink-0">
                            <Calendar size={11} className="text-gray-300" />
                            <span className="text-xs text-gray-400">
                              {new Date(f.created_at).toLocaleDateString('bn-BD', { day: '2-digit', month: 'short' })}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

          </main>
        </div>
      </div>
    </PageTransition>
  );
}
