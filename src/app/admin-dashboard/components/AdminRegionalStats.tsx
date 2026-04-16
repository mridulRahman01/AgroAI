'use client';
import { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { createClient } from '@/lib/supabase/client';
import { MapPin, AlertCircle, RefreshCw } from 'lucide-react';

interface RegionData {
  name: string;
  count: number;
  diseases: string[];
}

interface SearchData {
  disease: string;
  count: number;
}

const COLORS = ['#16a34a', '#f59e0b', '#3b82f6', '#ef4444', '#8b5cf6', '#06b6d4', '#ec4899', '#84cc16'];

const BANGLADESH_DISTRICTS = [
  'Dhaka', 'Chittagong', 'Rajshahi', 'Khulna', 'Sylhet',
  'Barisal', 'Rangpur', 'Mymensingh', 'Comilla', 'Gazipur',
  'Narayanganj', 'Tangail', 'Bogra', 'Dinajpur', 'Jessore'
];

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white border border-green-100 rounded-xl px-4 py-3 shadow-lg text-sm max-w-[200px]">
        <p className="font-bold text-gray-800 mb-1">{label}</p>
        <p className="text-gray-600">বিশ্লেষণ: <span className="font-bold text-gray-900">{payload[0].value}</span></p>
      </div>
    );
  }
  return null;
};

const SearchTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white border border-green-100 rounded-xl px-4 py-3 shadow-lg text-sm max-w-[200px]">
        <p className="font-bold text-gray-800 mb-1 break-words">{label}</p>
        <p className="text-gray-600">অনুসন্ধান: <span className="font-bold text-gray-900">{payload[0].value}</span></p>
      </div>
    );
  }
  return null;
};

