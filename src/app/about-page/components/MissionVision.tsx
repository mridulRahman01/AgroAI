import { Target, Eye, Heart } from 'lucide-react';

export default function MissionVision() {
  return (
    <section className="py-20 bg-white">
      <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-8 xl:px-10">
        <div className="text-center mb-14">
          <p className="section-label mb-3">আমাদের লক্ষ্য</p>
          <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">
            কেন AgroGuard AI তৈরি করা হয়েছে?
          </h2>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {[
            {
              icon: Target,
              color: 'bg-green-100 text-green-600',
              title: 'আমাদের মিশন',
              text: 'বাংলাদেশের প্রতিটি কৃষকের হাতে AI-চালিত ফসল রোগ নির্ণয় সেবা পৌঁছে দেওয়া। দ্রুত, নির্ভুল এবং বাংলায় — যাতে কোনো কৃষক প্রযুক্তির অভাবে ক্ষতিগ্রস্ত না হন।',
            },
            {
              icon: Eye,
              color: 'bg-amber-100 text-amber-600',
              title: 'আমাদের ভিশন',
              text: '২০৩০ সালের মধ্যে দক্ষিণ এশিয়ার সবচেয়ে বড় AI কৃষি প্ল্যাটফর্ম হওয়া। ১ কোটি কৃষককে ডিজিটাল কৃষি সেবার আওতায় আনা এবং ফসলের ক্ষতি ৪০% কমানো।',
            },
            {
              icon: Heart,
              color: 'bg-red-100 text-red-500',
              title: 'আমাদের মূল্যবোধ',
              text: 'কৃষকের কল্যাণ সর্বোচ্চ অগ্রাধিকার। প্রযুক্তি সহজলভ্য এবং সবার জন্য। পরিবেশবান্ধব কৃষি পদ্ধতির প্রচার। স্থানীয় ভাষায় সেবা প্রদান।',
            },
          ]?.map((item, i) => (
            <div key={i} className="card p-8 text-center">
              <div className={`w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-5 ${item?.color}`}>
                <item.icon size={26} />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-4">{item?.title}</h3>
              <p className="text-gray-500 leading-relaxed">{item?.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}