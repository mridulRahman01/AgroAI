'use client';
import { useEffect, useState } from 'react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer
} from 'recharts';

const data = [
  { date: 'মার্চ ১', analyses: 1240, farmers: 820 },
  { date: 'মার্চ ২', analyses: 1380, farmers: 910 },
  { date: 'মার্চ ৩', analyses: 1120, farmers: 760 },
  { date: 'মার্চ ৪', analyses: 1580, farmers: 1050 },
  { date: 'মার্চ ৫', analyses: 1690, farmers: 1120 },
  { date: 'মার্চ ৬', analyses: 1450, farmers: 960 },
  { date: 'মার্চ ৭', analyses: 980, farmers: 650 },
  { date: 'মার্চ ৮', analyses: 1820, farmers: 1210 },
  { date: 'মার্চ ৯', analyses: 2100, farmers: 1380 },
  { date: 'মার্চ ১০', analyses: 1960, farmers: 1290 },
  { date: 'মার্চ ১১', analyses: 2240, farmers: 1480 },
  { date: 'মার্চ ১২', analyses: 2380, farmers: 1560 },
  { date: 'মার্চ ১৩', analyses: 2150, farmers: 1420 },
  { date: 'মার্চ ১৪', analyses: 2480, farmers: 1640 },
];

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white border border-green-100 rounded-xl px-4 py-3 shadow-lg text-sm">
        <p className="font-bold text-gray-800 mb-2">{label}</p>
        {payload.map((p: any, i: number) => (
          <div key={i} className="flex items-center gap-2 mb-1">
            <div className="w-2.5 h-2.5 rounded-full" style={{ background: p.color }} />
            <span className="text-gray-600">{p.name}:</span>
            <span className="font-bold text-gray-900">{p.value.toLocaleString()}</span>
          </div>
        ))}
      </div>
    );
  }
  return null;
};

export default function AdminAnalysisVolumeChart() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setMounted(true), 300);
    return () => clearTimeout(t);
  }, []);

  if (!mounted) {
    return (
      <div className="card p-6 animate-pulse">
        <div className="flex items-center justify-between mb-6">
          <div className="space-y-2">
            <div className="h-5 bg-gray-100 rounded w-44" />
            <div className="h-3 bg-gray-100 rounded w-60" />
          </div>
          <div className="text-right space-y-1">
            <div className="h-7 bg-gray-100 rounded w-20 ml-auto" />
            <div className="h-3 bg-gray-100 rounded w-28" />
          </div>
        </div>
        <div className="h-[220px] bg-gray-50 rounded-xl flex items-end gap-1 px-4 pb-4">
          {[55, 65, 45, 75, 80, 70, 40, 85, 95, 90, 100, 105, 98, 110].map((h, i) => (
            <div key={i} className="flex-1 bg-gray-100 rounded-t" style={{ height: `${(h / 110) * 100}%` }} />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="card p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-base font-bold text-gray-900">Daily Analysis Volume</h3>
          <p className="text-sm text-gray-400">Platform-wide analysis requests — March 2026</p>
        </div>
        <div className="text-right">
          <p className="text-2xl font-bold text-green-600 tabular-nums">2,480</p>
          <p className="text-xs text-gray-400">today's analyses</p>
        </div>
      </div>
      <ResponsiveContainer width="100%" height={220}>
        <AreaChart data={data} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
          <defs>
            <linearGradient id="adminAnalysisGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#16a34a" stopOpacity={0.25} />
              <stop offset="95%" stopColor="#16a34a" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="adminFarmerGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.2} />
              <stop offset="95%" stopColor="#f59e0b" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#dcfce7" vertical={false} />
          <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#9ca3af' }} axisLine={false} tickLine={false} interval={2} />
          <YAxis tick={{ fontSize: 10, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
          <Tooltip content={<CustomTooltip />} />
          <Area
            type="monotone"
            dataKey="analyses"
            name="Analyses"
            stroke="#16a34a"
            strokeWidth={2.5}
            fill="url(#adminAnalysisGrad)"
          />
          <Area
            type="monotone"
            dataKey="farmers"
            name="Active Farmers"
            stroke="#f59e0b"
            strokeWidth={2}
            fill="url(#adminFarmerGrad)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}