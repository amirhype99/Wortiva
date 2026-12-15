import React, { useEffect, useState } from 'react';
import {
  Bell,
  BookOpen,
  Calendar,
  Check,
  Database,
  FolderPlus,
  Globe,
  Info,
  Link2,
  LogIn,
  LogOut,
  MailCheck,
  Moon,
  Phone,
  RotateCcw,
  Star,
  Sun,
  Trash2,
  UserCheck,
} from 'lucide-react';
import { AVATAR_OPTIONS, AvatarGraphic, UserAvatar } from '../components/Avatars';
import {
  ENABLED_MEANING_LANGUAGES,
  ENABLED_UI_LANGUAGES,
  UI_LANGUAGE_LABELS,
} from '../config/languages';
import { useWortiva } from '../context/WortivaContext';
import type { DictionaryEntry, UILanguage } from '../types/linguistics';
import { formatAuthError } from '../utils/firebaseErrors';

export function SettingsScreen() {
  const {
    state,
    authUser,
    openAuthModal,
    t,
    setUiLang,
    setPreferredTranslationLang,
    toggleTheme,
    toggleReminders,
    navigate,
    createVocabularyCollection,
    deleteVocabularyCollection,
    updateProfileInfo,
    linkGoogleAccount,
    resendEmailVerification,
    signOutUser,
    resetProgress,
  } = useWortiva();

  const [confirmReset, setConfirmReset] = useState(false);
  const [editingName, setEditingName] = useState(state.displayName);
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileMsg, setProfileMsg] = useState<string | null>(null);
  const [profileErr, setProfileErr] = useState<string | null>(null);
  const [newColName, setNewColName] = useState('');
  const [offlineCount, setOfflineCount] = useState<number | null>(null);
  const [lexiconMap, setLexiconMap] = useState<Map<string, DictionaryEntry>>(new Map());

  useEffect(() => {
    setEditingName(state.displayName);
  }, [state.displayName]);

  useEffect(() => {
    let mounted = true;
    import('../services/dictionaryApi').then(({ loadOfflineDictionary }) => {
      void loadOfflineDictionary().then((entries) => {
        if (!mounted) return;
        setOfflineCount(entries.length);
        const map = new Map<string, DictionaryEntry>();
        for (const entry of entries) {
          map.set(entry.id, entry);
        }
        setLexiconMap(map);
      });
    });
    return () => {
      mounted = false;
    };
  }, []);

  const handleSaveName = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    setProfileMsg(null);
    setProfileErr(null);
    try {
      await updateProfileInfo({ displayName: editingName });
      setProfileMsg(
        state.uiLang === 'fa'
          ? 'نام پروفایل ذخیره شد.'
          : state.uiLang === 'de'
            ? 'Profilname gespeichert.'
            : 'Profile name saved.'
      );
    } catch (err) {
      setProfileErr(formatAuthError(err, state.uiLang));
    } finally {
      setSavingProfile(false);
    }
  };

  const handleSelectAvatar = async (avatarId: string) => {
    setProfileMsg(null);
    setProfileErr(null);
    await updateProfileInfo({ avatarId });
  };

  const handleLinkGoogle = async () => {
    setProfileErr(null);
    setProfileMsg(null);
    try {
      await linkGoogleAccount();
      setProfileMsg(
        state.uiLang === 'fa'
          ? 'حساب Google متصل شد.'
          : state.uiLang === 'de'
            ? 'Google-Konto verknüpft.'
            : 'Google account linked.'
      );
    } catch (err) {
      setProfileErr(formatAuthError(err, state.uiLang));
    }
  };

  const handleResendVerification = async () => {
    setProfileErr(null);
    setProfileMsg(null);
    try {
      await resendEmailVerification();
      setProfileMsg(
        state.uiLang === 'fa'
          ? 'ایمیل تایید مجدداً ارسال شد.'
          : state.uiLang === 'de'
            ? 'Bestätigungs-E-Mail wurde gesendet.'
            : 'Verification email sent.'
      );
    } catch (err) {
      setProfileErr(formatAuthError(err, state.uiLang));
    }
  };

  const joinedDate = new Intl.DateTimeFormat(
    state.uiLang === 'fa' ? 'fa-IR' : state.uiLang === 'de' ? 'de-DE' : 'en-US',
    { year: 'numeric', month: 'short', day: 'numeric' }
  ).format(new Date(state.createdAt || Date.now()));

  const hasGoogleLinked = Boolean(
    authUser?.providerData.some((p) => p.providerId === 'google.com')
  );

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* 1. Account and avatar */}
      <section className="space-y-2.5">
        <div className="flex items-center gap-2 px-1">
          <UserCheck className="w-4 h-4 text-cyan-500 dark:text-cyan-400" />
          <h2 className="text-xs font-bold tracking-wide text-cyan-600 dark:text-cyan-400">
            {state.uiLang === 'fa'
              ? 'حساب کاربری و آواتار'
              : state.uiLang === 'de'
                ? 'Konto & Avatar'
                : 'Account and avatar'}
          </h2>
        </div>

        <div className="rounded-3xl bg-white dark:bg-[#101E3A] border border-slate-200/80 dark:border-slate-800/80 divide-y divide-slate-200/70 dark:divide-slate-800/70 overflow-hidden">
          <div className="p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-4 min-w-0">
                <UserAvatar
                  avatarId={state.avatarId}
                  photoUrl={state.photoUrl}
                  displayName={state.displayName}
                  className="w-16 h-16"
                />
                <div className="min-w-0">
                  <h3 className="font-display text-lg font-extrabold text-slate-900 dark:text-white truncate">
                    {state.displayName}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
                    {state.completedLessonIds.length} Lektionen · {state.xpPoints} XP
                  </p>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-1.5 text-xs text-slate-500 dark:text-slate-400">
                    {state.email && (
                      <span className="inline-flex items-center gap-1 bidi-ltr">
                        <MailCheck className="w-3.5 h-3.5 text-cyan-500" />
                        {state.email}
                        {authUser && !authUser.emailVerified && (
                          <button
                            type="button"
                            onClick={handleResendVerification}
                            className="ms-1 text-amber-500 font-semibold hover:underline"
                          >
                            ({state.uiLang === 'fa' ? 'ارسال تایید' : 'Verify'})
                          </button>
                        )}
                      </span>
                    )}
                    {state.phoneNumber && (
                      <span className="inline-flex items-center gap-1 bidi-ltr">
                        <Phone className="w-3.5 h-3.5 text-emerald-500" />
                        {state.phoneNumber}
                      </span>
                    )}
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-slate-400" />
                      {joinedDate}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {!authUser ? (
                  <button
                    type="button"
                    onClick={openAuthModal}
                    className="px-4 py-2.5 rounded-xl bg-[#F5A623] hover:bg-[#E59512] text-[#081226] text-xs font-bold flex items-center gap-1.5 min-h-[42px]"
                  >
                    <LogIn className="w-4 h-4" />
                    <span>
                      {state.uiLang === 'fa'
                        ? 'ورود / ثبت‌نام'
                        : state.uiLang === 'de'
                          ? 'Anmelden / Registrieren'
                          : 'Sign in / Register'}
                    </span>
                  </button>
                ) : (
                  <>
                    {!hasGoogleLinked && (
                      <button
                        type="button"
                        onClick={handleLinkGoogle}
                        className="px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-[#17284B] text-xs font-semibold text-slate-800 dark:text-white flex items-center gap-1.5 min-h-[40px]"
                      >
                        <Link2 className="w-3.5 h-3.5 text-cyan-500" />
                        <span>Google verknüpfen</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={signOutUser}
                      className="px-3.5 py-2 rounded-xl bg-rose-500/15 text-rose-600 dark:text-rose-300 text-xs font-bold flex items-center gap-1.5 min-h-[40px]"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>
                        {state.uiLang === 'fa'
                          ? 'خروج'
                          : state.uiLang === 'de'
                            ? 'Abmelden'
                            : 'Sign out'}
                      </span>
                    </button>
                  </>
                )}
              </div>
            </div>

            {/* Display Name Edit */}
            <form onSubmit={handleSaveName} className="flex flex-wrap items-center gap-2">
              <input
                type="text"
                maxLength={60}
                value={editingName}
                onChange={(e) => setEditingName(e.target.value)}
                aria-label="Display Name"
                className="flex-1 min-w-[200px] min-h-[42px] px-3.5 rounded-xl bg-[#F6F4EE] dark:bg-[#0B1730] border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-900 dark:text-white"
              />
              <button
                type="submit"
                disabled={savingProfile || !editingName.trim()}
                className="px-4 min-h-[42px] rounded-xl bg-[#F5A623] hover:bg-[#E59512] text-[#081226] text-xs font-bold flex items-center gap-1.5 disabled:opacity-50"
              >
                <Check className="w-3.5 h-3.5" />
                <span>{state.uiLang === 'fa' ? 'ذخیره' : 'Save'}</span>
              </button>
            </form>

            {profileMsg && <p className="text-xs text-emerald-500 font-medium">{profileMsg}</p>}
            {profileErr && <p className="text-xs text-rose-500 font-medium">{profileErr}</p>}
          </div>

          {/* Consistent 10-Avatar Picker (selected avatar updates header immediately) */}
          <div className="p-5 space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-xs font-bold text-slate-600 dark:text-slate-300">
                {state.uiLang === 'fa'
                  ? 'انتخاب آواتار (در نوار بالا نمایش داده می‌شود)'
                  : state.uiLang === 'de'
                    ? 'Avatar auswählen (erscheint in der Kopfzeile)'
                    : 'Choose your avatar (shown in header)'}
              </p>
              <span className="text-[11px] font-medium text-cyan-600 dark:text-cyan-400">
                {AVATAR_OPTIONS.length} Avatars
              </span>
            </div>

            <div className="grid grid-cols-5 sm:grid-cols-10 gap-2.5">
              {AVATAR_OPTIONS.map((av) => {
                const selected = state.avatarId === av.id;
                return (
                  <button
                    key={av.id}
                    type="button"
                    onClick={() => handleSelectAvatar(av.id)}
                    aria-label={av.label}
                    title={av.label}
                    className={`flex flex-col items-center gap-1 p-1 rounded-2xl transition-all ${
                      selected
                        ? 'ring-2 ring-amber-400 bg-amber-400/10'
                        : 'opacity-80 hover:opacity-100'
                    }`}
                  >
                    <AvatarGraphic avatarId={av.id} className="w-11 h-11 rounded-full" />
                  </button>
                );
              })}
            </div>

            {state.photoUrl && (
              <button
                type="button"
                onClick={() => handleSelectAvatar('google-photo')}
                className={`mt-2 inline-flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-semibold border ${
                  state.avatarId === 'google-photo'
                    ? 'border-amber-400 bg-amber-400/15 text-slate-900 dark:text-white'
                    : 'border-slate-200 dark:border-slate-700 text-slate-500'
                }`}
              >
                <img
                  src={state.photoUrl}
                  alt="Google avatar"
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  className="w-5 h-5 rounded-full object-cover"
                />
                <span>Use Google photo</span>
              </button>
            )}
          </div>
        </div>
      </section>

      {/* 2. Appearance (dark and light theme) */}
      <section className="space-y-2.5">
        <div className="flex items-center gap-2 px-1">
          {state.theme === 'dark' ? (
            <Moon className="w-4 h-4 text-amber-400" />
          ) : (
            <Sun className="w-4 h-4 text-amber-500" />
          )}
          <h2 className="text-xs font-bold tracking-wide text-cyan-600 dark:text-cyan-400">
            {t.settings.appearance}
          </h2>
        </div>

        <div className="rounded-3xl bg-white dark:bg-[#101E3A] border border-slate-200/80 dark:border-slate-800/80 p-5 flex items-center justify-between gap-4">
          <div>
            <p className="text-sm font-bold text-slate-900 dark:text-white">
              {state.uiLang === 'fa'
                ? 'تم برنامه'
                : state.uiLang === 'de'
                  ? 'Erscheinungsbild'
                  : 'Theme'}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {state.theme === 'dark' ? t.settings.darkMode : t.settings.lightMode}
            </p>
          </div>
          <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-[#0B1730]">
            <button
              type="button"
              onClick={() => state.theme !== 'dark' && toggleTheme()}
              className={`px-3.5 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 min-h-[38px] ${
                state.theme === 'dark'
                  ? 'bg-[#0E234A] text-amber-300 shadow-xs'
                  : 'text-slate-500'
              }`}
            >
              <Moon className="w-3.5 h-3.5" />
              <span>{t.settings.darkMode}</span>
            </button>
            <button
              type="button"
              onClick={() => state.theme !== 'light' && toggleTheme()}
              className={`px-3.5 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 min-h-[38px] ${
                state.theme === 'light'
                  ? 'bg-white text-[#0E234A] shadow-xs'
                  : 'text-slate-400'
              }`}
            >
              <Sun className="w-3.5 h-3.5" />
              <span>{t.settings.lightMode}</span>
            </button>
          </div>
        </div>
      </section>

      {/* 3. App language (moved out of header into Preferences) */}
      <section className="space-y-2.5">
        <div className="flex items-center gap-2 px-1">
          <Globe className="w-4 h-4 text-cyan-500 dark:text-cyan-400" />
          <h2 className="text-xs font-bold tracking-wide text-cyan-600 dark:text-cyan-400">
            {state.uiLang === 'fa'
              ? 'زبان برنامه'
              : state.uiLang === 'de'
                ? 'App-Sprache'
                : 'App language'}
          </h2>
        </div>

        <div className="rounded-3xl bg-white dark:bg-[#101E3A] border border-slate-200/80 dark:border-slate-800/80 p-5 space-y-3">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {state.uiLang === 'fa'
              ? 'زبان منوها و توضیحات برنامه را انتخاب کنید.'
              : state.uiLang === 'de'
                ? 'Oberflächensprache für Menüs, Hinweise und Erklärungen.'
                : 'Interface language for menus, labels, and grammar notes.'}
          </p>
          <div className="grid grid-cols-3 gap-2.5">
            {ENABLED_UI_LANGUAGES.map((code: UILanguage) => (
              <button
                key={code}
                type="button"
                onClick={() => setUiLang(code)}
                className={`min-h-[44px] px-3 py-2 rounded-xl text-xs font-bold border transition-colors ${
                  state.uiLang === code
                    ? 'border-amber-400 bg-amber-400/15 text-slate-900 dark:text-white'
                    : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
                }`}
              >
                {UI_LANGUAGE_LABELS[code].native}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Dictionary (meaning languages, offline data, saved favorites & collections) */}
      <section className="space-y-2.5">
        <div className="flex items-center gap-2 px-1">
          <BookOpen className="w-4 h-4 text-cyan-500 dark:text-cyan-400" />
          <h2 className="text-xs font-bold tracking-wide text-cyan-600 dark:text-cyan-400">
            {t.dictionary.title}
          </h2>
        </div>

        <div className="rounded-3xl bg-white dark:bg-[#101E3A] border border-slate-200/80 dark:border-slate-800/80 divide-y divide-slate-200/70 dark:divide-slate-800/70">
          {/* Meaning / Translation Language Preference */}
          <div className="p-5 space-y-2.5">
            <p className="text-sm font-bold text-slate-900 dark:text-white">
              {state.uiLang === 'fa'
                ? 'زبان معانی و ترجمه پیش‌فرض'
                : state.uiLang === 'de'
                  ? 'Bedeutungs- & Übersetzungssprache'
                  : 'Meaning & preferred translation language'}
            </p>
            <div className="grid grid-cols-2 gap-2.5">
              {ENABLED_MEANING_LANGUAGES.map((lang) => (
                <button
                  key={lang}
                  type="button"
                  onClick={() => setPreferredTranslationLang(lang)}
                  className={`min-h-[42px] px-3 py-2 rounded-xl text-xs font-semibold border transition-colors ${
                    state.preferredTranslationLang === lang
                      ? 'border-cyan-400 bg-cyan-500/15 text-slate-900 dark:text-white'
                      : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {lang === 'fa' ? 'فارسی (Farsi)' : 'English'}
                </button>
              ))}
            </div>
          </div>

          {/* Offline Data Status */}
          <div className="p-5 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-cyan-500/15 text-cyan-400 flex items-center justify-center shrink-0">
                <Database className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-bold text-slate-900 dark:text-white">
                  {state.uiLang === 'fa'
                    ? 'فرهنگ لغت آفلاین'
                    : state.uiLang === 'de'
                      ? 'Offline-Wörterbuchpaket'
                      : 'Offline Dictionary Data'}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                  {offlineCount !== null
                    ? `${offlineCount.toLocaleString()} Wörter offline · Wiktionary Live-Fallback`
                    : '2,300+ Wörter offline · Wiktionary Live-Fallback'}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => navigate('dictionary')}
              className="px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-[#17284B] text-xs font-bold text-slate-800 dark:text-white shrink-0 min-h-[38px]"
            >
              Öffnen
            </button>
          </div>

          {/* Personal Collections */}
          <div className="p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-bold text-slate-700 dark:text-slate-200">
                {state.uiLang === 'fa'
                  ? 'مجموعه‌های واژگان شخصی'
                  : state.uiLang === 'de'
                    ? 'Persönliche Sammlungen'
                    : 'Personal Vocabulary Collections'}
              </p>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!newColName.trim()) return;
                  createVocabularyCollection(newColName);
                  setNewColName('');
                }}
                className="flex items-center gap-2"
              >
                <input
                  type="text"
                  maxLength={60}
                  value={newColName}
                  onChange={(e) => setNewColName(e.target.value)}
                  placeholder={state.uiLang === 'fa' ? 'نام مجموعه…' : 'Neue Sammlung…'}
                  className="min-h-[36px] px-3 rounded-xl bg-[#F6F4EE] dark:bg-[#0B1730] border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white"
                />
                <button
                  type="submit"
                  disabled={!newColName.trim()}
                  className="px-3 min-h-[36px] rounded-xl bg-[#F5A623] text-[#081226] text-xs font-bold flex items-center gap-1 disabled:opacity-50"
                >
                  <FolderPlus className="w-3.5 h-3.5" />
                  <span>+</span>
                </button>
              </form>
            </div>

            {state.collections.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {state.collections.map((col) => (
                  <div
                    key={col.id}
                    className="p-3 rounded-2xl bg-[#F6F4EE] dark:bg-[#0B1730] flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-slate-900 dark:text-white truncate">
                        {col.name}
                      </p>
                      <p className="text-[11px] text-slate-500 tabular-nums">
                        {col.wordIds.length} Wörter
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => deleteVocabularyCollection(col.id)}
                      aria-label="Sammlung löschen"
                      className="min-w-[32px] min-h-[32px] rounded-lg text-rose-500 hover:bg-rose-500/10 flex items-center justify-center"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {state.favoriteWordIds.length > 0 && (
              <div className="pt-2 space-y-2">
                <p className="text-xs font-semibold text-slate-500 flex items-center gap-1.5">
                  <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                  <span>
                    {t.translator.favorites} ({state.favoriteWordIds.length})
                  </span>
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {state.favoriteWordIds.slice(0, 12).map((id) => {
                    const w = lexiconMap.get(id);
                    const label = w
                      ? w.article
                        ? `${w.article} ${w.word}`
                        : w.word
                      : id.replace(/^(live:|off-[a-z]+-|n-|v-|adj-)/, '').replace(/-\d+$/, '');
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => navigate('word-details', id)}
                        className="px-3 py-1.5 rounded-xl bg-[#F6F4EE] dark:bg-[#0B1730] text-xs font-semibold text-slate-800 dark:text-slate-100 hover:text-amber-500 bidi-ltr"
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 5. Notifications */}
      <section className="space-y-2.5">
        <div className="flex items-center gap-2 px-1">
          <Bell className="w-4 h-4 text-cyan-500 dark:text-cyan-400" />
          <h2 className="text-xs font-bold tracking-wide text-cyan-600 dark:text-cyan-400">
            {t.settings.notifications}
          </h2>
        </div>

        <div className="rounded-3xl bg-white dark:bg-[#101E3A] border border-slate-200/80 dark:border-slate-800/80 p-5 flex items-center justify-between gap-4">
          <div>
            <p className="text-sm font-bold text-slate-900 dark:text-white">
              {t.settings.notifications}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {state.uiLang === 'fa'
                ? 'یادآور ملایم برای مرور واژگان'
                : state.uiLang === 'de'
                  ? 'Sanfte Erinnerung für fällige Vokabelkarten'
                  : 'Gentle reminders for due flashcards'}
            </p>
          </div>
          <button
            type="button"
            onClick={toggleReminders}
            className={`w-12 h-7 rounded-full transition-colors p-1 shrink-0 ${
              state.remindersEnabled ? 'bg-[#F5A623]' : 'bg-slate-300 dark:bg-slate-700'
            }`}
            aria-pressed={state.remindersEnabled}
            aria-label={t.settings.notifications}
          >
            <span
              className={`block w-5 h-5 rounded-full bg-white transition-transform ${
                state.remindersEnabled ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>
      </section>

      {/* 6. About */}
      <section className="space-y-2.5">
        <div className="flex items-center gap-2 px-1">
          <Info className="w-4 h-4 text-cyan-500 dark:text-cyan-400" />
          <h2 className="text-xs font-bold tracking-wide text-cyan-600 dark:text-cyan-400">
            {t.settings.aboutApp}
          </h2>
        </div>

        <div className="rounded-3xl bg-white dark:bg-[#101E3A] border border-slate-200/80 dark:border-slate-800/80 p-5 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm font-bold text-slate-900 dark:text-white">
              Wortiva · Deutsch & فارسی
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Menschen (Hueber) Curriculum · Offline & Wiktionary Dictionary
            </p>
          </div>

          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="px-4 py-2.5 rounded-xl bg-rose-500/15 text-rose-600 dark:text-rose-300 text-xs font-bold flex items-center gap-1.5 min-h-[42px]"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{t.settings.resetData}</span>
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={async () => {
                  await resetProgress();
                  setConfirmReset(false);
                }}
                className="px-4 py-2 rounded-xl bg-rose-600 text-white text-xs font-bold min-h-[40px]"
              >
                Confirm
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="px-3 py-2 rounded-xl bg-slate-200 dark:bg-slate-800 text-xs font-semibold min-h-[40px]"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
