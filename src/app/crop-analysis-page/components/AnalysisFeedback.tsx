'use client';
import { useState } from 'react';
import { Star, MessageSquare, CheckCircle, Loader2, ThumbsUp } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { toast } from 'sonner';

interface AnalysisFeedbackProps {
  analysisRecordId: string | null;
  userId: string;
}

const ratingLabels: Record<number, { text: string; color: string }> = {
  1: { text: 'খুব অসন্তুষ্ট', color: 'text-red-600' },
  2: { text: 'অসন্তুষ্ট', color: 'text-orange-500' },
  3: { text: 'মোটামুটি', color: 'text-amber-500' },
  4: { text: 'সন্তুষ্ট', color: 'text-green-500' },
  5: { text: 'অত্যন্ত সন্তুষ্ট', color: 'text-green-600' },
};

export default function AnalysisFeedback({ analysisRecordId, userId }: AnalysisFeedbackProps) {
  const [rating, setRating] = useState(0);
  const [hovered, setHovered] = useState(0);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async () => {
    if (rating === 0) {
      toast.error('অনুগ্রহ করে একটি রেটিং দিন।');
      return;
    }
    setSubmitting(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.from('analysis_feedback').insert({
        analysis_record_id: analysisRecordId || null,
        user_id: userId,
        rating,
        comment: comment.trim(),
      });
      if (error) {
        toast.error('ফিডব্যাক সংরক্ষণ ব্যর্থ হয়েছে।');
        return;
      }
      setSubmitted(true);
      toast.success('আপনার মতামতের জন্য ধন্যবাদ! এটি আমাদের AI উন্নত করতে সাহায্য করবে।');
    } catch {
      toast.error('ফিডব্যাক সংরক্ষণ ব্যর্থ হয়েছে।');
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="card p-5 border border-green-200 bg-green-50/60 fade-in">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center shrink-0">
            <CheckCircle size={20} className="text-green-600" />
          </div>
          <div>
            <p className="font-semibold text-green-800 text-sm">ফিডব্যাক গ্রহণ করা হয়েছে!</p>
            <p className="text-xs text-green-600 mt-0.5">আপনার মতামত আমাদের AI উন্নত করতে সাহায্য করবে।</p>
          </div>
          <div className="ml-auto flex items-center gap-0.5">
            {[1, 2, 3, 4, 5].map((s) => (
              <Star
                key={s}
                size={14}
                className={s <= rating ? 'fill-amber-400 text-amber-400' : 'fill-gray-200 text-gray-200'}
              />
            ))}
          </div>
        </div>
      </div>
    );
  }

  const activeRating = hovered || rating;

  return (
    <div className="card p-4 sm:p-5 border border-amber-100 bg-amber-50/40 fade-in">
      {/* Header */}
      <div className="flex items-center gap-2 mb-4">
        <div className="w-8 h-8 bg-amber-100 rounded-xl flex items-center justify-center shrink-0">
          <MessageSquare size={15} className="text-amber-600" />
        </div>
        <div>
          <h4 className="text-sm font-bold text-gray-800">বিশ্লেষণ সম্পর্কে মতামত দিন</h4>
          <p className="text-xs text-gray-500">আপনার রেটিং AI-কে আরও উন্নত করে</p>
        </div>
      </div>

      {/* Star Rating */}
      <div className="mb-4">
        <p className="text-xs font-medium text-gray-600 mb-2">AI বিশ্লেষণ কতটা সঠিক ছিল?</p>
        <div className="flex items-center gap-2 flex-wrap">
          <div className="flex items-center gap-1">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                onClick={() => setRating(star)}
                onMouseEnter={() => setHovered(star)}
                onMouseLeave={() => setHovered(0)}
                className="transition-transform hover:scale-110 focus:outline-none p-0.5"
                aria-label={`${star} তারা`}
              >
                <Star
                  size={30}
                  className={`transition-colors duration-150 ${
                    star <= activeRating
                      ? 'fill-amber-400 text-amber-400' :'fill-gray-200 text-gray-200'
                  }`}
                />
              </button>
            ))}
          </div>
          {activeRating > 0 && (
            <span className={`text-sm font-semibold ${ratingLabels[activeRating]?.color}`}>
              {ratingLabels[activeRating]?.text}
            </span>
          )}
        </div>
      </div>

      {/* Comment */}
      <div className="mb-4">
        <p className="text-xs font-medium text-gray-600 mb-1.5">মন্তব্য <span className="text-gray-400">(ঐচ্ছিক)</span></p>
        <textarea
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="আপনার অভিজ্ঞতা শেয়ার করুন — রোগ সঠিকভাবে শনাক্ত হয়েছে কি?"
          rows={2}
          maxLength={300}
          className="w-full text-sm border border-gray-200 rounded-xl px-3 py-2 resize-none focus:outline-none focus:ring-2 focus:ring-amber-300 bg-white placeholder-gray-400 leading-relaxed"
        />
        <p className="text-right text-xs text-gray-400 mt-0.5">{comment.length}/300</p>
      </div>

      <button
        onClick={handleSubmit}
        disabled={submitting || rating === 0}
        className={`w-full py-2.5 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 transition-all duration-200 ${
          rating === 0
            ? 'bg-gray-100 text-gray-400 cursor-not-allowed' :'bg-amber-500 hover:bg-amber-600 active:scale-[0.98] text-white shadow-sm'
        }`}
      >
        {submitting ? (
          <>
            <Loader2 size={15} className="animate-spin" />
            পাঠানো হচ্ছে...
          </>
        ) : (
          <>
            <ThumbsUp size={15} />
            মতামত পাঠান
          </>
        )}
      </button>
    </div>
  );
}
