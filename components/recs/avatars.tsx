import type { ReactNode } from "react";
import type { AvatarId } from "@/lib/recs-shared";

// The faces a visitor can post as. Drawn on a 48 by 48 square and clipped to a circle by CSS,
// so no ids are needed and any number can sit on one page.
const INK = "#2b2521";
const BLUSH = "#f2a79b";

const eyes = (y: number, left: number, right: number, r = 1.7) => (
  <>
    <circle cx={left} cy={y} r={r} fill={INK} stroke="none" />
    <circle cx={right} cy={y} r={r} fill={INK} stroke="none" />
  </>
);

// The small "w" under a nose.
const smile = (y: number, reach = 3.2) => {
  const dip = (reach * 0.6).toFixed(2);
  return <path d={`M24 ${y}q-${reach / 2} ${dip} -${reach} .4M24 ${y}q${reach / 2} ${dip} ${reach} .4`} />;
};

const AVATARS: Record<AvatarId, { label: string; bg: string; art: ReactNode }> = {
  cat: {
    label: "Cat",
    bg: "#f4c66a",
    art: (
      <>
        <path d="M12.5 21 13.5 9.5 22 15.5Z" fill="#fff4de" />
        <path d="M35.5 21 34.5 9.5 26 15.5Z" fill="#fff4de" />
        <path d="M14.8 17.2 15.2 12.8 18.6 15.2Z" fill="#f2a7a0" stroke="none" />
        <path d="M33.2 17.2 32.8 12.8 29.4 15.2Z" fill="#f2a7a0" stroke="none" />
        <ellipse cx="24" cy="27.5" rx="13.5" ry="11.5" fill="#fff4de" />
        {eyes(26, 18.5, 29.5)}
        <path d="M22.6 29.4h2.8L24 31.1Z" fill="#e9837a" stroke="none" />
        {smile(31.1)}
        <path d="M9.5 27.6l4.6.8M9.8 31.4l4.4-.5M38.5 27.6l-4.6.8M38.2 31.4l-4.4-.5" strokeWidth="1.1" />
      </>
    ),
  },
  fox: {
    label: "Fox",
    bg: "#bfe2cf",
    art: (
      <>
        <path d="M11 21 12 7.5 21.5 15Z" fill="#ee8a4a" />
        <path d="M37 21 36 7.5 26.500 15Z" fill="#ee8a4a" />
        <path d="M24 40.500C17 39 8.500 31 9.500 23.500 10 18 16 15 24 15s14 3 14.500 8.500C39.500 31 31 39 24 40.500Z" fill="#ee8a4a" />
        <path d="M10 26c5-1 11 2.500 14 7 3-4.500 9-8 14-7-1 6.500-7.500 13-14 14.500C17.500 39 11 32.500 10 26Z" fill="#fff6ea" stroke="none" />
        <path d="M24 40.500C17 39 8.500 31 9.500 23.500 10 18 16 15 24 15s14 3 14.500 8.500C39.500 31 31 39 24 40.500Z" />
        {eyes(23.6, 18, 30)}
        <ellipse cx="24" cy="36.2" rx="2.1" ry="1.6" fill={INK} stroke="none" />
      </>
    ),
  },
  frog: {
    label: "Frog",
    bg: "#f6d3c8",
    art: (
      <>
        <circle cx="15.5" cy="17.5" r="6.3" fill="#7fc36b" />
        <circle cx="32.5" cy="17.5" r="6.3" fill="#7fc36b" />
        <ellipse cx="24" cy="28.5" rx="15.5" ry="11.5" fill="#7fc36b" />
        <circle cx="15.5" cy="17.5" r="3.7" fill="#fffdf5" stroke="none" />
        <circle cx="32.5" cy="17.5" r="3.7" fill="#fffdf5" stroke="none" />
        {eyes(18, 16, 32, 1.8)}
        <circle cx="13.5" cy="31" r="2" fill={BLUSH} stroke="none" />
        <circle cx="34.5" cy="31" r="2" fill={BLUSH} stroke="none" />
        <path d="M15.500 30q8.500 7 17 0" strokeWidth="1.6" />
      </>
    ),
  },
  panda: {
    label: "Panda",
    bg: "#cfdff3",
    art: (
      <>
        <circle cx="12.5" cy="14.5" r="5.6" fill={INK} />
        <circle cx="35.5" cy="14.5" r="5.6" fill={INK} />
        <circle cx="24" cy="27" r="14.5" fill="#fffdf7" />
        <ellipse cx="17.8" cy="25.5" rx="4" ry="5" transform="rotate(18 17.8 25.5)" fill={INK} stroke="none" />
        <ellipse cx="30.2" cy="25.5" rx="4" ry="5" transform="rotate(-18 30.2 25.5)" fill={INK} stroke="none" />
        <circle cx="18.3" cy="25.2" r="1.5" fill="#fffdf7" stroke="none" />
        <circle cx="29.7" cy="25.2" r="1.5" fill="#fffdf7" stroke="none" />
        <ellipse cx="24" cy="31.2" rx="2.2" ry="1.5" fill={INK} stroke="none" />
        <path d="M24 32.700v1.600" />
        {smile(34.3)}
      </>
    ),
  },
  owl: {
    label: "Owl",
    bg: "#e4d6f3",
    art: (
      <>
        <path d="M10.500 14q3.500 3 6.500 2 7-2.500 14 0 3 1 6.500-2 2 8 .500 16-2 11-14 11T10 30q-1.500-8 .500-16Z" fill="#b0764f" />
        <ellipse cx="24" cy="35.5" rx="7.5" ry="4.8" fill="#e9c9a2" stroke="none" />
        <circle cx="17.5" cy="24.5" r="6.2" fill="#fff4dc" />
        <circle cx="30.5" cy="24.5" r="6.2" fill="#fff4dc" />
        {eyes(24.8, 18.2, 29.8, 2.3)}
        <path d="M21.800 28.600h4.400L24 32.600Z" fill="#f2a23a" strokeWidth="1.2" />
      </>
    ),
  },
  rabbit: {
    label: "Rabbit",
    bg: "#cbe8bf",
    art: (
      <>
        <ellipse cx="18" cy="13.5" rx="4.3" ry="10" transform="rotate(-8 18 13.5)" fill="#fffaf0" />
        <ellipse cx="30" cy="13.5" rx="4.3" ry="10" transform="rotate(8 30 13.5)" fill="#fffaf0" />
        <ellipse cx="18" cy="14" rx="1.8" ry="6.6" transform="rotate(-8 18 14)" fill="#f4b5ad" stroke="none" />
        <ellipse cx="30" cy="14" rx="1.8" ry="6.6" transform="rotate(8 30 14)" fill="#f4b5ad" stroke="none" />
        <ellipse cx="24" cy="30" rx="12.5" ry="10.5" fill="#fffaf0" />
        {eyes(28.5, 19, 29)}
        <circle cx="15.5" cy="32.5" r="1.9" fill="#f6c1b8" stroke="none" />
        <circle cx="32.5" cy="32.5" r="1.9" fill="#f6c1b8" stroke="none" />
        <path d="M22.700 31.600h2.600L24 33.100Z" fill="#ea8b84" stroke="none" />
        {smile(33.1, 3)}
      </>
    ),
  },
  bear: {
    label: "Bear",
    bg: "#f6e19c",
    art: (
      <>
        <circle cx="13.5" cy="15.5" r="5.4" fill="#b98258" />
        <circle cx="34.5" cy="15.5" r="5.4" fill="#b98258" />
        <circle cx="13.5" cy="15.5" r="2.5" fill="#e3b58c" stroke="none" />
        <circle cx="34.5" cy="15.5" r="2.5" fill="#e3b58c" stroke="none" />
        <circle cx="24" cy="27.5" r="14" fill="#b98258" />
        <ellipse cx="24" cy="32" rx="6.4" ry="5" fill="#f1d6b3" stroke="none" />
        {eyes(25.5, 18.5, 29.5)}
        <ellipse cx="24" cy="30.2" rx="2.3" ry="1.6" fill={INK} stroke="none" />
        <path d="M24 31.800v1.500" />
        {smile(33.3, 3)}
      </>
    ),
  },
  penguin: {
    label: "Penguin",
    bg: "#bfe5ec",
    art: (
      <>
        <ellipse cx="24" cy="27" rx="14" ry="14.5" fill="#34404f" />
        <path d="M24 20.500c-3.500-4-11.200-1.700-11 6 .200 8 5 13.500 11 13.500s10.800-5.500 11-13.500c.200-7.700-7.500-10-11-6Z" fill="#fffdf7" stroke="none" />
        {eyes(26, 18.8, 29.2)}
        <circle cx="15.8" cy="30.5" r="1.8" fill="#f6b9b0" stroke="none" />
        <circle cx="32.2" cy="30.5" r="1.8" fill="#f6b9b0" stroke="none" />
        <path d="M21.400 29.600 24 28.200l2.600 1.400L24 32.400Z" fill="#f4a63b" strokeWidth="1.1" />
      </>
    ),
  },
  koala: {
    label: "Koala",
    bg: "#f3cdd6",
    art: (
      <>
        <circle cx="11.5" cy="18.5" r="7.2" fill="#a9b1ba" />
        <circle cx="36.5" cy="18.5" r="7.2" fill="#a9b1ba" />
        <circle cx="11.5" cy="18.5" r="3.8" fill="#f0dbe0" stroke="none" />
        <circle cx="36.5" cy="18.5" r="3.8" fill="#f0dbe0" stroke="none" />
        <ellipse cx="24" cy="28" rx="13" ry="12" fill="#a9b1ba" />
        {eyes(26.5, 17.8, 30.2, 1.6)}
        <ellipse cx="24" cy="30" rx="3.3" ry="4.5" fill="#39393f" stroke="none" />
        <path d="M21.600 36.600q2.400 1.300 4.800 0" />
      </>
    ),
  },
  dog: {
    label: "Dog",
    bg: "#d7e6b4",
    art: (
      <>
        <ellipse cx="24" cy="26.5" rx="12" ry="13" fill="#f3dbb1" />
        <ellipse cx="29.6" cy="24.6" rx="4.2" ry="4.8" fill="#d9a871" stroke="none" />
        <path d="M13.500 14.500C8 15 6.500 24 9.500 31c2 2.500 5.300 0 5.500-5s1-9-1.500-11.500Z" fill="#8d5b3c" />
        <path d="M34.500 14.500C40 15 41.500 24 38.500 31c-2 2.500-5.300 0-5.500-5s-1-9 1.500-11.500Z" fill="#8d5b3c" />
        {eyes(24.8, 18.6, 29.4)}
        <ellipse cx="24" cy="32" rx="5.6" ry="4.4" fill="#fff7e6" stroke="none" />
        <path d="M22.600 33.800h2.800v1.700a1.400 1.400 0 0 1-2.800 0Z" fill="#ee8f8a" strokeWidth="1" />
        <path d="M20.800 33.400q3.200 1.700 6.400 0" />
        <ellipse cx="24" cy="30.200" rx="2.300" ry="1.700" fill={INK} stroke="none" />
      </>
    ),
  },
  robot: {
    label: "Robot",
    bg: "#f2c69c",
    art: (
      <>
        <path d="M24 15V9.500" strokeWidth="1.6" />
        <circle cx="24" cy="8" r="2.4" fill="#ef6f5a" />
        <rect x="7.5" y="23" width="4" height="7" rx="1.5" fill="#9fb0c0" />
        <rect x="36.5" y="23" width="4" height="7" rx="1.5" fill="#9fb0c0" />
        <rect x="11" y="15" width="26" height="22" rx="6.5" fill="#e3eaf0" />
        <circle cx="18.5" cy="24.5" r="3.2" fill="#59cfc4" />
        <circle cx="29.5" cy="24.5" r="3.2" fill="#59cfc4" />
        <circle cx="19.5" cy="23.5" r="0.9" fill="#fffdf7" stroke="none" />
        <circle cx="30.5" cy="23.5" r="0.9" fill="#fffdf7" stroke="none" />
        <rect x="18" y="30.5" width="12" height="3.4" rx="1.7" fill="#fffdf7" strokeWidth="1.2" />
        <path d="M21 30.500v3.400M24 30.500v3.400M27 30.500v3.400" strokeWidth="0.9" />
      </>
    ),
  },
  ghost: {
    label: "Ghost",
    bg: "#c8c4f0",
    art: (
      <>
        <path d="M12 39.500v-15C12 17 17.400 12 24 12s12 5 12 12.500v15l-4-3-4 3-4-3-4 3-4-3Z" fill="#fffdf8" />
        <ellipse cx="19.5" cy="24.5" rx="1.8" ry="2.4" fill={INK} stroke="none" />
        <ellipse cx="28.5" cy="24.5" rx="1.8" ry="2.4" fill={INK} stroke="none" />
        <circle cx="15.8" cy="28.800" r="1.8" fill="#f5b8c4" stroke="none" />
        <circle cx="32.2" cy="28.800" r="1.8" fill="#f5b8c4" stroke="none" />
        <ellipse cx="24" cy="30.200" rx="1.9" ry="2.300" fill="#39393f" stroke="none" />
      </>
    ),
  },
};

export const avatarLabel = (id: AvatarId) => AVATARS[id].label;

export function Avatar({ id, className = "" }: { id: AvatarId; className?: string }) {
  const avatar = AVATARS[id];
  return (
    <svg className={`rec-avatar ${className}`} viewBox="0 0 48 48" aria-hidden="true" focusable="false">
      <rect width="48" height="48" fill={avatar.bg} />
      <g fill="none" stroke={INK} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        {avatar.art}
      </g>
    </svg>
  );
}
