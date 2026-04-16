'use client';
import { useState, useEffect } from 'react';
import { Search, ChevronUp, ChevronDown, Eye, Download, AlertTriangle } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';
import { TableSkeleton } from '@/components/ui/SkeletonLoader';

interface AnalysisRecord {
  id: string;
  crop_type: string;
  disease_name: string;
  severity: string;
  confidence: number;
  status: string;
  created_at: string;
  analysis_id: string;
}

const cropEmoji: Record<string, string> = {
  rice: '🌾', potato: '🥔', tomato: '🍅', wheat: '🌿', onion: '🧅', chili: '🌶️',
};

const cropNameBn: Record<string, string> = {
  rice: 'ধান', potato: 'আলু', tomato: 'টমেটো', wheat: 'গম', onion: 'পেঁয়াজ', chili: 'মরিচ',
};

const severityConfig: Record<string, string> = {
  low: 'badge-low', medium: 'badge-medium', high: 'badge-high', critical: 'badge-critical',
};

const severityLabelBn: Record<string, string> = {
  low: 'কম', medium: 'মাঝারি', high: 'বেশি', critical: 'সংকট',
};

const statusConfig: Record<string, string> = {
  completed: 'bg-green-100 text-green-700',
  processing: 'bg-amber-100 text-amber-700',
  alert: 'bg-red-100 text-red-700',
};

const statusLabelBn: Record<string, string> = {
  completed: 'সম্পন্ন', processing: 'প্রক্রিয়াধীন', alert: 'সতর্কতা',
};

