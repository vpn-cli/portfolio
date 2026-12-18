import { ImageResponse } from "next/og";
import { siteConfig } from "@/content/site";
import { WARM, ogFonts, ogPicture } from "@/lib/og/assets";

// The home page's link preview: the hero in the light theme, on its paper. The pills, the headline
// with the pen mark under the name, the line under it and the portrait card are the hero's own.
export const alt = `Hi, I’m ${siteConfig.firstName}. ${siteConfig.bio} Beside it, a portrait of ${siteConfig.name}.`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const TITLE = 156;

function Pill({ children, strong, dot }: { children: string; strong?: boolean; dot?: boolean }) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 10,
        height: 42,
        padding: "0 18px",
        borderRadius: 999,
        fontSize: 19,
        fontWeight: 500,
        color: strong ? WARM.paper : WARM.ink,
        backgroundColor: strong ? WARM.ink : "rgba(29, 23, 16, 0.075)",
      }}
    >
      {dot && <div style={{ width: 9, height: 9, borderRadius: 999, backgroundColor: WARM.signal }} />}
      {children}
    </div>
  );
}

export default async function Image() {
  const [fonts, portrait] = await Promise.all([ogFonts(), ogPicture("portrait")]);

  return new ImageResponse(
    (
      <div
        style={{
          display: "flex",
          width: "100%",
          height: "100%",
          padding: "56px 64px",
          fontFamily: "Inter",
          color: WARM.ink,
          backgroundColor: WARM.paper,
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", width: 700 }}>
          <div style={{ display: "flex", gap: 10 }}>
            <Pill strong>IIT Kharagpur</Pill>
            <Pill dot>Looking for SDE roles</Pill>
            <Pill>Graduating April 2027</Pill>
          </div>

          <div
            style={{
              display: "flex",
              flexDirection: "column",
              marginTop: 34,
              fontSize: TITLE,
              fontWeight: 400,
              lineHeight: 0.92,
              letterSpacing: TITLE * -0.062,
            }}
          >
            <div style={{ display: "flex" }}>Hi, I’m</div>
            <div style={{ display: "flex", position: "relative", color: WARM.amberWord }}>
              {`${siteConfig.firstName}.`}
              {/* RoleMark's pen mark: one unit is a hundredth of an em, the baseline is at y = 82. */}
              <svg
                width={TITLE * 2.54}
                height={TITLE * 1.1}
                viewBox="-6 0 254 110"
                style={{ position: "absolute", top: 0, left: TITLE * -0.06 }}
              >
                <g fill="none" stroke={WARM.amber} strokeWidth={4.6} strokeLinecap="round" strokeLinejoin="round">
                  <path d="M-4 98.5C38 92.5 96 91 150 92.5S222 95.5 236 93.5C241.5 92.7 242 97.8 233.5 98.8 186 104 118 102.5 58 106" />
                  <path d="M218 15 221.5 3" />
                  <path d="M227 20 239 8.5" />
                  <path d="M231.5 29.5 246 27.5" />
                </g>
              </svg>
            </div>
          </div>

          <div style={{ display: "flex", marginTop: 44, maxWidth: 590, fontSize: 27, lineHeight: 1.36 }}>
            {siteConfig.bio}
          </div>
        </div>

        <div style={{ display: "flex", position: "relative", marginLeft: "auto", marginTop: 8, width: 372, height: 465 }}>
          <div
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              width: 372,
              height: 465,
              borderRadius: 30,
              backgroundColor: WARM.amber,
              transform: "translate(-6px, 5px) rotate(-5deg)",
            }}
          />
          {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text */}
          <img
            src={portrait}
            width={372}
            height={465}
            style={{ borderRadius: 30, objectFit: "cover", transform: "rotate(2deg)" }}
          />
        </div>
      </div>
    ),
    { ...size, fonts }
  );
}
