'use client';
import { useEffect, useState, useMemo } from 'react';
import { createClient } from '@/lib/supabase/client';
import DashboardSidebar from '@/components/DashboardSidebar';
import DashboardTopbar from '@/components/DashboardTopbar';
import PageTransition from '@/components/PageTransition';
import { useAuth } from '@/contexts/AuthContext';
import {
  Search, BookOpen, Calendar, HelpCircle, PlayCircle,
  ChevronDown, ChevronUp, ExternalLink, Leaf, AlertTriangle,
  CheckCircle, Clock, Filter, X
} from 'lucide-react';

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

interface PlantingEntry {
  id: string;
  crop_type: string;
  crop_name_bn: string;
  sowing_months: string[];
  harvesting_months: string[];
  season: string;
  soil_type: string;
  notes: string;
}

interface FAQ {
  id: string;
  question: string;
  question_bn: string;
  answer: string;
  answer_bn: string;
  category: string;
  crop_type: string | null;
  tags: string[];
}

interface VideoTutorial {
  id: string;
  title: string;
  title_bn: string;
  description: string;
  description_bn: string;
  youtube_url: string;
  thumbnail_url: string;
  category: string;
  crop_type: string | null;
  duration_minutes: number;
}

const SEVERITY_CONFIG: Record<string, { label: string; color: string; icon: React.ReactNode }> = {
  low: { label: 'কম', color: 'bg-green-100 text-green-700 border-green-200', icon: <CheckCircle size={12} /> },
  medium: { label: 'মাঝারি', color: 'bg-yellow-100 text-yellow-700 border-yellow-200', icon: <AlertTriangle size={12} /> },
  high: { label: 'বেশি', color: 'bg-orange-100 text-orange-700 border-orange-200', icon: <AlertTriangle size={12} /> },
  critical: { label: 'জরুরি', color: 'bg-red-100 text-red-700 border-red-200', icon: <AlertTriangle size={12} /> },
};

const SEASON_LABELS: Record<string, string> = {
  kharif: 'খরিফ', rabi: 'রবি', all: 'সারা বছর',
};

const CROP_LABELS: Record<string, string> = {
  rice: 'ধান', potato: 'আলু', tomato: 'টমেটো', wheat: 'গম',
  jute: 'পাট', maize: 'ভুট্টা', sugarcane: 'আখ', mustard: 'সরিষা',
};

const TABS = [
  { id: 'disease', label: 'রোগ প্রতিরোধ', icon: <Leaf size={16} /> },
  { id: 'calendar', label: 'রোপণ ক্যালেন্ডার', icon: <Calendar size={16} /> },
  { id: 'faq', label: 'চিকিৎসা FAQ', icon: <HelpCircle size={16} /> },
  { id: 'videos', label: 'ভিডিও টিউটোরিয়াল', icon: <PlayCircle size={16} /> },
];

const MONTH_COLORS: Record<string, string> = {
  'জানুয়ারি': 'bg-blue-100 text-blue-700',
  'ফেব্রুয়ারি': 'bg-purple-100 text-purple-700',
  'মার্চ': 'bg-green-100 text-green-700',
  'এপ্রিল': 'bg-emerald-100 text-emerald-700',
  'মে': 'bg-teal-100 text-teal-700',
  'জুন': 'bg-yellow-100 text-yellow-700',
  'জুলাই': 'bg-orange-100 text-orange-700',
  'আগস্ট': 'bg-amber-100 text-amber-700',
  'সেপ্টেম্বর': 'bg-red-100 text-red-700',
  'অক্টোবর': 'bg-pink-100 text-pink-700',
  'নভেম্বর': 'bg-indigo-100 text-indigo-700',
  'ডিসেম্বর': 'bg-cyan-100 text-cyan-700',
};

