import { ImageResponse } from "next/og";
import { siteConfig } from "@/content/site";
import { WARM, ogFonts } from "@/lib/og/assets";

// The home page's link preview: the hero's "Hi, I’m Vipin." alone, with the pen mark under the name, on
// its paper. WhatsApp shows a square from the middle of the card, so the words are set to fill that
// square; wider previews show the same words with paper either side.
export const alt = `Hi, I’m ${siteConfig.firstName}.`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const TITLE = 212;

export default async function Image() {
  const fonts = await ogFonts();

  return new ImageResponse(
    (
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          width: "100%",
          height: "100%",
          fontFamily: "Inter",
          color: WARM.ink,
          backgroundColor: WARM.paper,
        }}
      >
        {/* Moved so the ink is centred: the pen mark hangs below the name and its strokes reach past it. */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            position: "relative",
            top: TITLE * -0.116,
            left: TITLE * 0.038,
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
      </div>
    ),
    { ...size, fonts }
  );
}
