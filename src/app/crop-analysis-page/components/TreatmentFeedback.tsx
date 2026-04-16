'use client';
import { useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { FlaskConical, CheckCircle, Loader2 } from 'lucide-react';
import { AnalysisResultData } from './CropAnalysisMain';

interface TreatmentFeedbackProps {
  result: AnalysisResultData;
  analysisRecordId: string | null;
  userId: string;
}

type TreatmentType = 'chemical' | 'organic' | 'pesticide';

const TREATMENT_OPTIONS: { type: TreatmentType; label: string; emoji: string }[] = [
  { type: 'chemical', label: 'রাসায়নিক চিকিৎসা', emoji: '🧪' },
  { type: 'organic', label: 'জৈব চিকিৎসা', emoji: '🌿' },
  { type: 'pesticide', label: 'কীটনাশক', emoji: '💊' },
];

export default function TreatmentFeedback({ result, analysisRecordId, userId }: TreatmentFeedbackProps) {
  const [selectedType, setSelectedType] = useState<TreatmentType | null>(null);
  const [wasSuccessful, setWasSuccessful] = useState<boolean | null>(null);
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  const getTreatmentDesc = (type: TreatmentType): string => {
    if (type === 'chemical') return result.chemicalTreatment || '';
    if (type === 'organic') return result.organicTreatment || '';
    if (type === 'pesticide') return result.pesticide || '';
    return '';
  };

  const handleSubmit = async () => {
    if (!selectedType || wasSuccessful === null) return;
    setSubmitting(true);
    setError('');
    try {
      const supabase = createClient();
      const { error: insertError } = await supabase.from('treatment_outcomes').insert({
        analysis_record_id: analysisRecordId || null,
        user_id: userId,
        disease_name: result.disease,
        disease_name_bn: result.diseasebn,
        crop_type: result.cropType,
        treatment_type: selectedType,
        treatment_description: getTreatmentDesc(selectedType),
        was_successful: wasSuccessful,
        notes: notes.trim(),
      });
      if (insertError) {
        setError('সংরক্ষণ ব্যর্থ হয়েছে। আবার চেষ্টা করুন।');
      } else {
        setSubmitted(true);
      }
    } catch {
      setError('সংরক্ষণ ব্যর্থ হয়েছে।');
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="card p-5 border border-green-200 bg-green-50 flex items-center gap-3">
        <CheckCircle size={22} className="text-green-600 shrink-0" />
        <div>
          <p className="text-sm font-bold text-green-800">চিকিৎসার ফলাফল সংরক্ষিত হয়েছে!</p>
          <p className="text-xs text-green-600 mt-0.5">আপনার তথ্য অন্য কৃষকদের সাহায্য করবে।</p>
        </div>
      </div>
    );
  }

  return (
    <div className="card p-5 space-y-4 border border-purple-100">
      {/* Header */}
      <div className="flex items-center gap-2">
        <FlaskConical size={16} className="text-purple-600 shrink-0" />
        <div>
          <h3 className="text-sm font-bold text-gray-900">চিকিৎসার ফলাফল জানান</h3>
          <p className="text-xs text-gray-500">আপনি কোন চিকিৎসা ব্যবহার করেছেন এবং কতটা কার্যকর হয়েছে?</p>
        </div>
      </div>

      {/* Treatment type selection */}
      <div>
        <p className="text-xs font-semibold text-gray-500 mb-2">চিকিৎসার ধরন নির্বাচন করুন</p>
        <div className="grid grid-cols-3 gap-2">
          {TREATMENT_OPTIONS.map((opt) => (
            <button
              key={opt.type}
              onClick={() => setSelectedType(opt.type)}
              className={`flex flex-col items-center gap-1 py-2.5 px-2 rounded-xl border text-xs font-medium transition-all duration-200 ${
                selectedType === opt.type
                  ? 'border-purple-400 bg-purple-50 text-purple-700' :'border-gray-200 bg-gray-50 text-gray-600 hover:border-purple-200 hover:bg-purple-50/50'
              }`}
            >
              <span className="text-lg">{opt.emoji}</span>
              <span className="text-center leading-tight">{opt.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Success/Failure */}
      {selectedType && (
        <div>
          <p className="text-xs font-semibold text-gray-500 mb-2">চিকিৎসা কি কার্যকর হয়েছে?</p>
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => setWasSuccessful(true)}
              className={`flex items-center justify-center gap-2 py-2.5 rounded-xl border text-sm font-semibold transition-all duration-200 ${
                wasSuccessful === true
                  ? 'border-green-400 bg-green-50 text-green-700' :'border-gray-200 bg-gray-50 text-gray-600 hover:border-green-200'
              }`}
            >
              ✅ হ্যাঁ, কার্যকর
            </button>
            <button
              onClick={() => setWasSuccessful(false)}
              className={`flex items-center justify-center gap-2 py-2.5 rounded-xl border text-sm font-semibold transition-all duration-200 ${
                wasSuccessful === false
                  ? 'border-red-400 bg-red-50 text-red-700' :'border-gray-200 bg-gray-50 text-gray-600 hover:border-red-200'
              }`}
            >
              ❌ না, কার্যকর হয়নি
            </button>
          </div>
        </div>
      )}

      {/* Notes */}
      {wasSuccessful !== null && (
        <div>
          <p className="text-xs font-semibold text-gray-500 mb-1.5">অতিরিক্ত মন্তব্য (ঐচ্ছিক)</p>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="আপনার অভিজ্ঞতা লিখুন..."
            rows={2}
            className="w-full text-sm border border-gray-200 rounded-xl px-3 py-2 resize-none focus:outline-none focus:ring-2 focus:ring-purple-300 focus:border-purple-400 transition-all"
          />
        </div>
      )}

      {error && <p className="text-xs text-red-500">{error}</p>}

      {/* Submit */}
      <button
        onClick={handleSubmit}
        disabled={!selectedType || wasSuccessful === null || submitting}
        className="w-full py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-sm font-semibold transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
      >
        {submitting ? <Loader2 size={15} className="animate-spin" /> : null}
        {submitting ? 'সংরক্ষণ হচ্ছে...' : 'ফলাফল জমা দিন'}
      </button>
    </div>
  );
}
