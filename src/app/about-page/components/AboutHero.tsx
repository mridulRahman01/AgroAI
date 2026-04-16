import { Leaf, Globe } from 'lucide-react';

export default function AboutHero() {
  return (
    <section className="relative bg-gradient-to-br from-green-700 via-green-600 to-green-800 py-20 lg:py-28 overflow-hidden">
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-20 -right-20 w-80 h-80 bg-green-500 rounded-full opacity-20 blur-3xl" />
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-green-800 rounded-full opacity-30 blur-3xl" />
      </div>
      <div className="relative max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-8 xl:px-10 text-center">
        <div className="inline-flex items-center gap-2 bg-white/10 border border-white/20 text-green-100 text-sm font-semibold px-4 py-2 rounded-full mb-6">
          <Leaf size={14} />
          বাংলাদেশের প্রথম AI কৃষি সহায়তা প্ল্যাটফর্ম
        </div>
        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white mb-6 leading-tight">
          AgroGuard AI সম্পর্কে
        </h1>
        <p className="text-xl text-green-100 max-w-3xl mx-auto leading-relaxed mb-10">
          আমরা বিশ্বাস করি প্রযুক্তি কৃষকের জীবন পরিবর্তন করতে পারে। Gemini AI ব্যবহার করে আমরা বাংলাদেশের কোটি কৃষকের হাতে পৌঁছে দিচ্ছি আধুনিক রোগ নির্ণয় সেবা।
        </p>
        <div className="grid grid-cols-2 gap-6 max-w-xs mx-auto">
          {[
            { icon: Leaf, value: '২০২৫', label: 'প্রতিষ্ঠিত' },
            { icon: Globe, value: '৬৪ জেলা', label: 'সেবা এলাকা' },
          ]?.map((item, i) => (
            <div key={i} className="text-center">
              <div className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center mx-auto mb-2">
                <item.icon size={18} className="text-green-200" />
              </div>
              <p className="text-xl font-bold text-white">{item?.value}</p>
              <p className="text-green-200 text-xs font-medium">{item?.label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}