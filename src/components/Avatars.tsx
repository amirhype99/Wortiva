import React, { useState } from 'react';

export interface AvatarOption {
  id: string;
  label: string;
  bgGradient: [string, string];
  skin: string;
  cheek: string;
  hair: string;
  shirt: string;
  collar: string;
  style:
    | 'classic-smile'
    | 'scholar-glasses'
    | 'amber-beanie'
    | 'soft-waves'
    | 'studio-bob'
    | 'top-bun'
    | 'silk-scarf'
    | 'clean-fade'
    | 'warm-beard'
    | 'curly-crown';
}

export const AVATAR_OPTIONS: AvatarOption[] = [
  {
    id: 'avatar-neutral-1',
    label: 'Mina',
    bgGradient: ['#1E3A8A', '#0B1730'],
    skin: '#F4C7A6',
    cheek: '#EA8D7C',
    hair: '#241E1C',
    shirt: '#F5A623',
    collar: '#FCD34D',
    style: 'classic-smile',
  },
  {
    id: 'avatar-neutral-2',
    label: 'Kian',
    bgGradient: ['#0E7490', '#0B1730'],
    skin: '#E6B28B',
    cheek: '#DC8372',
    hair: '#3E2723',
    shirt: '#38BDF8',
    collar: '#BAE6FD',
    style: 'scholar-glasses',
  },
  {
    id: 'avatar-neutral-3',
    label: 'Lukas',
    bgGradient: ['#3730A3', '#0B1730'],
    skin: '#B97B54',
    cheek: '#A45A40',
    hair: '#1C1917',
    shirt: '#14B8A6',
    collar: '#99F6E4',
    style: 'amber-beanie',
  },
  {
    id: 'avatar-fem-1',
    label: 'Sara',
    bgGradient: ['#6D28D9', '#0E234A'],
    skin: '#F7D2B7',
    cheek: '#EC8F83',
    hair: '#78350F',
    shirt: '#FB7185',
    collar: '#FECDD3',
    style: 'soft-waves',
  },
  {
    id: 'avatar-fem-2',
    label: 'Hannah',
    bgGradient: ['#0369A1', '#0E234A'],
    skin: '#DDA580',
    cheek: '#CA796B',
    hair: '#1E1B4B',
    shirt: '#F59E0B',
    collar: '#FDE68A',
    style: 'studio-bob',
  },
  {
    id: 'avatar-fem-3',
    label: 'Nadia',
    bgGradient: ['#047857', '#0B1730'],
    skin: '#9B6543',
    cheek: '#8A4D39',
    hair: '#18181B',
    shirt: '#60A5FA',
    collar: '#DBEAFE',
    style: 'top-bun',
  },
  {
    id: 'avatar-fem-4',
    label: 'Parisa',
    bgGradient: ['#0F766E', '#081226'],
    skin: '#EDC1A1',
    cheek: '#E28678',
    hair: '#F5A623',
    shirt: '#38BDF8',
    collar: '#BAE6FD',
    style: 'silk-scarf',
  },
  {
    id: 'avatar-masc-1',
    label: 'Jonas',
    bgGradient: ['#1D4ED8', '#081226'],
    skin: '#F1C29B',
    cheek: '#E08472',
    hair: '#3F2E21',
    shirt: '#0EA5E9',
    collar: '#BAE6FD',
    style: 'clean-fade',
  },
  {
    id: 'avatar-masc-2',
    label: 'Darius',
    bgGradient: ['#B45309', '#0B1730'],
    skin: '#D69E76',
    cheek: '#C47361',
    hair: '#1F2937',
    shirt: '#2DD4BF',
    collar: '#CCFBF1',
    style: 'warm-beard',
  },
  {
    id: 'avatar-masc-3',
    label: 'Sami',
    bgGradient: ['#5B21B6', '#0B1730'],
    skin: '#8D5534',
    cheek: '#7E412F',
    hair: '#18181B',
    shirt: '#F5A623',
    collar: '#FEF3C7',
    style: 'curly-crown',
  },
];

