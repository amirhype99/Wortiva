import React, { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  KeyRound,
  Mail,
  Phone,
  ShieldCheck,
  UserPlus,
  X,
} from 'lucide-react';
import type { ConfirmationResult, RecaptchaVerifier } from 'firebase/auth';
import {
  createPhoneRecaptcha,
  loginWithEmail,
  registerWithEmail,
  sendPasswordReset,
  sendPhoneOtp,
  signInWithGooglePopup,
} from '../firebase';
import { formatAuthError } from '../utils/firebaseErrors';
import type { UILanguage } from '../types/linguistics';

const COUNTRY_CODES = [
  { code: '+49', label: 'DE (+49)' },
  { code: '+98', label: 'IR (+98)' },
  { code: '+1', label: 'US/CA (+1)' },
  { code: '+44', label: 'UK (+44)' },
  { code: '+43', label: 'AT (+43)' },
  { code: '+41', label: 'CH (+41)' },
  { code: '+33', label: 'FR (+33)' },
  { code: '+31', label: 'NL (+31)' },
  { code: '+46', label: 'SE (+46)' },
  { code: '+971', label: 'AE (+971)' },
  { code: '+61', label: 'AU (+61)' },
];

type AuthMethodTab = 'email' | 'phone';
type EmailMode = 'login' | 'register' | 'reset';

interface AuthModalProps {
  open: boolean;
  onClose: () => void;
  uiLang: UILanguage;
}

