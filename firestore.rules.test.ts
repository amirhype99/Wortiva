/**
 * Behavioral verification matrix for Wortiva Firestore Security Rules.
 * Covers positive and negative authorization scenarios across Email, Google, and Phone users.
 */
export const SECURITY_TEST_SCENARIOS = [
  {
    name: 'Unauthenticated user cannot read or write /users/{userId}',
    path: '/users/user-a',
    auth: null,
    expectRead: 'DENY',
    expectWrite: 'DENY',
  },
  {
    name: 'User A cannot create profile with spoofed non-zero XP or streak',
    path: '/users/user-a',
    auth: { uid: 'user-a' },
    data: { xpPoints: 824, streakDays: 12 },
    expectCreate: 'DENY',
  },
  {
    name: 'User A can create profile initialized strictly to 0 XP, 0 streak, 0 lessons',
    path: '/users/user-a',
    auth: { uid: 'user-a' },
    data: { xpPoints: 0, streakDays: 0, studyMinutes: 0, completedLessonIds: [], completedActivityIds: [] },
    expectCreate: 'ALLOW',
  },
  {
    name: 'User B cannot read or modify User A profile or subcollections',
    path: '/users/user-a/flashcards/fc-1',
    auth: { uid: 'user-b' },
    expectRead: 'DENY',
    expectWrite: 'DENY',
  },
  {
    name: 'User A cannot jump XP by +10000 in a single update',
    path: '/users/user-a',
    auth: { uid: 'user-a' },
    existing: { xpPoints: 40 },
    incoming: { xpPoints: 10040 },
    expectUpdate: 'DENY',
  },
  {
    name: 'User A can increment XP within activity bounds (e.g. +40 XP)',
    path: '/users/user-a',
    auth: { uid: 'user-a' },
    existing: { xpPoints: 40, streakDays: 1 },
    incoming: { xpPoints: 80, streakDays: 1 },
    expectUpdate: 'ALLOW',
  },
] as const;
