import Link from 'next/link';
import { Mail, Phone, ArrowRight } from 'lucide-react';

export default function PartnerCTA() {
  return (
    <section className="py-20 bg-white">
      <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-8 xl:px-10">
        <div className="grid lg:grid-cols-2 gap-10 items-center">
          <div>
            <p className="section-label mb-3">যোগাযোগ করুন</p>
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">
              AgroGuard AI-তে যোগ দিন
            </h2>
            <p className="text-gray-500 text-lg mb-8 leading-relaxed">
              আপনি কি একজন কৃষক, NGO, সরকারি সংস্থা বা বিনিয়োগকারী? আমাদের সাথে যোগাযোগ করুন।
            </p>
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-green-100 rounded-xl flex items-center justify-center">
                  <Mail size={18} className="text-green-600" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-gray-800">ইমেইল</p>
                  <p className="text-sm text-gray-500">hello@agroguard.ai</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-green-100 rounded-xl flex items-center justify-center">
                  <Phone size={18} className="text-green-600" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-gray-800">হটলাইন</p>
                  <p className="text-sm text-gray-500">+880 1800-AGROAI (সকাল ৮টা - রাত ৮টা)</p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-green-50 rounded-3xl p-8 border border-green-100">
            <h3 className="text-xl font-bold text-gray-900 mb-6">আজই শুরু করুন</h3>
            <div className="space-y-3">
              <Link
                href="/crop-analysis-page"
                className="flex items-center justify-between p-4 bg-white rounded-2xl border border-green-100 hover:border-green-300 hover:shadow-sm transition-all group"
              >
                <div>
                  <p className="font-semibold text-gray-800">কৃষক হিসেবে যোগ দিন</p>
                  <p className="text-sm text-gray-400">বিনামূল্যে প্রথম ১০টি বিশ্লেষণ</p>
                </div>
                <ArrowRight size={18} className="text-green-500 group-hover:translate-x-1 transition-transform" />
              </Link>
              <Link
                href="/ai-chat-page"
                className="flex items-center justify-between p-4 bg-white rounded-2xl border border-green-100 hover:border-green-300 hover:shadow-sm transition-all group"
              >
                <div>
                  <p className="font-semibold text-gray-800">AI চ্যাটবট ব্যবহার করুন</p>
                  <p className="text-sm text-gray-400">বাংলায় তাৎক্ষণিক পরামর্শ</p>
                </div>
                <ArrowRight size={18} className="text-green-500 group-hover:translate-x-1 transition-transform" />
              </Link>
              <Link
                href="/admin-dashboard"
                className="flex items-center justify-between p-4 bg-white rounded-2xl border border-green-100 hover:border-green-300 hover:shadow-sm transition-all group"
              >
                <div>
                  <p className="font-semibold text-gray-800">প্রতিষ্ঠান হিসেবে অংশীদার হন</p>
                  <p className="text-sm text-gray-400">NGO, সরকারি, গবেষণা প্রতিষ্ঠান</p>
                </div>
                <ArrowRight size={18} className="text-green-500 group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}