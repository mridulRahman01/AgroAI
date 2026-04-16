import { Server, Cpu, Database, Zap, CheckCircle, AlertCircle } from 'lucide-react';

const metrics = [
  { label: 'API Response Time', value: '142ms', status: 'good', icon: Zap, bar: 85 },
  { label: 'AI Model Uptime', value: '99.8%', status: 'good', icon: Cpu, bar: 99 },
  { label: 'Database Load', value: '67%', status: 'warning', icon: Database, bar: 67 },
  { label: 'Storage Used', value: '43%', status: 'good', icon: Server, bar: 43 },
];

const statusColor = {
  good: { dot: 'bg-green-500', bar: 'bg-green-500', text: 'text-green-600', badge: 'bg-green-100 text-green-700' },
  warning: { dot: 'bg-amber-500', bar: 'bg-amber-500', text: 'text-amber-600', badge: 'bg-amber-100 text-amber-700' },
  critical: { dot: 'bg-red-500', bar: 'bg-red-500', text: 'text-red-600', badge: 'bg-red-100 text-red-700' },
};

export default function AdminSystemHealth() {
  return (
    <div className="card p-5">
      <div className="flex items-center justify-between mb-5">
        <div>
          <h3 className="text-base font-bold text-gray-900">System Health</h3>
          <p className="text-sm text-gray-400">Real-time platform status</p>
        </div>
        <div className="flex items-center gap-1.5 bg-green-50 border border-green-200 px-3 py-1.5 rounded-full">
          <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
          <span className="text-xs font-bold text-green-700">All Systems Operational</span>
        </div>
      </div>

      <div className="space-y-4">
        {metrics.map((m, i) => {
          const sc = statusColor[m.status as keyof typeof statusColor];
          return (
            <div key={i}>
              <div className="flex items-center justify-between mb-1.5">
                <div className="flex items-center gap-2">
                  <m.icon size={14} className="text-gray-400" />
                  <span className="text-sm font-medium text-gray-700">{m.label}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`text-sm font-bold font-mono tabular-nums ${sc.text}`}>{m.value}</span>
                  {m.status === 'good' ? (
                    <CheckCircle size={13} className="text-green-500" />
                  ) : (
                    <AlertCircle size={13} className="text-amber-500" />
                  )}
                </div>
              </div>
              <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                <div
                  className={`h-full ${sc.bar} rounded-full transition-all duration-700`}
                  style={{ width: `${m.bar}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* Gemini AI status */}
      <div className="mt-5 pt-4 border-t border-green-50">
        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">AI Services</p>
        <div className="space-y-2">
          {[
            { name: 'Gemini Vision API', status: 'Operational', latency: '892ms' },
            { name: 'Bangla NLP Model', status: 'Operational', latency: '234ms' },
            { name: 'Disease DB Sync', status: 'Syncing', latency: '—' },
          ].map((svc, i) => (
            <div key={i} className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className={`w-2 h-2 rounded-full ${
                  svc.status === 'Operational' ? 'bg-green-500' : 'bg-amber-500 animate-pulse'
                }`} />
                <span className="text-xs text-gray-600">{svc.name}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono text-gray-400">{svc.latency}</span>
                <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                  svc.status === 'Operational' ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'
                }`}>
                  {svc.status}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}