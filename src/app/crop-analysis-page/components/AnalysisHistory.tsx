'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Clock, ChevronRight, WifiOff } from 'lucide-react';
import { getOfflineResults } from './CropAnalysisMain';
import type { AnalysisResultData } from './CropAnalysisMain';

const historyData = [
  { id: 'A-0046', crop: 'ধান', disease: 'Rice Blast', severity: 'medium', confidence: 92, date: '১৪ মার্চ, ১৬:০৫', emoji: '🌾' },
  { id: 'A-0045', crop: 'আলু', disease: 'Late Blight', severity: 'high', confidence: 88, date: '১৩ মার্চ, ১১:২২', emoji: '🥔' },
  { id: 'A-0044', crop: 'টমেটো', disease: 'Leaf Curl Virus', severity: 'high', confidence: 85, date: '১২ মার্চ, ০৯:৪৫', emoji: '🍅' },
  { id: 'A-0043', crop: 'গম', disease: 'Wheat Rust', severity: 'low', confidence: 90, date: '১০ মার্চ, ১৪:৩০', emoji: '🌿' },
  { id: 'A-0042', crop: 'মরিচ', disease: 'Anthracnose', severity: 'critical', confidence: 91, date: '০৮ মার্চ, ১০:১৫', emoji: '🌶️' },
  { id: 'A-0041', crop: 'পেঁয়াজ', disease: 'Purple Blotch', severity: 'low', confidence: 87, date: '০৭ মার্চ, ১৫:০০', emoji: '🧅' },
  { id: 'A-0040', crop: 'ধান', disease: 'Brown Spot', severity: 'medium', confidence: 83, date: '০৫ মার্চ, ০৮:৩০', emoji: '🌾' },
  { id: 'A-0039', crop: 'আলু', disease: 'Early Blight', severity: 'low', confidence: 89, date: '০৩ মার্চ, ১২:১০', emoji: '🥔' },
];

const cropEmojiMap: Record<string, string> = {
  rice: '🌾', potato: '🥔', tomato: '🍅', wheat: '🌿', onion: '🧅', chili: '🌶️',
};

const cropNameBnMap: Record<string, string> = {
  rice: 'ধান', potato: 'আলু', tomato: 'টমেটো', wheat: 'গম', onion: 'পেঁয়াজ', chili: 'মরিচ',
};

const severityBadge = {
  low: 'badge-low', medium: 'badge-medium', high: 'badge-high', critical: 'badge-critical',
};

const severityLabel = {
  low: 'কম', medium: 'মাঝারি', high: 'বেশি', critical: 'সংকট',
};

export default function AnalysisHistory() {
  const router = useRouter();
  const [showAll, setShowAll] = useState(false);
  const [isOffline, setIsOffline] = useState(false);
  const [offlineResults, setOfflineResults] = useState<AnalysisResultData[]>([]);

  useEffect(() => {
    const update = () => {
      const offline = !navigator.onLine;
      setIsOffline(offline);
      if (offline) {
        setOfflineResults(getOfflineResults());
      }
    };
    update();
    window.addEventListener('online', update);
    window.addEventListener('offline', update);
    return () => {
      window.removeEventListener('online', update);
      window.removeEventListener('offline', update);
    };
  }, []);

  const displayData = showAll ? historyData : historyData.slice(0, 5);

  return (
    <div className="card p-4 sm:p-5 h-fit">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Clock size={16} className="text-green-600" />
          <h3 className="text-base font-bold text-gray-900">বিশ্লেষণের ইতিহাস</h3>
        </div>
        <button
          onClick={() => router.push('/farmer-dashboard')}
          className="text-xs text-green-600 font-semibold hover:underline min-h-[44px] px-2 flex items-center"
        >
          সব দেখুন
        </button>
      </div>

      {/* Offline cached results */}
      {isOffline && offlineResults.length > 0 && (
        <div className="mb-4">
          <div className="flex items-center gap-2 mb-2 px-1">
            <WifiOff size={13} className="text-amber-500" />
            <span className="text-xs font-semibold text-amber-700">অফলাইন ক্যাশ ({offlineResults.length}টি)</span>
          </div>
          <div className="space-y-2">
            {offlineResults.slice(0, 5).map((item, idx) => (
              <div
                key={idx}
                className="w-full flex items-center gap-3 p-3 rounded-xl bg-amber-50 border border-amber-100 text-left"
              >
                <div className="w-10 h-10 bg-amber-100 rounded-xl flex items-center justify-center text-lg shrink-0">
                  {cropEmojiMap[item.cropType] || '🌱'}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <p className="text-sm font-semibold text-gray-800 truncate">{item.diseasebn}</p>
                    <span className={`${severityBadge[item.severity] || 'badge-medium'} shrink-0`}>
                      {severityLabel[item.severity] || item.severity}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-gray-500">{cropNameBnMap[item.cropType] || item.cropType}</span>
                    <span className="text-gray-200">·</span>
                    <span className="text-xs font-mono text-green-600">{item.confidence}%</span>
                    <span className="text-gray-200">·</span>
                    <span className="text-xs text-gray-400 truncate">{item.timestamp}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <div className="my-3 border-t border-gray-100" />
        </div>
      )}

      <div className="space-y-2">
        {displayData.map((item) => (
          <button
            key={item.id}
            onClick={() => router.push('/farmer-dashboard')}
            className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-green-50 active:bg-green-100 transition-colors cursor-pointer group text-left min-h-[60px]"
          >
            <div className="w-10 h-10 bg-green-50 rounded-xl flex items-center justify-center text-lg shrink-0 border border-green-100">
              {item.emoji}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-0.5">
                <p className="text-sm font-semibold text-gray-800 truncate">{item.disease}</p>
                <span className={`${severityBadge[item.severity as keyof typeof severityBadge]} shrink-0`}>
                  {severityLabel[item.severity as keyof typeof severityLabel]}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-gray-400">{item.crop}</span>
                <span className="text-gray-200">·</span>
                <span className="text-xs font-mono text-green-600">{item.confidence}%</span>
                <span className="text-gray-200">·</span>
                <span className="text-xs text-gray-400">{item.date}</span>
              </div>
            </div>
            <ChevronRight size={14} className="text-gray-300 group-hover:text-green-500 transition-colors shrink-0" />
          </button>
        ))}
      </div>

      {historyData.length > 5 && (
        <button
          onClick={() => setShowAll(!showAll)}
          className="w-full mt-3 py-3 text-sm font-semibold text-green-600 hover:text-green-700 hover:bg-green-50 rounded-xl transition-colors min-h-[48px]"
        >
          {showAll ? 'কম দেখান' : `আরও ${historyData.length - 5}টি দেখুন`}
        </button>
      )}
    </div>
  );
}