export default function FarmerAnalysisTable() {
  const { user } = useAuth();
  const supabase = createClient();
  const [records, setRecords] = useState<AnalysisRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [sortField, setSortField] = useState<string>('created_at');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');

  useEffect(() => {
    if (!user) return;
    fetchRecords();

    const channel = supabase
      .channel('farmer-table-realtime')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'crop_analysis_records',
          filter: `user_id=eq.${user.id}`,
        },
        () => {
          fetchRecords();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user]);

  const fetchRecords = async () => {
    setLoading(true);
    setError('');
    try {
      const { data, error: dbError } = await supabase
        .from('crop_analysis_records')
        .select('id, crop_type, disease_name, severity, confidence, status, created_at, analysis_id')
        .eq('user_id', user?.id)
        .order('created_at', { ascending: false })
        .limit(50);

      if (dbError) {
        setError('ডেটা লোড করতে ব্যর্থ হয়েছে।');
        toast.error('বিশ্লেষণ ইতিহাস লোড করতে ব্যর্থ হয়েছে।');
      } else {
        setRecords(data || []);
      }
    } catch {
      setError('ডেটা লোড করতে ব্যর্থ হয়েছে।');
      toast.error('বিশ্লেষণ ইতিহাস লোড করতে ব্যর্থ হয়েছে।');
    } finally {
      setLoading(false);
    }
  };

  const handleSort = (field: string) => {
    if (sortField === field) {
      setSortDir(sortDir === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDir('desc');
    }
  };

  const filtered = records?.filter(
    (row) =>
      (cropNameBn[row?.crop_type] || row?.crop_type || '').toLowerCase().includes(search.toLowerCase()) ||
      (row?.disease_name || '').toLowerCase().includes(search.toLowerCase()) ||
      (row?.analysis_id || '').toLowerCase().includes(search.toLowerCase())
  ) || [];

  const SortIcon = ({ field }: { field: string }) => (
    <span className="ml-1 inline-flex flex-col gap-0">
      <ChevronUp size={10} className={sortField === field && sortDir === 'asc' ? 'text-green-600' : 'text-gray-300'} />
      <ChevronDown size={10} className={sortField === field && sortDir === 'desc' ? 'text-green-600' : 'text-gray-300'} />
    </span>
  );

  const formatDate = (dateStr: string) => {
    try {
      return new Date(dateStr).toLocaleDateString('bn-BD', { day: 'numeric', month: 'short' });
    } catch {
      return dateStr;
    }
  };

  return (
    <div id="farmer-analysis-table" className="card overflow-hidden">
      <div className="flex items-center justify-between px-5 py-4 border-b border-green-50">
        <div>
          <h3 className="text-base font-bold text-gray-900">বিশ্লেষণের ইতিহাস</h3>
          <p className="text-sm text-gray-400">{filtered?.length}টি রেকর্ড</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="খুঁজুন..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-8 pr-3 py-2 text-sm border border-green-100 rounded-xl bg-green-50 focus:outline-none focus:border-green-400 focus:bg-white transition-colors w-40"
            />
          </div>
          <button className="p-2 hover:bg-green-50 rounded-xl transition-colors" title="CSV ডাউনলোড করুন">
            <Download size={15} className="text-gray-400 hover:text-green-600" />
          </button>
        </div>
      </div>

      {loading ? (
        <TableSkeleton rows={5} cols={8} />
      ) : error ? (
        <div className="py-12 text-center">
          <AlertTriangle size={28} className="text-red-300 mx-auto mb-2" />
          <p className="text-red-500 text-sm">{error}</p>
          <button onClick={fetchRecords} className="mt-2 text-sm text-green-600 hover:underline min-h-[32px] px-3">আবার চেষ্টা করুন</button>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-green-50/70 border-b border-green-100">
                {[
                  { key: 'analysis_id', label: 'আইডি' },
                  { key: 'crop_type', label: 'ফসল' },
                  { key: 'disease_name', label: 'রোগ' },
                  { key: 'severity', label: 'তীব্রতা' },
                  { key: 'confidence', label: 'নির্ভুলতা' },
                  { key: 'status', label: 'অবস্থা' },
                  { key: 'created_at', label: 'তারিখ' },
                  { key: 'actions', label: '' },
                ].map((col) => (
                  <th
                    key={col.key}
                    onClick={() => col.key !== 'actions' && handleSort(col.key)}
                    className={`px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider whitespace-nowrap ${
                      col.key !== 'actions' ? 'cursor-pointer hover:text-gray-700 select-none' : ''
                    }`}
                  >
                    {col.label}
                    {col.key !== 'actions' && <SortIcon field={col.key} />}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-green-50">
              {filtered?.map((row) => (
                <tr key={row?.id} className="hover:bg-green-50/50 transition-colors group">
                  <td className="px-4 py-3 font-mono text-xs text-gray-500 whitespace-nowrap">{row?.analysis_id || row?.id?.slice(0, 8)}</td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <div className="flex items-center gap-2">
                      <span className="text-base">{cropEmoji[row?.crop_type] || '🌱'}</span>
                      <span className="font-semibold text-gray-800">{cropNameBn[row?.crop_type] || row?.crop_type}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-gray-700 whitespace-nowrap">{row?.disease_name}</td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <span className={severityConfig[row?.severity] || 'badge-low'}>
                      {severityLabelBn[row?.severity] || row?.severity}
                    </span>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <div className="flex items-center gap-2">
                      <div className="w-12 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                        <div className="h-full bg-green-500 rounded-full" style={{ width: `${row?.confidence}%` }} />
                      </div>
                      <span className="font-mono text-xs font-semibold text-gray-700">{row?.confidence}%</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${statusConfig[row?.status] || 'bg-gray-100 text-gray-600'}`}>
                      {statusLabelBn[row?.status] || row?.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs text-gray-400 whitespace-nowrap">{formatDate(row?.created_at)}</td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button className="p-1.5 hover:bg-green-100 rounded-lg transition-colors" title="বিস্তারিত দেখুন">
                        <Eye size={14} className="text-green-600" />
                      </button>
                      <button className="p-1.5 hover:bg-blue-50 rounded-lg transition-colors" title="ডাউনলোড করুন">
                        <Download size={14} className="text-blue-500" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {!loading && !error && filtered?.length === 0 && (
        <div className="py-12 text-center">
          <p className="text-gray-400 text-sm">কোনো বিশ্লেষণ পাওয়া যায়নি।</p>
        </div>
      )}

      <div className="flex items-center justify-between px-5 py-3 border-t border-green-50 bg-green-50/30">
        <p className="text-xs text-gray-400">{filtered?.length}টির মধ্যে ১-{Math.min(20, filtered?.length)} দেখাচ্ছে</p>
        <div className="flex items-center gap-1">
          {[1, 2, 3].map((p) => (
            <button
              key={p}
              className={`w-7 h-7 text-xs font-semibold rounded-lg transition-colors ${
                p === 1 ? 'bg-green-600 text-white' : 'text-gray-400 hover:bg-green-50'
              }`}
            >
              {p}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}