export default function FarmingGuidePage() {
  const { profile } = useAuth();
  const role = (profile?.role === 'admin' ? 'admin' : 'farmer') as 'farmer' | 'admin';
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('disease');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCrop, setSelectedCrop] = useState('all');
  const [expandedFaq, setExpandedFaq] = useState<string | null>(null);
  const [expandedDisease, setExpandedDisease] = useState<string | null>(null);

  const [diseaseTips, setDiseaseTips] = useState<DiseaseTip[]>([]);
  const [plantingCalendar, setPlantingCalendar] = useState<PlantingEntry[]>([]);
  const [faqs, setFaqs] = useState<FAQ[]>([]);
  const [videos, setVideos] = useState<VideoTutorial[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAll = async () => {
      setLoading(true);
      const supabase = createClient();
      const [tipsRes, calRes, faqRes, vidRes] = await Promise.all([
        supabase.from('disease_prevention_tips').select('*').order('crop_type'),
        supabase.from('planting_calendar').select('*').order('crop_type'),
        supabase.from('treatment_faqs').select('*').order('category'),
        supabase.from('video_tutorials').select('*').order('category'),
      ]);
      if (tipsRes.data) setDiseaseTips(tipsRes.data);
      if (calRes.data) setPlantingCalendar(calRes.data);
      if (faqRes.data) setFaqs(faqRes.data);
      if (vidRes.data) setVideos(vidRes.data);
      setLoading(false);
    };
    fetchAll();
  }, []);

  const allCrops = useMemo(() => {
    const crops = new Set<string>();
    diseaseTips.forEach(t => crops.add(t.crop_type));
    plantingCalendar.forEach(p => crops.add(p.crop_type));
    return Array.from(crops);
  }, [diseaseTips, plantingCalendar]);

  const filteredDiseaseTips = useMemo(() => {
    return diseaseTips.filter(tip => {
      const matchCrop = selectedCrop === 'all' || tip.crop_type === selectedCrop;
      const q = searchQuery.toLowerCase();
      const matchSearch = !q || tip.disease_name.toLowerCase().includes(q) ||
        tip.disease_name_bn.includes(q) || tip.crop_name_bn.includes(q) ||
        tip.symptoms.toLowerCase().includes(q);
      return matchCrop && matchSearch;
    });
  }, [diseaseTips, selectedCrop, searchQuery]);

  const filteredCalendar = useMemo(() => {
    return plantingCalendar.filter(entry => {
      const matchCrop = selectedCrop === 'all' || entry.crop_type === selectedCrop;
      const q = searchQuery.toLowerCase();
      const matchSearch = !q || entry.crop_name_bn.includes(q) ||
        entry.crop_type.toLowerCase().includes(q) || entry.season.toLowerCase().includes(q);
      return matchCrop && matchSearch;
    });
  }, [plantingCalendar, selectedCrop, searchQuery]);

  const filteredFaqs = useMemo(() => {
    return faqs.filter(faq => {
      const matchCrop = selectedCrop === 'all' || faq.crop_type === selectedCrop || !faq.crop_type;
      const q = searchQuery.toLowerCase();
      const matchSearch = !q || faq.question.toLowerCase().includes(q) ||
        faq.question_bn.includes(q) || faq.answer_bn.includes(q) ||
        faq.tags.some(t => t.toLowerCase().includes(q));
      return matchCrop && matchSearch;
    });
  }, [faqs, selectedCrop, searchQuery]);

  const filteredVideos = useMemo(() => {
    return videos.filter(v => {
      const matchCrop = selectedCrop === 'all' || v.crop_type === selectedCrop || !v.crop_type;
      const q = searchQuery.toLowerCase();
      const matchSearch = !q || v.title.toLowerCase().includes(q) ||
        v.title_bn.includes(q) || v.description_bn.includes(q) ||
        v.category.toLowerCase().includes(q);
      return matchCrop && matchSearch;
    });
  }, [videos, selectedCrop, searchQuery]);

  const getYoutubeId = (url: string) => {
    const match = url.match(/(?:v=|youtu\.be\/)([^&\n?#]+)/);
    return match ? match[1] : '';
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      <DashboardSidebar role={role} mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} />
      <div className="flex-1 flex flex-col min-w-0">
        <DashboardTopbar
          onMenuClick={() => setMobileOpen(true)}
          title="কৃষি গাইড"
          mobileMenuOpen={mobileOpen}
          setMobileMenuOpen={setMobileOpen}
        />
        <PageTransition>
          <main className="flex-1 p-4 lg:p-6 space-y-5 overflow-y-auto">

            {/* Header */}
            <div className="bg-gradient-to-r from-green-700 to-emerald-600 rounded-2xl p-5 lg:p-7 text-white">
              <div className="flex items-center gap-3 mb-2">
                <BookOpen size={24} className="opacity-90" />
                <h1 className="text-xl lg:text-2xl font-bold">কৃষি জ্ঞান ভান্ডার</h1>
              </div>
              <p className="text-green-100 text-sm lg:text-base max-w-2xl">
                ফসল-নির্দিষ্ট রোগ প্রতিরোধ, মৌসুমী রোপণ ক্যালেন্ডার, চিকিৎসা FAQ এবং ভিডিও টিউটোরিয়াল একসাথে খুঁজুন।
              </p>

              {/* Search bar */}
              <div className="mt-4 relative max-w-xl">
                <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-green-300" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  placeholder="রোগ, ফসল বা বিষয় খুঁজুন..."
                  className="w-full pl-9 pr-9 py-2.5 rounded-xl bg-white/20 backdrop-blur-sm border border-white/30 text-white placeholder-green-200 text-sm focus:outline-none focus:ring-2 focus:ring-white/50"
                />
                {searchQuery && (
                  <button onClick={() => setSearchQuery('')} className="absolute right-3 top-1/2 -translate-y-1/2">
                    <X size={14} className="text-green-200 hover:text-white" />
                  </button>
                )}
              </div>
            </div>

            {/* Crop Filter + Tabs */}
            <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
              <div className="flex items-center gap-2">
                <Filter size={14} className="text-gray-500" />
                <span className="text-xs text-gray-500 font-medium">ফসল:</span>
                <div className="flex gap-1.5 flex-wrap">
                  <button
                    onClick={() => setSelectedCrop('all')}
                    className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${selectedCrop === 'all' ? 'bg-green-600 text-white' : 'bg-white text-gray-600 border border-gray-200 hover:border-green-300'}`}
                  >সব</button>
                  {allCrops.map(crop => (
                    <button
                      key={crop}
                      onClick={() => setSelectedCrop(crop)}
                      className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${selectedCrop === crop ? 'bg-green-600 text-white' : 'bg-white text-gray-600 border border-gray-200 hover:border-green-300'}`}
                    >{CROP_LABELS[crop] || crop}</button>
                  ))}
                </div>
              </div>
            </div>

            {/* Tab Navigation */}
            <div className="flex gap-1 bg-white rounded-xl p-1 border border-gray-100 shadow-sm overflow-x-auto scrollbar-hide">
              {TABS.map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-1.5 px-3 py-2.5 rounded-lg text-sm font-medium whitespace-nowrap transition-all duration-200 active:scale-95 min-h-[44px] ${
                    activeTab === tab.id
                      ? 'bg-green-600 text-white shadow-sm'
                      : 'text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  {tab.icon}
                  <span className="hidden sm:inline">{tab.label}</span>
                  <span className="sm:hidden">{tab.label.split(' ')[0]}</span>
                </button>
              ))}
            </div>

            {/* Loading */}
            {loading && (
              <div className="flex items-center justify-center py-16">
                <div className="w-8 h-8 border-2 border-green-600 border-t-transparent rounded-full animate-spin" />
              </div>
            )}

            {/* Disease Prevention Tips */}
            {!loading && activeTab === 'disease' && (
              <div className="space-y-3">
                <p className="text-sm text-gray-500">{filteredDiseaseTips.length}টি রোগ প্রতিরোধ টিপস পাওয়া গেছে</p>
                {filteredDiseaseTips.length === 0 && (
                  <div className="text-center py-12 text-gray-400">
                    <Leaf size={40} className="mx-auto mb-3 opacity-30" />
                    <p>কোনো তথ্য পাওয়া যায়নি</p>
                  </div>
                )}
                {filteredDiseaseTips.map(tip => {
                  const sev = SEVERITY_CONFIG[tip.severity_level] || SEVERITY_CONFIG.medium;
                  const isOpen = expandedDisease === tip.id;
                  return (
                    <div key={tip.id} className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
                      <button
                        onClick={() => setExpandedDisease(isOpen ? null : tip.id)}
                        className="w-full flex items-center justify-between p-4 text-left hover:bg-gray-50 transition-colors"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-9 h-9 rounded-lg bg-green-50 flex items-center justify-center shrink-0">
                            <Leaf size={16} className="text-green-600" />
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="font-semibold text-gray-800 text-sm">{tip.disease_name_bn}</span>
                              <span className="text-xs text-gray-400">({tip.disease_name})</span>
                            </div>
                            <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                              <span className="text-xs text-green-700 bg-green-50 px-2 py-0.5 rounded-full">{tip.crop_name_bn}</span>
                              <span className={`text-xs px-2 py-0.5 rounded-full border flex items-center gap-1 ${sev.color}`}>
                                {sev.icon}{sev.label}
                              </span>
                              <span className="text-xs text-gray-400">{SEASON_LABELS[tip.season] || tip.season}</span>
                            </div>
                          </div>
                        </div>
                        {isOpen ? <ChevronUp size={16} className="text-gray-400 shrink-0" /> : <ChevronDown size={16} className="text-gray-400 shrink-0" />}
                      </button>
                      {isOpen && (
                        <div className="px-4 pb-4 border-t border-gray-50 pt-3 space-y-3">
                          <div>
                            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">লক্ষণসমূহ</p>
                            <p className="text-sm text-gray-700 bg-amber-50 border border-amber-100 rounded-lg px-3 py-2">{tip.symptoms}</p>
                          </div>
                          <div>
                            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">প্রতিরোধ পদ্ধতি</p>
                            <ul className="space-y-1.5">
                              {tip.prevention_tips.map((t, i) => (
                                <li key={i} className="flex items-start gap-2 text-sm text-gray-700">
                                  <CheckCircle size={14} className="text-green-500 mt-0.5 shrink-0" />
                                  {t}
                                </li>
                              ))}
                            </ul>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {/* Planting Calendar */}
            {!loading && activeTab === 'calendar' && (
              <div className="space-y-3">
                <p className="text-sm text-gray-500">{filteredCalendar.length}টি ফসলের তথ্য পাওয়া গেছে</p>
                {filteredCalendar.length === 0 && (
                  <div className="text-center py-12 text-gray-400">
                    <Calendar size={40} className="mx-auto mb-3 opacity-30" />
                    <p>কোনো তথ্য পাওয়া যায়নি</p>
                  </div>
                )}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {filteredCalendar.map(entry => (
                    <div key={entry.id} className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 rounded-lg bg-emerald-50 flex items-center justify-center">
                            <Calendar size={15} className="text-emerald-600" />
                          </div>
                          <div>
                            <p className="font-semibold text-gray-800 text-sm">{entry.crop_name_bn}</p>
                            <p className="text-xs text-gray-400">{CROP_LABELS[entry.crop_type] || entry.crop_type}</p>
                          </div>
                        </div>
                        <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${
                          entry.season === 'kharif' ? 'bg-orange-100 text-orange-700' :
                          entry.season === 'rabi'? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-600'
                        }`}>{SEASON_LABELS[entry.season] || entry.season}</span>
                      </div>

                      <div className="space-y-2">
                        <div>
                          <p className="text-xs text-gray-500 mb-1.5 font-medium">🌱 বপন/রোপণ মাস</p>
                          <div className="flex flex-wrap gap-1">
                            {entry.sowing_months.map(m => (
                              <span key={m} className={`text-xs px-2 py-0.5 rounded-full font-medium ${MONTH_COLORS[m] || 'bg-gray-100 text-gray-600'}`}>{m}</span>
                            ))}
                          </div>
                        </div>
                        <div>
                          <p className="text-xs text-gray-500 mb-1.5 font-medium">🌾 ফসল কাটার মাস</p>
                          <div className="flex flex-wrap gap-1">
                            {entry.harvesting_months.map(m => (
                              <span key={m} className={`text-xs px-2 py-0.5 rounded-full font-medium ${MONTH_COLORS[m] || 'bg-gray-100 text-gray-600'}`}>{m}</span>
                            ))}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 text-xs text-gray-500 bg-gray-50 rounded-lg px-3 py-2">
                        <span className="font-medium">মাটি:</span> {entry.soil_type}
                      </div>

                      {entry.notes && (
                        <p className="text-xs text-gray-600 bg-green-50 border border-green-100 rounded-lg px-3 py-2 leading-relaxed">{entry.notes}</p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Treatment FAQs */}
            {!loading && activeTab === 'faq' && (
              <div className="space-y-3">
                <p className="text-sm text-gray-500">{filteredFaqs.length}টি প্রশ্নোত্তর পাওয়া গেছে</p>
                {filteredFaqs.length === 0 && (
                  <div className="text-center py-12 text-gray-400">
                    <HelpCircle size={40} className="mx-auto mb-3 opacity-30" />
                    <p>কোনো তথ্য পাওয়া যায়নি</p>
                  </div>
                )}
                {filteredFaqs.map(faq => {
                  const isOpen = expandedFaq === faq.id;
                  return (
                    <div key={faq.id} className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
                      <button
                        onClick={() => setExpandedFaq(isOpen ? null : faq.id)}
                        className="w-full flex items-center justify-between p-4 text-left hover:bg-gray-50 transition-colors"
                      >
                        <div className="flex items-start gap-3 min-w-0">
                          <div className="w-7 h-7 rounded-full bg-blue-50 flex items-center justify-center shrink-0 mt-0.5">
                            <HelpCircle size={14} className="text-blue-600" />
                          </div>
                          <div className="min-w-0">
                            <p className="font-medium text-gray-800 text-sm leading-snug">{faq.question_bn}</p>
                            <p className="text-xs text-gray-400 mt-0.5">{faq.question}</p>
                            <div className="flex gap-1.5 mt-1.5 flex-wrap">
                              <span className={`text-xs px-2 py-0.5 rounded-full ${
                                faq.category === 'treatment' ? 'bg-red-50 text-red-600' :
                                faq.category === 'prevention' ? 'bg-green-50 text-green-600' :
                                faq.category === 'organic'? 'bg-emerald-50 text-emerald-600' : 'bg-gray-100 text-gray-500'
                              }`}>{faq.category}</span>
                              {faq.crop_type && (
                                <span className="text-xs px-2 py-0.5 rounded-full bg-green-50 text-green-700">{CROP_LABELS[faq.crop_type] || faq.crop_type}</span>
                              )}
                            </div>
                          </div>
                        </div>
                        {isOpen ? <ChevronUp size={16} className="text-gray-400 shrink-0 ml-2" /> : <ChevronDown size={16} className="text-gray-400 shrink-0 ml-2" />}
                      </button>
                      {isOpen && (
                        <div className="px-4 pb-4 border-t border-gray-50 pt-3 space-y-2">
                          <p className="text-sm text-gray-700 leading-relaxed">{faq.answer_bn}</p>
                          <p className="text-xs text-gray-400 italic leading-relaxed">{faq.answer}</p>
                          {faq.tags.length > 0 && (
                            <div className="flex gap-1.5 flex-wrap pt-1">
                              {faq.tags.map(tag => (
                                <span key={tag} className="text-xs px-2 py-0.5 rounded-full bg-gray-100 text-gray-500">#{tag}</span>
                              ))}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {/* Video Tutorials */}
            {!loading && activeTab === 'videos' && (
              <div className="space-y-3">
                <p className="text-sm text-gray-500">{filteredVideos.length}টি ভিডিও পাওয়া গেছে</p>
                {filteredVideos.length === 0 && (
                  <div className="text-center py-12 text-gray-400">
                    <PlayCircle size={40} className="mx-auto mb-3 opacity-30" />
                    <p>কোনো ভিডিও পাওয়া যায়নি</p>
                  </div>
                )}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {filteredVideos.map(video => {
                    const ytId = getYoutubeId(video.youtube_url);
                    const thumbUrl = ytId
                      ? `https://img.youtube.com/vi/${ytId}/hqdefault.jpg`
                      : video.thumbnail_url;
                    return (
                      <div key={video.id} className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden group hover:shadow-md transition-shadow">
                        <a
                          href={video.youtube_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="block relative"
                        >
                          <div className="relative aspect-video bg-gray-100 overflow-hidden">
                            {thumbUrl ? (
                              <img
                                src={thumbUrl}
                                alt={video.title_bn}
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center bg-green-50">
                                <PlayCircle size={40} className="text-green-300" />
                              </div>
                            )}
                            <div className="absolute inset-0 bg-black/20 group-hover:bg-black/30 transition-colors flex items-center justify-center">
                              <div className="w-12 h-12 rounded-full bg-white/90 flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                                <PlayCircle size={22} className="text-red-600 ml-0.5" />
                              </div>
                            </div>
                            {video.duration_minutes > 0 && (
                              <div className="absolute bottom-2 right-2 bg-black/70 text-white text-xs px-1.5 py-0.5 rounded flex items-center gap-1">
                                <Clock size={10} />
                                {video.duration_minutes} মিনিট
                              </div>
                            )}
                          </div>
                        </a>
                        <div className="p-3">
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <p className="font-semibold text-gray-800 text-sm leading-snug line-clamp-2">{video.title_bn}</p>
                              <p className="text-xs text-gray-400 mt-0.5 line-clamp-1">{video.title}</p>
                            </div>
                            <a
                              href={video.youtube_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="shrink-0 p-1.5 rounded-lg hover:bg-gray-100 transition-colors"
                            >
                              <ExternalLink size={13} className="text-gray-400" />
                            </a>
                          </div>
                          {video.description_bn && (
                            <p className="text-xs text-gray-500 mt-2 line-clamp-2 leading-relaxed">{video.description_bn}</p>
                          )}
                          <div className="flex gap-1.5 mt-2 flex-wrap">
                            <span className={`text-xs px-2 py-0.5 rounded-full ${
                              video.category === 'disease' ? 'bg-red-50 text-red-600' :
                              video.category === 'planting' ? 'bg-green-50 text-green-600' :
                              video.category === 'organic'? 'bg-emerald-50 text-emerald-600' : 'bg-gray-100 text-gray-500'
                            }`}>{video.category}</span>
                            {video.crop_type && (
                              <span className="text-xs px-2 py-0.5 rounded-full bg-green-50 text-green-700">{CROP_LABELS[video.crop_type] || video.crop_type}</span>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

          </main>
        </PageTransition>
      </div>
    </div>
  );
}
