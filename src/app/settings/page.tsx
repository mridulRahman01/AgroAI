'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import DashboardSidebar from '@/components/DashboardSidebar';
import DashboardTopbar from '@/components/DashboardTopbar';
import { useAuth } from '@/contexts/AuthContext';
import { createClient } from '@/lib/supabase/client';
import {
  User,
  Bell,
  Globe,
  LogOut,
  Camera,
  Save,
  Loader2,
  Check,
  Phone,
  Mail,
  Shield,
  ShieldAlert,
  BarChart2,
  Stethoscope,
  Clock,
  MessageSquare,
  Smartphone,
} from 'lucide-react';
import { toast } from 'sonner';
import Icon from '@/components/ui/AppIcon';


type Language = 'bn' | 'en';

interface NotificationPrefs {
  email: boolean;
  sms: boolean;
  push: boolean;
}

interface NotificationTypePrefs {
  outbreaks: boolean;
  analysis: boolean;
  treatment: boolean;
}

type NotifFrequency = 'realtime' | 'daily' | 'weekly';
type ContactMethod = 'push' | 'email' | 'sms' | 'all';

interface ProfileForm {
  full_name: string;
  phone: string;
  avatar_url: string;
}

const labels: Record<Language, Record<string, string>> = {
  bn: {
    settings: 'সেটিংস',
    subtitle: 'আপনার অ্যাকাউন্ট পরিচালনা করুন',
    profile: 'প্রোফাইল সম্পাদনা',
    profileDesc: 'আপনার নাম, ফোন এবং ছবি আপডেট করুন',
    fullName: 'পূর্ণ নাম',
    phone: 'ফোন নম্বর',
    saveProfile: 'প্রোফাইল সংরক্ষণ করুন',
    language: 'ভাষা পছন্দ',
    languageDesc: 'অ্যাপের ভাষা নির্বাচন করুন',
    bangla: 'বাংলা',
    english: 'English',
    notifications: 'বিজ্ঞপ্তি পছন্দ',
    notificationsDesc: 'কোন বিজ্ঞপ্তি পেতে চান তা নির্বাচন করুন',
    emailNotif: 'ইমেইল বিজ্ঞপ্তি',
    emailNotifDesc: 'বিশ্লেষণ ফলাফল ও আপডেট ইমেইলে পান',
    smsNotif: 'এসএমএস বিজ্ঞপ্তি',
    smsNotifDesc: 'গুরুত্বপূর্ণ সতর্কতা এসএমএসে পান',
    pushNotif: 'পুশ বিজ্ঞপ্তি',
    pushNotifDesc: 'রিয়েল-টাইম অ্যাপ বিজ্ঞপ্তি পান',
    saveNotif: 'বিজ্ঞপ্তি সংরক্ষণ করুন',
    logout: 'লগআউট',
    logoutDesc: 'আপনার অ্যাকাউন্ট থেকে বের হন',
    logoutBtn: 'লগআউট করুন',
    profileSaved: 'প্রোফাইল সফলভাবে আপডেট হয়েছে।',
    notifSaved: 'বিজ্ঞপ্তি পছন্দ সংরক্ষিত হয়েছে।',
    langSaved: 'ভাষা পছন্দ সংরক্ষিত হয়েছে।',
    logoutSuccess: 'সফলভাবে লগআউট হয়েছে।',
    uploadPhoto: 'ছবি আপলোড করুন',
    account: 'অ্যাকাউন্ট',
    role: 'ভূমিকা',
    farmer: 'কৃষক',
    admin: 'অ্যাডমিন',
  },
  en: {
    settings: 'Settings',
    subtitle: 'Manage your account',
    profile: 'Edit Profile',
    profileDesc: 'Update your name, phone and photo',
    fullName: 'Full Name',
    phone: 'Phone Number',
    saveProfile: 'Save Profile',
    language: 'Language Preference',
    languageDesc: 'Choose your preferred app language',
    bangla: 'বাংলা',
    english: 'English',
    notifications: 'Notification Preferences',
    notificationsDesc: 'Choose which notifications you want to receive',
    emailNotif: 'Email Notifications',
    emailNotifDesc: 'Receive analysis results and updates via email',
    smsNotif: 'SMS Notifications',
    smsNotifDesc: 'Receive important alerts via SMS',
    pushNotif: 'Push Notifications',
    pushNotifDesc: 'Receive real-time in-app notifications',
    saveNotif: 'Save Notifications',
    logout: 'Logout',
    logoutDesc: 'Sign out of your account',
    logoutBtn: 'Logout',
    profileSaved: 'Profile updated successfully.',
    notifSaved: 'Notification preferences saved.',
    langSaved: 'Language preference saved.',
    logoutSuccess: 'Logged out successfully.',
    uploadPhoto: 'Upload Photo',
    account: 'Account',
    role: 'Role',
    farmer: 'Farmer',
    admin: 'Admin',
  },
};

