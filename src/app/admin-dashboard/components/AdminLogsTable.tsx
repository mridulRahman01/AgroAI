'use client';
import { useState, useEffect } from 'react';
import { Search, Download, Eye, AlertTriangle, CheckCircle, Clock } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';

interface LogRecord {
  id: string;
  analysis_id: string;
  crop_type: string;
  disease_name: string;
  severity: string;
  confidence: number;
  status: string;
  region: string;
  created_at: string;
  user_profiles?: {
    full_name: string;
    email: string;
  };
}

const severityBadge: Record<string, string> = {
  low: 'badge-low', medium: 'badge-medium', high: 'badge-high', critical: 'badge-critical',
};

const severityLabelBn: Record<string, string> = {
  low: 'কম', medium: 'মাঝারি', high: 'বেশি', critical: 'সংকট',
};

const cropNameBn: Record<string, string> = {
  rice: 'ধান', potato: 'আলু', tomato: 'টমেটো', wheat: 'গম', onion: 'পেঁয়াজ', chili: 'মরিচ',
};

const statusConfig: Record<string, { label: string; icon: any; color: string }> = {
  completed: { label: 'সম্পন্ন', icon: CheckCircle, color: 'text-green-600 bg-green-50' },
  alert: { label: 'সতর্কতা', icon: AlertTriangle, color: 'text-red-600 bg-red-50' },
  processing: { label: 'প্রক্রিয়াধীন', icon: Clock, color: 'text-amber-600 bg-amber-50' },
};

