'use client';

import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import AppLogo from '@/components/ui/AppLogo';
import { toast } from 'sonner';
import { Eye, EyeOff, Loader2, CheckCircle, XCircle, ShieldCheck, AlertTriangle } from 'lucide-react';

interface PasswordStrength {
  score: number;
  label: string;
  color: string;
  bgColor: string;
}

function getPasswordStrength(password: string): PasswordStrength {
  let score = 0;
  if (password.length >= 8) score++;
  if (password.length >= 12) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/[0-9]/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;

  const normalized = Math.min(4, score);

  const levels: PasswordStrength[] = [
    { score: 0, label: 'খুব দুর্বল', color: 'text-red-600', bgColor: 'bg-red-500' },
    { score: 1, label: 'দুর্বল', color: 'text-red-500', bgColor: 'bg-red-400' },
    { score: 2, label: 'মাঝারি', color: 'text-amber-500', bgColor: 'bg-amber-400' },
    { score: 3, label: 'ভালো', color: 'text-green-500', bgColor: 'bg-green-400' },
    { score: 4, label: 'শক্তিশালী', color: 'text-green-600', bgColor: 'bg-green-600' },
  ];

  return levels[normalized];
}

interface PasswordRequirement {
  label: string;
  met: boolean;
}

function getRequirements(password: string): PasswordRequirement[] {
  return [
    { label: 'কমপক্ষে ৮ অক্ষর', met: password.length >= 8 },
    { label: 'একটি বড় হাতের অক্ষর (A-Z)', met: /[A-Z]/.test(password) },
    { label: 'একটি সংখ্যা (0-9)', met: /[0-9]/.test(password) },
    { label: 'একটি বিশেষ চিহ্ন (!@#$...)', met: /[^A-Za-z0-9]/.test(password) },
  ];
}

