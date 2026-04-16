import { Camera, MessageCircle, Zap, Shield, Globe, BarChart3 } from 'lucide-react';

const features = [
  {
    icon: Camera,
    title: 'তাৎক্ষণিক রোগ শনাক্তকরণ',
    desc: 'ফসলের পাতার ছবি তুলুন। Gemini AI ৩ সেকেন্ডের মধ্যে রোগ শনাক্ত করে ৯৪% নির্ভুলতায়।',
    color: 'bg-green-50 text-green-600 border-green-200',
    bgGlow: 'group-hover:bg-green-50',
    badge: 'Core Feature',
  },
  {
    icon: MessageCircle,
    title: 'বাংলায় AI চ্যাটবট',
    desc: 'কৃষি বিশেষজ্ঞ AI-এর সাথে বাংলায় কথা বলুন। রোগ, সার, কীটনাশক সব বিষয়ে পরামর্শ পান।',
    color: 'bg-blue-50 text-blue-600 border-blue-200',
    bgGlow: 'group-hover:bg-blue-50/30',
    badge: 'Bangla AI',
  },
  {
    icon: Zap,
    title: 'তাৎক্ষণিক চিকিৎসা পরামর্শ',
    desc: 'রোগ শনাক্তের সাথে সাথে রাসায়নিক ও জৈব উভয় চিকিৎসা পদ্ধতির বিস্তারিত পরামর্শ।',
    color: 'bg-amber-50 text-amber-600 border-amber-200',
    bgGlow: 'group-hover:bg-amber-50/30',
    badge: 'Treatment AI',
  },
  {
    icon: Shield,
    title: 'তীব্রতা পরিমাপ',
    desc: 'রোগের তীব্রতা শতাংশে পরিমাপ করা হয় — কম, মাঝারি, বা উচ্চ — সঠিক পদক্ষেপ নিতে।',
    color: 'bg-red-50 text-red-600 border-red-200',
    bgGlow: 'group-hover:bg-red-50/30',
    badge: 'Severity AI',
  },
  {
    icon: Globe,
    title: 'অফলাইন সহায়তা',
    desc: 'দুর্বল নেটওয়ার্কেও কাজ করে। গ্রামীণ কৃষকদের জন্য অপ্টিমাইজড, দ্রুত লোডিং।',
    color: 'bg-purple-50 text-purple-600 border-purple-200',
    bgGlow: 'group-hover:bg-purple-50/30',
    badge: 'Rural Ready',
  },
  {
    icon: BarChart3,
    title: 'ফসল স্বাস্থ্য ড্যাশবোর্ড',
    desc: 'আপনার সমস্ত বিশ্লেষণের ইতিহাস, রোগের প্রবণতা এবং চিকিৎসার ফলাফল এক জায়গায়।',
    color: 'bg-teal-50 text-teal-600 border-teal-200',
    bgGlow: 'group-hover:bg-teal-50/30',
    badge: 'Analytics',
  },
];

export default function FeaturesSection() {
  return (
    <section className="py-14 sm:py-20 bg-white">
      <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-8 xl:px-10">
        {/* Header */}
        <div className="text-center mb-10 sm:mb-14 slide-up">
          <p className="section-label mb-3">বৈশিষ্ট্যসমূহ</p>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-900 mb-3 sm:mb-4">
            কেন কৃষকরা AgroGuard AI বেছে নেন?
          </h2>
          <p className="text-gray-500 text-base sm:text-lg max-w-2xl mx-auto">
            আধুনিক কৃত্রিম বুদ্ধিমত্তা প্রযুক্তি ব্যবহার করে আপনার ফসলকে রোগ থেকে রক্ষা করুন।
          </p>
        </div>

        {/* Grid - 1 col mobile, 2 col tablet, 3 col desktop */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 stagger-children">
          {features?.map((f, i) => (
            <div
              key={i}
              className={`card p-5 sm:p-6 group cursor-default transition-all duration-300 ${f?.bgGlow}`}
            >
              <div className={`w-12 h-12 sm:w-14 sm:h-14 rounded-2xl flex items-center justify-center border ${f?.color} mb-4 group-hover:scale-110 group-hover:rotate-3 transition-all duration-300 shadow-sm`}>
                <f.icon size={22} />
              </div>
              <div className="flex items-start justify-between mb-2">
                <h3 className="text-base font-semibold text-gray-900 leading-snug flex-1 pr-2 group-hover:text-green-700 transition-colors duration-200">{f?.title}</h3>
                <span className="text-xs font-semibold bg-green-50 text-green-600 px-2 py-0.5 rounded-full border border-green-100 whitespace-nowrap shrink-0 group-hover:bg-green-100 transition-colors duration-200">
                  {f?.badge}
                </span>
              </div>
              <p className="text-sm text-gray-500 leading-relaxed">{f?.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}