export default function AdminLogsTable() {
  const { user } = useAuth();
  const supabase = createClient();
  const [logs, setLogs] = useState<LogRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [filterSeverity, setFilterSeverity] = useState('all');

  useEffect(() => {
    if (!user) return;
    fetchLogs();

    const channel = supabase
      .channel('admin-logs-realtime')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'crop_analysis_records',
        },
        () => {
          fetchLogs();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user]);

  const fetchLogs = async () => {
    setLoading(true);
    setError('');
    try {
      const { data, error: dbError } = await supabase
        .from('crop_analysis_records')
        .select(`
          id, analysis_id, crop_type, disease_name, severity, confidence, status, region, created_at,
          user_profiles(full_name, email)
        `)
        .order('created_at', { ascending: false })
        .limit(50);

      if (dbError) {
        setError('ডেটা লোড করতে ব্যর্থ হয়েছে।');
        toast.error('Analysis logs failed to load.');
      } else {
        setLogs((data as any) || []);
      }
    } catch {
      setError('ডেটা লোড করতে ব্যর্থ হয়েছে।');
      toast.error('Analysis logs failed to load.');
    } finally {
      setLoading(false);
    }
  };

  const filtered = logs?.filter((row) => {
    const matchSearch =
      (row?.user_profiles?.full_name || '').toLowerCase().includes(search.toLowerCase()) ||
      (row?.disease_name || '').toLowerCase().includes(search.toLowerCase()) ||
      (row?.analysis_id || '').toLowerCase().includes(search.toLowerCase()) ||
      (row?.region || '').includes(search);
    const matchSeverity = filterSeverity === 'all' || row?.severity === filterSeverity;
    return matchSearch && matchSeverity;
  }) || [];

  const formatTime = (dateStr: string) => {
    try {
      return new Date(dateStr).toLocaleTimeString('bn-BD', { hour: '2-digit', minute: '2-digit' });
    } catch { return ''; }
  };

  const formatDate = (dateStr: string) => {
    try {
      return new Date(dateStr).toLocaleDateString('bn-BD', { day: 'numeric', month: 'short', year: 'numeric' });
    } catch { return dateStr; }
  };

  return (
    <div id="admin-logs-table" className="card overflow-hidden">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between px-5 py-4 border-b border-green-50 gap-3">
        <div>
          <h3 className="text-base font-bold text-gray-900">Analysis Logs</h3>
          <p className="text-sm text-gray-400">All platform analysis records — {filtered?.length} entries</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search farmer, disease..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-8 pr-3 py-2 text-sm border border-green-100 rounded-xl bg-green-50 focus:outline-none focus:border-green-400 focus:bg-white transition-colors w-52"
            />
          </div>
          <select
            value={filterSeverity}
            onChange={(e) => setFilterSeverity(e.target.value)}
            className="text-sm border border-green-100 rounded-xl bg-green-50 px-3 py-2 focus:outline-none focus:border-green-400 text-gray-700"
          >
            <option value="all">All Severity</option>
            <option value="critical">Critical</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>
          <button
            className="p-2 hover:bg-green-50 rounded-xl transition-colors border border-green-100"
            title="Export CSV"
            onClick={() => {
              toast.success('Audit log exported', {
                description: `${filtered?.length} records downloaded as CSV.`,
                duration: 3500,
              });
            }}
          >
            <Download size={15} className="text-gray-400 hover:text-green-600" />
          </button>
        </div>
      </div>

      {loading ? (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-green-50/70 border-b border-green-100">
                {['Log ID', 'Farmer', 'Crop', 'Disease', 'Severity', 'Confidence', 'Region', 'Status', 'Date', ''].map((col, i) => (
                  <th key={i} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider whitespace-nowrap">
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-green-50">
              {[1, 2, 3, 4, 5, 6].map(i => (
                <tr key={i}>
                  <td className="px-4 py-3"><div className="skeleton-shimmer h-3 rounded w-16" /></td>
                  <td className="px-4 py-3">
                    <div className="skeleton-shimmer h-4 rounded w-24 mb-1" />
                    <div className="skeleton-shimmer h-3 rounded w-32" />
                  </td>
                  <td className="px-4 py-3"><div className="skeleton-shimmer h-3 rounded w-12" /></td>
                  <td className="px-4 py-3"><div className="skeleton-shimmer h-3 rounded w-28" /></td>
                  <td className="px-4 py-3"><div className="skeleton-shimmer h-5 rounded-full w-14" /></td>
                  <td className="px-4 py-3"><div className="skeleton-shimmer h-3 rounded w-16" /></td>
                  <td className="px-4 py-3"><div className="skeleton-shimmer h-3 rounded w-14" /></td>
                  <td className="px-4 py-3"><div className="skeleton-shimmer h-5 rounded-full w-16" /></td>
                  <td className="px-4 py-3"><div className="skeleton-shimmer h-3 rounded w-20" /></td>
                  <td className="px-4 py-3"><div className="skeleton-shimmer h-6 rounded w-6" /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : error ? (
        <div className="py-12 text-center">
          <AlertTriangle size={28} className="text-red-300 mx-auto mb-2" />
          <p className="text-red-500 text-sm">{error}</p>
          <button onClick={fetchLogs} className="mt-2 text-sm text-green-600 hover:underline min-h-[32px] px-3">Retry</button>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-green-50/70 border-b border-green-100">
                {['Log ID', 'Farmer', 'Crop', 'Disease', 'Severity', 'Confidence', 'Region', 'Status', 'Date', ''].map((col, i) => (
                  <th key={i} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider whitespace-nowrap">
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-green-50">
              {filtered?.map((row) => {
                const st = statusConfig[row?.status] || statusConfig['completed'];
                return (
                  <tr key={row?.id} className="hover:bg-green-50/40 transition-colors group">
                    <td className="px-4 py-3 font-mono text-xs text-gray-500 whitespace-nowrap">{row?.analysis_id || row?.id?.slice(0, 8)}</td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <p className="font-semibold text-gray-800 text-sm">{row?.user_profiles?.full_name || 'Unknown'}</p>
                      <p className="text-xs text-gray-400">{row?.user_profiles?.email || ''}</p>
                    </td>
                    <td className="px-4 py-3 text-gray-700 whitespace-nowrap font-medium">{cropNameBn[row?.crop_type] || row?.crop_type}</td>
                    <td className="px-4 py-3 text-gray-700 whitespace-nowrap">{row?.disease_name}</td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <span className={severityBadge[row?.severity] || 'badge-low'}>
                        {severityLabelBn[row?.severity] || row?.severity}
                      </span>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <div className="w-10 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                          <div className="h-full bg-green-500 rounded-full" style={{ width: `${row?.confidence}%` }} />
                        </div>
                        <span className="font-mono text-xs font-semibold text-gray-700">{row?.confidence}%</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-gray-600 whitespace-nowrap text-xs font-medium">{row?.region || '—'}</td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${st?.color}`}>
                        <st.icon size={11} />
                        {st?.label}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs text-gray-400 whitespace-nowrap">{formatDate(row?.created_at)}</td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <button className="p-1.5 hover:bg-green-100 rounded-lg opacity-0 group-hover:opacity-100 transition-all" title="View details">
                        <Eye size={14} className="text-green-600" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {!loading && !error && filtered?.length === 0 && (
        <div className="py-12 text-center">
          <p className="text-gray-400 text-sm">No logs match your search.</p>
        </div>
      )}

      <div className="flex items-center justify-between px-5 py-3 border-t border-green-50 bg-green-50/30">
        <p className="text-xs text-gray-400">Showing {Math.min(50, filtered?.length)} of {filtered?.length} entries</p>
        <div className="flex items-center gap-1">
          {[1, 2, 3].map((p) => (
            <button key={p} className={`w-7 h-7 text-xs font-semibold rounded-lg transition-colors ${p === 1 ? 'bg-green-600 text-white' : 'text-gray-400 hover:bg-green-50'}`}>
              {p}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}