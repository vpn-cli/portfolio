"use client";

// The mascot as a drawing: shown while the 3D scene loads, and where WebGL is missing.
export default function MascotPoster() {
  return (
    <svg
      viewBox="28 14 144 166"
      className="h-full w-full select-none"
      aria-hidden="true"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Ambient Contact Ground Shadow */}
      <ellipse
        cx="100"
        cy="166"
        rx="46"
        ry="11"
        className="fill-[rgba(120,113,108,0.22)] dark:fill-[rgba(0,0,0,0.6)]"
      />

      {/* Tiny Round Left Foot */}
      <ellipse
        cx="76"
        cy="156"
        rx="15"
        ry="9"
        className="fill-[#e8e5dc] stroke-[#ded9cf]"
        strokeWidth="1.2"
      />

      {/* Tiny Round Right Foot */}
      <ellipse
        cx="124"
        cy="156"
        rx="15"
        ry="9"
        className="fill-[#e8e5dc] stroke-[#ded9cf]"
        strokeWidth="1.2"
      />

      {/* Left Stub Arm */}
      <ellipse
        cx="45"
        cy="114"
        rx="11"
        ry="16"
        transform="rotate(18 45 114)"
        className="fill-[#eae6dd] stroke-[#dfdad0]"
        strokeWidth="1.2"
      />

      {/* Right Stub Arm */}
      <ellipse
        cx="155"
        cy="114"
        rx="11"
        ry="16"
        transform="rotate(-18 155 114)"
        className="fill-[#eae6dd] stroke-[#dfdad0]"
        strokeWidth="1.2"
      />

      {/* Antenna Stalk */}
      <rect
        x="98"
        y="32"
        width="4"
        height="20"
        rx="2"
        className="fill-[#c4beaf]"
      />

      {/* Antenna Glowing Ball */}
      <circle
        cx="100"
        cy="28"
        r="8"
        fill="#38bdf8"
        className="stroke-[#0284c7]"
        strokeWidth="1.2"
      />
      {/* Antenna Specular Dot */}
      <circle cx="98" cy="26" r="2.2" fill="#ffffff" opacity="0.85" />

      {/* Main Chubby Squashed Sphere Body */}
      <rect
        x="48"
        y="52"
        width="104"
        height="96"
        rx="46"
        className="fill-[url(#lightBodyGrad)] stroke-[#e2ded4]"
        strokeWidth="1.2"
      />

      {/* Visor Screen (Glossy Dark Display) */}
      <rect
        x="62"
        y="74"
        width="76"
        height="48"
        rx="18"
        fill="#0a0c10"
        className="stroke-[#222630]"
        strokeWidth="1.2"
      />

      {/* Cheek Blush Dots */}
      <ellipse cx="73" cy="107" rx="6" ry="3.5" fill="#fb7185" className="opacity-35 dark:opacity-45" />
      <ellipse cx="127" cy="107" rx="6" ry="3.5" fill="#fb7185" className="opacity-35 dark:opacity-45" />

      {/* Big Glowing Oval Eyes */}
      {/* Left Eye */}
      <ellipse cx="85" cy="95" rx="7" ry="11" fill="#38bdf8" />
      <circle cx="87" cy="91" r="2.5" fill="#ffffff" opacity="0.9" />

      {/* Right Eye */}
      <ellipse cx="115" cy="95" rx="7" ry="11" fill="#38bdf8" />
      <circle cx="117" cy="91" r="2.5" fill="#ffffff" opacity="0.9" />

      {/* Definitions for Gradients */}
      <defs>
        <linearGradient id="lightBodyGrad" x1="50" y1="52" x2="150" y2="148" gradientUnits="userSpaceOnUse">
          <stop stopColor="#ffffff" />
          <stop offset="1" stopColor="#ece7dc" />
        </linearGradient>
      </defs>
    </svg>
  );
}
