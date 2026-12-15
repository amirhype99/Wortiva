import { auth } from '../firebase';

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId: string | undefined;
    email: string | null | undefined;
    emailVerified: boolean | undefined;
    isAnonymous: boolean | undefined;
    tenantId: string | null | undefined;
    providerInfo: Array<{
      providerId: string;
      displayName: string | null;
      email: string | null;
      photoUrl: string | null;
    }>;
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): FirestoreErrorInfo {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData.map((provider) => ({
          providerId: provider.providerId,
          displayName: provider.displayName,
          email: provider.email,
          photoUrl: provider.photoURL,
        })) ?? [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error:', JSON.stringify(errInfo));
  return errInfo;
}

export function formatAuthError(error: unknown, lang: 'de' | 'fa' | 'en' | 'tr' = 'en'): string {
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code: unknown }).code)
      : '';
  const fallback = error instanceof Error ? error.message : 'Authentication failed.';

  const map: Record<string, Record<'de' | 'fa' | 'en', string>> = {
    'auth/email-already-in-use': {
      de: 'Diese E-Mail-Adresse wird bereits verwendet.',
      fa: 'این ایمیل قبلاً ثبت شده است.',
      en: 'An account with this email already exists.',
    },
    'auth/invalid-email': {
      de: 'Bitte gib eine gültige E-Mail-Adresse ein.',
      fa: 'لطفاً یک ایمیل معتبر وارد کنید.',
      en: 'Please enter a valid email address.',
    },
    'auth/weak-password': {
      de: 'Das Passwort muss mindestens 6 Zeichen lang sein.',
      fa: 'رمز عبور باید حداقل ۶ کاراکتر باشد.',
      en: 'Password must be at least 6 characters.',
    },
    'auth/invalid-credential': {
      de: 'Ungültige Anmeldedaten. Bitte prüfe E-Mail und Passwort.',
      fa: 'ایمیل یا رمز عبور نادرست است.',
      en: 'Invalid credentials. Please check your email and password.',
    },
    'auth/wrong-password': {
      de: 'Falsches Passwort.',
      fa: 'رمز عبور اشتباه است.',
      en: 'Incorrect password.',
    },
    'auth/user-not-found': {
      de: 'Kein Konto mit dieser E-Mail gefunden.',
      fa: 'حسابی با این ایمیل یافت نشد.',
      en: 'No account found with this email.',
    },
    'auth/too-many-requests': {
      de: 'Zu viele Anfragen. Bitte warte kurz und versuche es erneut.',
      fa: 'تعداد درخواست‌ها زیاد است. لطفاً چند لحظه صبر کنید.',
      en: 'Too many attempts. Please wait a moment before trying again.',
    },
    'auth/popup-closed-by-user': {
      de: 'Google-Anmeldung wurde abgebrochen.',
      fa: 'پنجره ورود گوگل بسته شد.',
      en: 'Google sign-in popup was closed.',
    },
    'auth/popup-blocked': {
      de: 'Popup wurde blockiert. Bitte erlaube Popups für diese Seite.',
      fa: 'پنجره بازشو مسدود شد. لطفاً اجازه باز شدن پاپ‌آپ را بدهید.',
      en: 'Popup was blocked by your browser. Please allow popups.',
    },
    'auth/operation-not-allowed': {
      de: 'Diese Anmeldemethode muss zuerst in der Firebase-Konsole unter Authentication aktiviert werden.',
      fa: 'این روش ورود باید ابتدا در بخش Authentication کنسول Firebase فعال شود.',
      en: 'This sign-in provider needs to be enabled in Firebase Console → Authentication.',
    },
    'auth/invalid-phone-number': {
      de: 'Ungültige Telefonnummer. Bitte wähle die passende Landesvorwahl.',
      fa: 'شماره تلفن نامعتبر است. لطفاً پیش‌شماره کشور را بررسی کنید.',
      en: 'Invalid phone number. Check the country code and digits.',
    },
    'auth/invalid-verification-code': {
      de: 'Der SMS-Bestätigungscode ist ungültig.',
      fa: 'کد تایید پیامکی نامعتبر است.',
      en: 'The SMS verification code is invalid.',
    },
    'auth/code-expired': {
      de: 'Der Code ist abgelaufen. Bitte fordere einen neuen Code an.',
      fa: 'کد تایید منقضی شده است. لطفاً کد جدید درخواست کنید.',
      en: 'Verification code expired. Please request a new code.',
    },
    'auth/account-exists-with-different-credential': {
      de: 'Für diese E-Mail existiert bereits ein Konto mit einer anderen Anmeldemethode. Melde dich damit an, um Google zu verknüpfen.',
      fa: 'با این ایمیل قبلاً با روش دیگری ثبت‌نام کرده‌اید. ابتدا با همان روش وارد شوید تا حساب گوگل متصل شود.',
      en: 'An account already exists with this email using a different sign-in method. Sign in with that method to link Google.',
    },
  };

  const entry = map[code];
  if (entry) {
    return lang === 'fa' ? entry.fa : lang === 'de' ? entry.de : entry.en;
  }
  return fallback;
}
