'use client';
import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { CheckCircle, AlertTriangle, Leaf, ExternalLink, X, BookOpen } from 'lucide-react';
import { useRouter } from 'next/navigation';
import type { AnalysisResultData } from './CropAnalysisMain';

interface DiseaseTip {
  id: string;
  crop_type: string;
  crop_name_bn: string;
  disease_name: string;
  disease_name_bn: string;
  prevention_tips: string[];
  symptoms: string;
  severity_level: string;
  season: string;
}

const SEVERITY_CONFIG: Record<string, { label: string; color: string }> = {
  low: { label: 'কম', color: 'bg-green-100 text-green-700 border-green-200' },
  medium: { label: 'মাঝারি', color: 'bg-yellow-100 text-yellow-700 border-yellow-200' },
  high: { label: 'বেশি', color: 'bg-orange-100 text-orange-700 border-orange-200' },
  critical: { label: 'জরুরি', color: 'bg-red-100 text-red-700 border-red-200' },
};

interface PreventionTipsPanelProps {
  result: AnalysisResultData;
  onClose: () => void;
}

export default function PreventionTipsPanel({ result, onClose }: PreventionTipsPanelProps) {
  const router = useRouter();
  const [tips, setTips] = useState<DiseaseTip[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTips = async () => {
      setLoading(true);
      const supabase = createClient();

      // Try to match by crop_type first, then broaden if no disease-specific match
      const { data } = await supabase
        .from('disease_prevention_tips')
        .select('*')
        .eq('crop_type', result.cropType)
        .order('severity_level');

      if (data && data.length > 0) {
        // Prioritize tips whose disease name matches the detected disease
        const diseaseNameLower = result.disease.toLowerCase();
        const diseaseNameBnLower = result.diseasebn.toLowerCase();

        const matched = data.filter(
          (t) =>
            t.disease_name.toLowerCase().includes(diseaseNameLower) ||
            diseaseNameLower.includes(t.disease_name.toLowerCase()) ||
            t.disease_name_bn.includes(diseaseNameBnLower) ||
            diseaseNameBnLower.includes(t.disease_name_bn)
        );

        // Show matched first, then remaining crop tips (up to 4 total)
        const others = data.filter((t) => !matched.find((m) => m.id === t.id));
        setTips([...matched, ...others].slice(0, 4));
      } else {
        // Fallback: fetch any tips regardless of crop
        const { data: fallback } = await supabase
          .from('disease_prevention_tips')
          .select('*')
          .limit(3);
        setTips(fallback || []);
      }
      setLoading(false);
    };

    fetchTips();
  }, [result.cropType, result.disease, result.diseasebn]);

  return (
    <div className="card p-4 sm:p-6 fade-in border border-emerald-200 bg-gradient-to-br from-emerald-50/40 to-white mt-4">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-emerald-100 rounded-xl flex items-center justify-center shrink-0">
            <Leaf size={16} className="text-emerald-600" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-gray-900">রোগ প্রতিরোধ টিপস</h4>
            <p className="text-xs text-gray-500">
              {result.diseasebn} — {result.cropType} ফসলের জন্য
            </p>
          </div>
        </div>
        <button
          onClick={onClose}
          className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors"
          title="বন্ধ করুন"
        >
          <X size={15} className="text-gray-400" />
        </button>
      </div>

      {/* Loading */}
      {loading && (
        <div className="flex items-center justify-center py-8">
          <div className="w-6 h-6 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" />
        </div>
      )}

      {/* Tips Cards */}
      {!loading && tips.length === 0 && (
        <div className="text-center py-8 text-gray-400">
          <Leaf size={32} className="mx-auto mb-2 opacity-30" />
          <p className="text-sm">এই ফসলের জন্য কোনো প্রতিরোধ টিপস পাওয়া যায়নি।</p>
        </div>
      )}

      {!loading && tips.length > 0 && (
        <div className="space-y-3">
          {tips.map((tip) => {
            const sev = SEVERITY_CONFIG[tip.severity_level] || SEVERITY_CONFIG.medium;
            const isDirectMatch =
              tip.disease_name.toLowerCase().includes(result.disease.toLowerCase()) ||
              result.disease.toLowerCase().includes(tip.disease_name.toLowerCase());

            return (
              <div
                key={tip.id}
                className={`rounded-xl border p-4 ${isDirectMatch ? 'border-emerald-200 bg-emerald-50/60' : 'border-gray-100 bg-white'}`}
              >
                {/* Card header */}
                <div className="flex items-start justify-between gap-2 mb-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      {isDirectMatch && (
                        <span className="text-xs bg-emerald-600 text-white px-2 py-0.5 rounded-full font-medium">
                          সরাসরি মিল
                        </span>
                      )}
                      <span className="text-sm font-semibold text-gray-800">{tip.disease_name_bn}</span>
                      <span className="text-xs text-gray-400">({tip.disease_name})</span>
                    </div>
                    <div className="flex items-center gap-2 mt-1 flex-wrap">
                      <span className="text-xs text-green-700 bg-green-50 px-2 py-0.5 rounded-full border border-green-100">
                        {tip.crop_name_bn}
                      </span>
                      <span className={`text-xs px-2 py-0.5 rounded-full border flex items-center gap-1 ${sev.color}`}>
                        <AlertTriangle size={10} />
                        {sev.label}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Symptoms */}
                <div className="mb-3">
                  <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">লক্ষণ</p>
                  <p className="text-xs text-gray-600 bg-amber-50 border border-amber-100 rounded-lg px-3 py-2 leading-relaxed">
                    {tip.symptoms}
                  </p>
                </div>

                {/* Prevention tips */}
                <div>
                  <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">প্রতিরোধ পদ্ধতি</p>
                  <ul className="space-y-1.5">
                    {tip.prevention_tips.slice(0, 4).map((t, i) => (
                      <li key={i} className="flex items-start gap-2 text-xs text-gray-700">
                        <CheckCircle size={13} className="text-emerald-500 mt-0.5 shrink-0" />
                        {t}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Footer CTA */}
      <div className="mt-4 pt-3 border-t border-emerald-100 flex items-center justify-between gap-3">
        <p className="text-xs text-gray-500">সম্পূর্ণ কৃষি গাইড দেখতে ক্লিক করুন</p>
        <button
          onClick={() => router.push('/farming-guide')}
          className="flex items-center gap-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 px-3 py-1.5 rounded-lg transition-colors"
        >
          <BookOpen size={13} />
          কৃষি গাইড খুলুন
          <ExternalLink size={11} />
        </button>
      </div>
    </div>
  );
}
