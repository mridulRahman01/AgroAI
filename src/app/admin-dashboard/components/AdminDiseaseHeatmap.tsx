'use client';
import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Map, RefreshCw, AlertCircle, Loader2, Info } from 'lucide-react';

interface DistrictDiseaseData {
  district: string;
  topDisease: string;
  topDiseaseBn: string;
  totalCases: number;
  diseases: { name: string; nameBn: string; count: number }[];
  intensity: number; // 0-1 scale
}

// All 64 districts of Bangladesh
const BANGLADESH_DISTRICTS = [
  'Dhaka', 'Faridpur', 'Gazipur', 'Gopalganj', 'Kishoreganj',
  'Madaripur', 'Manikganj', 'Munshiganj', 'Narayanganj', 'Narsingdi',
  'Rajbari', 'Shariatpur', 'Tangail', 'Bagerhat', 'Chuadanga',
  'Jessore', 'Jhenaidah', 'Khulna', 'Kushtia', 'Magura',
  'Meherpur', 'Narail', 'Satkhira', 'Barguna', 'Barishal',
  'Bhola', 'Jhalokati', 'Patuakhali', 'Pirojpur', 'Bandarban',
  'Brahmanbaria', 'Chandpur', 'Chattogram', 'Cumilla', 'Cox\'s Bazar',
  'Feni', 'Khagrachhari', 'Lakshmipur', 'Noakhali', 'Rangamati',
  'Habiganj', 'Moulvibazar', 'Sunamganj', 'Sylhet', 'Bogura',
  'Chapai Nawabganj', 'Joypurhat', 'Naogaon', 'Natore', 'Pabna',
  'Rajshahi', 'Sirajganj', 'Dinajpur', 'Gaibandha', 'Kurigram',
  'Lalmonirhat', 'Nilphamari', 'Panchagarh', 'Rangpur', 'Thakurgaon',
  'Jamalpur', 'Mymensingh', 'Netrokona', 'Sherpur',
];

// Disease color palette — each unique disease gets a distinct color
const DISEASE_COLORS: Record<string, string> = {
  'Blast': '#ef4444',
  'Blight': '#f97316',
  'Rust': '#eab308',
  'Mosaic': '#84cc16',
  'Wilt': '#06b6d4',
  'Rot': '#8b5cf6',
  'Spot': '#ec4899',
  'Mildew': '#14b8a6',
  'Canker': '#f59e0b',
  'Anthracnose': '#3b82f6',
  'Smut': '#a855f7',
  'Scab': '#10b981',
};

const DEFAULT_COLORS = [
  '#ef4444', '#f97316', '#eab308', '#84cc16', '#06b6d4',
  '#8b5cf6', '#ec4899', '#14b8a6', '#f59e0b', '#3b82f6',
  '#a855f7', '#10b981', '#64748b', '#dc2626', '#7c3aed',
];

function getDiseaseColor(diseaseName: string, colorMap: Record<string, string>): string {
  if (colorMap[diseaseName]) return colorMap[diseaseName];
  // Check partial match
  for (const key of Object.keys(DISEASE_COLORS)) {
    if (diseaseName.toLowerCase().includes(key.toLowerCase())) {
      return DISEASE_COLORS[key];
    }
  }
  return '#9ca3af';
}

