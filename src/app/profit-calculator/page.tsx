'use client';
import { useState, useMemo } from 'react';
import DashboardSidebar from '@/components/DashboardSidebar';
import DashboardTopbar from '@/components/DashboardTopbar';
import PageTransition from '@/components/PageTransition';
import { useAuth } from '@/contexts/AuthContext';
import { Calculator, TrendingUp, TrendingDown, DollarSign, Leaf, RotateCcw, ChevronDown, ChevronUp, Info } from 'lucide-react';

interface CropData {
  name: string;
  nameBn: string;
  avgYieldPerHectare: number; // kg
  avgPricePerKg: number; // BDT
  seedCostPerHectare: number;
  fertilizerCostPerHectare: number;
  pesticideCostPerHectare: number;
  laborCostPerHectare: number;
  irrigationCostPerHectare: number;
  otherCostPerHectare: number;
}

const CROP_DATA: Record<string, CropData> = {
  rice_boro: {
    name: 'Boro Rice',
    nameBn: 'বোরো ধান',
    avgYieldPerHectare: 6500,
    avgPricePerKg: 22,
    seedCostPerHectare: 3500,
    fertilizerCostPerHectare: 12000,
    pesticideCostPerHectare: 4000,
    laborCostPerHectare: 18000,
    irrigationCostPerHectare: 8000,
    otherCostPerHectare: 3000,
  },
  rice_aman: {
    name: 'Aman Rice',
    nameBn: 'আমন ধান',
    avgYieldPerHectare: 4500,
    avgPricePerKg: 22,
    seedCostPerHectare: 2500,
    fertilizerCostPerHectare: 8000,
    pesticideCostPerHectare: 3000,
    laborCostPerHectare: 15000,
    irrigationCostPerHectare: 2000,
    otherCostPerHectare: 2500,
  },
  potato: {
    name: 'Potato',
    nameBn: 'আলু',
    avgYieldPerHectare: 25000,
    avgPricePerKg: 15,
    seedCostPerHectare: 35000,
    fertilizerCostPerHectare: 18000,
    pesticideCostPerHectare: 8000,
    laborCostPerHectare: 25000,
    irrigationCostPerHectare: 5000,
    otherCostPerHectare: 5000,
  },
  tomato: {
    name: 'Tomato',
    nameBn: 'টমেটো',
    avgYieldPerHectare: 30000,
    avgPricePerKg: 20,
    seedCostPerHectare: 8000,
    fertilizerCostPerHectare: 20000,
    pesticideCostPerHectare: 10000,
    laborCostPerHectare: 30000,
    irrigationCostPerHectare: 6000,
    otherCostPerHectare: 5000,
  },
  wheat: {
    name: 'Wheat',
    nameBn: 'গম',
    avgYieldPerHectare: 3500,
    avgPricePerKg: 28,
    seedCostPerHectare: 4000,
    fertilizerCostPerHectare: 10000,
    pesticideCostPerHectare: 3000,
    laborCostPerHectare: 12000,
    irrigationCostPerHectare: 4000,
    otherCostPerHectare: 2000,
  },
  mustard: {
    name: 'Mustard',
    nameBn: 'সরিষা',
    avgYieldPerHectare: 1500,
    avgPricePerKg: 55,
    seedCostPerHectare: 2000,
    fertilizerCostPerHectare: 7000,
    pesticideCostPerHectare: 2500,
    laborCostPerHectare: 8000,
    irrigationCostPerHectare: 2000,
    otherCostPerHectare: 1500,
  },
  jute: {
    name: 'Jute',
    nameBn: 'পাট',
    avgYieldPerHectare: 2500,
    avgPricePerKg: 40,
    seedCostPerHectare: 2500,
    fertilizerCostPerHectare: 8000,
    pesticideCostPerHectare: 2000,
    laborCostPerHectare: 20000,
    irrigationCostPerHectare: 1000,
    otherCostPerHectare: 2000,
  },
  maize: {
    name: 'Maize',
    nameBn: 'ভুট্টা',
    avgYieldPerHectare: 8000,
    avgPricePerKg: 18,
    seedCostPerHectare: 6000,
    fertilizerCostPerHectare: 14000,
    pesticideCostPerHectare: 4000,
    laborCostPerHectare: 15000,
    irrigationCostPerHectare: 4000,
    otherCostPerHectare: 3000,
  },
};

