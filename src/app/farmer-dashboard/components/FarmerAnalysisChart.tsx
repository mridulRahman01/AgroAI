'use client';
import { useEffect, useState } from 'react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Legend, defs, linearGradient, stop
} from 'recharts';
import { ChartSkeleton } from '@/components/ui/SkeletonLoader';

const data = [
  { week: 'জান ১', analyses: 3, diseases: 2 },
  { week: 'জান ২', analyses: 5, diseases: 4 },
  { week: 'জান ৩', analyses: 4, diseases: 2 },
  { week: 'ফেব ১', analyses: 7, diseases: 5 },
  { week: 'ফেব ২', analyses: 6, diseases: 3 },
  { week: 'ফেব ৩', analyses: 9, diseases: 7 },
  { week: 'মার্চ ১', analyses: 8, diseases: 6 },
  { week: 'মার্চ ২', analyses: 10, diseases: 8 },
];

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white border border-green-100 rounded-xl px-4 py-3 shadow-lg text-sm">
        <p className="font-bold text-gray-800 mb-2">{label}</p>
        {payload.map((p: any, i: number) => (
          <div key={i} className="flex items-center gap-2">
            <div className="w-2.5 h-2.5 rounded-full" style={{ background: p.color }} />
            <span className="text-gray-600">{p.name}:</span>
            <span className="font-bold text-gray-900">{p.value}</span>
          </div>
        ))}
      </div>
    );
  }
  return null;
};

export default function FarmerAnalysisChart() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setMounted(true), 400);
    return () => clearTimeout(t);
  }, []);

  if (!mounted) {
    return <ChartSkeleton height={280} />;
  }

  return (
    <div className="card p-4 sm:p-6">
      <div className="flex items-center justify-between mb-4 sm:mb-6">
        <div>
          <h3 className="text-base font-bold text-gray-900">বিশ্লেষণের প্রবণতা</h3>
          <p className="text-xs sm:text-sm text-gray-400">সাপ্তাহিক বিশ্লেষণ ও রোগ শনাক্তকরণ</p>
        </div>
        <div className="flex items-center gap-1 bg-green-50 border border-green-100 rounded-xl p-1">
          {['সাপ্তাহিক', 'মাসিক'].map((label, i) => (
            <button
              key={i}
              className={`text-xs font-semibold px-3 py-2 rounded-lg transition-colors min-h-[40px] min-w-[60px] ${
                i === 0 ? 'bg-white text-green-700 shadow-sm' : 'text-gray-400 hover:text-gray-600'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
      <ResponsiveContainer width="100%" height={280}>
        <AreaChart data={data} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
          <defs>
            <linearGradient id="analysisGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#16a34a" stopOpacity={0.2} />
              <stop offset="95%" stopColor="#16a34a" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="diseaseGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#ef4444" stopOpacity={0.15} />
              <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#dcfce7" vertical={false} />
          <XAxis dataKey="week" tick={{ fontSize: 11, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fontSize: 11, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
          <Tooltip content={<CustomTooltip />} />
          <Legend
            iconType="circle"
            iconSize={8}
            formatter={(value) => <span className="text-xs text-gray-600 font-medium">{value}</span>}
          />
          <Area
            type="monotone"
            dataKey="analyses"
            name="মোট বিশ্লেষণ"
            stroke="#16a34a"
            strokeWidth={2.5}
            fill="url(#analysisGrad)"
            dot={{ fill: '#16a34a', strokeWidth: 0, r: 3 }}
            activeDot={{ r: 5, fill: '#16a34a' }}
          />
          <Area
            type="monotone"
            dataKey="diseases"
            name="রোগ শনাক্ত"
            stroke="#ef4444"
            strokeWidth={2}
            fill="url(#diseaseGrad)"
            dot={{ fill: '#ef4444', strokeWidth: 0, r: 3 }}
            activeDot={{ r: 5, fill: '#ef4444' }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}