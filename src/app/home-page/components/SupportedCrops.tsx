import Link from 'next/link';

const crops = [
  { name: 'ধান', nameEn: 'Rice', emoji: '🌾', diseases: '8 রোগ', color: 'bg-green-50 border-green-200 hover:bg-green-100 hover:border-green-400' },
  { name: 'আলু', nameEn: 'Potato', emoji: '🥔', diseases: '6 রোগ', color: 'bg-amber-50 border-amber-200 hover:bg-amber-100 hover:border-amber-400' },
  { name: 'টমেটো', nameEn: 'Tomato', emoji: '🍅', diseases: '7 রোগ', color: 'bg-red-50 border-red-200 hover:bg-red-100 hover:border-red-400' },
  { name: 'গম', nameEn: 'Wheat', emoji: '🌿', diseases: '5 রোগ', color: 'bg-yellow-50 border-yellow-200 hover:bg-yellow-100 hover:border-yellow-400' },
  { name: 'পেঁয়াজ', nameEn: 'Onion', emoji: '🧅', diseases: '4 রোগ', color: 'bg-purple-50 border-purple-200 hover:bg-purple-100 hover:border-purple-400' },
  { name: 'মরিচ', nameEn: 'Chili', emoji: '🌶️', diseases: '5 রোগ', color: 'bg-orange-50 border-orange-200 hover:bg-orange-100 hover:border-orange-400' },
];

export default function SupportedCrops() {
  return (
    <section className="py-14 sm:py-20 bg-white">
      <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-8 xl:px-10">
        <div className="text-center mb-10 sm:mb-12">
          <p className="section-label mb-3">সমর্থিত ফসল</p>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-900 mb-3 sm:mb-4">
            কোন ফসলের বিশ্লেষণ করা যায়?
          </h2>
          <p className="text-gray-500 text-base sm:text-lg">
            বর্তমানে ৬টি প্রধান ফসলের ৩৫+ রোগ শনাক্ত করতে পারে AgroGuard AI
          </p>
        </div>

        <div className="grid grid-cols-3 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4 stagger-children">
          {crops?.map((crop, i) => (
            <Link
              key={i}
              href="/crop-analysis-page"
              className={`card border ${crop?.color} p-3 sm:p-5 text-center transition-all duration-300 hover:-translate-y-2 hover:shadow-lg cursor-pointer active:scale-95`}
            >
              <div className="text-3xl sm:text-4xl mb-2 sm:mb-3 transition-transform duration-300 hover:scale-125">{crop?.emoji}</div>
              <p className="font-bold text-gray-900 text-sm sm:text-base">{crop?.name}</p>
              <p className="text-xs sm:text-sm text-gray-500 font-medium">{crop?.nameEn}</p>
              <div className="mt-1.5 sm:mt-2">
                <span className="text-xs bg-white border border-current rounded-full px-1.5 sm:px-2 py-0.5 font-semibold text-gray-600">
                  {crop?.diseases}
                </span>
              </div>
            </Link>
          ))}
        </div>

        <div className="text-center mt-6 sm:mt-8">
          <p className="text-xs sm:text-sm text-gray-400">আরও ফসল শীঘ্রই আসছে — পাট, সরিষা, ভুট্টা, বেগুন</p>
        </div>
      </div>
    </section>
  );
}