export default function ImpactStats() {
  const stats = [
    { value: '১২,৮০০+', label: 'নিবন্ধিত কৃষক', sub: 'সারা বাংলাদেশে', color: 'border-green-300' },
    { value: '৪৮,০০০+', label: 'ফসল বিশ্লেষণ', sub: 'মার্চ ২০২৬ পর্যন্ত', color: 'border-amber-300' },
    { value: '৯৪.২%', label: 'AI নির্ভুলতা', sub: 'গড় কনফিডেন্স স্কোর', color: 'border-blue-300' },
    { value: '৮৭.৬%', label: 'চিকিৎসা সাফল্য', sub: 'কৃষক-রিপোর্টেড ফলাফল', color: 'border-purple-300' },
  ];

  return (
    <section className="py-16 bg-green-50">
      <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-8 xl:px-10">
        <div className="text-center mb-10">
          <p className="section-label mb-3">আমাদের প্রভাব</p>
          <h2 className="text-3xl font-bold text-gray-900">সংখ্যায় AgroGuard AI</h2>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
          {stats?.map((s, i) => (
            <div key={i} className={`bg-white rounded-2xl border-2 ${s?.color} p-6 text-center shadow-sm`}>
              <p className="text-4xl font-black text-gray-900 tabular-nums mb-2">{s?.value}</p>
              <p className="text-base font-bold text-gray-700 mb-1">{s?.label}</p>
              <p className="text-xs text-gray-400">{s?.sub}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}