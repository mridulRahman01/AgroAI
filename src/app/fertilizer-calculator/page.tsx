'use client';
import { useState, useMemo } from 'react';
import DashboardSidebar from '@/components/DashboardSidebar';
import DashboardTopbar from '@/components/DashboardTopbar';
import PageTransition from '@/components/PageTransition';
import { useAuth } from '@/contexts/AuthContext';
import { Leaf, Calculator, RotateCcw, Info, CheckCircle } from 'lucide-react';

interface FertilizerData {
  urea: number; // kg/hectare
  tsp: number;
  mop: number;
  gypsum: number;
  zinc: number;
  organic: number; // ton/hectare
  notes: string;
}

interface CropFertilizer {
  nameBn: string;
  name: string;
  varieties: Record<string, { nameBn: string; fertilizer: FertilizerData }>;
}

const CROP_FERTILIZER_DATA: Record<string, CropFertilizer> = {
  rice: {
    nameBn: 'ধান',
    name: 'Rice',
    varieties: {
      boro: {
        nameBn: 'বোরো ধান',
        fertilizer: { urea: 200, tsp: 100, mop: 80, gypsum: 60, zinc: 4, organic: 5, notes: 'ইউরিয়া ৩ কিস্তিতে দিন: রোপণের ১৫, ৩০ ও ৪৫ দিন পর।' },
      },
      aman: {
        nameBn: 'আমন ধান',
        fertilizer: { urea: 160, tsp: 80, mop: 60, gypsum: 40, zinc: 3, organic: 4, notes: 'ইউরিয়া ২ কিস্তিতে দিন: রোপণের ১৫ ও ৩৫ দিন পর।' },
      },
      aus: {
        nameBn: 'আউশ ধান',
        fertilizer: { urea: 140, tsp: 70, mop: 50, gypsum: 30, zinc: 2, organic: 3, notes: 'ইউরিয়া ২ কিস্তিতে দিন: বপনের ১৫ ও ৩০ দিন পর।' },
      },
    },
  },
  wheat: {
    nameBn: 'গম',
    name: 'Wheat',
    varieties: {
      general: {
        nameBn: 'গম (সাধারণ)',
        fertilizer: { urea: 180, tsp: 90, mop: 60, gypsum: 40, zinc: 2, organic: 4, notes: 'ইউরিয়া ২ কিস্তিতে দিন: বপনের সময় ও ২৫ দিন পর।' },
      },
    },
  },
  potato: {
    nameBn: 'আলু',
    name: 'Potato',
    varieties: {
      general: {
        nameBn: 'আলু (সাধারণ)',
        fertilizer: { urea: 220, tsp: 150, mop: 180, gypsum: 80, zinc: 4, organic: 10, notes: 'সার রোপণের সময় মাটিতে মিশিয়ে দিন। ইউরিয়া ২ কিস্তিতে দিন।' },
      },
    },
  },
  tomato: {
    nameBn: 'টমেটো',
    name: 'Tomato',
    varieties: {
      general: {
        nameBn: 'টমেটো',
        fertilizer: { urea: 250, tsp: 200, mop: 200, gypsum: 60, zinc: 4, organic: 15, notes: 'ইউরিয়া ৩ কিস্তিতে দিন। ফুল আসার সময় পটাশ বাড়িয়ে দিন।' },
      },
    },
  },
  mustard: {
    nameBn: 'সরিষা',
    name: 'Mustard',
    varieties: {
      general: {
        nameBn: 'সরিষা',
        fertilizer: { urea: 120, tsp: 80, mop: 60, gypsum: 60, zinc: 3, organic: 3, notes: 'গন্ধক (সালফার) সরিষার জন্য অত্যন্ত গুরুত্বপূর্ণ। জিপসাম থেকে সালফার পাওয়া যায়।' },
      },
    },
  },
  jute: {
    nameBn: 'পাট',
    name: 'Jute',
    varieties: {
      general: {
        nameBn: 'পাট',
        fertilizer: { urea: 160, tsp: 80, mop: 60, gypsum: 30, zinc: 2, organic: 5, notes: 'ইউরিয়া ২ কিস্তিতে দিন: বপনের ১৫ ও ৩০ দিন পর।' },
      },
    },
  },
  maize: {
    nameBn: 'ভুট্টা',
    name: 'Maize',
    varieties: {
      general: {
        nameBn: 'ভুট্টা',
        fertilizer: { urea: 280, tsp: 150, mop: 120, gypsum: 60, zinc: 5, organic: 8, notes: 'ইউরিয়া ৩ কিস্তিতে দিন। ভুট্টা বেশি নাইট্রোজেন ব্যবহার করে।' },
      },
    },
  },
  sugarcane: {
    nameBn: 'আখ',
    name: 'Sugarcane',
    varieties: {
      general: {
        nameBn: 'আখ',
        fertilizer: { urea: 300, tsp: 150, mop: 200, gypsum: 80, zinc: 5, organic: 15, notes: 'ইউরিয়া ৩ কিস্তিতে দিন। জৈব সার আখের মান উন্নত করে।' },
      },
    },
  },
  eggplant: {
    nameBn: 'বেগুন',
    name: 'Eggplant',
    varieties: {
      general: {
        nameBn: 'বেগুন',
        fertilizer: { urea: 200, tsp: 150, mop: 150, gypsum: 50, zinc: 3, organic: 12, notes: 'ফুল আসার সময় পটাশ ও ফসফেট বাড়িয়ে দিন।' },
      },
    },
  },
};