export default function AdminRegionalStats() {
  const [districtData, setDistrictData] = useState<RegionData[]>([]);
  const [zillaData, setZillaData] = useState<RegionData[]>([]);
  const [searchData, setSearchData] = useState<SearchData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState<'district' | 'zilla' | 'search'>('district');

  useEffect(() => {
    fetchRegionalData();
  }, []);

  const fetchRegionalData = async () => {
    setLoading(true);
    setError('');
    try {
      const supabase = createClient();

      // Fetch analysis records with regional data
      const { data: records, error: recErr } = await supabase
        .from('crop_analysis_records')
        .select('disease_name, district, zilla');

      // Fetch search logs
      const { data: searchLogs, error: searchErr } = await supabase
        .from('disease_search_logs')
        .select('disease_name, district, zilla');

      // Process district data from analysis records
      const districtCounts: Record<string, { count: number; diseases: Set<string> }> = {};
      (records || []).forEach((r) => {
        const d = r.district?.trim() || 'Unknown';
        if (!districtCounts[d]) districtCounts[d] = { count: 0, diseases: new Set() };
        districtCounts[d].count++;
        if (r.disease_name) districtCounts[d].diseases.add(r.disease_name);
      });

      // Also count from search logs
      (searchLogs || []).forEach((r) => {
        const d = r.district?.trim() || 'Unknown';
        if (!districtCounts[d]) districtCounts[d] = { count: 0, diseases: new Set() };
        districtCounts[d].count++;
        if (r.disease_name) districtCounts[d].diseases.add(r.disease_name);
      });

      const districtArr = Object.entries(districtCounts)
        .filter(([name]) => name !== 'Unknown' && name !== '')
        .sort((a, b) => b[1].count - a[1].count)
        .slice(0, 10)
        .map(([name, val]) => ({ name, count: val.count, diseases: Array.from(val.diseases) }));

      // Process zilla data
      const zillaCounts: Record<string, { count: number; diseases: Set<string> }> = {};
      [...(records || []), ...(searchLogs || [])].forEach((r) => {
        const z = (r as any).zilla?.trim() || 'Unknown';
        if (!zillaCounts[z]) zillaCounts[z] = { count: 0, diseases: new Set() };
        zillaCounts[z].count++;
        if (r.disease_name) zillaCounts[z].diseases.add(r.disease_name);
      });

      const zillaArr = Object.entries(zillaCounts)
        .filter(([name]) => name !== 'Unknown' && name !== '')
        .sort((a, b) => b[1].count - a[1].count)
        .slice(0, 10)
        .map(([name, val]) => ({ name, count: val.count, diseases: Array.from(val.diseases) }));

      // Process most searched diseases
      const searchCounts: Record<string, number> = {};
      (searchLogs || []).forEach((r) => {
        const d = r.disease_name?.trim();
        if (d) searchCounts[d] = (searchCounts[d] || 0) + 1;
      });

      // Also count from analysis records
      (records || []).forEach((r) => {
        const d = r.disease_name?.trim();
        if (d) searchCounts[d] = (searchCounts[d] || 0) + 1;
      });

      const searchArr = Object.entries(searchCounts)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 8)
        .map(([disease, count]) => ({ disease, count }));

      setDistrictData(districtArr);
      setZillaData(zillaArr);
      setSearchData(searchArr);
    } catch {
      setError('আঞ্চলিক তথ্য লোড করতে সমস্যা হয়েছে।');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="card p-6">
        <div className="flex items-center gap-2 mb-5">
          <div className="skeleton-shimmer w-5 h-5 rounded" />
          <div className="skeleton-shimmer h-5 rounded w-48" />
        </div>
        <div className="skeleton-shimmer h-8 rounded-xl w-full mb-4" />
        <div className="space-y-3">
          {[80, 65, 55, 45, 35].map((w, i) => (
            <div key={i} className="flex items-center gap-3">
              <div className="skeleton-shimmer h-3 rounded w-20 shrink-0" />
              <div className="skeleton-shimmer h-5 rounded" style={{ width: `${w}%` }} />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="card p-6">
        <div className="flex items-center gap-2 text-red-500 mb-3">
          <AlertCircle size={16} />
          <p className="text-sm">{error}</p>
        </div>
        <button onClick={fetchRegionalData} className="flex items-center gap-2 text-sm text-green-600 hover:underline">
          <RefreshCw size={14} /> পুনরায় চেষ্টা করুন
        </button>
      </div>
    );
  }

  const activeData = activeTab === 'district' ? districtData : activeTab === 'zilla' ? zillaData : [];
  const isEmpty = activeTab !== 'search' ? activeData.length === 0 : searchData.length === 0;

  return (
    <div className="card p-6 space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <MapPin size={16} className="text-green-600 shrink-0" />
          <h3 className="text-base font-bold text-gray-900">আঞ্চলিক রোগ পরিসংখ্যান</h3>
        </div>
        <button onClick={fetchRegionalData} className="p-1.5 hover:bg-green-50 rounded-lg transition-colors" title="রিফ্রেশ">
          <RefreshCw size={14} className="text-gray-400" />
        </button>
      </div>

      <p className="text-xs text-gray-500 -mt-2">জেলা ও বিভাগ ভিত্তিক রোগের তথ্য — সরকারি উদ্যোগের জন্য</p>

      {/* Tab switcher */}
      <div className="flex gap-1 bg-gray-100 rounded-xl p-1">
        {[
          { key: 'district', label: 'জেলা' },
          { key: 'zilla', label: 'বিভাগ' },
          { key: 'search', label: 'সর্বাধিক অনুসন্ধান' },
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key as any)}
            className={`flex-1 py-1.5 px-2 rounded-lg text-xs font-semibold transition-all duration-200 ${
              activeTab === tab.key
                ? 'bg-white text-green-700 shadow-sm'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {isEmpty ? (
        <div className="flex flex-col items-center justify-center h-[180px] text-gray-400">
          <MapPin size={32} className="mb-2 opacity-30" />
          <p className="text-sm">এখনো কোনো আঞ্চলিক তথ্য নেই</p>
          <p className="text-xs mt-1">কৃষকরা বিশ্লেষণ করলে তথ্য দেখা যাবে</p>
        </div>
      ) : activeTab === 'search' ? (
        <div>
          <p className="text-xs text-gray-500 mb-3">কৃষকরা সবচেয়ে বেশি যে রোগ সম্পর্কে জানতে চেয়েছেন</p>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={searchData} layout="vertical" margin={{ top: 0, right: 20, left: 10, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#dcfce7" horizontal={false} />
              <XAxis type="number" tick={{ fontSize: 10, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
              <YAxis
                type="category"
                dataKey="disease"
                tick={{ fontSize: 10, fill: '#6b7280' }}
                axisLine={false}
                tickLine={false}
                width={85}
              />
              <Tooltip content={<SearchTooltip />} />
              <Bar dataKey="count" radius={[0, 6, 6, 0]} barSize={14}>
                {searchData.map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} opacity={0.85} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      ) : (
        <div>
          <p className="text-xs text-gray-500 mb-3">
            {activeTab === 'district' ? 'জেলা' : 'বিভাগ'} অনুযায়ী মোট রোগ বিশ্লেষণের সংখ্যা
          </p>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={activeData} layout="vertical" margin={{ top: 0, right: 20, left: 10, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#dcfce7" horizontal={false} />
              <XAxis type="number" tick={{ fontSize: 10, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
              <YAxis
                type="category"
                dataKey="name"
                tick={{ fontSize: 10, fill: '#6b7280' }}
                axisLine={false}
                tickLine={false}
                width={85}
              />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="count" radius={[0, 6, 6, 0]} barSize={14}>
                {activeData.map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} opacity={0.85} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>

          {/* Top region disease breakdown */}
          {activeData.length > 0 && activeData[0].diseases.length > 0 && (
            <div className="mt-4 pt-4 border-t border-gray-100">
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                {activeData[0].name} — সর্বাধিক রোগ
              </p>
              <div className="flex flex-wrap gap-1.5">
                {activeData[0].diseases.slice(0, 5).map((d, i) => (
                  <span key={i} className="text-xs bg-green-50 text-green-700 border border-green-100 px-2 py-0.5 rounded-full">
                    {d}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