export default function AdminDiseaseHeatmap() {
  const [districtData, setDistrictData] = useState<DistrictDiseaseData[]>([]);
  const [allDistricts, setAllDistricts] = useState<{ district: string; data: DistrictDiseaseData | null }[]>([]);
  const [diseaseColorMap, setDiseaseColorMap] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedDistrict, setSelectedDistrict] = useState<DistrictDiseaseData | null>(null);
  const [filterDisease, setFilterDisease] = useState<string>('all');
  const [uniqueDiseases, setUniqueDiseases] = useState<string[]>([]);

  useEffect(() => {
    fetchHeatmapData();
  }, []);

  const fetchHeatmapData = async () => {
    setLoading(true);
    setError('');
    try {
      const supabase = createClient();

      // Fetch from crop_analysis_records
      const { data: analysisRecords } = await supabase
        .from('crop_analysis_records')
        .select('district, disease_name, disease_name_bn')
        .neq('disease_name', '');

      // Fetch from disease_search_logs
      const { data: searchLogs } = await supabase
        .from('disease_search_logs')
        .select('district, disease_name, disease_name_bn')
        .neq('disease_name', '');

      // Combine both sources
      const combined = [...(analysisRecords || []), ...(searchLogs || [])];

      // Aggregate: district → disease → count
      const districtMap: Record<string, Record<string, { nameBn: string; count: number }>> = {};

      combined.forEach((row: any) => {
        const district = row.district?.trim();
        const disease = row.disease_name?.trim();
        const diseaseBn = row.disease_name_bn?.trim() || disease;
        if (!district || !disease) return;

        if (!districtMap[district]) districtMap[district] = {};
        if (!districtMap[district][disease]) districtMap[district][disease] = { nameBn: diseaseBn, count: 0 };
        districtMap[district][disease].count += 1;
      });

      // Build district summaries
      const summaries: DistrictDiseaseData[] = Object.entries(districtMap).map(([district, diseases]) => {
        const diseaseList = Object.entries(diseases)
          .map(([name, val]) => ({ name, nameBn: val.nameBn, count: val.count }))
          .sort((a, b) => b.count - a.count);
        const totalCases = diseaseList.reduce((s, d) => s + d.count, 0);
        return {
          district,
          topDisease: diseaseList[0]?.name || '',
          topDiseaseBn: diseaseList[0]?.nameBn || '',
          totalCases,
          diseases: diseaseList,
          intensity: 0,
        };
      });

      // Normalize intensity
      const maxCases = Math.max(...summaries.map((s) => s.totalCases), 1);
      summaries.forEach((s) => {
        s.intensity = s.totalCases / maxCases;
      });

      // Build disease color map
      const allDiseaseNames = Array.from(new Set(summaries.flatMap((s) => s.diseases.map((d) => d.name))));
      const colorMap: Record<string, string> = {};
      allDiseaseNames.forEach((name, i) => {
        colorMap[name] = getDiseaseColor(name, colorMap) !== '#9ca3af'
          ? getDiseaseColor(name, colorMap)
          : DEFAULT_COLORS[i % DEFAULT_COLORS.length];
      });

      setDiseaseColorMap(colorMap);
      setDistrictData(summaries);
      setUniqueDiseases(allDiseaseNames.slice(0, 12));

      // Map all 64 districts — include those with no data
      const fullMap = BANGLADESH_DISTRICTS.map((d) => ({
        district: d,
        data: summaries.find((s) => s.district.toLowerCase() === d.toLowerCase()) || null,
      }));
      setAllDistricts(fullMap);
    } catch {
      setError('হিটম্যাপ ডেটা লোড করতে সমস্যা হয়েছে।');
    } finally {
      setLoading(false);
    }
  };

  const getDistrictBgStyle = (item: { district: string; data: DistrictDiseaseData | null }) => {
    if (!item.data || item.data.totalCases === 0) {
      return { backgroundColor: '#f3f4f6', opacity: 0.6 };
    }
    const topDisease = item.data.topDisease;
    const color = diseaseColorMap[topDisease] || '#9ca3af';
    const alpha = 0.2 + item.data.intensity * 0.75;
    return { backgroundColor: color, opacity: alpha };
  };

  const filteredDistricts = filterDisease === 'all'
    ? allDistricts
    : allDistricts.map((d) => ({
        ...d,
        data: d.data?.topDisease === filterDisease ? d.data : null,
      }));

  if (loading) {
    return (
      <div className="card p-6">
        <div className="flex items-center gap-2 mb-5">
          <div className="skeleton-shimmer w-5 h-5 rounded" />
          <div className="skeleton-shimmer h-5 rounded w-56" />
        </div>
        <div className="flex items-center justify-center h-64">
          <Loader2 size={28} className="animate-spin text-green-500" />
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
        <button onClick={fetchHeatmapData} className="flex items-center gap-2 text-sm text-green-600 hover:underline">
          <RefreshCw size={14} /> পুনরায় চেষ্টা করুন
        </button>
      </div>
    );
  }

  const hasData = districtData.length > 0;

  return (
    <div className="card p-6 space-y-5">
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <Map size={16} className="text-green-600 shrink-0" />
            <h3 className="text-base font-bold text-gray-900">জেলাভিত্তিক রোগ হিটম্যাপ</h3>
          </div>
          <p className="text-xs text-gray-500 mt-0.5 ml-6">
            বাংলাদেশের ৬৪ জেলায় কোন রোগ সবচেয়ে বেশি — লাইভ ডেটা
          </p>
        </div>
        <button
          onClick={fetchHeatmapData}
          className="p-1.5 hover:bg-green-50 rounded-lg transition-colors shrink-0"
          title="রিফ্রেশ"
        >
          <RefreshCw size={14} className="text-gray-400" />
        </button>
      </div>

      {/* Disease filter */}
      {hasData && (
        <div className="flex flex-wrap gap-1.5">
          <button
            onClick={() => setFilterDisease('all')}
            className={`px-3 py-1 rounded-full text-xs font-semibold transition-all border ${
              filterDisease === 'all' ?'bg-green-600 text-white border-green-600' :'bg-white text-gray-600 border-gray-200 hover:border-green-300'
            }`}
          >
            সব রোগ
          </button>
          {uniqueDiseases.map((disease) => (
            <button
              key={disease}
              onClick={() => setFilterDisease(filterDisease === disease ? 'all' : disease)}
              className={`px-3 py-1 rounded-full text-xs font-semibold transition-all border ${
                filterDisease === disease
                  ? 'text-white border-transparent' :'bg-white text-gray-600 border-gray-200 hover:border-green-300'
              }`}
              style={filterDisease === disease ? { backgroundColor: diseaseColorMap[disease] || '#9ca3af', borderColor: diseaseColorMap[disease] || '#9ca3af' } : {}}
            >
              {disease}
            </button>
          ))}
        </div>
      )}

      {/* Heatmap grid */}
      {!hasData ? (
        <div className="flex flex-col items-center justify-center h-48 text-gray-400">
          <Map size={36} className="mb-2 opacity-30" />
          <p className="text-sm">এখনো কোনো জেলার ডেটা নেই</p>
          <p className="text-xs mt-1">কৃষকরা বিশ্লেষণ করলে হিটম্যাপ দেখা যাবে</p>
        </div>
      ) : (
        <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-1.5">
          {filteredDistricts.map((item) => {
            const bgStyle = getDistrictBgStyle(item);
            const isSelected = selectedDistrict?.district === item.district;
            return (
              <button
                key={item.district}
                onClick={() => setSelectedDistrict(isSelected ? null : (item.data || null))}
                className={`relative rounded-lg p-1.5 text-center transition-all duration-200 border ${
                  isSelected
                    ? 'border-gray-700 shadow-md scale-105 z-10'
                    : item.data
                    ? 'border-transparent hover:border-gray-400 hover:scale-105 cursor-pointer' :'border-gray-200 cursor-default'
                }`}
                style={bgStyle}
                title={item.data ? `${item.district}: ${item.data.topDisease} (${item.data.totalCases} কেস)` : item.district}
              >
                <p className="text-xs font-semibold text-gray-800 leading-tight truncate" style={{ fontSize: '9px' }}>
                  {item.district.length > 8 ? item.district.slice(0, 7) + '…' : item.district}
                </p>
                {item.data && (
                  <p className="text-gray-700 font-bold mt-0.5" style={{ fontSize: '8px' }}>
                    {item.data.totalCases}
                  </p>
                )}
              </button>
            );
          })}
        </div>
      )}

      {/* Selected district detail */}
      {selectedDistrict && (
        <div className="bg-green-50 border border-green-200 rounded-xl p-4 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span
                className="w-3 h-3 rounded-full shrink-0"
                style={{ backgroundColor: diseaseColorMap[selectedDistrict.topDisease] || '#9ca3af' }}
              />
              <h4 className="font-bold text-gray-900 text-sm">{selectedDistrict.district}</h4>
              <span className="text-xs text-gray-500">— {selectedDistrict.totalCases} মোট কেস</span>
            </div>
            <button
              onClick={() => setSelectedDistrict(null)}
              className="text-gray-400 hover:text-gray-600 text-xs"
            >
              ✕
            </button>
          </div>
          <div className="space-y-2">
            {selectedDistrict.diseases.map((d, i) => {
              const pct = Math.round((d.count / selectedDistrict.totalCases) * 100);
              const color = diseaseColorMap[d.name] || DEFAULT_COLORS[i % DEFAULT_COLORS.length];
              return (
                <div key={d.name}>
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: color }} />
                      <span className="text-xs font-semibold text-gray-700">{d.nameBn || d.name}</span>
                    </div>
                    <span className="text-xs text-gray-600 font-bold">{d.count} কেস ({pct}%)</span>
                  </div>
                  <div className="h-1.5 bg-gray-200 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{ width: `${pct}%`, backgroundColor: color }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Legend */}
      {hasData && (
        <div className="space-y-2">
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider flex items-center gap-1">
            <Info size={11} /> রঙের কিংবদন্তি (প্রধান রোগ অনুযায়ী)
          </p>
          <div className="flex flex-wrap gap-2">
            {uniqueDiseases.map((disease) => (
              <div key={disease} className="flex items-center gap-1.5">
                <span
                  className="w-3 h-3 rounded-sm shrink-0"
                  style={{ backgroundColor: diseaseColorMap[disease] || '#9ca3af' }}
                />
                <span className="text-xs text-gray-600">{disease}</span>
              </div>
            ))}
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-sm bg-gray-200 shrink-0" />
              <span className="text-xs text-gray-400">কোনো ডেটা নেই</span>
            </div>
          </div>
          <p className="text-xs text-gray-400 flex items-center gap-1">
            <span className="inline-block w-12 h-2 rounded bg-gradient-to-r from-gray-200 to-red-500" />
            রঙের গাঢ়ত্ব = কেসের সংখ্যা বেশি
          </p>
        </div>
      )}

      {/* Top hotspots table */}
      {hasData && districtData.length > 0 && (
        <div>
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">শীর্ষ আক্রান্ত জেলা</p>
          <div className="overflow-x-auto rounded-xl border border-gray-100">
            <table className="w-full text-xs">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100">
                  <th className="text-left px-3 py-2 text-gray-500 font-semibold">#</th>
                  <th className="text-left px-3 py-2 text-gray-500 font-semibold">জেলা</th>
                  <th className="text-left px-3 py-2 text-gray-500 font-semibold">প্রধান রোগ</th>
                  <th className="text-right px-3 py-2 text-gray-500 font-semibold">মোট কেস</th>
                </tr>
              </thead>
              <tbody>
                {districtData
                  .sort((a, b) => b.totalCases - a.totalCases)
                  .slice(0, 8)
                  .map((d, i) => (
                    <tr
                      key={d.district}
                      className="border-b border-gray-50 hover:bg-green-50 cursor-pointer transition-colors"
                      onClick={() => setSelectedDistrict(selectedDistrict?.district === d.district ? null : d)}
                    >
                      <td className="px-3 py-2 text-gray-400 font-bold">{i + 1}</td>
                      <td className="px-3 py-2 font-semibold text-gray-800">{d.district}</td>
                      <td className="px-3 py-2">
                        <span className="flex items-center gap-1.5">
                          <span
                            className="w-2 h-2 rounded-full shrink-0"
                            style={{ backgroundColor: diseaseColorMap[d.topDisease] || '#9ca3af' }}
                          />
                          <span className="text-gray-700">{d.topDiseaseBn || d.topDisease}</span>
                        </span>
                      </td>
                      <td className="px-3 py-2 text-right font-bold text-gray-900">{d.totalCases}</td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
