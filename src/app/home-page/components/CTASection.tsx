import Link from 'next/link';
import { ArrowRight, Leaf, MessageCircle } from 'lucide-react';

export default function CTASection() {
  return (
    <section className="py-16 sm:py-20 bg-gradient-to-br from-green-700 via-green-600 to-emerald-600 relative overflow-hidden">
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-0 right-0 w-72 h-72 sm:w-96 sm:h-96 bg-green-500 rounded-full opacity-30 -translate-y-1/2 translate-x-1/3 blur-3xl" style={{ animation: 'float 5s ease-in-out infinite' }} />
        <div className="absolute bottom-0 left-0 w-64 h-64 sm:w-80 sm:h-80 bg-green-800 rounded-full opacity-40 translate-y-1/2 -translate-x-1/3 blur-3xl" style={{ animation: 'float 4s ease-in-out infinite 1.5s' }} />
      </div>
      <div className="relative max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-8 xl:px-10 text-center slide-up">
        <p className="text-green-200 text-xs sm:text-sm font-semibold uppercase tracking-widest mb-3 sm:mb-4">আজই শুরু করুন</p>
        <h2 className="text-2xl sm:text-3xl lg:text-5xl font-bold text-white mb-4 sm:mb-6 max-w-3xl mx-auto leading-tight">
          আপনার ফসল রক্ষা করতে প্রস্তুত?
        </h2>
        <p className="text-green-100 text-base sm:text-lg mb-8 sm:mb-10 max-w-xl mx-auto">
          বিনামূল্যে সাইন আপ করুন। প্রথম ১০টি বিশ্লেষণ সম্পূর্ণ বিনামূল্যে।
        </p>
        {/* Full-width on mobile, inline on sm+ */}
        <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center">
          <Link
            href="/crop-analysis-page"
            className="inline-flex items-center justify-center gap-2 bg-white text-green-700 font-bold px-6 sm:px-8 py-4 rounded-2xl hover:bg-green-50 active:scale-95 transition-all duration-200 shadow-lg hover:shadow-xl hover:-translate-y-1 text-base group btn-ripple"
          >
            <Leaf size={20} className="transition-transform duration-300 group-hover:rotate-12" />
            ফসল বিশ্লেষণ শুরু করুন
            <ArrowRight size={18} className="transition-transform duration-300 group-hover:translate-x-1" />
          </Link>
          <Link
            href="/ai-chat-page"
            className="inline-flex items-center justify-center gap-2 bg-green-800/60 backdrop-blur-sm text-white font-bold px-6 sm:px-8 py-4 rounded-2xl hover:bg-green-800 active:scale-95 transition-all duration-200 border border-green-500/50 hover:border-green-400 hover:-translate-y-1 hover:shadow-lg text-base group btn-ripple"
          >
            <MessageCircle size={20} className="transition-transform duration-300 group-hover:scale-110" />
            AI-কে জিজ্ঞেস করুন
          </Link>
        </div>
        <p className="text-green-300 text-xs sm:text-sm mt-5 sm:mt-6">ক্রেডিট কার্ড প্রয়োজন নেই • বাংলায় সম্পূর্ণ সহায়তা</p>
      </div>
    </section>
  );
}