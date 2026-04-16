'use client';
import { useEffect, useState } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Cell
} from 'recharts';
import { createClient } from '@/lib/supabase/client';
import { TrendingUp } from 'lucide-react';

interface DiseaseCount {
  disease: string;
  count: number;
  color: string;
}

const COLORS = ['#ef4444', '#f59e0b', '#8b5cf6', '#3b82f6', '#ec4899', '#16a34a', '#06b6d4', '#84cc16'];

const FALLBACK_DATA: DiseaseCount[] = [
  { disease: 'Rice Blast', count: 0, color: '#ef4444' },
  { disease: 'Late Blight', count: 0, color: '#f59e0b' },
  { disease: 'Leaf Curl', count: 0, color: '#8b5cf6' },
  { disease: 'Wheat Rust', count: 0, color: '#3b82f6' },
  { disease: 'Anthracnose', count: 0, color: '#ec4899' },
];

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white border border-green-100 rounded-xl px-4 py-3 shadow-lg text-sm">
        <p className="font-bold text-gray-800 mb-1">{label}</p>
        <p className="text-gray-600">শনাক্ত: <span className="font-bold text-gray-900">{payload[0].value.toLocaleString()}</span> কেস</p>
      </div>
    );
  }
  return null;
};

export default function AdminDiseaseBarChart() {
  const [mounted, setMounted] = useState(false);
  const [data, setData] = useState<DiseaseCount[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const t = setTimeout(() => setMounted(true), 300);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    fetchDiseaseData();
  }, []);

  const fetchDiseaseData = async () => {
    setLoading(true);
    try {
      const supabase = createClient();
      const { data: records, error } = await supabase
        .from('crop_analysis_records')
        .select('disease_name')
        .not('disease_name', 'is', null);

      if (error || !records || records.length === 0) {
        setData(FALLBACK_DATA);
        return;
      }

      // Count occurrences of each disease
      const counts: Record<string, number> = {};
      records.forEach((r) => {
        const name = r.disease_name?.trim();
        if (name) counts[name] = (counts[name] || 0) + 1;
      });

      const sorted = Object.entries(counts)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 8)
        .map(([disease, count], i) => ({
          disease,
          count,
          color: COLORS[i % COLORS.length],
        }));

      setData(sorted.length > 0 ? sorted : FALLBACK_DATA);
    } catch {
      setData(FALLBACK_DATA);
    } finally {
      setLoading(false);
    }
  };

  if (!mounted || loading) {
    return (
      <div className="card p-6">
        <div className="mb-5 space-y-2">
          <div className="skeleton-shimmer h-5 rounded w-48" />
          <div className="skeleton-shimmer h-3 rounded w-64" />
        </div>
        <div className="space-y-3 h-[240px] flex flex-col justify-center">
          {[90, 70, 55, 48, 40, 35, 28, 22].map((w, i) => (
            <div key={i} className="flex items-center gap-3">
              <div className="skeleton-shimmer h-3 rounded w-20 shrink-0" />
              <div className="skeleton-shimmer h-4 rounded" style={{ width: `${w}%` }} />
            </div>
          ))}
        </div>
      </div>
    );
  }

  const totalCases = data.reduce((s, d) => s + d.count, 0);

  return (
    <div className="card p-6">
      <div className="flex items-start justify-between mb-5">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <TrendingUp size={16} className="text-red-500" />
            <h3 className="text-base font-bold text-gray-900">সর্বাধিক শনাক্তকৃত রোগ</h3>
          </div>
          <p className="text-sm text-gray-400">প্ল্যাটফর্মে সর্বকালীন রোগ শনাক্তের সংখ্যা</p>
        </div>
        <div className="text-right">
          <p className="text-xl font-bold text-red-500 tabular-nums">{totalCases.toLocaleString()}</p>
          <p className="text-xs text-gray-400">মোট কেস</p>
        </div>
      </div>
      {data.every(d => d.count === 0) ? (
        <div className="flex flex-col items-center justify-center h-[200px] text-gray-400">
          <TrendingUp size={32} className="mb-2 opacity-30" />
          <p className="text-sm">এখনো কোনো রোগ শনাক্ত হয়নি</p>
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={240}>
          <BarChart data={data} layout="vertical" margin={{ top: 0, right: 20, left: 10, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#dcfce7" horizontal={false} />
            <XAxis type="number" tick={{ fontSize: 10, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
            <YAxis
              type="category"
              dataKey="disease"
              tick={{ fontSize: 11, fill: '#6b7280' }}
              axisLine={false}
              tickLine={false}
              width={90}
            />
            <Tooltip content={<CustomTooltip />} />
            <Bar dataKey="count" radius={[0, 6, 6, 0]} barSize={16}>
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} opacity={0.85} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}