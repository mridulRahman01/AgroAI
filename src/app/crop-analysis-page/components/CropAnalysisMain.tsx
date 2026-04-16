'use client';
import { useState } from 'react';
import { toast } from 'sonner';
import { useAuth } from '@/contexts/AuthContext';
import UploadZone from './UploadZone';
import CropTypeSelector from './CropTypeSelector';
import AnalysisResult from './AnalysisResult';
import AnalysisHistory from './AnalysisHistory';
import AnalysisFeedback from './AnalysisFeedback';
import TreatmentFeedback from './TreatmentFeedback';
import { Camera, History, ChevronLeft } from 'lucide-react';

export type CropType = 'rice' | 'potato' | 'tomato' | 'wheat' | 'onion' | 'chili';

export interface AnalysisResultData {
  disease: string;
  diseasebn: string;
  confidence: number;
  severity: 'low' | 'medium' | 'high' | 'critical';
  severityPercent: number;
  cropType: CropType;
  description: string;
  chemicalTreatment: string;
  organicTreatment: string;
  pesticide: string;
  preventionTips: string[];
  analysisId: string;
  timestamp: string;
}

type AnalysisStep = 'idle' | 'uploading' | 'analyzing' | 'saving' | 'done';

const STEP_CONFIG: { step: AnalysisStep; label: string; statusText: string; progress: number }[] = [
  { step: 'uploading', label: 'ছবি আপলোড হচ্ছে', statusText: 'ছবি সার্ভারে পাঠানো হচ্ছে...', progress: 20 },
  { step: 'analyzing', label: 'Gemini AI মডেলে পাঠানো হচ্ছে', statusText: 'Gemini AI রোগ বিশ্লেষণ করছে...', progress: 60 },
  { step: 'saving',    label: 'রোগের বৈশিষ্ট্য বিশ্লেষণ করা হচ্ছে', statusText: 'চিকিৎসা পরামর্শ তৈরি হচ্ছে...', progress: 85 },
  { step: 'done',      label: 'চিকিৎসা পরামর্শ তৈরি ও সংরক্ষণ', statusText: 'বিশ্লেষণ সম্পন্ন!', progress: 100 },
];

function getProgressPercent(step: AnalysisStep): number {
  const found = STEP_CONFIG.find((s) => s.step === step);
  return found ? found.progress : 0;
}

function getStatusText(step: AnalysisStep): string {
  const found = STEP_CONFIG.find((s) => s.step === step);
  return found ? found.statusText : '';
}

function isStepDone(current: AnalysisStep, target: AnalysisStep): boolean {
  const order: AnalysisStep[] = ['idle', 'uploading', 'analyzing', 'saving', 'done'];
  return order.indexOf(current) > order.indexOf(target);
}

function isStepActive(current: AnalysisStep, target: AnalysisStep): boolean {
  return current === target;
}

// ── Offline cache helpers ──────────────────────────────────────────────────
const OFFLINE_CACHE_KEY = 'agroguard_offline_analyses';

function saveResultOffline(result: AnalysisResultData) {
  try {
    const existing: AnalysisResultData[] = JSON.parse(localStorage.getItem(OFFLINE_CACHE_KEY) || '[]');
    const updated = [result, ...existing].slice(0, 20); // keep last 20
    localStorage.setItem(OFFLINE_CACHE_KEY, JSON.stringify(updated));
  } catch {}
}

export function getOfflineResults(): AnalysisResultData[] {
  try {
    return JSON.parse(localStorage.getItem(OFFLINE_CACHE_KEY) || '[]');
  } catch {
    return [];
  }
}

