import { ImageResponse } from "next/og";
import { siteConfig } from "@/content/site";
import { funProject } from "@/content/fun";
import { PROJECT_THEMES, ogFonts, ogPicture } from "@/lib/og/assets";

// The link preview of the punkrose study, drawn like the previews of the four engineering studies:
// the project's colour field, the name set large, the pills, one sentence, and the cover picture running
// off the bottom edge: the player cut like a pie into six albums (scripts/og-images.mjs).
export const alt = `The cover of a design case study by ${siteConfig.name}: the name punkrose, one sentence about it, and the app's player on a phone, cut like a pie into six album colours.`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const SLUG = "punkrose";

function Pill({ children, ink, chip, dot }: { children: string; ink: string; chip: string; dot?: string }) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 10,
        height: 40,
        padding: "0 17px",
        borderRadius: 999,
        fontSize: 18,
        fontWeight: 500,
        color: ink,
        backgroundColor: chip,
      }}
    >
      {dot && <div style={{ width: 8, height: 8, borderRadius: 999, backgroundColor: dot }} />}
      {children}
    </div>
  );
}

export default async function Image() {
  const project = funProject(SLUG);
  const theme = PROJECT_THEMES[SLUG];
  if (!project || !theme) return new Response("Not found", { status: 404 });

  const [fonts, poster] = await Promise.all([ogFonts(), ogPicture(SLUG)]);
  const titleSize = Math.min(196, Math.floor(1080 / (project.title.length * 0.6)));

  return new ImageResponse(
    (
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          position: "relative",
          width: "100%",
          height: "100%",
          padding: "40px 60px",
          fontFamily: "Inter",
          color: theme.ink,
          backgroundColor: theme.field,
        }}
      >
        <div
          style={{
            display: "flex",
            marginLeft: titleSize * -0.045,
            fontSize: titleSize,
            fontWeight: 700,
            lineHeight: 0.88,
            letterSpacing: titleSize * -0.058,
            color: theme.title,
          }}
        >
          {project.title}
        </div>

        <div style={{ display: "flex", flexDirection: "column", width: 430, marginTop: 34 }}>
          <div style={{ display: "flex", gap: 8 }}>
            <Pill ink={theme.ink} chip={theme.chip} dot={theme.dot}>
              {project.year}
            </Pill>
            <Pill ink={theme.ink} chip={theme.chip}>
              Made for fun
            </Pill>
          </div>

          <div style={{ display: "flex", marginTop: 24, fontSize: 27, fontWeight: 500, lineHeight: 1.3, letterSpacing: -0.3 }}>
            {project.tagline}
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 4, marginTop: 28 }}>
            <div style={{ display: "flex", fontFamily: "Caveat", fontSize: 30, fontWeight: 600, lineHeight: 1, color: theme.title }}>
              role
            </div>
            <div style={{ display: "flex", fontSize: 20, fontWeight: 500, color: theme.ink }}>{project.role}</div>
          </div>
        </div>

        {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text */}
        <img
          src={poster}
          width={560}
          height={420}
          style={{ position: "absolute", right: 60, bottom: -34, borderRadius: 22 }}
        />

        <div style={{ display: "flex", position: "absolute", left: 60, bottom: 38, fontSize: 19, color: theme.inkSoft }}>
          {`A design case study by ${siteConfig.name}`}
        </div>
      </div>
    ),
    { ...size, fonts }
  );
}
