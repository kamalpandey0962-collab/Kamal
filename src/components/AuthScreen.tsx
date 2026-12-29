import { useEffect, useRef, useState } from 'react';
import {
  RecaptchaVerifier,
  signInWithPhoneNumber,
  signInWithPopup,
  type ConfirmationResult,
} from 'firebase/auth';
import { Globe, Mic2, ShieldCheck, Smartphone, Users } from 'lucide-react';
import type { Copy } from '../i18n';
import type { Language } from '../types';
import { auth, googleProvider } from '../lib/firebase';
import { BrandBannerImage } from './BrandMark';

interface AuthScreenProps {
  copy: Copy;
  lang: Language;
  onChangeLang: (lang: Language) => void;
}

export function AuthScreen({ copy, lang, onChangeLang }: AuthScreenProps) {
  const [authTab, setAuthTab] = useState<'google' | 'phone'>('google');
  const [phone, setPhone] = useState('+91 ');
  const [otp, setOtp] = useState('');
  const [confirmation, setConfirmation] = useState<ConfirmationResult | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const recaptchaRef = useRef<RecaptchaVerifier | null>(null);

  useEffect(() => {
    return () => {
      if (recaptchaRef.current) {
        recaptchaRef.current.clear();
        recaptchaRef.current = null;
      }
    };
  }, []);

  const handleGoogleSignIn = async () => {
    setError('');
    setBusy(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Sign-in failed.';
      if (!msg.includes('popup-closed-by-user')) setError(msg);
    } finally {
      setBusy(false);
    }
  };

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const formatted = phone.replace(/\s+/g, '');
    if (!/^\+[1-9]\d{7,14}$/.test(formatted)) {
      setError(
        lang === 'hi'
          ? 'कृपया सही देश कोड सहित मोबाइल नंबर लिखें (जैसे +919876543210)'
          : 'Enter a valid phone number with country code (e.g. +919876543210).',
      );
      return;
    }

    setBusy(true);
    try {
      if (!recaptchaRef.current) {
        recaptchaRef.current = new RecaptchaVerifier(auth, 'recaptcha-container', { size: 'invisible' });
      }
      const result = await signInWithPhoneNumber(auth, formatted, recaptchaRef.current);
      setConfirmation(result);
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      if (msg.includes('operation-not-allowed')) {
        setError(
          lang === 'hi'
            ? 'Firebase Console में Phone Authentication चालू नहीं है। कृपया पहले उसे सक्षम करें या Google से लॉगिन करें।'
            : 'Phone Authentication is not enabled in your Firebase Console yet. Enable it under Authentication → Sign-in method, or use Google Login.',
        );
      } else if (msg.includes('invalid-app-credential')) {
        setError(
          lang === 'hi'
            ? 'इस डोमेन पर Phone Auth सत्यापन उपलब्ध नहीं है। कृपया Google से लॉगिन करें।'
            : 'Phone Auth reCAPTCHA domain verification is unavailable in this preview frame. Please continue with Google Login.',
        );
      } else {
        setError(msg);
      }
      if (recaptchaRef.current) {
        recaptchaRef.current.clear();
        recaptchaRef.current = null;
      }
    } finally {
      setBusy(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!confirmation) return;
    setError('');
    setBusy(true);
    try {
      await confirmation.confirm(otp.trim());
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invalid OTP code.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF9FC] flex flex-col">
      <header className="w-full max-w-6xl mx-auto px-5 py-4 flex items-center justify-between gap-4">
        <div className="flex items-center gap-2.5 whitespace-nowrap shrink-0">
          <span className="font-display text-xl font-extrabold tracking-tight text-violet-900">
            {copy.appName}
          </span>
          <span className="text-xs font-mono text-[#6D5F8A]">{copy.version}</span>
        </div>
        <button
          onClick={() => onChangeLang(lang === 'en' ? 'hi' : 'en')}
          className="inline-flex items-center gap-2 min-h-[40px] px-3.5 py-2 rounded-xl bg-white border border-[#E8E3F2] text-xs font-semibold text-[#3B2E58] hover:border-violet-300 transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <Globe className="w-4 h-4 text-violet-700" />
          <span>{lang === 'en' ? 'हिन्दी' : 'English'}</span>
        </button>
      </header>

      <main className="flex-1 w-full max-w-6xl mx-auto px-5 pb-12 pt-4 flex items-center">
        <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          <div className="lg:col-span-7 flex flex-col justify-between bg-gradient-to-br from-[#3B0764] via-[#5B21B6] to-[#7C3AED] text-white rounded-3xl p-7 sm:p-10 shadow-sm">
            <div>
              <p className="text-xs font-medium text-violet-200 mb-3">
                {copy.appName} · {copy.version}
              </p>
              <h1 className="font-display text-3xl sm:text-4xl lg:text-[2.75rem] font-extrabold leading-[1.12] tracking-tight text-balance mb-4">
                {copy.signInTitle}
              </h1>
              <p className="text-sm sm:text-base text-violet-100/90 max-w-xl leading-relaxed mb-8">
                {copy.signInSubtitle}
              </p>
              <div className="max-w-md mb-8">
                <BrandBannerImage />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-6 border-t border-white/15 text-sm">
              <div className="flex items-start gap-2.5">
                <Mic2 className="w-5 h-5 text-violet-200 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold">{lang === 'hi' ? 'मल्टी-सीट वॉइस' : 'Multi-Seat Voice'}</p>
                  <p className="text-xs text-violet-200/90 mt-0.5">{lang === 'hi' ? '4, 6 या 8 लाइव माइक सीटें' : '4, 6, or 8 live mic seats'}</p>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <Users className="w-5 h-5 text-violet-200 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold">{lang === 'hi' ? 'ट्रुथ एंड डेयर' : 'Truth & Dare'}</p>
                  <p className="text-xs text-violet-200/90 mt-0.5">{lang === 'hi' ? 'गिफ्ट एनिमेशन और VIP बैज' : 'Live gifts & VIP frames'}</p>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <ShieldCheck className="w-5 h-5 text-amber-300 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold">{lang === 'hi' ? 'नो किक · नो म्यूट' : 'No Kick · No Mute'}</p>
                  <p className="text-xs text-violet-200/90 mt-0.5">{lang === 'hi' ? 'सबके लिए खुला सुरक्षित मंच' : 'Open rooms for everyone'}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 flex flex-col justify-center bg-white border border-[#E8E3F2] rounded-3xl p-6 sm:p-8 shadow-sm">
            <h2 className="font-display text-2xl font-bold text-[#1E1433] mb-1.5">
              {lang === 'hi' ? 'लॉगिन / रजिस्टर' : 'Sign In / Register'}
            </h2>
            <p className="text-xs text-[#6D5F8A] mb-6 leading-relaxed">{copy.openCommunityNote}</p>

            <div className="grid grid-cols-2 gap-1 p-1 bg-[#F3EFFA] rounded-xl mb-6">
              <button
                type="button"
                onClick={() => { setAuthTab('google'); setError(''); }}
                className={`min-h-[42px] rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  authTab === 'google' ? 'bg-white text-violet-800 shadow-sm' : 'text-[#5B4F73]'
                }`}
              >
                {copy.googleTab}
              </button>
              <button
                type="button"
                onClick={() => { setAuthTab('phone'); setError(''); }}
                className={`min-h-[42px] rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  authTab === 'phone' ? 'bg-white text-violet-800 shadow-sm' : 'text-[#5B4F73]'
                }`}
              >
                {copy.mobileOtpTab}
              </button>
            </div>

            {authTab === 'google' ? (
              <div className="space-y-4">
                <button
                  type="button"
                  disabled={busy}
                  onClick={handleGoogleSignIn}
                  className="w-full min-h-[48px] px-5 py-3 rounded-xl bg-violet-700 hover:bg-violet-800 disabled:opacity-60 text-white text-sm font-semibold flex items-center justify-center gap-3 transition-colors cursor-pointer shadow-sm"
                >
                  <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24">
                    <path
                      fill="#FFFFFF"
                      d="M21.35 11.1h-9.17v2.73h6.51c-.33 3.81-3.5 5.44-6.5 5.44C8.36 19.27 5 16.25 5 12c0-4.1 3.2-7.27 7.2-7.27 3.09 0 4.9 1.97 4.9 1.97L19 4.72S16.56 2 12.1 2C6.42 2 2.03 6.8 2.03 12c0 5.05 4.13 10 10.22 10 5.35 0 9.25-3.67 9.25-9.09 0-1.15-.15-1.81-.15-1.81Z"
                    />
                  </svg>
                  <span>{busy ? copy.loading : copy.googleLogin}</span>
                </button>
                <p className="text-xs text-[#6D5F8A] text-center leading-relaxed">
                  {lang === 'hi'
                    ? 'साइन-इन करने पर आपको तुरंत एक यूनिक Achat ID (AL-XXXXXX) और 100 वेलकम कॉइन मिलेंगे।'
                    : 'New accounts receive a unique Achat ID (AL-XXXXXX) and 100 welcome coins.'}
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {!confirmation ? (
                  <form onSubmit={handleSendOtp} className="space-y-4">
                    <div>
                      <label className="block text-xs font-semibold text-[#3B2E58] mb-1.5">{copy.phoneLabel}</label>
                      <div className="relative">
                        <Smartphone className="w-4 h-4 text-violet-600 absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <input
                          type="tel"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder={copy.phonePlaceholder}
                          required
                          className="w-full min-h-[46px] pl-10 pr-4 rounded-xl border border-[#DDD6FE] bg-[#FAF9FC] text-sm font-mono text-[#1E1433]"
                        />
                      </div>
                    </div>
                    <button
                      type="submit"
                      disabled={busy}
                      className="w-full min-h-[48px] rounded-xl bg-violet-700 hover:bg-violet-800 disabled:opacity-60 text-white text-sm font-semibold cursor-pointer"
                    >
                      {busy ? copy.loading : copy.sendOtp}
                    </button>
                  </form>
                ) : (
                  <form onSubmit={handleVerifyOtp} className="space-y-4">
                    <div>
                      <label className="block text-xs font-semibold text-[#3B2E58] mb-1.5">{copy.otpLabel}</label>
                      <input
                        type="text"
                        inputMode="numeric"
                        maxLength={6}
                        value={otp}
                        onChange={(e) => setOtp(e.target.value)}
                        placeholder={copy.otpPlaceholder}
                        required
                        className="w-full min-h-[46px] px-4 rounded-xl border border-[#DDD6FE] bg-[#FAF9FC] text-sm font-mono tracking-widest text-center text-[#1E1433]"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={busy}
                      className="w-full min-h-[48px] rounded-xl bg-violet-700 hover:bg-violet-800 disabled:opacity-60 text-white text-sm font-semibold cursor-pointer"
                    >
                      {busy ? copy.loading : copy.verifyOtp}
                    </button>
                    <button
                      type="button"
                      onClick={() => { setConfirmation(null); setOtp(''); }}
                      className="w-full text-xs font-semibold text-violet-700 hover:underline py-1 cursor-pointer"
                    >
                      {copy.cancel}
                    </button>
                  </form>
                )}
                <p className="text-xs text-[#6D5F8A] leading-relaxed bg-[#F5F3FF] border border-[#EDE9FE] rounded-xl p-3">
                  {copy.phoneHint}
                </p>
              </div>
            )}

            {error && (
              <p role="alert" className="mt-4 text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-xl p-3 leading-relaxed">
                {error}
              </p>
            )}
            <div id="recaptcha-container" />
          </div>
        </div>
      </main>
    </div>
  );
}
