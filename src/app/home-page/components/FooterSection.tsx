import Link from 'next/link';
import AppLogo from '@/components/ui/AppLogo';
import { Mail, Phone, MapPin, Facebook, Twitter, Youtube } from 'lucide-react';
import DownloadReportButton from '@/components/DownloadReportButton';
import Icon from '@/components/ui/AppIcon';


const socialLinks = [
  { Icon: Facebook, href: 'https://facebook.com', label: 'Facebook' },
  { Icon: Twitter, href: 'https://twitter.com', label: 'Twitter' },
  { Icon: Youtube, href: 'https://youtube.com', label: 'YouTube' },
];

export default function FooterSection() {
  return (
    <footer className="bg-gray-900 text-gray-300 pt-12 sm:pt-16 pb-8">
      <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-8 xl:px-10">
        <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-8 sm:gap-10 mb-10 sm:mb-12">
          {/* Brand - full width on mobile */}
          <div className="col-span-2 sm:col-span-2 lg:col-span-1">
            <div className="flex items-center gap-2.5 mb-4">
              <AppLogo size={36} />
              <span className="font-bold text-lg text-white">AgroGuard AI</span>
            </div>
            <p className="text-sm text-gray-400 leading-relaxed mb-5 max-w-xs">
              AI-চালিত ফসল রোগ শনাক্তকরণ প্ল্যাটফর্ম। বাংলাদেশের কৃষকদের জন্য তৈরি।
            </p>
            <div className="flex gap-3">
              {socialLinks?.map(({ Icon, href, label }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="w-10 h-10 bg-gray-800 hover:bg-green-600 rounded-xl flex items-center justify-center cursor-pointer transition-all duration-200 hover:scale-110 active:scale-90"
                >
                  <Icon size={16} className="text-gray-400 group-hover:text-white" />
                </a>
              ))}
            </div>
          </div>

          {/* Links */}
          <div>
            <h4 className="font-semibold text-white mb-4 text-sm uppercase tracking-wider">পরিষেবা</h4>
            <ul className="space-y-3">
              {[
                { href: '/crop-analysis-page', label: 'ফসল বিশ্লেষণ' },
                { href: '/ai-chat-page', label: 'AI চ্যাটবট' },
                { href: '/farmer-dashboard', label: 'কৃষক ড্যাশবোর্ড' },
                { href: '/about-page', label: 'আমাদের সম্পর্কে' },
              ]?.map((link) => (
                <li key={link?.href}>
                  <Link href={link?.href} className="text-sm text-gray-400 hover:text-green-400 transition-colors duration-200 py-0.5 inline-block">
                    {link?.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-semibold text-white mb-4 text-sm uppercase tracking-wider">সমর্থিত ফসল</h4>
            <ul className="space-y-3">
              {['ধান (Rice)', 'আলু (Potato)', 'টমেটো (Tomato)', 'গম (Wheat)', 'পেঁয়াজ (Onion)', 'মরিচ (Chili)']?.map((c, i) => (
                <li key={i} className="text-sm text-gray-400">{c}</li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div className="col-span-2 sm:col-span-1">
            <h4 className="font-semibold text-white mb-4 text-sm uppercase tracking-wider">যোগাযোগ</h4>
            <ul className="space-y-3">
              <li className="flex items-start gap-2.5 text-sm text-gray-400">
                <Mail size={15} className="text-green-500 mt-0.5 shrink-0" />
                <a href="mailto:support@agroguard.ai" className="hover:text-green-400 transition-colors duration-200">support@agroguard.ai</a>
              </li>
              <li className="flex items-start gap-2.5 text-sm text-gray-400">
                <Phone size={15} className="text-green-500 mt-0.5 shrink-0" />
                <a href="tel:+8801800AGROAI" className="hover:text-green-400 transition-colors duration-200">+880 1800-AGROAI</a>
              </li>
              <li className="flex items-start gap-2.5 text-sm text-gray-400">
                <MapPin size={15} className="text-green-500 mt-0.5 shrink-0" />
                ঢাকা, বাংলাদেশ
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-gray-800 pt-6 sm:pt-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs sm:text-sm text-gray-500 text-center sm:text-left">© ২০২৬ AgroGuard AI। সর্বস্বত্ব সংরক্ষিত।</p>
          <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-5">
            <DownloadReportButton />
            <Link href="/about-page" className="text-xs sm:text-sm text-gray-500 hover:text-gray-300 transition-colors duration-200">গোপনীয়তা নীতি</Link>
            <Link href="/about-page" className="text-xs sm:text-sm text-gray-500 hover:text-gray-300 transition-colors duration-200">সেবার শর্তাবলী</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}