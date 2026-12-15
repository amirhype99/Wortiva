# Wortiva Security Specification

## 1. Access Control Model
- **Default-Deny**: Unmatched paths deny all `read` and `write` operations.
- **Strict Ownership**: Every learner profile (`/users/{userId}`) and its subcollections (`flashcards`, `dailyActivity`, `collections`, `translations`) are readable and writable **only** by the authenticated Firebase user whose `request.auth.uid == userId`.
- **Cross-User Isolation**: No user may list, read, create, update, or delete another user's profile, learning history, phone number, or email.
- **Multi-Provider Support**: Users may sign in via Email/Password, Google OAuth, or SMS Phone OTP. Ownership checks use `request.auth != null && request.auth.uid == userId` so all three authentication providers work seamlessly.

## 2. Progress Integrity & Anti-Tampering Rules
- **Zero-Start Guarantee (`create` on `/users/{userId}`)**:
  - `xpPoints == 0`
  - `streakDays == 0`
  - `studyMinutes == 0`
  - `lastActiveDate == ''`
  - `completedLessonIds.size() == 0`
  - `completedActivityIds.size() == 0`
- **Bounded Updates (`update` on `/users/{userId}`)**:
  - `uid` and `createdAt` are immutable.
  - Either a bounded progress increment (`xpPoints >= resource.data.xpPoints && xpPoints <= resource.data.xpPoints + 500`, `streakDays <= resource.data.streakDays + 1`) OR an explicit clean reset (`xpPoints == 0 && streakDays == 0 && studyMinutes == 0 && completedLessonIds.size() == 0 && completedActivityIds.size() == 0`).
  - Array sizes and string field lengths are strictly bounded to protect storage and Firestore quota.

## 3. Server API Protection
- `/api/v1/translation`, `/api/v1/grammar/explain`, `/api/v1/ai/tutor` verify Firebase ID tokens when provided and enforce strict IP/UID rate limiting and input validation.
- Secrets (`GEMINI_API_KEY`) stay exclusively on the Node.js server.
