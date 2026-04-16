import { Upload, Cpu, FileCheck } from 'lucide-react';

const steps = [
  {
    step: '০১',
    icon: Upload,
    title: 'ছবি আপলোড করুন',
    desc: 'আপনার ফসলের আক্রান্ত পাতার স্পষ্ট ছবি তুলুন এবং ফসলের ধরন নির্বাচন করুন।',
    color: 'bg-green-600',
    lightColor: 'bg-green-50',
    textColor: 'text-green-600',
  },
  {
    step: '০২',
    icon: Cpu,
    title: 'AI বিশ্লেষণ',
    desc: 'Gemini AI আপনার ছবি বিশ্লেষণ করে রোগ শনাক্ত করে, তীব্রতা মাপে এবং কারণ নির্ধারণ করে।',
    color: 'bg-amber-500',
    lightColor: 'bg-amber-50',
    textColor: 'text-amber-600',
  },
  {
    step: '০৩',
    icon: FileCheck,
    title: 'চিকিৎসা পান',
    desc: 'রাসায়নিক ও জৈব উভয় চিকিৎসা পদ্ধতিসহ বিস্তারিত পরামর্শ পান। ড্যাশবোর্ডে সংরক্ষণ করুন।',
    color: 'bg-green-700',
    lightColor: 'bg-emerald-50',
    textColor: 'text-emerald-700',
  },
];

export default function HowItWorks() {
  return (
    <section className="py-14 sm:py-20 bg-green-50">
      <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-8 xl:px-10">
        <div className="text-center mb-10 sm:mb-14 slide-up">
          <p className="section-label mb-3">কীভাবে কাজ করে</p>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-900 mb-3 sm:mb-4">
            মাত্র ৩টি সহজ ধাপ
          </h2>
          <p className="text-gray-500 text-base sm:text-lg max-w-xl mx-auto">
            স্মার্টফোন থেকে সরাসরি ফসলের রোগ নির্ণয় করুন — কোনো প্রযুক্তিগত জ্ঞান প্রয়োজন নেই।
          </p>
        </div>

        {/* Mobile: vertical card layout | Desktop: horizontal */}
        <div className="flex flex-col md:grid md:grid-cols-3 gap-5 sm:gap-6 lg:gap-10 relative stagger-children">
          {/* Desktop connector lines */}
          <div className="hidden md:block absolute top-14 left-1/3 right-1/3 h-0.5 bg-gradient-to-r from-green-300 via-amber-300 to-green-400" />

          {steps?.map((s, i) => (
            <div key={i} className="relative group cursor-default">
              {/* Mobile: horizontal card layout */}
              <div className="flex md:flex-col md:text-center items-start md:items-center gap-4 md:gap-0 bg-white md:bg-transparent rounded-2xl md:rounded-none p-4 md:p-0 shadow-sm md:shadow-none border border-green-100 md:border-0 hover:shadow-md md:hover:shadow-none transition-all duration-300">
                {/* Icon */}
                <div className={`relative shrink-0 w-14 h-14 sm:w-16 sm:h-16 ${s?.color} rounded-2xl flex items-center justify-center md:mx-auto md:mb-5 shadow-lg transition-all duration-300 group-hover:scale-110 group-hover:shadow-xl group-hover:-translate-y-1`}>
                  <s.icon size={26} className="text-white transition-transform duration-300 group-hover:scale-110" />
                  {/* Step number badge */}
                  <div className="absolute -top-2 -right-2 w-6 h-6 bg-white border-2 border-green-200 rounded-full flex items-center justify-center transition-all duration-300 group-hover:border-green-500 group-hover:scale-110 shadow-sm">
                    <span className="text-xs font-bold text-green-600 font-mono">{i + 1}</span>
                  </div>
                </div>

                {/* Content */}
                <div className="flex-1 md:text-center">
                  <span className="hidden md:block text-5xl font-black text-green-100 absolute top-0 right-4 leading-none select-none transition-all duration-300 group-hover:text-green-200">
                    {s?.step}
                  </span>
                  <div className={`inline-flex items-center gap-1.5 text-xs font-bold ${s?.textColor} ${s?.lightColor} px-2.5 py-1 rounded-full mb-1.5 md:mb-2`}>
                    <span className="font-mono">{s?.step}</span>
                  </div>
                  <h3 className="text-base sm:text-lg font-bold text-gray-900 mb-1.5 sm:mb-3 transition-colors duration-200 group-hover:text-green-700">{s?.title}</h3>
                  <p className="text-gray-500 text-sm leading-relaxed md:max-w-xs md:mx-auto">{s?.desc}</p>
                </div>
              </div>

              {/* Mobile vertical connector */}
              {i < steps?.length - 1 && (
                <div className="md:hidden flex justify-center my-1">
                  <div className="w-0.5 h-4 bg-gradient-to-b from-green-300 to-green-100 rounded-full" />
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}