function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');
  const [tokenValid, setTokenValid] = useState<boolean | null>(null);
  const [checkingToken, setCheckingToken] = useState(true);
  const [shakeError, setShakeError] = useState(false);

  const strength = getPasswordStrength(password);
  const requirements = getRequirements(password);

  const triggerShake = () => {
    setShakeError(true);
    setTimeout(() => setShakeError(false), 500);
  };

  const setErrorWithShake = (msg: string) => {
    setError(msg);
    triggerShake();
  };

  useEffect(() => {
    const checkSession = async () => {
      try {
        const supabase = createClient();

        // Give the session a moment to be established from the auth callback
        await new Promise((resolve) => setTimeout(resolve, 300));

        const { data: { session }, error: sessionError } = await supabase.auth.getSession();

        if (sessionError || !session) {
          const errorCode = searchParams.get('error_code');
          const errorDesc = searchParams.get('error_description');
          if (errorCode || errorDesc) {
            setError(
              errorCode === 'otp_expired' ?'রিসেট লিংকের মেয়াদ শেষ হয়ে গেছে। নতুন লিংকের জন্য আবার চেষ্টা করুন।' : errorDesc ||'লিংকটি অবৈধ বা মেয়াদোত্তীর্ণ।'
            );
          } else {
            setError('রিসেট লিংকটি অবৈধ বা মেয়াদোত্তীর্ণ। নতুন লিংকের জন্য আবার চেষ্টা করুন।');
          }
          setTokenValid(false);
        } else {
          setTokenValid(true);
        }
      } catch {
        setError('লিংক যাচাই করতে সমস্যা হয়েছে।');
        setTokenValid(false);
      } finally {
        setCheckingToken(false);
      }
    };

    checkSession();
  }, [searchParams]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!password) { setErrorWithShake('নতুন পাসওয়ার্ড দিন।'); return; }
    if (password.length < 8) { setErrorWithShake('পাসওয়ার্ড কমপক্ষে ৮ অক্ষরের হতে হবে।'); return; }
    if (password !== confirmPassword) { setErrorWithShake('পাসওয়ার্ড দুটি মিলছে না।'); return; }
    if (strength.score < 2) { setErrorWithShake('আরও শক্তিশালী পাসওয়ার্ড দিন।'); return; }

    setLoading(true);
    try {
      const supabase = createClient();
      const { error: updateError } = await supabase.auth.updateUser({ password });

      if (updateError) {
        if (updateError.message?.toLowerCase().includes('rate limit') || (updateError as any)?.status === 429) {
          setErrorWithShake('অনেক বেশি চেষ্টা করা হয়েছে। কিছুক্ষণ অপেক্ষা করে আবার চেষ্টা করুন।');
        } else if (updateError.message?.includes('same password')) {
          setErrorWithShake('নতুন পাসওয়ার্ড আগেরটির মতো হতে পারবে না।');
        } else {
          setErrorWithShake(updateError.message || 'পাসওয়ার্ড আপডেট করতে ব্যর্থ হয়েছে।');
        }
        return;
      }

      setSuccess(true);
      toast.success('পাসওয়ার্ড সফলভাবে পরিবর্তন হয়েছে!', {
        description: 'আপনাকে লগইন পেজে নিয়ে যাওয়া হচ্ছে...',
        duration: 4000,
      });
      setTimeout(async () => {
        await supabase.auth.signOut({ scope: 'local' });
        router.push('/login');
      }, 3000);
    } catch (err: any) {
      setErrorWithShake(err?.message || 'কিছু একটা সমস্যা হয়েছে। আবার চেষ্টা করুন।');
    } finally {
      setLoading(false);
    }
  };

  const confirmValid = confirmPassword.length > 0 && password === confirmPassword;
  const confirmMismatch = confirmPassword.length > 0 && password !== confirmPassword;

  if (checkingToken) {
    return (
      <div className="flex flex-col items-center justify-center py-12 gap-4">
        <Loader2 size={32} className="animate-spin text-green-600" />
        <p className="text-sm text-gray-500">লিংক যাচাই করা হচ্ছে...</p>
      </div>
    );
  }

  if (tokenValid === false) {
    return (
      <div className="text-center py-6">
        <div className="flex justify-center mb-4">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center">
            <XCircle size={32} className="text-red-500" />
          </div>
        </div>
        <h2 className="text-xl font-bold text-gray-900 mb-2">লিংক অবৈধ</h2>
        <p className="text-sm text-gray-500 mb-6">{error || 'রিসেট লিংকটি অবৈধ বা মেয়াদোত্তীর্ণ।'}</p>
        <Link
          href="/forgot-password"
          className="inline-flex items-center gap-2 px-6 py-3 bg-amber-500 hover:bg-amber-600 text-white font-bold rounded-xl transition-all shadow-md text-sm"
        >
          নতুন লিংক পান
        </Link>
      </div>
    );
  }

  if (success) {
    return (
      <div className="text-center py-6 success-pop">
        <div className="flex justify-center mb-4">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center">
            <CheckCircle size={32} className="text-green-600 check-pop" />
          </div>
        </div>
        <h2 className="text-xl font-bold text-gray-900 mb-2">পাসওয়ার্ড পরিবর্তন হয়েছে!</h2>
        <p className="text-sm text-gray-500 mb-2">আপনার পাসওয়ার্ড সফলভাবে আপডেট করা হয়েছে।</p>
        <p className="text-xs text-gray-400 mb-6">কিছুক্ষণের মধ্যে লগইন পেজে নিয়ে যাওয়া হবে...</p>
        <Link
          href="/login"
          className="inline-flex items-center gap-2 px-6 py-3 bg-green-600 hover:bg-green-700 text-white font-bold rounded-xl transition-all shadow-md text-sm"
        >
          এখনই লগইন করুন
        </Link>
      </div>
    );
  }

  return (
    <>
      <p className="text-sm text-gray-500 mb-6">
        নিরাপদ নতুন পাসওয়ার্ড তৈরি করুন।
      </p>

      {error && (
        <div className={`bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-sm text-red-700 mb-4 flex items-start gap-2 error-slide-in ${shakeError ? 'shake' : ''}`}>
          <AlertTriangle size={16} className="mt-0.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* New Password */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1.5">
            নতুন পাসওয়ার্ড <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <input
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className={`w-full px-4 pr-12 py-3 border rounded-xl text-sm focus:outline-none focus:ring-2 transition-all field-highlight ${
                password.length > 0 && strength.score >= 3
                  ? 'border-green-400 ring-2 ring-green-100 bg-green-50/20'
                  : password.length > 0 && strength.score < 2
                  ? 'border-red-300 ring-2 ring-red-100' :'border-gray-200 focus:border-green-400 focus:ring-green-100'
              }`}
              required
            />
            {password.length > 0 && strength.score >= 3 && (
              <CheckCircle size={15} className="absolute right-9 top-1/2 -translate-y-1/2 text-green-500 check-pop" />
            )}
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-0 top-0 h-full min-w-[48px] flex items-center justify-center text-gray-400 hover:text-gray-600"
            >
              {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>

          {/* Strength Bar */}
          {password.length > 0 && (
            <div className="mt-2">
              <div className="flex gap-1 mb-1">
                {[0, 1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className={`h-1.5 flex-1 rounded-full transition-all duration-300 ${
                      i < strength.score ? strength.bgColor : 'bg-gray-200'
                    }`}
                  />
                ))}
              </div>
              <p className={`text-xs font-semibold ${strength.color}`}>
                পাসওয়ার্ড শক্তি: {strength.label}
              </p>
            </div>
          )}
        </div>

        {/* Requirements */}
        {password.length > 0 && (
          <div className="bg-gray-50 rounded-xl p-3 space-y-1.5">
            {requirements.map((req, idx) => (
              <div key={idx} className={`flex items-center gap-2 transition-all duration-200 ${req.met ? 'success-pop' : ''}`}>
                {req.met ? (
                  <CheckCircle size={14} className="text-green-500 shrink-0 check-pop" />
                ) : (
                  <XCircle size={14} className="text-gray-300 shrink-0" />
                )}
                <span className={`text-xs transition-colors duration-200 ${req.met ? 'text-green-700 font-medium' : 'text-gray-400'}`}>
                  {req.label}
                </span>
              </div>
            ))}
          </div>
        )}

        {/* Confirm Password */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1.5">
            পাসওয়ার্ড নিশ্চিত করুন <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <input
              type={showConfirm ? 'text' : 'password'}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="••••••••"
              className={`w-full px-4 pr-12 py-3 border rounded-xl text-sm focus:outline-none focus:ring-2 transition-all field-highlight ${
                confirmMismatch
                  ? 'border-red-300 ring-2 ring-red-100 focus:border-red-400 focus:ring-red-100'
                  : confirmValid
                  ? 'border-green-400 ring-2 ring-green-100 bg-green-50/20' :'border-gray-200 focus:border-green-400 focus:ring-green-100'
              }`}
              required
            />
            {confirmValid && (
              <CheckCircle size={15} className="absolute right-9 top-1/2 -translate-y-1/2 text-green-500 check-pop" />
            )}
            <button
              type="button"
              onClick={() => setShowConfirm(!showConfirm)}
              className="absolute right-0 top-0 h-full min-w-[48px] flex items-center justify-center text-gray-400 hover:text-gray-600"
            >
              {showConfirm ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
          {confirmMismatch && (
            <p className="text-xs text-red-500 mt-1 flex items-center gap-1 error-slide-in">
              <XCircle size={11} /> পাসওয়ার্ড দুটি মিলছে না।
            </p>
          )}
          {confirmValid && (
            <p className="text-xs text-green-600 mt-1 flex items-center gap-1 success-pop">
              <CheckCircle size={11} /> পাসওয়ার্ড মিলেছে
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={loading || password !== confirmPassword || strength.score < 2}
          className="w-full min-h-[48px] py-3.5 bg-amber-500 hover:bg-amber-600 text-white font-bold rounded-xl transition-all flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed shadow-md hover:shadow-lg hover:-translate-y-0.5 active:translate-y-0 active:scale-95 btn-ripple"
        >
          {loading ? <Loader2 size={18} className="animate-spin" /> : null}
          {loading ? 'আপডেট হচ্ছে...' : 'পাসওয়ার্ড পরিবর্তন করুন'}
        </button>
      </form>

      <div className="mt-6 pt-6 border-t border-gray-100">
        <Link
          href="/login"
          className="text-sm text-gray-500 hover:text-gray-700 font-medium transition-colors"
        >
          ← লগইন পেজে ফিরে যান
        </Link>
      </div>
    </>
  );
}

export default function ResetPasswordPage() {
  return (
    <div className="min-h-screen flex flex-col lg:flex-row">
      {/* Left: Form Panel */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-10 bg-white">
        <div className="w-full max-w-md">
          {/* Logo */}
          <div className="flex items-center gap-3 mb-8">
            <AppLogo size={40} />
            <div>
              <p className="text-xs text-gray-400 font-medium uppercase tracking-wider">AgroGuard AI</p>
              <h1 className="text-2xl font-extrabold text-gray-900 leading-tight">নতুন পাসওয়ার্ড সেট করুন</h1>
            </div>
          </div>

          <Suspense fallback={
            <div className="flex items-center justify-center py-12">
              <Loader2 size={32} className="animate-spin text-green-600" />
            </div>
          }>
            <ResetPasswordForm />
          </Suspense>
        </div>
      </div>

      {/* Right: Decorative Panel */}
      <div className="hidden lg:flex flex-1 bg-gradient-to-br from-green-600 to-green-800 items-center justify-center p-12 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-10 left-10 w-64 h-64 rounded-full bg-white" />
          <div className="absolute bottom-10 right-10 w-96 h-96 rounded-full bg-white" />
        </div>
        <div className="relative z-10 text-white text-center max-w-sm">
          <div className="w-20 h-20 bg-white/20 rounded-2xl flex items-center justify-center mx-auto mb-6">
            <ShieldCheck size={36} className="text-white" />
          </div>
          <h2 className="text-3xl font-extrabold mb-4">নিরাপদ পাসওয়ার্ড</h2>
          <p className="text-green-100 text-base leading-relaxed">
            একটি শক্তিশালী পাসওয়ার্ড আপনার অ্যাকাউন্টকে সুরক্ষিত রাখে। বড় হাতের অক্ষর, সংখ্যা এবং বিশেষ চিহ্ন ব্যবহার করুন।
          </p>
        </div>
      </div>
    </div>
  );
}
