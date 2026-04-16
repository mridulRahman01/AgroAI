'use client';
import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { FlaskConical, TrendingUp, Loader2, AlertCircle, ChevronDown, ChevronUp } from 'lucide-react';

interface TreatmentRow {
  disease_name: string;
  disease_name_bn: string;
  region: string;
  treatment_type: string;
  treatment_description: string;
  was_successful: boolean;
}

interface TreatmentStat {
  disease: string;
  diseaseBn: string;
  treatmentType: string;
  treatmentDesc: string;
  total: number;
  successful: number;
  successRate: number;
  regions: string[];
}

interface RegionStat {
  region: string;
  total: number;
  successful: number;
  successRate: number;
  topTreatment: string;
}

const TREATMENT_LABELS: Record<string, string> = {
  chemical: 'রাসায়নিক',
  organic: 'জৈব',
  pesticide: 'কীটনাশক',
};

const TREATMENT_COLORS: Record<string, string> = {
  chemical: '#3b82f6',
  organic: '#16a34a',
  pesticide: '#f59e0b',
};

export default function AdminTreatmentSuccess() {
  const [treatmentStats, setTreatmentStats] = useState<TreatmentStat[]>([]);
  const [regionStats, setRegionStats] = useState<RegionStat[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState<'disease' | 'region'>('disease');
  const [expandedDisease, setExpandedDisease] = useState<string | null>(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    setError('');
    try {
      const supabase = createClient();
      const { data, error: fetchError } = await supabase
        .from('treatment_outcomes')
        .select('disease_name, disease_name_bn, region, treatment_type, treatment_description, was_successful');

      if (fetchError) {
        setError('চিকিৎসা ডেটা লোড করতে সমস্যা হয়েছে।');
        return;
      }

      const rows = (data || []) as TreatmentRow[];

      // Aggregate by disease + treatment_type
      const diseaseMap: Record<string, TreatmentStat & { regionSet: Set<string> }> = {};
      rows.forEach((row) => {
        const key = `${row.disease_name}__${row.treatment_type}`;
        if (!diseaseMap[key]) {
          diseaseMap[key] = {
            disease: row.disease_name,
            diseaseBn: row.disease_name_bn || row.disease_name,
            treatmentType: row.treatment_type,
            treatmentDesc: row.treatment_description || '',
            total: 0,
            successful: 0,
            successRate: 0,
            regions: [],
            regionSet: new Set(),
          };
        }
        diseaseMap[key].total += 1;
        if (row.was_successful) diseaseMap[key].successful += 1;
        if (row.region) diseaseMap[key].regionSet.add(row.region);
      });

      const stats: TreatmentStat[] = Object.values(diseaseMap).map((s) => ({
        ...s,
        successRate: s.total > 0 ? Math.round((s.successful / s.total) * 100) : 0,
        regions: Array.from(s.regionSet),
      })).sort((a, b) => b.successRate - a.successRate);

      setTreatmentStats(stats);

      // Aggregate by region
      const regionMap: Record<string, { total: number; successful: number; treatments: Record<string, number> }> = {};
      rows.forEach((row) => {
        const region = row.region?.trim() || 'অজানা';
        if (!regionMap[region]) regionMap[region] = { total: 0, successful: 0, treatments: {} };
        regionMap[region].total += 1;
        if (row.was_successful) regionMap[region].successful += 1;
        const tKey = `${TREATMENT_LABELS[row.treatment_type] || row.treatment_type}: ${row.treatment_description || ''}`;
        regionMap[region].treatments[tKey] = (regionMap[region].treatments[tKey] || 0) + 1;
      });

      const rStats: RegionStat[] = Object.entries(regionMap).map(([region, val]) => {
        const topTreatment = Object.entries(val.treatments).sort((a, b) => b[1] - a[1])[0]?.[0] || '';
        return {
          region,
          total: val.total,
          successful: val.successful,
          successRate: val.total > 0 ? Math.round((val.successful / val.total) * 100) : 0,
          topTreatment,
        };
      }).sort((a, b) => b.successRate - a.successRate);

      setRegionStats(rStats);
    } catch {
      setError('চিকিৎসা ডেটা লোড করতে সমস্যা হয়েছে।');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="card p-6">
        <div className="flex items-center justify-center h-40">
          <Loader2 size={24} className="animate-spin text-green-500" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="card p-6">
        <div className="flex items-center gap-2 text-red-500">
          <AlertCircle size={16} />
          <p className="text-sm">{error}</p>
        </div>
      </div>
    );
  }

  const noData = treatmentStats.length === 0 && regionStats.length === 0;

  return (
    <div className="card p-6 space-y-5">
      {/* Header */}
      <div className="flex items-start justify-between gap-2">
        <div>
          <div className="flex items-center gap-2">
            <FlaskConical size={16} className="text-purple-600 shrink-0" />
            <h3 className="text-base font-bold text-gray-900">চিকিৎসা সাফল্য ট্র্যাকিং</h3>
          </div>
          <p className="text-sm text-gray-400 mt-0.5 ml-6">রোগ ও অঞ্চল অনুযায়ী কোন চিকিৎসা সবচেয়ে কার্যকর</p>
        </div>
        <div className="flex items-center gap-1.5 bg-purple-50 border border-purple-100 rounded-xl px-3 py-1.5">
          <TrendingUp size={13} className="text-purple-600" />
          <span className="text-xs font-semibold text-purple-700">{treatmentStats.length} রেকর্ড</span>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex bg-gray-100 rounded-xl p-1 gap-1">
        {(['disease', 'region'] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`flex-1 py-1.5 rounded-lg text-xs font-semibold transition-all duration-200 ${
              activeTab === tab
                ? 'bg-white text-gray-900 shadow-sm'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            {tab === 'disease' ? 'রোগ অনুযায়ী' : 'অঞ্চল অনুযায়ী'}
          </button>
        ))}
      </div>

      {noData ? (
        <p className="text-sm text-gray-400 text-center py-8">এখনো কোনো চিকিৎসার ফলাফল রেকর্ড করা হয়নি।</p>
      ) : activeTab === 'disease' ? (
        <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
          {treatmentStats.map((stat, i) => {
            const key = `${stat.disease}__${stat.treatmentType}`;
            const isExpanded = expandedDisease === key;
            const color = TREATMENT_COLORS[stat.treatmentType] || '#6b7280';
            return (
              <div key={key} className="border border-gray-100 rounded-2xl overflow-hidden">
                <button
                  onClick={() => setExpandedDisease(isExpanded ? null : key)}
                  className="w-full flex items-center gap-3 px-4 py-3 bg-gray-50 hover:bg-gray-100 transition-colors text-left"
                >
                  <div
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: color }}
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm font-semibold text-gray-800 truncate">{stat.diseaseBn}</span>
                      <span
                        className="text-xs px-2 py-0.5 rounded-full font-medium"
                        style={{ backgroundColor: `${color}20`, color }}
                      >
                        {TREATMENT_LABELS[stat.treatmentType] || stat.treatmentType}
                      </span>
                    </div>
                    {/* Success rate bar */}
                    <div className="flex items-center gap-2 mt-1.5">
                      <div className="flex-1 h-1.5 bg-gray-200 rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-500"
                          style={{ width: `${stat.successRate}%`, backgroundColor: stat.successRate >= 70 ? '#16a34a' : stat.successRate >= 40 ? '#f59e0b' : '#ef4444' }}
                        />
                      </div>
                      <span className={`text-xs font-bold tabular-nums ${
                        stat.successRate >= 70 ? 'text-green-600' : stat.successRate >= 40 ? 'text-amber-600' : 'text-red-500'
                      }`}>
                        {stat.successRate}%
                      </span>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-xs text-gray-500">{stat.successful}/{stat.total}</p>
                    {isExpanded ? <ChevronUp size={14} className="text-gray-400 ml-auto mt-0.5" /> : <ChevronDown size={14} className="text-gray-400 ml-auto mt-0.5" />}
                  </div>
                </button>
                {isExpanded && (
                  <div className="px-4 py-3 bg-white border-t border-gray-100 space-y-1.5">
                    {stat.treatmentDesc && (
                      <p className="text-xs text-gray-600"><span className="font-semibold">চিকিৎসা:</span> {stat.treatmentDesc}</p>
                    )}
                    {stat.regions.length > 0 && (
                      <p className="text-xs text-gray-600">
                        <span className="font-semibold">অঞ্চল:</span> {stat.regions.join(', ')}
                      </p>
                    )}
                    <p className="text-xs text-gray-600">
                      <span className="font-semibold">সফল:</span> {stat.successful} টি &nbsp;|&nbsp;
                      <span className="font-semibold">মোট:</span> {stat.total} টি
                    </p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
          {regionStats.map((r) => (
            <div key={r.region} className="bg-gray-50 rounded-2xl p-3 border border-gray-100">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-semibold text-gray-800">{r.region}</span>
                <span className={`text-xs font-bold tabular-nums ${
                  r.successRate >= 70 ? 'text-green-600' : r.successRate >= 40 ? 'text-amber-600' : 'text-red-500'
                }`}>
                  {r.successRate}% সফল
                </span>
              </div>
              <div className="h-1.5 bg-gray-200 rounded-full overflow-hidden mb-2">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{
                    width: `${r.successRate}%`,
                    backgroundColor: r.successRate >= 70 ? '#16a34a' : r.successRate >= 40 ? '#f59e0b' : '#ef4444',
                  }}
                />
              </div>
              <div className="flex items-center justify-between text-xs text-gray-500">
                <span>{r.successful}/{r.total} সফল চিকিৎসা</span>
                {r.topTreatment && (
                  <span className="truncate max-w-[140px] text-right text-gray-400">{r.topTreatment}</span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