export default function SettingsPage() {
  const router = useRouter();
  const { user, profile, signOut, refreshProfile } = useAuth();
  const supabase = createClient();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [language, setLanguage] = useState<Language>('bn');
  const [notifications, setNotifications] = useState<NotificationPrefs>({
    email: true,
    sms: false,
    push: true,
  });
  const [notifTypes, setNotifTypes] = useState<NotificationTypePrefs>({
    outbreaks: true,
    analysis: true,
    treatment: true,
  });
  const [notifFrequency, setNotifFrequency] = useState<NotifFrequency>('realtime');
  const [contactMethod, setContactMethod] = useState<ContactMethod>('push');
  const [profileForm, setProfileForm] = useState<ProfileForm>({
    full_name: '',
    phone: '',
    avatar_url: '',
  });
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingNotif, setSavingNotif] = useState(false);
  const [savingLang, setSavingLang] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [photoPreview, setPhotoPreview] = useState<string>('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const t = labels[language];
  const role = profile?.role || 'farmer';

  useEffect(() => {
    if (profile) {
      setProfileForm({
        full_name: profile.full_name || '',
        phone: profile.phone || '',
        avatar_url: profile.avatar_url || '',
      });
      setPhotoPreview(profile.avatar_url || '');
      const lang = (profile as any).language_preference as Language;
      if (lang === 'en' || lang === 'bn') setLanguage(lang);
      setNotifications({
        email: (profile as any).notification_email ?? true,
        sms: (profile as any).notification_sms ?? false,
        push: (profile as any).notification_push ?? true,
      });
      setNotifTypes({
        outbreaks: (profile as any).notif_type_outbreaks ?? true,
        analysis: (profile as any).notif_type_analysis ?? true,
        treatment: (profile as any).notif_type_treatment ?? true,
      });
      const freq = (profile as any).notif_frequency as NotifFrequency;
      if (freq) setNotifFrequency(freq);
      const contact = (profile as any).notif_contact_method as ContactMethod;
      if (contact) setContactMethod(contact);
    }
  }, [profile]);

  const handlePhotoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;
    setUploadingPhoto(true);
    try {
      const reader = new FileReader();
      reader.onloadend = () => { setPhotoPreview(reader.result as string); };
      reader.readAsDataURL(file);
      const ext = file.name.split('.').pop();
      const filePath = `avatars/${user.id}.${ext}`;
      const { error: uploadError } = await supabase.storage
        .from('crop-images')
        .upload(filePath, file, { upsert: true });
      if (!uploadError) {
        const { data } = supabase.storage.from('crop-images').getPublicUrl(filePath);
        setProfileForm((prev) => ({ ...prev, avatar_url: data.publicUrl }));
      }
    } catch {
      // silently handle upload errors
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleSaveProfile = async () => {
    if (!user) return;
    setSavingProfile(true);
    try {
      const { error } = await supabase
        .from('user_profiles')
        .update({
          full_name: profileForm.full_name,
          phone: profileForm.phone,
          avatar_url: profileForm.avatar_url,
          updated_at: new Date().toISOString(),
        })
        .eq('id', user.id);
      if (error) throw error;
      await refreshProfile();
      toast.success(t.profileSaved, { duration: 4000 });
    } catch {
      toast.error('প্রোফাইল আপডেট ব্যর্থ হয়েছে।', { duration: 4000 });
    } finally {
      setSavingProfile(false);
    }
  };

  const handleSaveLanguage = async (lang: Language) => {
    setLanguage(lang);
    if (!user) return;
    setSavingLang(true);
    try {
      const { error } = await supabase
        .from('user_profiles')
        .update({ language_preference: lang, updated_at: new Date().toISOString() })
        .eq('id', user.id);
      if (error) throw error;
      await refreshProfile();
      toast.success(labels[lang].langSaved, { duration: 3000 });
    } catch {
      toast.error('ভাষা সংরক্ষণ ব্যর্থ হয়েছে।');
    } finally {
      setSavingLang(false);
    }
  };

  const handleSaveNotifications = async () => {
    if (!user) return;
    setSavingNotif(true);
    try {
      const { error } = await supabase
        .from('user_profiles')
        .update({
          notification_email: notifications.email,
          notification_sms: notifications.sms,
          notification_push: notifications.push,
          notif_type_outbreaks: notifTypes.outbreaks,
          notif_type_analysis: notifTypes.analysis,
          notif_type_treatment: notifTypes.treatment,
          notif_frequency: notifFrequency,
          notif_contact_method: contactMethod,
          updated_at: new Date().toISOString(),
        })
        .eq('id', user.id);
      if (error) throw error;
      await refreshProfile();
      toast.success(t.notifSaved, { duration: 4000 });
    } catch {
      toast.error('বিজ্ঞপ্তি সংরক্ষণ ব্যর্থ হয়েছে।');
    } finally {
      setSavingNotif(false);
    }
  };

  const handleLogout = async () => {
    setSigningOut(true);
    try {
      await signOut();
      toast.success(t.logoutSuccess, { duration: 3000 });
      router.push('/login');
      router.refresh();
    } catch {
      toast.error('লগআউট ব্যর্থ হয়েছে।');
    } finally {
      setSigningOut(false);
    }
  };

  const initials = profileForm.full_name?.charAt(0)?.toUpperCase() || 'U';

  const frequencyOptions: { value: NotifFrequency; label: string; desc: string }[] = [
    { value: 'realtime', label: 'তাৎক্ষণিক', desc: 'প্রতিটি ঘটনায় সাথে সাথে' },
    { value: 'daily', label: 'দৈনিক', desc: 'প্রতিদিন একটি সারসংক্ষেপ' },
    { value: 'weekly', label: 'সাপ্তাহিক', desc: 'সপ্তাহে একটি সারসংক্ষেপ' },
  ];

  const contactOptions: { value: ContactMethod; label: string; icon: React.ReactNode }[] = [
    { value: 'push', label: 'অ্যাপ নোটিফিকেশন', icon: <Smartphone size={14} /> },
    { value: 'email', label: 'ইমেইল', icon: <Mail size={14} /> },
    { value: 'sms', label: 'এসএমএস', icon: <MessageSquare size={14} /> },
    { value: 'all', label: 'সব মাধ্যম', icon: <Bell size={14} /> },
  ];

  return (
    <div className="flex min-h-screen bg-green-50">
      <DashboardSidebar role={role} mobileOpen={mobileMenuOpen} setMobileOpen={setMobileMenuOpen} />
      <div className="flex-1 flex flex-col min-w-0">
        <DashboardTopbar
          title={t.settings}
          subtitle={t.subtitle}
          role={role}
          mobileMenuOpen={mobileMenuOpen}
          setMobileMenuOpen={setMobileMenuOpen}
        />
        <main className="flex-1 p-4 sm:p-6 lg:p-8 space-y-6 max-w-3xl">

          {/* Profile Edit Card */}
          <div className="bg-white rounded-2xl shadow-sm border border-green-100 overflow-hidden">
            <div className="px-6 py-4 border-b border-green-50 flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-green-100 flex items-center justify-center">
                <User size={18} className="text-green-700" />
              </div>
              <div>
                <h2 className="text-base font-semibold text-gray-800">{t.profile}</h2>
                <p className="text-xs text-gray-500">{t.profileDesc}</p>
              </div>
            </div>
            <div className="p-6 space-y-5">
              {/* Avatar */}
              <div className="flex items-center gap-5">
                <div className="relative">
                  {photoPreview ? (
                    <img
                      src={photoPreview}
                      alt="Profile photo"
                      className="w-20 h-20 rounded-full object-cover border-2 border-green-200"
                    />
                  ) : (
                    <div className="w-20 h-20 rounded-full bg-green-600 flex items-center justify-center text-white text-2xl font-bold border-2 border-green-200">
                      {initials}
                    </div>
                  )}
                  {uploadingPhoto && (
                    <div className="absolute inset-0 rounded-full bg-black/40 flex items-center justify-center">
                      <Loader2 size={20} className="animate-spin text-white" />
                    </div>
                  )}
                </div>
                <div>
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    disabled={uploadingPhoto}
                    className="flex items-center gap-2 min-h-[48px] px-4 py-2 bg-green-50 hover:bg-green-100 text-green-700 text-sm font-medium rounded-xl border border-green-200 transition-colors disabled:opacity-50"
                  >
                    <Camera size={15} />
                    {t.uploadPhoto}
                  </button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handlePhotoChange}
                  />
                  <div className="mt-2 flex items-center gap-2 text-xs text-gray-400">
                    <Mail size={12} />
                    <span>{user?.email || ''}</span>
                  </div>
                  <div className="mt-1 flex items-center gap-2 text-xs">
                    <Shield size={12} className="text-green-600" />
                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${role === 'admin' ? 'bg-amber-100 text-amber-700' : 'bg-green-100 text-green-700'}`}>
                      {role === 'admin' ? t.admin : t.farmer}
                    </span>
                  </div>
                </div>
              </div>

              {/* Name */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">{t.fullName}</label>
                <input
                  type="text"
                  value={profileForm.full_name}
                  onChange={(e) => setProfileForm((p) => ({ ...p, full_name: e.target.value }))}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-400 focus:border-transparent"
                  placeholder={t.fullName}
                />
              </div>

              {/* Phone */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">{t.phone}</label>
                <div className="relative">
                  <Phone size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    type="tel"
                    value={profileForm.phone}
                    onChange={(e) => setProfileForm((p) => ({ ...p, phone: e.target.value }))}
                    className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-400 focus:border-transparent"
                    placeholder="+880 1X XX XXX XXX"
                  />
                </div>
              </div>

              <button
                onClick={handleSaveProfile}
                disabled={savingProfile}
                className="flex items-center gap-2 min-h-[48px] px-5 py-2.5 bg-green-600 hover:bg-green-700 text-white text-sm font-medium rounded-xl transition-colors disabled:opacity-60"
              >
                {savingProfile ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />}
                {t.saveProfile}
              </button>
            </div>
          </div>

          {/* Language Toggle Card */}
          <div className="bg-white rounded-2xl shadow-sm border border-green-100 overflow-hidden">
            <div className="px-6 py-4 border-b border-green-50 flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-blue-50 flex items-center justify-center">
                <Globe size={18} className="text-blue-600" />
              </div>
              <div>
                <h2 className="text-base font-semibold text-gray-800">{t.language}</h2>
                <p className="text-xs text-gray-500">{t.languageDesc}</p>
              </div>
              {savingLang && <Loader2 size={14} className="animate-spin text-gray-400 ml-auto" />}
            </div>
            <div className="p-6">
              <div className="flex gap-3">
                {(['bn', 'en'] as Language[]).map((lang) => (
                  <button
                    key={lang}
                    onClick={() => handleSaveLanguage(lang)}
                    disabled={savingLang}
                    className={`flex-1 flex items-center justify-center gap-2 min-h-[48px] py-3 px-4 rounded-xl border-2 text-sm font-medium transition-all ${
                      language === lang
                        ? 'border-green-500 bg-green-50 text-green-700' :'border-gray-200 bg-white text-gray-600 hover:border-green-300 hover:bg-green-50'
                    }`}
                  >
                    {language === lang && <Check size={15} />}
                    <span className="text-base">{lang === 'bn' ? '🇧🇩' : '🇬🇧'}</span>
                    {lang === 'bn' ? t.bangla : t.english}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Notification Preferences Card */}
          <div className="bg-white rounded-2xl shadow-sm border border-green-100 overflow-hidden">
            <div className="px-6 py-4 border-b border-green-50 flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-purple-50 flex items-center justify-center">
                <Bell size={18} className="text-purple-600" />
              </div>
              <div>
                <h2 className="text-base font-semibold text-gray-800">{t.notifications}</h2>
                <p className="text-xs text-gray-500">{t.notificationsDesc}</p>
              </div>
            </div>
            <div className="p-6 space-y-6">

              {/* Section: Notification Types */}
              <div>
                <h3 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
                  <Bell size={14} className="text-purple-500" />
                  বিজ্ঞপ্তির ধরন
                </h3>
                <div className="space-y-3">
                  {[
                    {
                      key: 'outbreaks' as const,
                      label: 'রোগ প্রাদুর্ভাব সতর্কতা',
                      desc: 'অঞ্চলভিত্তিক রোগ ছড়িয়ে পড়ার সতর্কতা পান',
                      icon: ShieldAlert,
                      color: 'text-red-500',
                    },
                    {
                      key: 'analysis' as const,
                      label: 'বিশ্লেষণ ফলাফল',
                      desc: 'উচ্চ নির্ভুলতার রোগ শনাক্তকরণ বিজ্ঞপ্তি',
                      icon: BarChart2,
                      color: 'text-blue-500',
                    },
                    {
                      key: 'treatment' as const,
                      label: 'চিকিৎসা অনুস্মারক',
                      desc: 'চিকিৎসা ফলাফল ও ওষুধ প্রয়োগের অনুস্মারক',
                      icon: Stethoscope,
                      color: 'text-purple-500',
                    },
                  ].map(({ key, label, desc, icon: Icon, color }) => (
                    <div key={key} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
                      <div className="flex items-center gap-3">
                        <Icon size={16} className={`${color} shrink-0`} />
                        <div>
                          <p className="text-sm font-medium text-gray-800">{label}</p>
                          <p className="text-xs text-gray-500">{desc}</p>
                        </div>
                      </div>
                      <button
                        onClick={() => setNotifTypes((prev) => ({ ...prev, [key]: !prev[key] }))}
                        className={`relative inline-flex h-8 w-14 items-center rounded-full transition-colors focus:outline-none shrink-0 ${
                          notifTypes[key] ? 'bg-green-500' : 'bg-gray-200'
                        }`}
                        role="switch"
                        aria-checked={notifTypes[key]}
                        aria-label={label}
                      >
                        <span
                          className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ${
                            notifTypes[key] ? 'translate-x-8' : 'translate-x-1'
                          }`}
                        />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Section: Frequency */}
              <div>
                <h3 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
                  <Clock size={14} className="text-amber-500" />
                  বিজ্ঞপ্তির ফ্রিকোয়েন্সি
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {frequencyOptions.map(({ value, label, desc }) => (
                    <button
                      key={value}
                      onClick={() => setNotifFrequency(value)}
                      className={`p-3 rounded-xl border-2 text-left transition-all ${
                        notifFrequency === value
                          ? 'border-green-500 bg-green-50' :'border-gray-200 bg-white hover:border-green-300'
                      }`}
                    >
                      <div className="flex items-center gap-2 mb-1">
                        {notifFrequency === value && <Check size={12} className="text-green-600 shrink-0" />}
                        <span className="text-sm font-semibold text-gray-800">{label}</span>
                      </div>
                      <p className="text-xs text-gray-500">{desc}</p>
                    </button>
                  ))}
                </div>
              </div>

              {/* Section: Contact Method */}
              <div>
                <h3 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
                  <MessageSquare size={14} className="text-blue-500" />
                  পছন্দের যোগাযোগ মাধ্যম
                </h3>
                <div className="grid grid-cols-2 gap-2">
                  {contactOptions.map(({ value, label, icon }) => (
                    <button
                      key={value}
                      onClick={() => setContactMethod(value)}
                      className={`p-3 rounded-xl border-2 flex items-center gap-2.5 transition-all ${
                        contactMethod === value
                          ? 'border-green-500 bg-green-50 text-green-700' :'border-gray-200 bg-white text-gray-600 hover:border-green-300'
                      }`}
                    >
                      <span className={contactMethod === value ? 'text-green-600' : 'text-gray-400'}>{icon}</span>
                      <span className="text-sm font-medium">{label}</span>
                      {contactMethod === value && <Check size={13} className="text-green-600 ml-auto shrink-0" />}
                    </button>
                  ))}
                </div>
              </div>

              {/* Section: Channel toggles */}
              <div>
                <h3 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
                  <Bell size={14} className="text-gray-500" />
                  বিজ্ঞপ্তি চ্যানেল
                </h3>
                <div className="space-y-3">
                  {[
                    { key: 'email' as const, label: t.emailNotif, desc: t.emailNotifDesc, icon: Mail },
                    { key: 'sms' as const, label: t.smsNotif, desc: t.smsNotifDesc, icon: Phone },
                    { key: 'push' as const, label: t.pushNotif, desc: t.pushNotifDesc, icon: Bell },
                  ].map(({ key, label, desc, icon: Icon }) => (
                    <div key={key} className="flex items-center justify-between py-2">
                      <div className="flex items-center gap-3">
                        <Icon size={16} className="text-gray-400 shrink-0" />
                        <div>
                          <p className="text-sm font-medium text-gray-800">{label}</p>
                          <p className="text-xs text-gray-500">{desc}</p>
                        </div>
                      </div>
                      <button
                        onClick={() => setNotifications((prev) => ({ ...prev, [key]: !prev[key] }))}
                        className={`relative inline-flex h-8 w-14 items-center rounded-full transition-colors focus:outline-none shrink-0 ${
                          notifications[key] ? 'bg-green-500' : 'bg-gray-200'
                        }`}
                        role="switch"
                        aria-checked={notifications[key]}
                        aria-label={label}
                      >
                        <span
                          className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ${
                            notifications[key] ? 'translate-x-8' : 'translate-x-1'
                          }`}
                        />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <button
                onClick={handleSaveNotifications}
                disabled={savingNotif}
                className="flex items-center gap-2 min-h-[48px] px-5 py-2.5 bg-purple-600 hover:bg-purple-700 text-white text-sm font-medium rounded-xl transition-colors disabled:opacity-60 mt-2"
              >
                {savingNotif ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />}
                {t.saveNotif}
              </button>
            </div>
          </div>

          {/* Logout Card */}
          <div className="bg-white rounded-2xl shadow-sm border border-red-100 overflow-hidden">
            <div className="px-6 py-4 border-b border-red-50 flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-red-50 flex items-center justify-center">
                <LogOut size={18} className="text-red-500" />
              </div>
              <div>
                <h2 className="text-base font-semibold text-gray-800">{t.logout}</h2>
                <p className="text-xs text-gray-500">{t.logoutDesc}</p>
              </div>
            </div>
            <div className="p-6">
              <button
                onClick={handleLogout}
                disabled={signingOut}
                className="flex items-center gap-2 min-h-[48px] px-5 py-2.5 bg-red-500 hover:bg-red-600 text-white text-sm font-medium rounded-xl transition-colors disabled:opacity-60"
              >
                {signingOut ? <Loader2 size={15} className="animate-spin" /> : <LogOut size={15} />}
                {t.logoutBtn}
              </button>
            </div>
          </div>

        </main>
      </div>
    </div>
  );
}
