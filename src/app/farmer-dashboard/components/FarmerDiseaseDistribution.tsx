'use client';
import { useEffect, useState } from 'react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';
import { DonutChartSkeleton } from '@/components/ui/SkeletonLoader';

const data = [
  { name: 'ব্লাস্ট রোগ', value: 18, color: '#16a34a' },
  { name: 'লেট ব্লাইট', value: 12, color: '#f59e0b' },
  { name: 'লিফ কার্ল', value: 8, color: '#ef4444' },
  { name: 'মরিচা রোগ', value: 6, color: '#3b82f6' },
  { name: 'অন্যান্য', value: 8, color: '#8b5cf6' },
];

const CustomTooltip = ({ active, payload }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white border border-green-100 rounded-xl px-3 py-2 shadow-lg text-sm">
        <p className="font-bold text-gray-800">{payload[0].name}</p>
        <p className="text-gray-600">শনাক্ত: <span className="font-bold text-gray-900">{payload[0].value}টি</span></p>
      </div>
    );
  }
  return null;
};

export default function FarmerDiseaseDistribution() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setMounted(true), 600);
    return () => clearTimeout(t);
  }, []);

  if (!mounted) {
    return <DonutChartSkeleton />;
  }

  return (
    <div className="card p-6 h-full">
      <div className="mb-4">
        <h3 className="text-base font-bold text-gray-900">রোগের বিতরণ</h3>
        <p className="text-sm text-gray-400">শনাক্তকৃত রোগের অনুপাত</p>
      </div>
      <ResponsiveContainer width="100%" height={200}>
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={55}
            outerRadius={85}
            paddingAngle={3}
            dataKey="value"
          >
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color} stroke="white" strokeWidth={2} />
            ))}
          </Pie>
          <Tooltip content={<CustomTooltip />} />
        </PieChart>
      </ResponsiveContainer>
      <div className="space-y-2 mt-2">
        {data.map((item, i) => (
          <div key={i} className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: item.color }} />
              <span className="text-xs text-gray-600 font-medium">{item.name}</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-20 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full"
                  style={{ width: `${(item.value / 52) * 100}%`, background: item.color }}
                />
              </div>
              <span className="text-xs font-bold text-gray-700 tabular-nums w-6 text-right">{item.value}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}