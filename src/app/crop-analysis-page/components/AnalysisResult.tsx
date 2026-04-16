'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Share2, BookmarkPlus, ChevronDown, ChevronUp, AlertTriangle, CheckCircle, BookOpen, Download } from 'lucide-react';
import type { AnalysisResultData } from './CropAnalysisMain';
import PreventionTipsPanel from './PreventionTipsPanel';

const severityConfig = {
  low: { label: 'কম (Low)', color: 'bg-green-100 text-green-700 border-green-200', bar: 'bg-green-500', textColor: 'text-green-700' },
  medium: { label: 'মাঝারি (Medium)', color: 'bg-amber-100 text-amber-700 border-amber-200', bar: 'bg-amber-500', textColor: 'text-amber-700' },
  high: { label: 'বেশি (High)', color: 'bg-red-100 text-red-700 border-red-200', bar: 'bg-red-500', textColor: 'text-red-700' },
  critical: { label: 'সংকটজনক (Critical)', color: 'bg-red-600 text-white border-red-700', bar: 'bg-red-700', textColor: 'text-red-600' },
};

interface AnalysisResultProps {
  result: AnalysisResultData;
}

export default function AnalysisResult({ result }: AnalysisResultProps) {
  const router = useRouter();
  const [showPrevention, setShowPrevention] = useState(false);
  const [showGuidePanel, setShowGuidePanel] = useState(false);
  const [saved, setSaved] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const sev = severityConfig[result.severity];

  const handleSave = () => {
    setSaved(true);
    toast.success('বিশ্লেষণ সংরক্ষণ করা হয়েছে। ড্যাশবোর্ডে দেখুন।', {
      action: { label: 'ড্যাশবোর্ড', onClick: () => router.push('/farmer-dashboard') },
    });
  };

  const handleShare = () => {
    const shareText = `AgroGuard AI বিশ্লেষণ: ${result.disease} (${result.diseasebn}) — নির্ভুলতা ${result.confidence}%`;
    if (navigator.share) {
      navigator.share({ title: 'AgroGuard AI বিশ্লেষণ', text: shareText, url: window.location.href });
    } else {
      navigator.clipboard.writeText(shareText).then(() => {
        toast.success('বিশ্লেষণ তথ্য ক্লিপবোর্ডে কপি করা হয়েছে।');
      });
    }
  };

  const handleDownload = async () => {
    setDownloading(true);
    try {
      const { jsPDF } = await import('jspdf');
      const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
      const pageW = doc.internal.pageSize.getWidth();
      const margin = 18;
      const contentW = pageW - margin * 2;
      let y = 0;

      // Header bar
      doc.setFillColor(34, 139, 34);
      doc.rect(0, 0, pageW, 28, 'F');
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(18);
      doc.setFont('helvetica', 'bold');
      doc.text('AgroGuard — Crop Analysis Report', margin, 17);
      doc.setFontSize(9);
      doc.setFont('helvetica', 'normal');
      doc.text(`Analysis ID: #${result.analysisId}   |   ${result.timestamp}`, margin, 24);
      y = 38;

      // Disease name
      doc.setTextColor(30, 30, 30);
      doc.setFontSize(15);
      doc.setFont('helvetica', 'bold');
      doc.text(result.disease, margin, y);
      y += 7;
      doc.setFontSize(11);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(80, 80, 80);
      doc.text(result.diseasebn, margin, y);
      y += 10;

      // Confidence & Severity row
      doc.setFillColor(240, 253, 244);
      doc.roundedRect(margin, y, contentW / 2 - 3, 22, 3, 3, 'F');
      doc.setTextColor(22, 101, 52);
      doc.setFontSize(9);
      doc.setFont('helvetica', 'bold');
      doc.text('ACCURACY (নির্ভুলতা)', margin + 4, y + 7);
      doc.setFontSize(16);
      doc.text(`${result.confidence}%`, margin + 4, y + 17);

      const sevX = margin + contentW / 2 + 3;
      doc.setFillColor(255, 251, 235);
      doc.roundedRect(sevX, y, contentW / 2 - 3, 22, 3, 3, 'F');
      doc.setTextColor(120, 53, 15);
      doc.setFontSize(9);
      doc.setFont('helvetica', 'bold');
      doc.text('SEVERITY (তীব্রতা)', sevX + 4, y + 7);
      doc.setFontSize(16);
      doc.text(`${result.severityPercent}% — ${sev.label}`, sevX + 4, y + 17);
      y += 30;

      // Description
      doc.setTextColor(80, 80, 80);
      doc.setFontSize(9);
      doc.setFont('helvetica', 'bold');
      doc.text('DISEASE DESCRIPTION (রোগের বিবরণ)', margin, y);
      y += 5;
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10);
      doc.setTextColor(50, 50, 50);
      const descLines = doc.splitTextToSize(result.description, contentW);
      doc.text(descLines, margin, y);
      y += descLines.length * 5 + 6;

      // Chemical treatment
      doc.setFillColor(239, 246, 255);
      const chemLines = doc.splitTextToSize(result.chemicalTreatment, contentW - 8);
      const chemH = chemLines.length * 5 + 18;
      doc.roundedRect(margin, y, contentW, chemH, 3, 3, 'F');
      doc.setTextColor(29, 78, 216);
      doc.setFontSize(9);
      doc.setFont('helvetica', 'bold');
      doc.text('🧪 CHEMICAL TREATMENT (রাসায়নিক চিকিৎসা)', margin + 4, y + 7);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10);
      doc.setTextColor(50, 50, 50);
      doc.text(chemLines, margin + 4, y + 13);
      doc.setFontSize(9);
      doc.setTextColor(29, 78, 216);
      doc.text(`Pesticide: ${result.pesticide}`, margin + 4, y + chemH - 4);
      y += chemH + 5;

      // Organic treatment
      doc.setFillColor(240, 253, 244);
      const orgLines = doc.splitTextToSize(result.organicTreatment, contentW - 8);
      const orgH = orgLines.length * 5 + 14;
      doc.roundedRect(margin, y, contentW, orgH, 3, 3, 'F');
      doc.setTextColor(21, 128, 61);
      doc.setFontSize(9);
      doc.setFont('helvetica', 'bold');
      doc.text('🌿 ORGANIC TREATMENT (জৈব চিকিৎসা)', margin + 4, y + 7);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10);
      doc.setTextColor(50, 50, 50);
      doc.text(orgLines, margin + 4, y + 13);
      y += orgH + 5;

      // Prevention tips
      if (result.preventionTips && result.preventionTips.length > 0) {
        doc.setTextColor(80, 80, 80);
        doc.setFontSize(9);
        doc.setFont('helvetica', 'bold');
        doc.text('PREVENTION TIPS (প্রতিরোধমূলক ব্যবস্থা)', margin, y);
        y += 6;
        result.preventionTips.forEach((tip, i) => {
          const tipLines = doc.splitTextToSize(`${i + 1}. ${tip}`, contentW - 4);
          doc.setFont('helvetica', 'normal');
          doc.setFontSize(10);
          doc.setTextColor(50, 50, 50);
          doc.text(tipLines, margin + 2, y);
          y += tipLines.length * 5 + 2;
        });
      }

      // Footer
      const pageH = doc.internal.pageSize.getHeight();
      doc.setFillColor(34, 139, 34);
      doc.rect(0, pageH - 12, pageW, 12, 'F');
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(8);
      doc.setFont('helvetica', 'normal');
      doc.text('Generated by AgroGuard AI — Smart Crop Disease Detection', margin, pageH - 4);
      doc.text(`agroai.online`, pageW - margin, pageH - 4, { align: 'right' });

      doc.save(`AgroGuard_Analysis_${result.analysisId}.pdf`);
    } catch (err) {
      toast.error('PDF ডাউনলোড করতে সমস্যা হয়েছে। আবার চেষ্টা করুন।');
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="card p-4 sm:p-6 fade-in border-l-4 border-l-green-500">
      {/* Header */}
      <div className="flex items-start justify-between gap-2 mb-5">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 mb-1 flex-wrap">
            <span className="section-label">বিশ্লেষণ ফলাফল</span>
            <span className="text-xs text-gray-400 font-mono">#{result.analysisId}</span>
          </div>
          <h3 className="text-xl sm:text-2xl font-bold text-gray-900 break-words">{result.disease}</h3>
          <p className="text-sm sm:text-base text-gray-600 font-medium">{result.diseasebn}</p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={handleSave}
            disabled={saved}
            className={`p-2 rounded-xl transition-colors ${saved ? 'bg-green-100 text-green-600' : 'hover:bg-green-50 text-green-600'}`}
            title="ড্যাশবোর্ডে সংরক্ষণ করুন"
          >
            <BookmarkPlus size={18} />
          </button>
          <button onClick={handleShare} className="p-2 hover:bg-green-50 rounded-xl transition-colors" title="শেয়ার করুন">
            <Share2 size={18} className="text-gray-500" />
          </button>
        </div>
      </div>

      {/* Confidence + Severity */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-5">
        <div className="bg-green-50 rounded-2xl p-4 border border-green-100">
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">নির্ভুলতা</p>
          <p className="text-2xl sm:text-3xl font-bold text-green-600 font-mono tabular-nums">{result.confidence}%</p>
          <div className="mt-2 h-1.5 bg-green-100 rounded-full overflow-hidden">
            <div className="h-full bg-green-500 rounded-full transition-all duration-1000" style={{ width: `${result.confidence}%` }} />
          </div>
        </div>
        <div className={`rounded-2xl p-4 border ${result.severity === 'critical' ? 'bg-red-50 border-red-200' : 'bg-amber-50 border-amber-100'}`}>
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">তীব্রতা</p>
          <p className={`text-2xl sm:text-3xl font-bold font-mono tabular-nums ${sev.textColor}`}>{result.severityPercent}%</p>
          <div className="mt-2 flex items-center gap-2 flex-wrap">
            <div className="flex-1 min-w-0 h-1.5 bg-gray-100 rounded-full overflow-hidden">
              <div className={`h-full ${sev.bar} rounded-full transition-all duration-1000`} style={{ width: `${result.severityPercent}%` }} />
            </div>
            <span className={`text-xs font-bold px-2 py-0.5 rounded-full border whitespace-nowrap ${sev.color}`}>
              {sev.label}
            </span>
          </div>
        </div>
      </div>

      {/* Description */}
      <div className="mb-5">
        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">রোগের বিবরণ</p>
        <p className="text-sm text-gray-700 leading-relaxed bg-gray-50 rounded-xl p-3 border border-gray-100">
          {result.description}
        </p>
      </div>

      {/* Treatments */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-5">
        {/* Chemical */}
        <div className="bg-blue-50 rounded-2xl p-4 border border-blue-100">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-6 h-6 bg-blue-100 rounded-lg flex items-center justify-center shrink-0">
              <span className="text-xs">🧪</span>
            </div>
            <p className="text-xs font-bold text-blue-700 uppercase tracking-wider">রাসায়নিক চিকিৎসা</p>
          </div>
          <p className="text-sm text-gray-700 leading-relaxed">{result.chemicalTreatment}</p>
          <div className="mt-2 pt-2 border-t border-blue-100">
            <p className="text-xs text-blue-600 font-semibold break-words">কীটনাশক: {result.pesticide}</p>
          </div>
        </div>

        {/* Organic */}
        <div className="bg-green-50 rounded-2xl p-4 border border-green-100">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-6 h-6 bg-green-100 rounded-lg flex items-center justify-center shrink-0">
              <span className="text-xs">🌿</span>
            </div>
            <p className="text-xs font-bold text-green-700 uppercase tracking-wider">জৈব চিকিৎসা</p>
          </div>
          <p className="text-sm text-gray-700 leading-relaxed">{result.organicTreatment}</p>
          <div className="mt-2 pt-2 border-t border-green-100">
            <p className="text-xs text-green-600 font-semibold flex items-center gap-1">
              <CheckCircle size={11} /> পরিবেশবান্ধব বিকল্প
            </p>
          </div>
        </div>
      </div>

      {/* Prevention tips toggle */}
      <button
        onClick={() => setShowPrevention(!showPrevention)}
        className="w-full flex items-center justify-between p-3 bg-amber-50 rounded-xl border border-amber-100 hover:bg-amber-100 transition-colors"
      >
        <div className="flex items-center gap-2">
          <AlertTriangle size={15} className="text-amber-600 shrink-0" />
          <span className="text-sm font-semibold text-amber-700">প্রতিরোধমূলক ব্যবস্থা</span>
        </div>
        {showPrevention ? <ChevronUp size={16} className="text-amber-600 shrink-0" /> : <ChevronDown size={16} className="text-amber-600 shrink-0" />}
      </button>

      {showPrevention && (
        <div className="mt-3 space-y-2 fade-in">
          {result.preventionTips.map((tip, i) => (
            <div key={i} className="flex items-start gap-2.5 p-2.5 bg-amber-50/50 rounded-xl">
              <span className="w-5 h-5 bg-amber-100 text-amber-700 rounded-full flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">
                {i + 1}
              </span>
              <p className="text-sm text-gray-700">{tip}</p>
            </div>
          ))}
        </div>
      )}

      {/* Learn Prevention Tips button */}
      <button
        onClick={() => setShowGuidePanel(!showGuidePanel)}
        className={`w-full mt-3 flex items-center justify-center gap-2 py-3 px-4 rounded-xl border font-semibold text-sm transition-all duration-200 ${
          showGuidePanel
            ? 'bg-emerald-600 text-white border-emerald-600 shadow-md'
            : 'bg-white text-emerald-700 border-emerald-300 hover:bg-emerald-50 hover:border-emerald-400'
        }`}
      >
        <BookOpen size={16} className="shrink-0" />
        {showGuidePanel ? 'প্রতিরোধ টিপস লুকান' : 'Learn Prevention Tips — কৃষি গাইড থেকে দেখুন'}
      </button>

      {/* Inline Prevention Tips Panel from Farming Guide */}
      {showGuidePanel && (
        <PreventionTipsPanel result={result} onClose={() => setShowGuidePanel(false)} />
      )}

      {/* Timestamp */}
      <p className="text-xs text-gray-400 mt-4 text-right font-mono">বিশ্লেষণ সময়: {result.timestamp}</p>

      {/* Download Button */}
      <button
        onClick={handleDownload}
        disabled={downloading}
        className="w-full mt-4 flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-green-600 hover:bg-green-700 disabled:bg-green-400 text-white font-semibold text-sm transition-all duration-200 shadow-sm"
      >
        <Download size={16} className="shrink-0" />
        {downloading ? 'PDF তৈরি হচ্ছে...' : 'বিশ্লেষণ রিপোর্ট ডাউনলোড করুন (PDF)'}
      </button>
    </div>
  );
}