const UNIT_CONVERSION = {
  hectare: 1,
  acre: 0.404686,
  bigha: 0.134,
};

function formatBDT(amount: number): string {
  if (amount >= 100000) return `৳${(amount / 100000).toFixed(2)} লক্ষ`;
  if (amount >= 1000) return `৳${amount.toLocaleString('bn-BD')}`;
  return `৳${amount}`;
}

export default function ProfitCalculatorPage() {
  const { profile } = useAuth();
  const role = (profile?.role === 'admin' ? 'admin' : 'farmer') as 'farmer' | 'admin';
  const [mobileOpen, setMobileOpen] = useState(false);

  const [selectedCrop, setSelectedCrop] = useState('rice_boro');
  const [landSize, setLandSize] = useState('1');
  const [landUnit, setLandUnit] = useState<'hectare' | 'acre' | 'bigha'>('bigha');
  const [expectedYield, setExpectedYield] = useState('');
  const [marketPrice, setMarketPrice] = useState('');
  const [showCostBreakdown, setShowCostBreakdown] = useState(false);

  // Custom cost overrides
  const [customSeedCost, setCustomSeedCost] = useState('');
  const [customFertilizerCost, setCustomFertilizerCost] = useState('');
  const [customPesticideCost, setCustomPesticideCost] = useState('');
  const [customLaborCost, setCustomLaborCost] = useState('');
  const [customIrrigationCost, setCustomIrrigationCost] = useState('');
  const [customOtherCost, setCustomOtherCost] = useState('');

  const cropData = CROP_DATA[selectedCrop];
  const landInHectares = parseFloat(landSize || '0') * UNIT_CONVERSION[landUnit];

  const result = useMemo(() => {
    const ha = landInHectares;
    if (!ha || ha <= 0) return null;

    const yieldKg = parseFloat(expectedYield || '0') || cropData.avgYieldPerHectare * ha;
    const price = parseFloat(marketPrice || '0') || cropData.avgPricePerKg;

    const seedCost = (parseFloat(customSeedCost || '0') || cropData.seedCostPerHectare) * ha;
    const fertCost = (parseFloat(customFertilizerCost || '0') || cropData.fertilizerCostPerHectare) * ha;
    const pestCost = (parseFloat(customPesticideCost || '0') || cropData.pesticideCostPerHectare) * ha;
    const laborCost = (parseFloat(customLaborCost || '0') || cropData.laborCostPerHectare) * ha;
    const irrigCost = (parseFloat(customIrrigationCost || '0') || cropData.irrigationCostPerHectare) * ha;
    const otherCost = (parseFloat(customOtherCost || '0') || cropData.otherCostPerHectare) * ha;

    const totalCost = seedCost + fertCost + pestCost + laborCost + irrigCost + otherCost;
    const totalRevenue = yieldKg * price;
    const profit = totalRevenue - totalCost;
    const roi = totalCost > 0 ? ((profit / totalCost) * 100) : 0;
    const breakEvenPrice = totalCost / yieldKg;

    return {
      yieldKg, price, seedCost, fertCost, pestCost, laborCost, irrigCost, otherCost,
      totalCost, totalRevenue, profit, roi, breakEvenPrice,
    };
  }, [landInHectares, selectedCrop, expectedYield, marketPrice, customSeedCost, customFertilizerCost, customPesticideCost, customLaborCost, customIrrigationCost, customOtherCost, cropData]);

  const handleReset = () => {
    setLandSize('1');
    setLandUnit('bigha');
    setExpectedYield('');
    setMarketPrice('');
    setCustomSeedCost('');
    setCustomFertilizerCost('');
    setCustomPesticideCost('');
    setCustomLaborCost('');
    setCustomIrrigationCost('');
    setCustomOtherCost('');
  };

  const isProfit = result && result.profit >= 0;

  return (
    <div className="flex min-h-screen bg-gray-50">
      <DashboardSidebar role={role} mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} />
      <div className="flex-1 flex flex-col min-w-0">
        <DashboardTopbar
          onMenuClick={() => setMobileOpen(true)}
          title="লাভ-লোকসান হিসাব"
          mobileMenuOpen={mobileOpen}
          setMobileMenuOpen={setMobileOpen}
        />
        <PageTransition>
          <main className="flex-1 p-4 lg:p-6 space-y-5 overflow-y-auto">

            {/* Header */}
            <div className="bg-gradient-to-r from-green-700 to-teal-600 rounded-2xl p-5 lg:p-7 text-white">
              <div className="flex items-center gap-3 mb-2">
                <Calculator size={24} className="opacity-90" />
                <h1 className="text-xl lg:text-2xl font-bold">ফসলের লাভ-লোকসান হিসাব</h1>
              </div>
              <p className="text-green-100 text-sm lg:text-base max-w-2xl">
                আপনার জমির পরিমাণ ও ফসলের তথ্য দিন — সম্ভাব্য আয়, খরচ এবং লাভ-লোকসানের হিসাব পাবেন।
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              {/* Input Form */}
              <div className="space-y-4">
                {/* Crop Selection */}
                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
                  <h2 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
                    <Leaf size={18} className="text-green-600" />
                    ফসলের তথ্য
                  </h2>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1.5">ফসলের ধরন</label>
                      <select
                        value={selectedCrop}
                        onChange={e => setSelectedCrop(e.target.value)}
                        className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 bg-white"
                      >
                        {Object.entries(CROP_DATA).map(([key, val]) => (
                          <option key={key} value={key}>{val.nameBn} ({val.name})</option>
                        ))}
                      </select>
                    </div>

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
                          = {landInHectares.toFixed(3)} হেক্টর = {(landInHectares / 0.404686).toFixed(2)} একর
                        </p>
                      )}
                    </div>

                    {/* Expected Yield */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1.5">
                        প্রত্যাশিত ফলন (কেজি)
                        <span className="text-xs text-gray-400 ml-1">— খালি রাখলে গড় ফলন ব্যবহার হবে</span>
                      </label>
                      <input
                        type="number"
                        value={expectedYield}
                        onChange={e => setExpectedYield(e.target.value)}
                        placeholder={`গড়: ${Math.round(cropData.avgYieldPerHectare * landInHectares)} কেজি`}
                        min="0"
                        className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
                      />
                    </div>

                    {/* Market Price */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1.5">
                        বাজার মূল্য (টাকা/কেজি)
                        <span className="text-xs text-gray-400 ml-1">— খালি রাখলে গড় মূল্য ব্যবহার হবে</span>
                      </label>
                      <input
                        type="number"
                        value={marketPrice}
                        onChange={e => setMarketPrice(e.target.value)}
                        placeholder={`গড়: ৳${cropData.avgPricePerKg}/কেজি`}
                        min="0"
                        className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
                      />
                    </div>
                  </div>
                </div>

                {/* Custom Costs */}
                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                  <button
                    onClick={() => setShowCostBreakdown(!showCostBreakdown)}
                    className="w-full flex items-center justify-between p-5 text-left hover:bg-gray-50 transition-colors"
                  >
                    <h2 className="font-bold text-gray-800 flex items-center gap-2">
                      <DollarSign size={18} className="text-green-600" />
                      খরচের বিবরণ কাস্টমাইজ করুন
                    </h2>
                    {showCostBreakdown ? <ChevronUp size={16} className="text-gray-400" /> : <ChevronDown size={16} className="text-gray-400" />}
                  </button>

                  {showCostBreakdown && (
                    <div className="px-5 pb-5 space-y-3 border-t border-gray-50">
                      <p className="text-xs text-gray-400 flex items-center gap-1 pt-3">
                        <Info size={12} />
                        হেক্টর প্রতি খরচ লিখুন। খালি রাখলে ডিফল্ট মান ব্যবহার হবে।
                      </p>
                      {[
                        { label: 'বীজ খরচ', key: 'seed', value: customSeedCost, setter: setCustomSeedCost, default: cropData.seedCostPerHectare },
                        { label: 'সার খরচ', key: 'fert', value: customFertilizerCost, setter: setCustomFertilizerCost, default: cropData.fertilizerCostPerHectare },
                        { label: 'কীটনাশক খরচ', key: 'pest', value: customPesticideCost, setter: setCustomPesticideCost, default: cropData.pesticideCostPerHectare },
                        { label: 'শ্রম খরচ', key: 'labor', value: customLaborCost, setter: setCustomLaborCost, default: cropData.laborCostPerHectare },
                        { label: 'সেচ খরচ', key: 'irrig', value: customIrrigationCost, setter: setCustomIrrigationCost, default: cropData.irrigationCostPerHectare },
                        { label: 'অন্যান্য খরচ', key: 'other', value: customOtherCost, setter: setCustomOtherCost, default: cropData.otherCostPerHectare },
                      ].map(item => (
                        <div key={item.key}>
                          <label className="block text-xs font-medium text-gray-600 mb-1">{item.label} (টাকা/হেক্টর)</label>
                          <input
                            type="number"
                            value={item.value}
                            onChange={e => item.setter(e.target.value)}
                            placeholder={`ডিফল্ট: ৳${item.default.toLocaleString()}`}
                            min="0"
                            className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
                          />
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <button
                  onClick={handleReset}
                  className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-700 transition-colors"
                >
                  <RotateCcw size={14} />
                  রিসেট করুন
                </button>
              </div>

              {/* Results */}
              <div className="space-y-4">
                {result ? (
                  <>
                    {/* Profit/Loss Summary */}
                    <div className={`rounded-2xl p-5 border-2 ${isProfit ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'}`}>
                      <div className="flex items-center gap-3 mb-4">
                        {isProfit ? (
                          <TrendingUp size={28} className="text-green-600" />
                        ) : (
                          <TrendingDown size={28} className="text-red-600" />
                        )}
                        <div>
                          <p className="text-sm font-medium text-gray-600">{isProfit ? 'সম্ভাব্য লাভ' : 'সম্ভাব্য লোকসান'}</p>
                          <p className={`text-3xl font-bold ${isProfit ? 'text-green-700' : 'text-red-700'}`}>
                            {isProfit ? '+' : ''}{formatBDT(result.profit)}
                          </p>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div className="bg-white rounded-xl p-3 border border-gray-100">
                          <p className="text-xs text-gray-500 mb-1">মোট আয়</p>
                          <p className="text-lg font-bold text-gray-800">{formatBDT(result.totalRevenue)}</p>
                        </div>
                        <div className="bg-white rounded-xl p-3 border border-gray-100">
                          <p className="text-xs text-gray-500 mb-1">মোট খরচ</p>
                          <p className="text-lg font-bold text-gray-800">{formatBDT(result.totalCost)}</p>
                        </div>
                        <div className="bg-white rounded-xl p-3 border border-gray-100">
                          <p className="text-xs text-gray-500 mb-1">ROI (বিনিয়োগ ফেরত)</p>
                          <p className={`text-lg font-bold ${result.roi >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                            {result.roi.toFixed(1)}%
                          </p>
                        </div>
                        <div className="bg-white rounded-xl p-3 border border-gray-100">
                          <p className="text-xs text-gray-500 mb-1">ব্রেক-ইভেন মূল্য</p>
                          <p className="text-lg font-bold text-gray-800">৳{result.breakEvenPrice.toFixed(1)}/কেজি</p>
                        </div>
                      </div>
                    </div>

                    {/* Yield & Price */}
                    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
                      <h3 className="font-bold text-gray-800 mb-3 text-sm">উৎপাদন ও মূল্য</h3>
                      <div className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-600">প্রত্যাশিত ফলন</span>
                          <span className="font-semibold">{result.yieldKg.toLocaleString()} কেজি</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-600">বিক্রয় মূল্য</span>
                          <span className="font-semibold">৳{result.price}/কেজি</span>
                        </div>
                        <div className="flex justify-between text-sm border-t border-gray-100 pt-2">
                          <span className="text-gray-700 font-medium">মোট বিক্রয় আয়</span>
                          <span className="font-bold text-green-700">{formatBDT(result.totalRevenue)}</span>
                        </div>
                      </div>
                    </div>

                    {/* Cost Breakdown */}
                    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
                      <h3 className="font-bold text-gray-800 mb-3 text-sm">খরচের বিবরণ</h3>
                      <div className="space-y-2">
                        {[
                          { label: 'বীজ খরচ', value: result.seedCost },
                          { label: 'সার খরচ', value: result.fertCost },
                          { label: 'কীটনাশক খরচ', value: result.pestCost },
                          { label: 'শ্রম খরচ', value: result.laborCost },
                          { label: 'সেচ খরচ', value: result.irrigCost },
                          { label: 'অন্যান্য খরচ', value: result.otherCost },
                        ].map(item => (
                          <div key={item.label} className="flex justify-between items-center text-sm">
                            <span className="text-gray-600">{item.label}</span>
                            <div className="flex items-center gap-2">
                              <div className="w-20 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                                <div
                                  className="h-full bg-orange-400 rounded-full"
                                  style={{ width: `${(item.value / result.totalCost) * 100}%` }}
                                />
                              </div>
                              <span className="font-medium w-20 text-right">{formatBDT(item.value)}</span>
                            </div>
                          </div>
                        ))}
                        <div className="flex justify-between text-sm border-t border-gray-100 pt-2">
                          <span className="text-gray-700 font-bold">মোট খরচ</span>
                          <span className="font-bold text-red-600">{formatBDT(result.totalCost)}</span>
                        </div>
                      </div>
                    </div>

                    {/* Advice */}
                    <div className={`rounded-2xl p-4 border ${isProfit ? 'bg-green-50 border-green-200' : 'bg-amber-50 border-amber-200'}`}>
                      <p className="text-sm font-semibold text-gray-700 mb-1">
                        {isProfit ? '✅ পরামর্শ' : '⚠️ সতর্কতা'}
                      </p>
                      <p className="text-sm text-gray-600 leading-relaxed">
                        {isProfit
                          ? `আপনার ${cropData.nameBn} চাষে ${formatBDT(result.profit)} লাভ হওয়ার সম্ভাবনা আছে। ROI ${result.roi.toFixed(1)}% যা ভালো। বাজার মূল্য ৳${result.breakEvenPrice.toFixed(1)}/কেজির উপরে থাকলে লাভ নিশ্চিত।`
                          : `বর্তমান হিসাবে লোকসান হওয়ার সম্ভাবনা আছে। ব্রেক-ইভেনের জন্য বিক্রয় মূল্য কমপক্ষে ৳${result.breakEvenPrice.toFixed(1)}/কেজি হতে হবে। খরচ কমানো বা উৎপাদন বাড়ানোর চেষ্টা করুন।`
                        }
                      </p>
                    </div>
                  </>
                ) : (
                  <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-10 text-center">
                    <Calculator size={48} className="mx-auto mb-3 text-gray-200" />
                    <p className="text-gray-400 font-medium">জমির পরিমাণ ও ফসলের তথ্য দিন</p>
                    <p className="text-sm text-gray-300 mt-1">হিসাব স্বয়ংক্রিয়ভাবে দেখাবে</p>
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