const UNIT_CONVERSION = {
  hectare: 1,
  acre: 0.404686,
  bigha: 0.134,
};

function formatAmount(value: number, unit: string): string {
  if (value < 1) return `${(value * 1000).toFixed(0)} গ্রাম`;
  return `${value.toFixed(1)} ${unit}`;
}

export default function FertilizerCalculatorPage() {
  const { profile } = useAuth();
  const role = (profile?.role === 'admin' ? 'admin' : 'farmer') as 'farmer' | 'admin';
  const [mobileOpen, setMobileOpen] = useState(false);

  const [selectedCrop, setSelectedCrop] = useState('rice');
  const [selectedVariety, setSelectedVariety] = useState('boro');
  const [landSize, setLandSize] = useState('1');
  const [landUnit, setLandUnit] = useState<'hectare' | 'acre' | 'bigha'>('bigha');

  const cropData = CROP_FERTILIZER_DATA[selectedCrop];
  const varieties = Object.entries(cropData.varieties);
  const varietyData = cropData.varieties[selectedVariety] || varieties[0][1];
  const landInHectares = parseFloat(landSize || '0') * UNIT_CONVERSION[landUnit];

  const result = useMemo(() => {
    if (!landInHectares || landInHectares <= 0) return null;
    const f = varietyData.fertilizer;
    return {
      urea: f.urea * landInHectares,
      tsp: f.tsp * landInHectares,
      mop: f.mop * landInHectares,
      gypsum: f.gypsum * landInHectares,
      zinc: f.zinc * landInHectares,
      organic: f.organic * landInHectares,
      notes: f.notes,
      perHectare: f,
    };
  }, [landInHectares, varietyData]);

  const handleCropChange = (crop: string) => {
    setSelectedCrop(crop);
    const firstVariety = Object.keys(CROP_FERTILIZER_DATA[crop].varieties)[0];
    setSelectedVariety(firstVariety);
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      <DashboardSidebar role={role} mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} />
      <div className="flex-1 flex flex-col min-w-0">
        <DashboardTopbar
          onMenuClick={() => setMobileOpen(true)}
          title="সার হিসাব"
          mobileMenuOpen={mobileOpen}
          setMobileMenuOpen={setMobileOpen}
        />
        <PageTransition>
          <main className="flex-1 p-4 lg:p-6 space-y-5 overflow-y-auto">

            {/* Header */}
            <div className="bg-gradient-to-r from-lime-700 to-green-600 rounded-2xl p-5 lg:p-7 text-white">
              <div className="flex items-center gap-3 mb-2">
                <Leaf size={24} className="opacity-90" />
                <h1 className="text-xl lg:text-2xl font-bold">সার প্রয়োগের হিসাব</h1>
              </div>
              <p className="text-green-100 text-sm lg:text-base max-w-2xl">
                বাংলাদেশ কৃষি গবেষণা ইনস্টিটিউট (BARI/BRRI) অনুমোদিত সার মাত্রা অনুযায়ী আপনার জমির জন্য সঠিক সার পরিমাণ জানুন।
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              {/* Input */}
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
                <h2 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
                  <Calculator size={18} className="text-green-600" />
                  তথ্য দিন
                </h2>
                <div className="space-y-4">
                  {/* Crop */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">ফসলের ধরন</label>
                    <select
                      value={selectedCrop}
                      onChange={e => handleCropChange(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 bg-white"
                    >
                      {Object.entries(CROP_FERTILIZER_DATA).map(([key, val]) => (
                        <option key={key} value={key}>{val.nameBn} ({val.name})</option>
                      ))}
                    </select>
                  </div>

                  {/* Variety */}
                  {varieties.length > 1 && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1.5">জাত / মৌসুম</label>
                      <select
                        value={selectedVariety}
                        onChange={e => setSelectedVariety(e.target.value)}
                        className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 bg-white"
                      >
                        {varieties.map(([key, val]) => (
                          <option key={key} value={key}>{val.nameBn}</option>
                        ))}
                      </select>
                    </div>
                  )}

                  {/* Land Size */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">জমির পরিমাণ</label>
                    <div className="flex gap-2">
                      <input
                        type="number"
                        value={landSize}
                        onChange={e => setLandSize(e.target.value)}
                        placeholder="পরিমাণ লিখুন"
                        min="0"
                        step="0.1"
                        className="flex-1 px-3 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
                      />
                      <select
                        value={landUnit}
                        onChange={e => setLandUnit(e.target.value as 'hectare' | 'acre' | 'bigha')}
                        className="px-3 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 bg-white"
                      >
                        <option value="bigha">বিঘা</option>
                        <option value="acre">একর</option>
                        <option value="hectare">হেক্টর</option>
                      </select>
                    </div>
                    {landInHectares > 0 && (
                      <p className="text-xs text-gray-400 mt-1">
                        = {landInHectares.toFixed(3)} হেক্টর = {(landInHectares / 0.404686).toFixed(2)} একর = {(landInHectares / 0.134).toFixed(1)} বিঘা
                      </p>
                    )}
                  </div>

                  {/* Reference rates */}
                  <div className="bg-green-50 rounded-xl p-3 border border-green-100">
                    <p className="text-xs font-semibold text-green-700 mb-2 flex items-center gap-1">
                      <Info size={12} />
                      প্রতি হেক্টর সুপারিশকৃত মাত্রা ({varietyData.nameBn})
                    </p>
                    <div className="grid grid-cols-2 gap-1.5 text-xs text-gray-600">
                      <span>ইউরিয়া: {varietyData.fertilizer.urea} কেজি</span>
                      <span>টিএসপি: {varietyData.fertilizer.tsp} কেজি</span>
                      <span>এমওপি: {varietyData.fertilizer.mop} কেজি</span>
                      <span>জিপসাম: {varietyData.fertilizer.gypsum} কেজি</span>
                      <span>জিংক: {varietyData.fertilizer.zinc} কেজি</span>
                      <span>জৈব সার: {varietyData.fertilizer.organic} টন</span>
                    </div>
                  </div>

                  <button
                    onClick={() => setLandSize('1')}
                    className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-700 transition-colors"
                  >
                    <RotateCcw size={14} />
                    রিসেট করুন
                  </button>
                </div>
              </div>

              {/* Results */}
              <div className="space-y-4">
                {result ? (
                  <>
                    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
                      <h3 className="font-bold text-gray-800 mb-1 text-base">
                        {varietyData.nameBn} — {parseFloat(landSize).toFixed(1)} {landUnit === 'bigha' ? 'বিঘা' : landUnit === 'acre' ? 'একর' : 'হেক্টর'} জমির জন্য
                      </h3>
                      <p className="text-xs text-gray-400 mb-4">({landInHectares.toFixed(3)} হেক্টর)</p>

                      <div className="space-y-3">
                        {[
                          { label: 'ইউরিয়া সার', value: result.urea, unit: 'কেজি', color: 'bg-blue-50 border-blue-100', textColor: 'text-blue-700', desc: 'নাইট্রোজেন সরবরাহ করে' },
                          { label: 'টিএসপি সার', value: result.tsp, unit: 'কেজি', color: 'bg-purple-50 border-purple-100', textColor: 'text-purple-700', desc: 'ফসফরাস সরবরাহ করে' },
                          { label: 'এমওপি সার', value: result.mop, unit: 'কেজি', color: 'bg-orange-50 border-orange-100', textColor: 'text-orange-700', desc: 'পটাশিয়াম সরবরাহ করে' },
                          { label: 'জিপসাম', value: result.gypsum, unit: 'কেজি', color: 'bg-yellow-50 border-yellow-100', textColor: 'text-yellow-700', desc: 'সালফার ও ক্যালসিয়াম সরবরাহ করে' },
                          { label: 'জিংক সালফেট', value: result.zinc, unit: 'কেজি', color: 'bg-teal-50 border-teal-100', textColor: 'text-teal-700', desc: 'জিংক অণুখাদ্য সরবরাহ করে' },
                          { label: 'জৈব সার / কম্পোস্ট', value: result.organic, unit: 'টন', color: 'bg-green-50 border-green-100', textColor: 'text-green-700', desc: 'মাটির স্বাস্থ্য উন্নত করে' },
                        ].map(item => (
                          <div key={item.label} className={`rounded-xl p-3 border ${item.color} flex items-center justify-between`}>
                            <div>
                              <p className={`text-sm font-semibold ${item.textColor}`}>{item.label}</p>
                              <p className="text-xs text-gray-400">{item.desc}</p>
                            </div>
                            <div className="text-right">
                              <p className={`text-xl font-bold ${item.textColor}`}>
                                {item.value < 1 ? `${(item.value * 1000).toFixed(0)} গ্রাম` : `${item.value.toFixed(1)}`}
                              </p>
                              {item.value >= 1 && <p className="text-xs text-gray-400">{item.unit}</p>}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Application Notes */}
                    <div className="bg-amber-50 rounded-2xl border border-amber-200 p-4">
                      <p className="text-sm font-bold text-amber-800 mb-2 flex items-center gap-1.5">
                        <CheckCircle size={14} />
                        প্রয়োগ পদ্ধতি
                      </p>
                      <p className="text-sm text-amber-700 leading-relaxed">{result.notes}</p>
                    </div>

                    {/* General Tips */}
                    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4">
                      <p className="text-sm font-bold text-gray-700 mb-3">সাধারণ পরামর্শ</p>
                      <ul className="space-y-2">
                        {[
                          'মাটি পরীক্ষা করে সার মাত্রা নির্ধারণ করুন',
                          'টিএসপি, এমওপি ও জিপসাম জমি তৈরির সময় দিন',
                          'ইউরিয়া কিস্তিতে দিলে অপচয় কম হয়',
                          'জৈব সার মাটির গুণাগুণ উন্নত করে',
                          'উপজেলা কৃষি অফিসে যোগাযোগ করুন: ১৬১২৩',
                        ].map((tip, i) => (
                          <li key={i} className="flex items-start gap-2 text-sm text-gray-600">
                            <CheckCircle size={13} className="text-green-500 mt-0.5 shrink-0" />
                            {tip}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </>
                ) : (
                  <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-10 text-center">
                    <Leaf size={48} className="mx-auto mb-3 text-gray-200" />
                    <p className="text-gray-400 font-medium">জমির পরিমাণ দিন</p>
                    <p className="text-sm text-gray-300 mt-1">সার হিসাব স্বয়ংক্রিয়ভাবে দেখাবে</p>
                  </div>
                )}
              </div>
            </div>
          </main>
        </PageTransition>
      </div>
    </div>
  );
}
