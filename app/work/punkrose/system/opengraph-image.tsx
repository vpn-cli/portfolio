import { ImageResponse } from "next/og";
import { siteConfig } from "@/content/site";
import { punkroseSystem } from "@/data/punkrose-system";
import { ogFonts } from "@/lib/og/assets";

// The link preview of the system page: the app's darkest tone, the name with "the system" taped on it,
// one sentence, and the receipt of one request, as on the page's own cover.
export const alt = `The cover of the system design of punkrose by ${siteConfig.name}: the name, the sentence "${punkroseSystem.lead}", and one request written down as a receipt that ends with the stamp HIT.`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// next/og doesn't read oklch(), so the colours are here in hex, each worked out from the token beside it.
const DEEP = {
  field: "#370c19", // --pt-field of [data-tone="deep"], components/design-study/design-study.css
  ink: "#ffe9f2", // --pt-ink
  inkSoft: "#ecc4d4", // --pt-ink-2
  title: "#ffb8d7", // --pt-title
  chip: "#581f2f", // --pt-chip
  tape: "#faacce", // --sy-tape, components/system-study/system-study.css
  tapeInk: "#490921", // --sy-tape-ink
  paper: "#faf5eb", // .sy-receipt-paper
  paperInk: "#251e15",
  paperSoft: "#5c5347",
  yes: "#036a34", // --sy-yes
};

export default async function Image() {
  const study = punkroseSystem;
  const fonts = await ogFonts();
  const titleSize = 150;

  return new ImageResponse(
    (
      <div
        style={{
          display: "flex",
          position: "relative",
          width: "100%",
          height: "100%",
          padding: "44px 60px",
          fontFamily: "Inter",
          color: DEEP.ink,
          backgroundColor: DEEP.field,
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", position: "relative", width: 640, height: "100%" }}>
          <div style={{ display: "flex", position: "relative" }}>
            <div
              style={{
                display: "flex",
                marginLeft: titleSize * -0.045,
                fontSize: titleSize,
                fontWeight: 700,
                lineHeight: 0.9,
                letterSpacing: titleSize * -0.058,
                color: DEEP.title,
              }}
            >
              {study.title}
            </div>
            <div
              style={{
                display: "flex",
                position: "absolute",
                left: 372,
                top: 104,
                padding: "4px 22px 8px",
                fontFamily: "Caveat",
                fontSize: 50,
                fontWeight: 600,
                lineHeight: 1,
                color: DEEP.tapeInk,
                backgroundColor: DEEP.tape,
                transform: "rotate(-5deg)",
              }}
            >
              {study.side}
            </div>
          </div>

          <div style={{ display: "flex", gap: 8, marginTop: 54 }}>
            {[study.year, "Made for fun", "System design"].map((word) => (
              <div
                key={word}
                style={{
                  display: "flex",
                  alignItems: "center",
                  height: 40,
                  padding: "0 17px",
                  borderRadius: 999,
                  fontSize: 18,
                  fontWeight: 500,
                  color: DEEP.ink,
                  backgroundColor: DEEP.chip,
                }}
              >
                {word}
              </div>
            ))}
          </div>

          <div style={{ display: "flex", marginTop: 26, fontSize: 34, fontWeight: 600, lineHeight: 1.22, letterSpacing: -0.7 }}>
            {study.lead}
          </div>

          <div style={{ display: "flex", position: "absolute", left: 0, bottom: -6, fontSize: 19, color: DEEP.inkSoft }}>
            {`A system design by ${siteConfig.name}`}
          </div>
        </div>

        {/* The receipt */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            position: "absolute",
            right: 64,
            top: 74,
            width: 400,
            padding: "30px 28px 34px",
            color: DEEP.paperInk,
            backgroundColor: DEEP.paper,
            transform: "rotate(2deg)",
            boxShadow: "0 30px 40px rgba(10, 2, 5, 0.55)",
          }}
        >
          <div style={{ display: "flex", fontFamily: "Caveat", fontSize: 30, fontWeight: 600, lineHeight: 1, color: DEEP.paperSoft }}>
            {study.receipt.title}
          </div>
          <div style={{ display: "flex", marginTop: 16, fontSize: 25, fontWeight: 700, letterSpacing: -0.3 }}>{study.receipt.line}</div>

          <div
            style={{
              display: "flex",
              flexDirection: "column",
              marginTop: 18,
              borderTop: `2px dashed ${DEEP.paperSoft}`,
              borderBottom: `2px dashed ${DEEP.paperSoft}`,
            }}
          >
            {study.receipt.rows.map((row, at) => (
              <div key={row.ask} style={{ display: "flex", alignItems: "center", height: 58, gap: 12, fontSize: 20 }}>
                <div style={{ display: "flex", color: DEEP.paperSoft }}>{at + 1}</div>
                <div style={{ display: "flex", flex: 1, fontWeight: 600 }}>{row.ask}</div>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  {row.answer.length < 8 ? row.answer : ""}
                  {row.stamp && (
                    <div
                      style={{
                        display: "flex",
                        padding: "2px 10px",
                        border: `3px solid ${DEEP.yes}`,
                        borderRadius: 8,
                        fontSize: 19,
                        fontWeight: 700,
                        letterSpacing: 1.4,
                        color: DEEP.yes,
                        transform: "rotate(-5deg)",
                      }}
                    >
                      {row.stamp}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div style={{ display: "flex", marginTop: 18, fontSize: 24, fontWeight: 700, lineHeight: 1.22, letterSpacing: -0.4 }}>
            {study.receipt.total}
          </div>
          <div style={{ display: "flex", marginTop: 10, fontSize: 17, lineHeight: 1.35, color: DEEP.paperSoft }}>{study.receipt.source}</div>
        </div>
      </div>
    ),
    { ...size, fonts }
  );
}
