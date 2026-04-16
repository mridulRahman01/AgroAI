'use client';
import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { MapPin, TrendingUp, Loader2, AlertCircle } from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Cell,
} from 'recharts';

interface RegionDiseaseRow {
  region: string;
  disease_name: string;
  disease_name_bn: string;
  count: number;
}

interface RegionSummary {
  region: string;
  topDisease: string;
  topDiseaseBn: string;
  totalCases: number;
  diseases: { name: string; nameBn: string; count: number }[];
}

const COLORS = ['#ef4444', '#f59e0b', '#8b5cf6', '#3b82f6', '#ec4899', '#16a34a', '#06b6d4', '#84cc16'];

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white border border-green-100 rounded-xl px-4 py-3 shadow-lg text-sm">
        <p className="font-bold text-gray-800 mb-1">{label}</p>
        <p className="text-gray-600">
          মোট কেস: <span className="font-bold text-gray-900">{payload[0]?.value?.toLocaleString()}</span>
        </p>
      </div>
    );
  }
  return null;
};

export default function AdminDiseaseLocationMap() {
  const [regionData, setRegionData] = useState<RegionSummary[]>([]);
  const [chartData, setChartData] = useState<{ region: string; count: number }[]>([]);
  const [selectedRegion, setSelectedRegion] = useState<RegionSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    setError('');
    try {
      const supabase = createClient();
      const { data, error: fetchError } = await supabase
        .from('crop_analysis_records')
        .select('region, disease_name, disease_name_bn')
        .neq('region', '')
        .neq('disease_name', '');

      if (fetchError) {
        setError('ডেটা লোড করতে সমস্যা হয়েছে।');
        return;
      }

      // Aggregate by region + disease
      const aggregated: Record<string, Record<string, { nameBn: string; count: number }>> = {};
      (data || []).forEach((row: any) => {
        const region = row.region?.trim() || 'অজানা';
        const disease = row.disease_name?.trim() || 'Unknown';
        const diseaseBn = row.disease_name_bn?.trim() || disease;
        if (!aggregated[region]) aggregated[region] = {};
        if (!aggregated[region][disease]) aggregated[region][disease] = { nameBn: diseaseBn, count: 0 };
        aggregated[region][disease].count += 1;
      });

      const summaries: RegionSummary[] = Object.entries(aggregated).map(([region, diseases]) => {
        const diseaseList = Object.entries(diseases)
          .map(([name, val]) => ({ name, nameBn: val.nameBn, count: val.count }))
          .sort((a, b) => b.count - a.count);
        const totalCases = diseaseList.reduce((s, d) => s + d.count, 0);
        return {
          region,
          topDisease: diseaseList[0]?.name || '',
          topDiseaseBn: diseaseList[0]?.nameBn || '',
          totalCases,
          diseases: diseaseList,
        };
      }).sort((a, b) => b.totalCases - a.totalCases);

      setRegionData(summaries);
      setChartData(summaries.slice(0, 10).map((r) => ({ region: r.region, count: r.totalCases })));
      if (summaries.length > 0) setSelectedRegion(summaries[0]);
    } catch {
      setError('ডেটা লোড করতে সমস্যা হয়েছে।');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="card p-6">
        <div className="flex items-center gap-3 mb-5">
          <div className="skeleton-shimmer h-5 rounded w-48" />
        </div>
        <div className="flex items-center justify-center h-48">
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

  if (regionData.length === 0) {
    return (
      <div className="card p-6">
        <div className="flex items-center gap-2 mb-3">
          <MapPin size={16} className="text-green-600" />
          <h3 className="text-base font-bold text-gray-900">অঞ্চলভিত্তিক রোগ বিশ্লেষণ</h3>
        </div>
        <p className="text-sm text-gray-400 text-center py-8">এখনো কোনো অঞ্চলের ডেটা পাওয়া যায়নি।</p>
      </div>
    );
  }

  return (
    <div className="card p-6 space-y-5">
      {/* Header */}
      <div className="flex items-start justify-between gap-2">
        <div>
          <div className="flex items-center gap-2">
            <MapPin size={16} className="text-green-600 shrink-0" />
            <h3 className="text-base font-bold text-gray-900">অঞ্চলভিত্তিক রোগ বিশ্লেষণ</h3>
          </div>
          <p className="text-sm text-gray-400 mt-0.5 ml-6">কোন অঞ্চলে কোন রোগ বেশি — লাইভ ডেটা</p>
        </div>
        <div className="flex items-center gap-1.5 bg-green-50 border border-green-100 rounded-xl px-3 py-1.5">
          <TrendingUp size={13} className="text-green-600" />
          <span className="text-xs font-semibold text-green-700">{regionData.length} অঞ্চল</span>
        </div>
      </div>

      {/* Bar Chart */}
      <ResponsiveContainer width="100%" height={200}>
        <BarChart data={chartData} margin={{ top: 0, right: 10, left: -10, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#dcfce7" vertical={false} />
          <XAxis
            dataKey="region"
            tick={{ fontSize: 10, fill: '#6b7280' }}
            axisLine={false}
            tickLine={false}
            interval={0}
            angle={-30}
            textAnchor="end"
            height={45}
          />
          <YAxis tick={{ fontSize: 10, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
          <Tooltip content={<CustomTooltip />} />
          <Bar dataKey="count" radius={[6, 6, 0, 0]} barSize={20}>
            {chartData.map((_, index) => (
              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} opacity={0.85} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>

      {/* Region selector + detail */}
      <div className="grid sm:grid-cols-2 gap-4">
        {/* Region list */}
        <div>
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">অঞ্চল নির্বাচন করুন</p>
          <div className="space-y-1.5 max-h-52 overflow-y-auto pr-1">
            {regionData.map((r, i) => (
              <button
                key={r.region}
                onClick={() => setSelectedRegion(r)}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-left transition-colors text-sm ${
                  selectedRegion?.region === r.region
                    ? 'bg-green-100 border border-green-300' :'bg-gray-50 hover:bg-green-50 border border-transparent'
                }`}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: COLORS[i % COLORS.length] }}
                  />
                  <span className="font-medium text-gray-800 truncate">{r.region}</span>
                </div>
                <span className="text-xs text-gray-500 shrink-0 ml-2">{r.totalCases} কেস</span>
              </button>
            ))}
          </div>
        </div>

        {/* Disease breakdown for selected region */}
        {selectedRegion && (
          <div>
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
              {selectedRegion.region} — রোগের বিবরণ
            </p>
            <div className="space-y-2 max-h-52 overflow-y-auto pr-1">
              {selectedRegion.diseases.map((d, i) => {
                const pct = Math.round((d.count / selectedRegion.totalCases) * 100);
                return (
                  <div key={d.name} className="bg-gray-50 rounded-xl p-2.5 border border-gray-100">
                    <div className="flex items-center justify-between mb-1">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <span
                          className="w-2 h-2 rounded-full shrink-0"
                          style={{ backgroundColor: COLORS[i % COLORS.length] }}
                        />
                        <span className="text-xs font-semibold text-gray-700 truncate">{d.nameBn || d.name}</span>
                      </div>
                      <span className="text-xs font-bold text-gray-900 shrink-0 ml-2">{d.count}</span>
                    </div>
                    <div className="h-1.5 bg-gray-200 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{ width: `${pct}%`, backgroundColor: COLORS[i % COLORS.length] }}
                      />
                    </div>
                    <p className="text-right text-xs text-gray-400 mt-0.5">{pct}%</p>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Top hotspots summary table */}
      <div>
        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">হটস্পট সারসংক্ষেপ</p>
        <div className="overflow-x-auto rounded-xl border border-gray-100">
          <table className="w-full text-xs">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100">
                <th className="text-left px-3 py-2 font-semibold text-gray-600">অঞ্চল</th>
                <th className="text-left px-3 py-2 font-semibold text-gray-600">প্রধান রোগ</th>
                <th className="text-right px-3 py-2 font-semibold text-gray-600">মোট কেস</th>
              </tr>
            </thead>
            <tbody>
              {regionData.slice(0, 8).map((r, i) => (
                <tr
                  key={r.region}
                  className={`border-b border-gray-50 cursor-pointer transition-colors ${
                    selectedRegion?.region === r.region ? 'bg-green-50' : 'hover:bg-gray-50'
                  }`}
                  onClick={() => setSelectedRegion(r)}
                >
                  <td className="px-3 py-2 font-medium text-gray-800">
                    <div className="flex items-center gap-1.5">
                      <span
                        className="w-2 h-2 rounded-full shrink-0"
                        style={{ backgroundColor: COLORS[i % COLORS.length] }}
                      />
                      {r.region}
                    </div>
                  </td>
                  <td className="px-3 py-2 text-gray-600">{r.topDiseaseBn || r.topDisease}</td>
                  <td className="px-3 py-2 text-right font-bold text-gray-900">{r.totalCases}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