export function AvatarGraphic({
  avatarId,
  className = 'w-10 h-10',
}: {
  avatarId?: string;
  className?: string;
}) {
  const option = AVATAR_OPTIONS.find((a) => a.id === avatarId) ?? AVATAR_OPTIONS[0];
  const gradId = `av-grad-${option.id}`;

  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gradId} x1="8" y1="4" x2="56" y2="62" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={option.bgGradient[0]} />
          <stop offset="100%" stopColor={option.bgGradient[1]} />
        </linearGradient>
      </defs>

      {/* Consistent backdrop circle + subtle top sheen */}
      <circle cx="32" cy="32" r="32" fill={`url(#${gradId})`} />
      <circle cx="32" cy="32" r="30.5" stroke="#FFFFFF" strokeOpacity="0.14" strokeWidth="1" />

      {/* Back hair silhouettes */}
      {option.style === 'soft-waves' && (
        <path
          d="M15.5 31C15.5 18.5 22.8 11.5 32 11.5C41.2 11.5 48.5 18.5 48.5 31V47C44.5 49.5 19.5 49.5 15.5 47V31Z"
          fill={option.hair}
        />
      )}
      {option.style === 'studio-bob' && (
        <path
          d="M16.5 30C16.5 19 23 13 32 13C41 13 47.5 19 47.5 30V43.5H16.5V30Z"
          fill={option.hair}
        />
      )}
      {option.style === 'top-bun' && <circle cx="32" cy="11.5" r="7.5" fill={option.hair} />}
      {option.style === 'silk-scarf' && (
        <path
          d="M14.5 33C14.5 19 22 12 32 12C42 12 49.5 19 49.5 33V56.5C44 59.5 20 59.5 14.5 56.5V33Z"
          fill={option.shirt}
        />
      )}

      {/* Shoulders & consistent collar curve */}
      <path
        d="M11 61C13 49.5 21.5 44.5 32 44.5C42.5 44.5 51 49.5 53 61Z"
        fill={option.style === 'silk-scarf' ? option.hair : option.shirt}
      />
      <path
        d="M25 45.2C27.2 48.2 36.8 48.2 39 45.2"
        stroke={option.collar}
        strokeWidth="2.2"
        strokeLinecap="round"
      />

      {/* Neck & Face */}
      <rect x="27.5" y="38.5" width="9" height="8" rx="4.5" fill={option.skin} />
      <circle cx="20.5" cy="30.5" r="2.6" fill={option.skin} />
      <circle cx="43.5" cy="30.5" r="2.6" fill={option.skin} />
      <circle cx="32" cy="30" r="12" fill={option.skin} />

      {/* Warm consistent cheeks, brows, eyes & smile */}
      <circle cx="24.5" cy="32.5" r="2.2" fill={option.cheek} fillOpacity="0.35" />
      <circle cx="39.5" cy="32.5" r="2.2" fill={option.cheek} fillOpacity="0.35" />
      <path
        d="M25.2 26.2C26.4 25.3 28.4 25.3 29.6 26.1M34.4 26.1C35.6 25.3 37.6 25.3 38.8 26.2"
        stroke={option.hair}
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <circle cx="27.4" cy="29.5" r="1.6" fill="#0F172A" />
      <circle cx="36.6" cy="29.5" r="1.6" fill="#0F172A" />
      <circle cx="27.9" cy="29" r="0.55" fill="#FFFFFF" />
      <circle cx="37.1" cy="29" r="0.55" fill="#FFFFFF" />
      <path
        d="M28.2 34.4C29.8 36.4 34.2 36.4 35.8 34.4"
        stroke="#0F172A"
        strokeWidth="1.7"
        strokeLinecap="round"
      />

      {/* Front hair & accessories in unified stroke geometry */}
      {option.style === 'classic-smile' && (
        <path
          d="M20 28C20 20 25 15.5 32 15.5C39 15.5 44 20 44 28C41 23.5 37 21.5 32 21.5C27 21.5 23 23.5 20 28Z"
          fill={option.hair}
        />
      )}
      {option.style === 'scholar-glasses' && (
        <>
          <path
            d="M20 26.5C20 19.5 25 15.5 32 15.5C39 15.5 44 19.5 44 26.5C40 22.5 24 22.5 20 26.5Z"
            fill={option.hair}
          />
          <circle cx="27.4" cy="29.5" r="4.1" stroke="#F8FAFC" strokeWidth="1.5" />
          <circle cx="36.6" cy="29.5" r="4.1" stroke="#F8FAFC" strokeWidth="1.5" />
          <line x1="31.5" y1="29.5" x2="32.5" y2="29.5" stroke="#F8FAFC" strokeWidth="1.5" />
        </>
      )}
      {option.style === 'amber-beanie' && (
        <>
          <path d="M19 25C20 16 25 13 32 13C39 13 44 16 45 25H19Z" fill="#F5A623" />
          <rect x="18" y="22.5" width="28" height="4.2" rx="2.1" fill="#D97706" />
        </>
      )}
      {(option.style === 'soft-waves' || option.style === 'studio-bob' || option.style === 'top-bun') && (
        <path
          d="M20 27.5C20 19.8 25 15.8 32 15.8C39 15.8 44 19.8 44 27.5C40 22.6 35 21.5 32 23.6C29 21.5 24 22.6 20 27.5Z"
          fill={option.hair}
        />
      )}
      {option.style === 'clean-fade' && (
        <path
          d="M20 25.5C20 19 25 15 32 15C39 15 44 19 44 25.5C41 21.5 36 20.5 32 20.5C28 20.5 23 21.5 20 25.5Z"
          fill={option.hair}
        />
      )}
      {option.style === 'warm-beard' && (
        <>
          <path
            d="M20 26C20 19 25 15.5 32 15.5C39 15.5 44 19 44 26C40 22 24 22 20 26Z"
            fill={option.hair}
          />
          <path
            d="M20.8 32.2C20.8 39 25.8 43 32 43C38.2 43 43.2 39 43.2 32.2C41 35.4 37 37.2 32 37.2C27 37.2 23 35.4 20.8 32.2Z"
            fill={option.hair}
          />
          <path
            d="M28.4 34.4C29.9 36.2 34.1 36.2 35.6 34.4"
            stroke="#F8FAFC"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </>
      )}
      {option.style === 'curly-crown' && (
        <>
          <circle cx="24" cy="19.5" r="4.5" fill={option.hair} />
          <circle cx="32" cy="17.5" r="5" fill={option.hair} />
          <circle cx="40" cy="19.5" r="4.5" fill={option.hair} />
          <circle cx="28" cy="20.5" r="4" fill={option.hair} />
          <circle cx="36" cy="20.5" r="4" fill={option.hair} />
        </>
      )}
    </svg>
  );
}

export function UserAvatar({
  avatarId,
  photoUrl,
  displayName,
  className = 'w-10 h-10',
}: {
  avatarId?: string;
  photoUrl?: string | null;
  displayName?: string;
  className?: string;
}) {
  const [imgError, setImgError] = useState(false);

  if (avatarId === 'google-photo' && photoUrl && !imgError) {
    return (
      <img
        src={photoUrl}
        alt={displayName || 'Learner Avatar'}
        loading="lazy"
        decoding="async"
        referrerPolicy="no-referrer"
        onError={() => setImgError(true)}
        className={`${className} rounded-full object-cover shrink-0 ring-2 ring-amber-400/45`}
      />
    );
  }

  return (
    <div className={`${className} rounded-full overflow-hidden shrink-0 ring-2 ring-amber-400/35`}>
      <AvatarGraphic avatarId={avatarId} className="w-full h-full" />
    </div>
  );
}