export default function CropAnalysisMain() {
  const { user } = useAuth();
  const [selectedCrop, setSelectedCrop] = useState<CropType>('rice');
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<AnalysisResultData | null>(null);
  const [analysisStep, setAnalysisStep] = useState<AnalysisStep>('idle');
  const [saveError, setSaveError] = useState('');
  const [savedRecordId, setSavedRecordId] = useState<string | null>(null);
  // Mobile: 'analyze' | 'history'
  const [mobileView, setMobileView] = useState<'analyze' | 'history'>('analyze');

  const handleImageUpload = (imageDataUrl: string, file?: File) => {
    setUploadedImage(imageDataUrl);
    if (file) setUploadedFile(file);
    setResult(null);
    setAnalysisStep('idle');
    setSaveError('');
  };

  const uploadImageToStorage = async (): Promise<string> => {
    if (!uploadedFile || !user) return '';
    try {
      const formData = new FormData();
      formData.append('image', uploadedFile);
      formData.append('cropType', selectedCrop);
      const response = await fetch('/api/upload-image', { method: 'POST', body: formData });
      if (response.ok) {
        const data = await response.json();
        return data?.imageUrl || '';
      }
    } catch {}
    return '';
  };

  const runGeminiAnalysis = async (): Promise<AnalysisResultData> => {
    if (!uploadedImage) throw new Error('No image provided');
    const response = await fetch('/api/gemini-crop-analysis', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ imageBase64: uploadedImage, cropType: selectedCrop }),
    });
    if (!response.ok) {
      const err = await response.json();
      throw new Error(err?.error || 'Gemini analysis failed');
    }
    const { analysis } = await response.json();
    return {
      disease: analysis.disease || 'Unknown Disease',
      diseasebn: analysis.diseasebn || 'অজানা রোগ',
      confidence: Math.min(100, Math.max(0, Number(analysis.confidence) || 0)),
      severity: (['low', 'medium', 'high', 'critical'].includes(analysis.severity) ? analysis.severity : 'medium') as AnalysisResultData['severity'],
      severityPercent: Math.min(100, Math.max(0, Number(analysis.severityPercent) || 0)),
      cropType: selectedCrop,
      description: analysis.description || '',
      chemicalTreatment: analysis.chemicalTreatment || '',
      organicTreatment: analysis.organicTreatment || '',
      pesticide: analysis.pesticide || '',
      preventionTips: Array.isArray(analysis.preventionTips) ? analysis.preventionTips : [],
      analysisId: `A-${Date.now().toString().slice(-6)}`,
      timestamp: new Date().toLocaleString('bn-BD'),
    };
  };

  const saveResultToDb = async (data: AnalysisResultData, imageUrl: string) => {
    if (!user) return;
    setSaveError('');
    try {
      const response = await fetch('/api/crop-analysis', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          cropType: data.cropType,
          imageUrl,
          diseaseName: data.disease,
          diseaseNameBn: data.diseasebn,
          severity: data.severity,
          severityPercent: data.severityPercent,
          confidence: data.confidence,
          recommendation: data.chemicalTreatment,
          chemicalTreatment: data.chemicalTreatment,
          organicTreatment: data.organicTreatment,
          pesticide: data.pesticide,
          preventionTips: data.preventionTips,
          analysisId: data.analysisId,
        }),
      });
      if (!response.ok) {
        const err = await response.json();
        setSaveError(err?.error || 'ডেটাবেজে সংরক্ষণ ব্যর্থ হয়েছে।');
      } else {
        const saved = await response.json();
        if (saved?.record?.id) setSavedRecordId(saved.record.id);
      }
    } catch {
      setSaveError('ডেটাবেজে সংরক্ষণ ব্যর্থ হয়েছে।');
    }
  };

  const handleAnalyze = async () => {
    if (!uploadedImage) {
      toast.error('প্রথমে একটি ছবি আপলোড করুন।');
      return;
    }
    setIsAnalyzing(true);
    setAnalysisStep('uploading');
    setSaveError('');
    try {
      const imageUrl = await uploadImageToStorage();
      setAnalysisStep('analyzing');
      const data = await runGeminiAnalysis();
      setResult(data);
      // Save offline for offline support
      saveResultOffline(data);
      setAnalysisStep('saving');
      toast.success(`বিশ্লেষণ সম্পন্ন! ${data.diseasebn} শনাক্ত হয়েছে।`);
      if (user) {
        await saveResultToDb(data, imageUrl);
      }
      setAnalysisStep('done');
    } catch (err: any) {
      toast.error(err?.message || 'বিশ্লেষণ ব্যর্থ হয়েছে। আবার চেষ্টা করুন।');
      setAnalysisStep('idle');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleReset = () => {
    setUploadedImage(null);
    setUploadedFile(null);
    setResult(null);
    setAnalysisStep('idle');
    setSaveError('');
    setSavedRecordId(null);
  };

  const progressPercent = getProgressPercent(analysisStep);
  const statusText = getStatusText(analysisStep);

  // ── Shared analysis panel content ─────────────────────────────────────────
  const AnalysisPanel = (
    <div className="space-y-4 sm:space-y-5">
      <div className="card p-4 sm:p-6">
        <h2 className="text-base sm:text-lg font-bold text-gray-900 mb-1">ফসলের ছবি আপলোড করুন</h2>
        <p className="text-xs sm:text-sm text-gray-500 mb-4">আক্রান্ত পাতার স্পষ্ট ছবি তুলুন। ভালো আলোতে ছবি তুললে নির্ভুলতা বাড়ে।</p>
        <UploadZone onImageUpload={handleImageUpload} uploadedImage={uploadedImage} onReset={handleReset} />
      </div>

      <div className="card p-4 sm:p-6">
        <h2 className="text-base sm:text-lg font-bold text-gray-900 mb-1">ফসলের ধরন নির্বাচন করুন</h2>
        <p className="text-xs sm:text-sm text-gray-500 mb-4">সঠিক ফসল নির্বাচন করলে বিশ্লেষণ আরও নির্ভুল হয়।</p>
        <CropTypeSelector selectedCrop={selectedCrop} onSelect={setSelectedCrop} />
      </div>

      {/* Analyze button — large touch target */}
      <button
        onClick={handleAnalyze}
        disabled={isAnalyzing || !uploadedImage}
        className={`w-full py-5 rounded-2xl font-bold text-base flex items-center justify-center gap-3 transition-all duration-200 min-h-[60px] ${
          isAnalyzing || !uploadedImage
            ? 'bg-gray-100 text-gray-400 cursor-not-allowed' :'bg-green-600 hover:bg-green-700 active:bg-green-800 text-white shadow-md hover:shadow-lg active:scale-[0.98]'
        }`}
      >
        {isAnalyzing ? (
          <>
            <span className="relative flex items-center justify-center w-6 h-6 shrink-0">
              <span className="absolute inline-flex h-full w-full rounded-full bg-white/30 animate-ping" />
              <span className="relative w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            </span>
            <span className="status-text-slide" key={statusText}>{statusText}</span>
          </>
        ) : (
          <>
            <span className="text-xl shrink-0">🔬</span>
            Gemini AI দিয়ে রোগ শনাক্ত করুন
          </>
        )}
      </button>

      {/* Analysis Progress Panel */}
      {isAnalyzing && (
        <div className="card p-5 sm:p-6 border border-green-200 bg-gradient-to-br from-green-50/60 to-white fade-in">
          <div className="flex items-center gap-3 mb-5">
            <span className="relative flex items-center justify-center w-8 h-8 shrink-0">
              <span className="absolute inset-0 rounded-full border-3 border-green-100" style={{ borderWidth: 3 }} />
              <span className="absolute inset-0 rounded-full border-[3px] border-transparent border-t-green-500 animate-spin" />
              <span className="absolute inset-1 rounded-full border-2 border-transparent border-t-green-300 animate-spin" style={{ animationDuration: '0.5s', animationDirection: 'reverse' }} />
              <span className="w-2 h-2 rounded-full bg-green-500 analysis-progress-pulse" />
            </span>
            <div>
              <p className="text-sm font-bold text-green-800">Gemini AI বিশ্লেষণ চলছে</p>
              <p className="text-xs text-green-600 status-text-slide" key={statusText}>{statusText}</p>
            </div>
            <span className="ml-auto text-sm font-bold text-green-700 tabular-nums">{progressPercent}%</span>
          </div>
          <div className="w-full h-2.5 bg-green-100 rounded-full overflow-hidden mb-5">
            <div
              className="h-full rounded-full bg-gradient-to-r from-green-400 via-green-500 to-green-600 analysis-progress-bar analysis-progress-pulse relative overflow-hidden"
              style={{ width: `${progressPercent}%` }}
            >
              <span className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent skeleton-shimmer" />
            </div>
          </div>
          <div className="space-y-3">
            {STEP_CONFIG.map((cfg, i) => {
              const done   = isStepDone(analysisStep, cfg.step);
              const active = isStepActive(analysisStep, cfg.step);
              return (
                <div key={i} className="flex items-center gap-3">
                  <div className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 transition-all duration-300 ${
                    done ? 'bg-green-500 shadow-sm shadow-green-200' : active ? 'bg-white ring-2 ring-green-400 shadow-sm' : 'bg-gray-100'
                  }`}>
                    {done ? (
                      <svg className="w-3.5 h-3.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                      </svg>
                    ) : active ? (
                      <span className="w-2.5 h-2.5 border border-green-400 border-t-green-600 rounded-full animate-spin block" />
                    ) : (
                      <span className="w-2 h-2 bg-gray-300 rounded-full block" />
                    )}
                  </div>
                  <span className={`text-sm transition-all duration-300 ${
                    done ? 'text-green-700 font-medium' : active ? 'text-green-800 font-semibold status-text-slide' : 'text-gray-400'
                  }`}>
                    {cfg.label}
                  </span>
                  {done && <span className="ml-auto text-xs text-green-500 font-semibold check-pop">✓ সম্পন্ন</span>}
                  {active && (
                    <span className="ml-auto flex gap-0.5 items-end h-4">
                      {[0, 1, 2].map((d) => (
                        <span key={d} className="w-1 bg-green-400 rounded-full animate-bounce" style={{ height: `${8 + d * 4}px`, animationDelay: `${d * 0.15}s` }} />
                      ))}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
          <div className="mt-5 pt-4 border-t border-green-100 space-y-2">
            <div className="h-4 bg-green-50 rounded skeleton-shimmer w-1/3" />
            <div className="h-3 bg-green-50 rounded skeleton-shimmer w-2/3" />
            <div className="grid grid-cols-2 gap-3 mt-3">
              <div className="h-16 bg-green-50 rounded-xl skeleton-shimmer" />
              <div className="h-16 bg-green-50 rounded-xl skeleton-shimmer" />
            </div>
          </div>
        </div>
      )}

      {result && <AnalysisResult result={result} />}

      {result && analysisStep === 'done' && user && (
        <AnalysisFeedback analysisRecordId={savedRecordId} userId={user.id} />
      )}

      {result && analysisStep === 'done' && user && (
        <TreatmentFeedback result={result} analysisRecordId={savedRecordId} userId={user.id} />
      )}

      {saveError && (
        <div className="card p-4 border border-red-200 bg-red-50 flex items-start gap-3">
          <span className="text-red-500 text-lg shrink-0">⚠️</span>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-red-700">সংরক্ষণ ব্যর্থ</p>
            <p className="text-xs text-red-600 mt-0.5 break-words">{saveError}</p>
          </div>
        </div>
      )}
    </div>
  );

  return (
    <div className="max-w-screen-2xl mx-auto">
      {/* ── MOBILE LAYOUT ── */}
      <div className="lg:hidden pb-4">
        {/* Mobile top tab switcher */}
        <div className="flex gap-2 mb-4">
          <button
            onClick={() => setMobileView('analyze')}
            className={`flex-1 flex items-center justify-center gap-2 min-h-[52px] rounded-2xl font-semibold text-sm transition-all duration-200 ${
              mobileView === 'analyze' ?'bg-green-600 text-white shadow-md' :'bg-white text-gray-500 border border-gray-200'
            }`}
          >
            <Camera size={18} />
            বিশ্লেষণ করুন
          </button>
          <button
            onClick={() => setMobileView('history')}
            className={`flex-1 flex items-center justify-center gap-2 min-h-[52px] rounded-2xl font-semibold text-sm transition-all duration-200 ${
              mobileView === 'history' ?'bg-green-600 text-white shadow-md' :'bg-white text-gray-500 border border-gray-200'
            }`}
          >
            <History size={18} />
            ইতিহাস
          </button>
        </div>

        {/* Mobile content */}
        {mobileView === 'analyze' ? (
          <div>{AnalysisPanel}</div>
        ) : (
          <div>
            <button
              onClick={() => setMobileView('analyze')}
              className="flex items-center gap-2 text-sm text-green-700 font-semibold mb-3 min-h-[44px] px-1"
            >
              <ChevronLeft size={18} />
              বিশ্লেষণে ফিরুন
            </button>
            <div className="rounded-2xl overflow-hidden border border-green-100 bg-white shadow-sm">
              <AnalysisHistory />
            </div>
          </div>
        )}
      </div>

      {/* ── DESKTOP LAYOUT ── */}
      <div className="hidden lg:grid lg:grid-cols-3 gap-4 sm:gap-6">
        <div className="lg:col-span-2 space-y-4 sm:space-y-5 min-w-0">
          {AnalysisPanel}
        </div>
        <div className="lg:col-span-1 min-w-0">
          <AnalysisHistory />
        </div>
      </div>
    </div>
  );
}