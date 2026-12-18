import { ImageResponse } from "next/og";
import { siteConfig } from "@/content/site";
import { PROJECT_WORK_META } from "@/data/project-work-meta";
import { PROJECT_THEMES, ogFonts, ogPicture } from "@/lib/og/assets";

// A case study's link preview, drawn like its cover: the project's colour field, the name set large
// in its title colour, the pills, a plain sentence about it, and the poster frame of its hero clip
// running off the bottom edge. StreamMart's poster is the diagram the page shows, and says so.
export const alt = `The cover of a case study by ${siteConfig.name}: the project’s name, one sentence about it, and a still from the page.`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Drawn at build time, one per case study.
export function generateStaticParams() {
  return siteConfig.projects.map((project) => ({ slug: project.slug }));
}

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

function Fact({ label, value, title, ink }: { label: string; value: string; title: string; ink: string }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
      <div style={{ display: "flex", fontFamily: "Caveat", fontSize: 30, fontWeight: 600, lineHeight: 1, color: title }}>
        {label}
      </div>
      <div style={{ display: "flex", fontSize: 20, fontWeight: 500, color: ink }}>{value}</div>
    </div>
  );
}

export default async function Image({ params }: { params: { slug: string } }) {
  const { slug } = params;
  const project = siteConfig.projects.find((item) => item.slug === slug);
  const theme = PROJECT_THEMES[slug];
  const meta = PROJECT_WORK_META[slug];
  if (!project || !theme) return new Response("Not found", { status: 404 });

  const [fonts, poster] = await Promise.all([ogFonts(), ogPicture(slug)]);
  // The cover sizes the name from its length, so every name spans the sheet.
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

        <div style={{ display: "flex", flexDirection: "column", width: 470, marginTop: 34 }}>
          <div style={{ display: "flex", gap: 8 }}>
            <Pill ink={theme.ink} chip={theme.chip} dot={theme.dot}>
              {project.year}
            </Pill>
            <Pill ink={theme.ink} chip={theme.chip}>
              {project.category}
            </Pill>
          </div>

          <div style={{ display: "flex", marginTop: 24, fontSize: 27, fontWeight: 500, lineHeight: 1.3, letterSpacing: -0.3 }}>
            {meta?.lead ?? project.tagline}
          </div>

          {meta && (
            <div style={{ display: "flex", marginTop: 28 }}>
              <Fact label="built with" value={meta.builtWith} title={theme.title} ink={theme.ink} />
            </div>
          )}
        </div>

        {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text */}
        <img
          src={poster}
          width={620}
          height={388}
          style={{ position: "absolute", right: 60, bottom: -44, borderRadius: 18 }}
        />

        <div style={{ display: "flex", position: "absolute", left: 60, bottom: 38, fontSize: 19, color: theme.inkSoft }}>
          {`A case study by ${siteConfig.name}`}
        </div>
      </div>
    ),
    { ...size, fonts }
  );
}
