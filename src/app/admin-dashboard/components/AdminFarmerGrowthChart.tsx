'use client';
import { useEffect, useState } from 'react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer
} from 'recharts';

const data = [
  { month: 'অক্টো', farmers: 4200 },
  { month: 'নভে', farmers: 5800 },
  { month: 'ডিসে', farmers: 6400 },
  { month: 'জান', farmers: 7900 },
  { month: 'ফেব', farmers: 9200 },
  { month: 'মার্চ', farmers: 12847 },
];

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white border border-green-100 rounded-xl px-4 py-3 shadow-lg text-sm">
        <p className="font-bold text-gray-800 mb-1">{label} ২০২৫-২৬</p>
        <p className="text-gray-600">কৃষক: <span className="font-bold text-gray-900">{payload[0].value.toLocaleString()}</span></p>
      </div>
    );
  }
  return null;
};

export default function AdminFarmerGrowthChart() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setMounted(true), 700);
    return () => clearTimeout(t);
  }, []);

  if (!mounted) {
    return (
      <div className="card p-6">
        <div className="flex items-center justify-between mb-5">
          <div className="space-y-2">
            <div className="skeleton-shimmer h-5 rounded w-32" />
            <div className="skeleton-shimmer h-3 rounded w-52" />
          </div>
          <div className="text-right space-y-1">
            <div className="skeleton-shimmer h-6 rounded w-16 ml-auto" />
            <div className="skeleton-shimmer h-3 rounded w-24" />
          </div>
        </div>
        <div className="h-[240px] bg-gray-50 rounded-xl flex items-end gap-6 px-8 pb-4 relative overflow-hidden">
          <div className="absolute inset-0 skeleton-shimmer rounded-xl opacity-30" />
          {[35, 48, 52, 65, 75, 100].map((h, i) => (
            <div key={i} className="flex-1 flex flex-col items-center gap-2">
              <div className="skeleton-shimmer w-3 h-3 rounded-full" />
              <div className="skeleton-shimmer w-0.5 flex-1 rounded" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="card p-6">
      <div className="flex items-center justify-between mb-5">
        <div>
          <h3 className="text-base font-bold text-gray-900">Farmer Growth</h3>
          <p className="text-sm text-gray-400">Registered farmers — Oct 2025 to Mar 2026</p>
        </div>
        <div className="text-right">
          <p className="text-xl font-bold text-green-600 tabular-nums">+205%</p>
          <p className="text-xs text-gray-400">6-month growth</p>
        </div>
      </div>
      <ResponsiveContainer width="100%" height={240}>
        <LineChart data={data} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#dcfce7" vertical={false} />
          <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fontSize: 10, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
          <Tooltip content={<CustomTooltip />} />
          <Line
            type="monotone"
            dataKey="farmers"
            stroke="#16a34a"
            strokeWidth={3}
            dot={{ fill: '#16a34a', strokeWidth: 0, r: 5 }}
            activeDot={{ r: 7, fill: '#16a34a', stroke: 'white', strokeWidth: 2 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}