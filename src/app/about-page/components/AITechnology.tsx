import { Upload, Cpu, Database, FileCheck, ArrowRight } from 'lucide-react';

const steps = [
  {
    icon: Upload,
    title: 'Image Upload',
    desc: 'Farmer uploads a crop leaf photo from mobile. Frontend sends to secure API endpoint.',
    tech: 'React.js · Supabase Storage',
    color: 'bg-green-600',
    step: '01',
  },
  {
    icon: Cpu,
    title: 'Gemini AI Analysis',
    desc: 'Google Gemini Vision API analyzes the image, identifies disease patterns, calculates confidence.',
    tech: 'Gemini 1.5 Flash · Vision API',
    color: 'bg-amber-500',
    step: '02',
  },
  {
    icon: Database,
    title: 'Database Storage',
    desc: 'Analysis results stored in Supabase PostgreSQL with Row Level Security. Disease dataset updated.',
    tech: 'Supabase · PostgreSQL · RLS',
    color: 'bg-blue-600',
    step: '03',
  },
  {
    icon: FileCheck,
    title: 'Result Delivery',
    desc: 'Farmer receives disease name, severity %, and treatment recommendations in Bangla.',
    tech: 'React · Bangla NLP · Sonner',
    color: 'bg-purple-600',
    step: '04',
  },
];

const techStack = [
  { name: 'React.js', cat: 'Frontend', color: 'bg-blue-100 text-blue-700' },
  { name: 'Supabase', cat: 'Database & Auth', color: 'bg-green-100 text-green-700' },
  { name: 'Gemini AI', cat: 'AI Engine', color: 'bg-amber-100 text-amber-700' },
  { name: 'TailwindCSS', cat: 'Styling', color: 'bg-cyan-100 text-cyan-700' },
  { name: 'PostgreSQL', cat: 'Database', color: 'bg-indigo-100 text-indigo-700' },
  { name: 'JWT Auth', cat: 'Security', color: 'bg-red-100 text-red-700' },
  { name: 'Recharts', cat: 'Data Viz', color: 'bg-purple-100 text-purple-700' },
];

export default function AITechnology() {
  return (
    <section className="py-20 bg-white">
      <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-8 xl:px-10">
        <div className="text-center mb-14">
          <p className="section-label mb-3">প্রযুক্তি</p>
          <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">
            AI কীভাবে কাজ করে?
          </h2>
          <p className="text-gray-500 text-lg max-w-2xl mx-auto">
            Google Gemini AI এবং আধুনিক ওয়েব প্রযুক্তির সমন্বয়ে তৈরি একটি শক্তিশালী পাইপলাইন।
          </p>
        </div>

        {/* Architecture flow */}
        <div className="grid md:grid-cols-4 gap-4 mb-14 relative">
          <div className="hidden md:block absolute top-12 left-[12.5%] right-[12.5%] h-0.5 bg-gradient-to-r from-green-300 via-amber-300 via-blue-300 to-purple-300" />
          {steps?.map((step, i) => (
            <div key={i} className="relative">
              <div className="card p-5 text-center hover:-translate-y-1 transition-transform duration-200">
                <div className={`w-12 h-12 ${step?.color} rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-md`}>
                  <step.icon size={22} className="text-white" />
                </div>
                <div className="absolute top-3 right-3 text-3xl font-black text-gray-100 leading-none select-none">
                  {step?.step}
                </div>
                <h4 className="text-base font-bold text-gray-900 mb-2">{step?.title}</h4>
                <p className="text-sm text-gray-500 leading-relaxed mb-3">{step?.desc}</p>
                <div className="bg-gray-50 rounded-xl px-3 py-2 border border-gray-100">
                  <p className="text-xs font-mono font-semibold text-gray-500">{step?.tech}</p>
                </div>
              </div>
              {i < steps?.length - 1 && (
                <div className="hidden md:flex absolute -right-3 top-12 z-10 w-6 h-6 bg-white border border-green-200 rounded-full items-center justify-center shadow-sm">
                  <ArrowRight size={12} className="text-green-500" />
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Tech stack pills */}
        <div className="text-center">
          <p className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-5">প্রযুক্তি স্ট্যাক</p>
          <div className="flex flex-wrap justify-center gap-3">
            {techStack?.map((tech, i) => (
              <div key={i} className={`flex items-center gap-2 px-4 py-2 rounded-xl border border-current/20 ${tech?.color}`}>
                <span className="text-sm font-bold">{tech?.name}</span>
                <span className="text-xs opacity-60">· {tech?.cat}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}