'use client';
import { useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Download, FileText, FileSpreadsheet, Loader2, MapPin } from 'lucide-react';

interface RegionReport {
  region: string;
  totalCases: number;
  diseases: { name: string; nameBn: string; count: number }[];
  avgRating: number;
  feedbackCount: number;
  recentComments: string[];
}

export default function AdminExportSection() {
  const [loading, setLoading] = useState<'csv' | 'pdf' | null>(null);
  const [error, setError] = useState('');

  const fetchReportData = async (): Promise<RegionReport[]> => {
    const supabase = createClient();

    // Fetch crop analysis records
    const { data: analysisData } = await supabase
      .from('crop_analysis_records')
      .select('region, disease_name, disease_name_bn')
      .neq('region', '')
      .neq('disease_name', '');

    // Fetch feedback joined with analysis records for region
    const { data: feedbackData } = await supabase
      .from('analysis_feedback')
      .select('rating, comment, analysis_record_id');

    // Fetch analysis records to map id -> region
    const { data: recordsForFeedback } = await supabase
      .from('crop_analysis_records')
      .select('id, region');

    const recordRegionMap: Record<string, string> = {};
    (recordsForFeedback || []).forEach((r: any) => {
      if (r.id && r.region) recordRegionMap[r.id] = r.region;
    });

    // Aggregate disease data by region
    const regionMap: Record<string, Record<string, { nameBn: string; count: number }>> = {};
    (analysisData || []).forEach((row: any) => {
      const region = row.region?.trim() || 'অজানা';
      const disease = row.disease_name?.trim() || 'Unknown';
      const diseaseBn = row.disease_name_bn?.trim() || disease;
      if (!regionMap[region]) regionMap[region] = {};
      if (!regionMap[region][disease]) regionMap[region][disease] = { nameBn: diseaseBn, count: 0 };
      regionMap[region][disease].count += 1;
    });

    // Aggregate feedback by region
    const feedbackByRegion: Record<string, { ratings: number[]; comments: string[] }> = {};
    (feedbackData || []).forEach((fb: any) => {
      const region = recordRegionMap[fb.analysis_record_id] || 'অজানা';
      if (!feedbackByRegion[region]) feedbackByRegion[region] = { ratings: [], comments: [] };
      if (fb.rating) feedbackByRegion[region].ratings.push(fb.rating);
      if (fb.comment?.trim()) feedbackByRegion[region].comments.push(fb.comment.trim());
    });

    const reports: RegionReport[] = Object.entries(regionMap).map(([region, diseases]) => {
      const diseaseList = Object.entries(diseases)
        .map(([name, val]) => ({ name, nameBn: val.nameBn, count: val.count }))
        .sort((a, b) => b.count - a.count);
      const totalCases = diseaseList.reduce((s, d) => s + d.count, 0);
      const fb = feedbackByRegion[region] || { ratings: [], comments: [] };
      const avgRating = fb.ratings.length > 0
        ? fb.ratings.reduce((s, r) => s + r, 0) / fb.ratings.length
        : 0;
      return {
        region,
        totalCases,
        diseases: diseaseList,
        avgRating,
        feedbackCount: fb.ratings.length,
        recentComments: fb.comments.slice(0, 3),
      };
    }).sort((a, b) => b.totalCases - a.totalCases);

    return reports;
  };

  const downloadCSV = async () => {
    setLoading('csv');
    setError('');
    try {
      const reports = await fetchReportData();
      if (reports.length === 0) {
        setError('কোনো ডেটা পাওয়া যায়নি।');
        return;
      }

      const rows: string[] = [];
      rows.push('অঞ্চল,মোট কেস,রোগের নাম (বাংলা),রোগের নাম (ইংরেজি),কেস সংখ্যা,গড় রেটিং,ফিডব্যাক সংখ্যা,সাম্প্রতিক মন্তব্য');

      reports.forEach((r) => {
        if (r.diseases.length === 0) {
          rows.push(`"${r.region}",${r.totalCases},,,,${r.avgRating.toFixed(1)},${r.feedbackCount},"${r.recentComments.join(' | ')}"`);
        } else {
          r.diseases.forEach((d, i) => {
            const comment = i === 0 ? `"${r.recentComments.join(' | ')}"` : '';
            const avgR = i === 0 ? r.avgRating.toFixed(1) : '';
            const fbCount = i === 0 ? r.feedbackCount : '';
            const total = i === 0 ? r.totalCases : '';
            rows.push(`"${r.region}",${total},"${d.nameBn}","${d.name}",${d.count},${avgR},${fbCount},${comment}`);
          });
        }
      });

      const csvContent = '\uFEFF' + rows.join('\n');
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `agroguard-region-report-${new Date().toISOString().slice(0, 10)}.csv`;
      link.click();
      URL.revokeObjectURL(url);
    } catch {
      setError('CSV ডাউনলোড ব্যর্থ হয়েছে।');
    } finally {
      setLoading(null);
    }
  };

  const downloadPDF = async () => {
    setLoading('pdf');
    setError('');
    try {
      const reports = await fetchReportData();
      if (reports.length === 0) {
        setError('কোনো ডেটা পাওয়া যায়নি।');
        return;
      }

      const dateStr = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });

      let html = `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="UTF-8" />
          <title>AgroGuard — অঞ্চলভিত্তিক রোগ রিপোর্ট</title>
          <style>
            body { font-family: Arial, sans-serif; color: #1f2937; margin: 0; padding: 24px; font-size: 13px; }
            h1 { color: #16a34a; font-size: 20px; margin-bottom: 4px; }
            .subtitle { color: #6b7280; font-size: 12px; margin-bottom: 24px; }
            .region-block { margin-bottom: 28px; page-break-inside: avoid; }
            .region-header { background: #f0fdf4; border-left: 4px solid #16a34a; padding: 8px 12px; border-radius: 4px; margin-bottom: 8px; }
            .region-title { font-size: 15px; font-weight: bold; color: #15803d; }
            .region-meta { font-size: 11px; color: #6b7280; margin-top: 2px; }
            table { width: 100%; border-collapse: collapse; margin-bottom: 8px; }
            th { background: #f9fafb; text-align: left; padding: 6px 10px; font-size: 11px; color: #6b7280; border-bottom: 1px solid #e5e7eb; }
            td { padding: 6px 10px; border-bottom: 1px solid #f3f4f6; font-size: 12px; }
            .badge { display: inline-block; background: #dcfce7; color: #15803d; padding: 2px 8px; border-radius: 12px; font-size: 11px; font-weight: bold; }
            .feedback-section { background: #fffbeb; border: 1px solid #fde68a; border-radius: 6px; padding: 8px 12px; margin-top: 6px; }
            .feedback-title { font-size: 11px; font-weight: bold; color: #92400e; margin-bottom: 4px; }
            .comment { font-size: 11px; color: #78350f; margin: 2px 0; }
            .footer { margin-top: 32px; border-top: 1px solid #e5e7eb; padding-top: 12px; font-size: 11px; color: #9ca3af; text-align: center; }
          </style>
        </head>
        <body>
          <h1>🌿 AgroGuard AI — অঞ্চলভিত্তিক রোগ রিপোর্ট</h1>
          <p class="subtitle">তৈরির তারিখ: ${dateStr} &nbsp;|&nbsp; মোট অঞ্চল: ${reports.length} &nbsp;|&nbsp; মোট কেস: ${reports.reduce((s, r) => s + r.totalCases, 0)}</p>
      `;

      reports.forEach((r) => {
        html += `
          <div class="region-block">
            <div class="region-header">
              <div class="region-title">📍 ${r.region}</div>
              <div class="region-meta">মোট কেস: ${r.totalCases} &nbsp;|&nbsp; গড় রেটিং: ${r.avgRating > 0 ? r.avgRating.toFixed(1) + '/5' : 'N/A'} &nbsp;|&nbsp; ফিডব্যাক: ${r.feedbackCount}</div>
            </div>
            <table>
              <thead>
                <tr>
                  <th>রোগের নাম (বাংলা)</th>
                  <th>Disease Name</th>
                  <th>কেস সংখ্যা</th>
                  <th>শতাংশ</th>
                </tr>
              </thead>
              <tbody>
        `;
        r.diseases.forEach((d) => {
          const pct = r.totalCases > 0 ? Math.round((d.count / r.totalCases) * 100) : 0;
          html += `
                <tr>
                  <td>${d.nameBn}</td>
                  <td>${d.name}</td>
                  <td><span class="badge">${d.count}</span></td>
                  <td>${pct}%</td>
                </tr>
          `;
        });
        html += `</tbody></table>`;

        if (r.recentComments.length > 0) {
          html += `
            <div class="feedback-section">
              <div class="feedback-title">💬 কৃষকের মন্তব্য</div>
              ${r.recentComments.map((c) => `<div class="comment">• ${c}</div>`).join('')}
            </div>
          `;
        }
        html += `</div>`;
      });

      html += `<div class="footer">AgroGuard AI — Powered by Gemini AI &nbsp;|&nbsp; agroai.online</div></body></html>`;

      const printWindow = window.open('', '_blank');
      if (printWindow) {
        printWindow.document.write(html);
        printWindow.document.close();
        printWindow.focus();
        setTimeout(() => {
          printWindow.print();
        }, 500);
      }
    } catch {
      setError('PDF তৈরি ব্যর্থ হয়েছে।');
    } finally {
      setLoading(null);
    }
  };

  return (
    <div className="card p-6 space-y-5">
      {/* Header */}
      <div className="flex items-start justify-between gap-2">
        <div>
          <div className="flex items-center gap-2">
            <Download size={16} className="text-blue-600 shrink-0" />
            <h3 className="text-base font-bold text-gray-900">অঞ্চলভিত্তিক রিপোর্ট এক্সপোর্ট</h3>
          </div>
          <p className="text-sm text-gray-400 mt-0.5 ml-6">রোগের বিবরণ, কেস সংখ্যা ও কৃষকের ফিডব্যাক সহ ডাউনলোড করুন</p>
        </div>
        <div className="flex items-center gap-1.5 bg-blue-50 border border-blue-100 rounded-xl px-3 py-1.5">
          <MapPin size={13} className="text-blue-600" />
          <span className="text-xs font-semibold text-blue-700">লাইভ ডেটা</span>
        </div>
      </div>

      {/* Info box */}
      <div className="bg-gray-50 rounded-2xl p-4 border border-gray-100 space-y-2">
        <p className="text-xs font-semibold text-gray-600 uppercase tracking-wider">রিপোর্টে যা থাকবে</p>
        <div className="grid sm:grid-cols-2 gap-2">
          {[
            { icon: '📍', text: 'অঞ্চলভিত্তিক রোগের তালিকা' },
            { icon: '📊', text: 'প্রতিটি রোগের কেস সংখ্যা ও শতাংশ' },
            { icon: '⭐', text: 'কৃষকের গড় রেটিং ও ফিডব্যাক' },
            { icon: '💬', text: 'সাম্প্রতিক মন্তব্য (প্রতি অঞ্চলে ৩টি)' },
          ].map((item) => (
            <div key={item.text} className="flex items-center gap-2">
              <span className="text-sm">{item.icon}</span>
              <span className="text-xs text-gray-600">{item.text}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-sm text-red-600">
          {error}
        </div>
      )}

      {/* Download buttons */}
      <div className="grid sm:grid-cols-2 gap-3">
        <button
          onClick={downloadCSV}
          disabled={loading !== null}
          className="flex items-center justify-center gap-2.5 px-4 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed shadow-sm hover:shadow-md active:scale-[0.98]"
        >
          {loading === 'csv' ? (
            <Loader2 size={16} className="animate-spin" />
          ) : (
            <FileSpreadsheet size={16} />
          )}
          {loading === 'csv' ? 'তৈরি হচ্ছে...' : 'CSV ডাউনলোড'}
        </button>

        <button
          onClick={downloadPDF}
          disabled={loading !== null}
          className="flex items-center justify-center gap-2.5 px-4 py-3 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed shadow-sm hover:shadow-md active:scale-[0.98]"
        >
          {loading === 'pdf' ? (
            <Loader2 size={16} className="animate-spin" />
          ) : (
            <FileText size={16} />
          )}
          {loading === 'pdf' ? 'তৈরি হচ্ছে...' : 'PDF ডাউনলোড'}
        </button>
      </div>

      <p className="text-xs text-gray-400 text-center">
        CSV — Excel/Google Sheets এ খুলুন &nbsp;|&nbsp; PDF — প্রিন্ট করুন বা সেভ করুন
      </p>
    </div>
  );
}
