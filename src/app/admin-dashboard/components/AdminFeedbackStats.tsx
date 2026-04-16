'use client';
import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Star, MessageSquare, Loader2, AlertCircle, TrendingUp, RefreshCw } from 'lucide-react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer
} from 'recharts';

interface FeedbackRow {
  rating: number;
  comment: string;
  created_at: string;
}

interface FeedbackStats {
  total: number;
  average: number;
  distribution: Record<number, number>;
  recent: FeedbackRow[];
  trend: { date: string; avg: number }[];
}

export default function AdminFeedbackStats() {
  const [stats, setStats] = useState<FeedbackStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    setLoading(true);
    setError('');
    try {
      const supabase = createClient();
      const { data, error: fetchError } = await supabase
        .from('analysis_feedback')
        .select('rating, comment, created_at')
        .order('created_at', { ascending: false });

      if (fetchError) {
        setError('ফিডব্যাক ডেটা লোড করতে সমস্যা হয়েছে।');
        return;
      }

      const rows = (data || []) as FeedbackRow[];
      const total = rows.length;
      const average = total > 0 ? rows.reduce((s, r) => s + r.rating, 0) / total : 0;
      const distribution: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
      rows.forEach((r) => { distribution[r.rating] = (distribution[r.rating] || 0) + 1; });

      // Build 7-day trend
      const trendMap: Record<string, { sum: number; count: number }> = {};
      rows.forEach((r) => {
        const d = new Date(r.created_at).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' });
        if (!trendMap[d]) trendMap[d] = { sum: 0, count: 0 };
        trendMap[d].sum += r.rating;
        trendMap[d].count++;
      });
      const trend = Object.entries(trendMap)
        .slice(0, 7)
        .reverse()
        .map(([date, val]) => ({ date, avg: parseFloat((val.sum / val.count).toFixed(1)) }));

      setStats({ total, average, distribution, recent: rows.slice(0, 5), trend });
    } catch {
      setError('ফিডব্যাক ডেটা লোড করতে সমস্যা হয়েছে।');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="card p-6">
        <div className="flex items-center justify-center h-32">
          <Loader2 size={22} className="animate-spin text-green-500" />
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
        <button onClick={fetchStats} className="flex items-center gap-2 text-sm text-green-600 hover:underline">
          <RefreshCw size={14} /> পুনরায় চেষ্টা করুন
        </button>
      </div>
    );
  }

  const avg = stats?.average || 0;
  const total = stats?.total || 0;

  return (
    <div className="card p-6 space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <MessageSquare size={16} className="text-amber-500 shrink-0" />
          <h3 className="text-base font-bold text-gray-900">ব্যবহারকারীর ফিডব্যাক</h3>
        </div>
        <button onClick={fetchStats} className="p-1.5 hover:bg-amber-50 rounded-lg transition-colors" title="রিফ্রেশ">
          <RefreshCw size={14} className="text-gray-400" />
        </button>
      </div>

      {total === 0 ? (
        <p className="text-sm text-gray-400 text-center py-6">এখনো কোনো ফিডব্যাক পাওয়া যায়নি।</p>
      ) : (
        <>
          {/* Average rating */}
          <div className="flex items-center gap-4 bg-amber-50 rounded-2xl p-4 border border-amber-100">
            <div className="text-center shrink-0">
              <p className="text-3xl font-bold text-amber-600 tabular-nums">{avg.toFixed(1)}</p>
              <div className="flex items-center gap-0.5 justify-center mt-1">
                {[1, 2, 3, 4, 5].map((s) => (
                  <Star
                    key={s}
                    size={14}
                    className={s <= Math.round(avg) ? 'fill-amber-400 text-amber-400' : 'fill-gray-200 text-gray-200'}
                  />
                ))}
              </div>
              <p className="text-xs text-gray-500 mt-1">{total} রিভিউ</p>
            </div>
            <div className="flex-1 space-y-1.5 min-w-0">
              {[5, 4, 3, 2, 1].map((star) => {
                const count = stats?.distribution[star] || 0;
                const pct = total > 0 ? Math.round((count / total) * 100) : 0;
                return (
                  <div key={star} className="flex items-center gap-2">
                    <span className="text-xs text-gray-500 w-4 text-right">{star}</span>
                    <Star size={10} className="fill-amber-400 text-amber-400 shrink-0" />
                    <div className="flex-1 h-1.5 bg-gray-200 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-amber-400 rounded-full transition-all duration-500"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <span className="text-xs text-gray-400 w-6 text-right">{count}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Rating trend chart */}
          {stats?.trend && stats.trend.length > 1 && (
            <div>
              <div className="flex items-center gap-2 mb-3">
                <TrendingUp size={13} className="text-green-600" />
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">রেটিং ট্রেন্ড</p>
              </div>
              <ResponsiveContainer width="100%" height={80}>
                <LineChart data={stats.trend} margin={{ top: 0, right: 10, left: -30, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#fef3c7" vertical={false} />
                  <XAxis dataKey="date" tick={{ fontSize: 9, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
                  <YAxis domain={[1, 5]} tick={{ fontSize: 9, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{ fontSize: 11, borderRadius: 8, border: '1px solid #fde68a' }}
                    formatter={(v: any) => [`${v} ⭐`, 'গড় রেটিং']}
                  />
                  <Line
                    type="monotone"
                    dataKey="avg"
                    stroke="#f59e0b"
                    strokeWidth={2}
                    dot={{ fill: '#f59e0b', r: 3 }}
                    activeDot={{ r: 5 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}

          {/* Recent comments */}
          {stats?.recent && stats.recent.filter((r) => r.comment?.trim()).length > 0 && (
            <div>
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">সাম্প্রতিক মন্তব্য</p>
              <div className="space-y-2">
                {stats.recent
                  .filter((r) => r.comment?.trim())
                  .slice(0, 4)
                  .map((r, i) => (
                    <div key={i} className="bg-gray-50 rounded-xl p-3 border border-gray-100">
                      <div className="flex items-center gap-1 mb-1">
                        {[1, 2, 3, 4, 5].map((s) => (
                          <Star
                            key={s}
                            size={11}
                            className={s <= r.rating ? 'fill-amber-400 text-amber-400' : 'fill-gray-200 text-gray-200'}
                          />
                        ))}
                        <span className="text-xs text-gray-400 ml-1">
                          {new Date(r.created_at).toLocaleDateString('bn-BD')}
                        </span>
                      </div>
                      <p className="text-xs text-gray-700 leading-relaxed">{r.comment}</p>
                    </div>
                  ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