export function AuthModal({ open, onClose, uiLang }: AuthModalProps) {
  const [method, setMethod] = useState<AuthMethodTab>('email');
  const [emailMode, setEmailMode] = useState<EmailMode>('login');
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  // Phone OTP state
  const [countryCode, setCountryCode] = useState('+49');
  const [localPhone, setLocalPhone] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [confirmation, setConfirmation] = useState<ConfirmationResult | null>(null);
  const [resendCooldown, setResendCooldown] = useState(0);

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);

  const recaptchaRef = useRef<RecaptchaVerifier | null>(null);

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = setInterval(() => {
      setResendCooldown((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [resendCooldown]);

  useEffect(() => {
    return () => {
      if (recaptchaRef.current) {
        try {
          recaptchaRef.current.clear();
        } catch {
          // ignore
        }
        recaptchaRef.current = null;
      }
    };
  }, []);

  if (!open) return null;

  const isRtl = uiLang === 'fa';

  const copy = {
    title:
      uiLang === 'fa'
        ? 'ورود یا ساخت حساب Wortiva'
        : uiLang === 'de'
          ? 'Anmelden oder Konto erstellen'
          : 'Sign in or create account',
    subtitle:
      uiLang === 'fa'
        ? 'پیشرفت، XP و فلش‌کارت‌های شما بین دستگاه‌ها همگام‌سازی می‌شوند.'
        : uiLang === 'de'
          ? 'Dein Lernstand, XP und Vokabelkarten werden sicher synchronisiert.'
          : 'Sync your real XP, streaks, and flashcards across devices.',
    googleBtn:
      uiLang === 'fa'
        ? 'ادامه با Google / Gmail'
        : uiLang === 'de'
          ? 'Mit Google / Gmail anmelden'
          : 'Continue with Google / Gmail',
    emailTab: uiLang === 'fa' ? 'ایمیل' : 'E-Mail',
    phoneTab: uiLang === 'fa' ? 'شماره موبایل' : uiLang === 'de' ? 'Telefonnummer' : 'Phone',
  };

  const handleGoogle = async () => {
    setErrorMsg(null);
    setInfoMsg(null);
    setLoading(true);
    try {
      await signInWithGooglePopup();
      onClose();
    } catch (err) {
      setErrorMsg(formatAuthError(err, uiLang));
    } finally {
      setLoading(false);
    }
  };

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setInfoMsg(null);
    setLoading(true);
    try {
      if (emailMode === 'reset') {
        await sendPasswordReset(email);
        setInfoMsg(
          uiLang === 'fa'
            ? 'ایمیل بازیابی رمز عبور ارسال شد.'
            : uiLang === 'de'
              ? 'Link zum Zurücksetzen des Passworts wurde per E-Mail gesendet.'
              : 'Password reset link sent to your email.'
        );
      } else if (emailMode === 'register') {
        await registerWithEmail(email, password, displayName);
        setInfoMsg(
          uiLang === 'fa'
            ? 'حساب ساخته شد! ایمیل تایید ارسال گردید.'
            : uiLang === 'de'
              ? 'Konto erstellt! Bestätigungs-E-Mail wurde gesendet.'
              : 'Account created! Verification email sent.'
        );
        setTimeout(() => onClose(), 800);
      } else {
        await loginWithEmail(email, password);
        onClose();
      }
    } catch (err) {
      setErrorMsg(formatAuthError(err, uiLang));
    } finally {
      setLoading(false);
    }
  };

  const buildE164 = () => {
    const digits = localPhone.replace(/[^\d]/g, '').replace(/^0+/, '');
    return `${countryCode}${digits}`;
  };

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (resendCooldown > 0) return;
    setErrorMsg(null);
    setInfoMsg(null);

    const e164 = buildE164();
    if (!/^\+[1-9]\d{6,14}$/.test(e164)) {
      setErrorMsg(
        uiLang === 'fa'
          ? 'شماره تلفن معتبر نیست.'
          : uiLang === 'de'
            ? 'Bitte gib eine gültige Telefonnummer ein.'
            : 'Please enter a valid international phone number.'
      );
      return;
    }

    setLoading(true);
    try {
      if (recaptchaRef.current) {
        try {
          recaptchaRef.current.clear();
        } catch {
          // ignore
        }
      }
      recaptchaRef.current = createPhoneRecaptcha('wortiva-recaptcha-container');
      const result = await sendPhoneOtp(e164, recaptchaRef.current);
      setConfirmation(result);
      setResendCooldown(60);
      setInfoMsg(
        uiLang === 'fa'
          ? `کد تایید به ${e164} ارسال شد.`
          : uiLang === 'de'
            ? `SMS-Code wurde an ${e164} gesendet.`
            : `SMS verification code sent to ${e164}.`
      );
    } catch (err) {
      setErrorMsg(formatAuthError(err, uiLang));
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!confirmation || !otpCode.trim()) return;
    setErrorMsg(null);
    setLoading(true);
    try {
      await confirmation.confirm(otpCode.trim());
      onClose();
    } catch (err) {
      setErrorMsg(formatAuthError(err, uiLang));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#081226]/75 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={copy.title}
    >
      <div
        dir={isRtl ? 'rtl' : 'ltr'}
        className="w-full max-w-md rounded-3xl bg-white dark:bg-[#101E3A] border border-slate-200 dark:border-slate-800 p-6 shadow-2xl space-y-5 max-h-[92vh] overflow-y-auto"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="font-display text-xl font-extrabold text-slate-900 dark:text-white">
              {copy.title}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              {copy.subtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Schließen"
            className="min-w-[36px] min-h-[36px] rounded-xl bg-slate-100 dark:bg-[#17284B] flex items-center justify-center text-slate-500 hover:text-slate-900 dark:hover:text-white shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Google / Gmail OAuth */}
        <button
          type="button"
          disabled={loading}
          onClick={handleGoogle}
          className="w-full min-h-[46px] px-4 py-2.5 rounded-2xl bg-[#F6F4EE] dark:bg-[#0B1730] border border-slate-200 dark:border-slate-700 hover:border-amber-400 flex items-center justify-center gap-3 text-sm font-bold text-slate-900 dark:text-white transition-colors disabled:opacity-50"
        >
          <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
            <path fill="#EA4335" d="M12 10.2v3.9h5.5c-.2 1.3-1.5 3.8-5.5 3.8-3.3 0-6-2.7-6-6s2.7-6 6-6c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.7 3.3 14.6 2.4 12 2.4 6.7 2.4 2.4 6.7 2.4 12s4.3 9.6 9.6 9.6c5.5 0 9.2-3.9 9.2-9.4 0-.6-.1-1.1-.2-1.6H12z" />
          </svg>
          <span>{copy.googleBtn}</span>
        </button>

        {/* Method Tabs: Email vs Phone */}
        <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-slate-100 dark:bg-[#0B1730]">
          <button
            type="button"
            onClick={() => {
              setMethod('email');
              setErrorMsg(null);
              setInfoMsg(null);
            }}
            className={`min-h-[38px] rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-colors ${
              method === 'email'
                ? 'bg-white dark:bg-[#17284B] text-slate-900 dark:text-white shadow-xs'
                : 'text-slate-500'
            }`}
          >
            <Mail className="w-3.5 h-3.5" />
            <span>{copy.emailTab}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setMethod('phone');
              setErrorMsg(null);
              setInfoMsg(null);
            }}
            className={`min-h-[38px] rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-colors ${
              method === 'phone'
                ? 'bg-white dark:bg-[#17284B] text-slate-900 dark:text-white shadow-xs'
                : 'text-slate-500'
            }`}
          >
            <Phone className="w-3.5 h-3.5" />
            <span>{copy.phoneTab}</span>
          </button>
        </div>

        {errorMsg && (
          <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/25 text-xs text-rose-600 dark:text-rose-300">
            {errorMsg}
          </div>
        )}

        {infoMsg && (
          <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-xs text-emerald-600 dark:text-emerald-300 flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{infoMsg}</span>
          </div>
        )}

        {method === 'email' ? (
          <form onSubmit={handleEmailSubmit} className="space-y-3.5">
            {emailMode === 'register' && (
              <div>
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-300 block mb-1">
                  {uiLang === 'fa' ? 'نام نمایشی' : uiLang === 'de' ? 'Name' : 'Display name'}
                </label>
                <input
                  type="text"
                  required
                  maxLength={60}
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="Alex / Sara"
                  className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#F6F4EE] dark:bg-[#0B1730] border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-400"
                />
              </div>
            )}

            <div>
              <label className="text-xs font-semibold text-slate-600 dark:text-slate-300 block mb-1">
                {uiLang === 'fa' ? 'ایمیل' : 'E-Mail'}
              </label>
              <input
                type="email"
                required
                dir="ltr"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#F6F4EE] dark:bg-[#0B1730] border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-400"
              />
            </div>

            {emailMode !== 'reset' && (
              <div>
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-300 block mb-1">
                  {uiLang === 'fa' ? 'رمز عبور' : uiLang === 'de' ? 'Passwort' : 'Password'}
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  dir="ltr"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#F6F4EE] dark:bg-[#0B1730] border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-400"
                />
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full min-h-[46px] px-4 py-2.5 rounded-2xl bg-[#F5A623] hover:bg-[#E59512] text-[#081226] text-sm font-bold flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {emailMode === 'register' ? (
                <UserPlus className="w-4 h-4" />
              ) : (
                <KeyRound className="w-4 h-4" />
              )}
              <span>
                {loading
                  ? '…'
                  : emailMode === 'register'
                    ? uiLang === 'fa'
                      ? 'ثبت‌نام با ایمیل'
                      : uiLang === 'de'
                        ? 'Konto erstellen'
                        : 'Create account'
                    : emailMode === 'reset'
                      ? uiLang === 'fa'
                        ? 'ارسال لینک بازیابی'
                        : uiLang === 'de'
                          ? 'Passwort zurücksetzen'
                          : 'Send reset email'
                      : uiLang === 'fa'
                        ? 'ورود'
                        : uiLang === 'de'
                          ? 'Anmelden'
                          : 'Sign in'}
              </span>
            </button>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs">
              {emailMode === 'login' ? (
                <>
                  <button
                    type="button"
                    onClick={() => setEmailMode('register')}
                    className="font-semibold text-sky-600 dark:text-sky-400 hover:underline"
                  >
                    {uiLang === 'fa'
                      ? 'حساب ندارید؟ ثبت‌نام'
                      : uiLang === 'de'
                        ? 'Neu hier? Registrieren'
                        : 'New here? Register'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setEmailMode('reset')}
                    className="text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
                  >
                    {uiLang === 'fa'
                      ? 'فراموشی رمز عبور'
                      : uiLang === 'de'
                        ? 'Passwort vergessen?'
                        : 'Forgot password?'}
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => setEmailMode('login')}
                  className="font-semibold text-sky-600 dark:text-sky-400 hover:underline"
                >
                  {uiLang === 'fa'
                    ? 'قبلاً حساب دارید؟ ورود'
                    : uiLang === 'de'
                      ? 'Zurück zur Anmeldung'
                      : 'Back to sign in'}
                </button>
              )}
            </div>
          </form>
        ) : (
          <div className="space-y-3.5">
            {!confirmation ? (
              <form onSubmit={handleSendOtp} className="space-y-3">
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-300 block">
                  {uiLang === 'fa'
                    ? 'شماره موبایل بین‌المللی'
                    : uiLang === 'de'
                      ? 'Mobilnummer (mit Landesvorwahl)'
                      : 'International phone number'}
                </label>
                <div className="flex items-center gap-2" dir="ltr">
                  <select
                    value={countryCode}
                    onChange={(e) => setCountryCode(e.target.value)}
                    aria-label="Country code"
                    className="min-h-[44px] px-2.5 rounded-xl bg-[#F6F4EE] dark:bg-[#0B1730] border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-900 dark:text-white"
                  >
                    {COUNTRY_CODES.map((c) => (
                      <option key={c.code} value={c.code}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                  <input
                    type="tel"
                    required
                    value={localPhone}
                    onChange={(e) => setLocalPhone(e.target.value)}
                    placeholder="170 1234567"
                    className="flex-1 min-w-0 min-h-[44px] px-3.5 rounded-xl bg-[#F6F4EE] dark:bg-[#0B1730] border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-400"
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading || resendCooldown > 0}
                  className="w-full min-h-[46px] px-4 py-2.5 rounded-2xl bg-[#F5A623] hover:bg-[#E59512] text-[#081226] text-sm font-bold disabled:opacity-50"
                >
                  {loading
                    ? '…'
                    : uiLang === 'fa'
                      ? 'ارسال کد تایید پیامکی'
                      : uiLang === 'de'
                        ? 'SMS-Code senden'
                        : 'Send SMS verification code'}
                </button>
              </form>
            ) : (
              <form onSubmit={handleConfirmOtp} className="space-y-3">
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-300 block">
                  {uiLang === 'fa'
                    ? 'کد ۶ رقمی پیامک'
                    : uiLang === 'de'
                      ? '6-stelliger SMS-Code'
                      : '6-digit SMS code'}
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  required
                  maxLength={8}
                  dir="ltr"
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value)}
                  placeholder="123456"
                  className="w-full min-h-[46px] px-4 rounded-xl bg-[#F6F4EE] dark:bg-[#0B1730] border border-slate-200 dark:border-slate-700 text-center tracking-widest text-lg font-mono-tabular font-bold text-slate-900 dark:text-white"
                />
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full min-h-[46px] px-4 py-2.5 rounded-2xl bg-[#F5A623] hover:bg-[#E59512] text-[#081226] text-sm font-bold flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>
                    {uiLang === 'fa'
                      ? 'تایید و ورود'
                      : uiLang === 'de'
                        ? 'Code bestätigen'
                        : 'Verify & sign in'}
                  </span>
                </button>
                <div className="flex items-center justify-between text-xs pt-1">
                  <button
                    type="button"
                    onClick={() => setConfirmation(null)}
                    className="text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
                  >
                    {uiLang === 'fa' ? 'تغییر شماره' : 'Change number'}
                  </button>
                  <button
                    type="button"
                    disabled={resendCooldown > 0 || loading}
                    onClick={handleSendOtp}
                    className="font-semibold text-sky-600 dark:text-sky-400 disabled:opacity-50"
                  >
                    {resendCooldown > 0
                      ? `${resendCooldown}s`
                      : uiLang === 'fa'
                        ? 'ارسال مجدد'
                        : 'Resend code'}
                  </button>
                </div>
              </form>
            )}
            <div id="wortiva-recaptcha-container" />
          </div>
        )}
      </div>
    </div>
  );
}
