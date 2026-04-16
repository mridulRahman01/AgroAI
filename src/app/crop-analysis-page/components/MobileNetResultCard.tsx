'use client';
import type { MobileNetResult } from '../hooks/useMobileNetAnalysis';

interface MobileNetResultCardProps {
  result: MobileNetResult;
  isRunning: boolean;
}

export default function MobileNetResultCard({ result, isRunning }: MobileNetResultCardProps) {
  if (isRunning) {
    return (
      <div className="card p-5 border border-blue-100 bg-blue-50/40">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-8 h-8 bg-blue-100 rounded-xl flex items-center justify-center">
            <span className="text-sm">🤖</span>
          </div>
          <div>
            <p className="text-sm font-bold text-blue-800">MobileNetV2 বিশ্লেষণ</p>
            <p className="text-xs text-blue-500">Pre-trained model চলছে...</p>
          </div>
          <div className="ml-auto w-4 h-4 border-2 border-blue-300 border-t-blue-600 rounded-full animate-spin" />
        </div>
      </div>
    );
  }

  if (result.error) {
    return (
      <div className="card p-5 border border-red-100 bg-red-50/40">
        <div className="flex items-center gap-2">
          <span className="text-sm">⚠️</span>
          <p className="text-sm text-red-600">{result.error}</p>
        </div>
      </div>
    );
  }

  if (!result.topPredictions || result.topPredictions.length === 0) return null;

  return (
    <div className="card p-4 sm:p-5 border border-blue-100 bg-blue-50/30 fade-in">
      {/* Header */}
      <div className="flex items-start gap-3 mb-4 flex-wrap sm:flex-nowrap">
        <div className="w-8 h-8 bg-blue-100 rounded-xl flex items-center justify-center shrink-0">
          <span className="text-sm">🤖</span>
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-bold text-blue-800">MobileNetV2 ক্লাসিফিকেশন</p>
          <p className="text-xs text-blue-500">ImageNet pre-trained model • Client-side inference</p>
        </div>
        <div className="w-full sm:w-auto sm:text-right mt-1 sm:mt-0">
          <p className="text-xs text-gray-500 font-semibold uppercase tracking-wider">ফসল প্রাসঙ্গিকতা</p>
          <p className={`text-xl font-bold font-mono tabular-nums ${result.cropRelevanceScore >= 50 ? 'text-green-600' : result.cropRelevanceScore >= 20 ? 'text-amber-600' : 'text-gray-500'}`}>
            {result.cropRelevanceScore}%
          </p>
        </div>
      </div>

      {/* Crop relevance bar */}
      <div className="mb-4">
        <div className="flex justify-between items-center text-xs text-gray-500 mb-1 gap-2 flex-wrap">
          <span className="shrink-0">ফসল/উদ্ভিদ সংশ্লিষ্টতা স্কোর</span>
          <span className={`shrink-0 ${result.cropRelevanceScore >= 50 ? 'text-green-600 font-semibold' : 'text-amber-600 font-semibold'}`}>
            {result.cropRelevanceScore >= 50 ? '✅ উচ্চ প্রাসঙ্গিকতা' : result.cropRelevanceScore >= 20 ? '⚠️ মাঝারি প্রাসঙ্গিকতা' : '❌ কম প্রাসঙ্গিকতা'}
          </span>
        </div>
        <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-700 ${result.cropRelevanceScore >= 50 ? 'bg-green-500' : result.cropRelevanceScore >= 20 ? 'bg-amber-500' : 'bg-gray-400'}`}
            style={{ width: `${result.cropRelevanceScore}%` }}
          />
        </div>
      </div>

      {/* Top predictions */}
      <div>
        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">শীর্ষ ৫ শ্রেণীবিভাগ (ImageNet)</p>
        <div className="space-y-2">
          {result.topPredictions.map((pred, i) => (
            <div key={i} className="flex items-center gap-2 sm:gap-3">
              <span className="w-5 h-5 bg-blue-100 text-blue-700 rounded-full flex items-center justify-center text-xs font-bold shrink-0">
                {i + 1}
              </span>
              <div className="flex-1 min-w-0">
                <div className="flex justify-between items-center mb-0.5 gap-1">
                  <p className="text-xs text-gray-700 font-medium truncate">{pred.className}</p>
                  <span className="text-xs font-bold text-blue-700 font-mono shrink-0">{pred.probability}%</span>
                </div>
                <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-blue-400 rounded-full transition-all duration-500"
                    style={{ width: `${pred.probability}%` }}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <p className="text-xs text-gray-400 mt-3 italic break-words">
        * MobileNetV2 ImageNet শ্রেণীবিভাগ — Gemini AI-এর রোগ বিশ্লেষণের পরিপূরক হিসেবে ব্যবহৃত
      </p>
    </div>
  );
}
