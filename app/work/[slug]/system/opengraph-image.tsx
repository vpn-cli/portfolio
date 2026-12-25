import { ImageResponse } from "next/og";
import { siteConfig } from "@/content/site";
import { shownSystemPages, systemPage } from "@/data/systems";
import { HALVES } from "@/components/system-study/blocks/half-words";
import { PROJECT_THEMES, ogFonts } from "@/lib/og/assets";

// The link preview of a project's system page, drawn like the page's cover: the project's colour field,
// the name with "the system" taped on it, one sentence, and the two halves as the two ways in.
export const alt = `The cover of a system design by ${siteConfig.name}: the project’s name, one sentence about its system, and the two halves of the page, high level and low level.`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// One for each page that the build shows. punkrose has its own folder beside this one.
export function generateStaticParams() {
  return shownSystemPages().map((page) => ({ slug: page.slug }));
}

// next/og doesn't read oklch(), so the tape's colours are here in hex, each worked out from the token beside it.
const TAPE = {
  field: "#faacce", // --sy-tape, components/system-study/system-study.css
  ink: "#490921", // --sy-tape-ink
};

export default async function Image({ params }: { params: { slug: string } }) {
  const { slug } = params;
  const page = systemPage(slug);
  const theme = page && PROJECT_THEMES[page.theme ?? page.slug];
  if (!page || !theme) return new Response("Not found", { status: 404 });

  const project = siteConfig.projects.find((item) => item.slug === page.slug);
  const fonts = await ogFonts();
  // The name is sized from its length, so a long name stays in its column.
  const titleSize = Math.min(150, Math.floor(600 / (page.title.length * 0.56)));
  const leadSize = page.lead.length > 80 ? 27 : 34;
  const halves = [
    ...(page.high ? [{ word: HALVES.high.word, holds: page.high.holds ?? HALVES.high.holds }] : []),
    ...(page.low ? [{ word: HALVES.low.word, holds: page.low.holds ?? HALVES.low.holds }] : []),
  ];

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
          color: theme.ink,
          backgroundColor: theme.field,
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", position: "relative", width: 640, height: "100%" }}>
          <div style={{ display: "flex", position: "relative" }}>
            <div
              style={{
                display: "flex",
                marginLeft: titleSize * -0.045,
                fontSize: titleSize,
                fontWeight: 700,
                lineHeight: 0.9,
                letterSpacing: titleSize * -0.058,
                color: theme.title,
              }}
            >
              {page.title}
            </div>
            <div
              style={{
                display: "flex",
                position: "absolute",
                right: -56,
                bottom: -50,
                padding: "4px 22px 8px",
                fontFamily: "Caveat",
                fontSize: 50,
                fontWeight: 600,
                lineHeight: 1,
                color: TAPE.ink,
                backgroundColor: TAPE.field,
                transform: "rotate(-5deg)",
              }}
            >
              {page.side ?? "the system"}
            </div>
          </div>

          <div style={{ display: "flex", gap: 8, marginTop: 80 }}>
            {[...(project ? [project.year] : []), "System design"].map((word) => (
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
                  color: theme.ink,
                  backgroundColor: theme.chip,
                }}
              >
                {word}
              </div>
            ))}
          </div>

          <div style={{ display: "flex", marginTop: 26, fontSize: leadSize, fontWeight: 600, lineHeight: 1.24, letterSpacing: leadSize * -0.02 }}>
            {page.lead}
          </div>

          <div style={{ display: "flex", position: "absolute", left: 0, bottom: -6, fontSize: 19, color: theme.inkSoft }}>
            {`A system design by ${siteConfig.name}`}
          </div>
        </div>

        {/* The two ways in, as on the cover */}
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", gap: 18, position: "absolute", right: 60, top: 0, width: 400, height: "100%" }}>
          {halves.map((half) => (
            <div
              key={half.word}
              style={{
                display: "flex",
                flexDirection: "column",
                gap: 8,
                padding: "26px 30px 28px",
                borderRadius: 30,
                border: `2px solid ${theme.inkSoft}`,
                backgroundColor: theme.chip,
              }}
            >
              <div style={{ display: "flex", fontSize: 44, fontWeight: 700, lineHeight: 1, letterSpacing: -1.6, color: theme.ink }}>{half.word}</div>
              <div style={{ display: "flex", fontSize: 23, fontWeight: 500, lineHeight: 1.3, color: theme.inkSoft }}>{half.holds}</div>
            </div>
          ))}
        </div>
      </div>
    ),
    { ...size, fonts }
  );
}
