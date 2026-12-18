import { ImageResponse } from "next/og";
import { VIPIN_BEST_WPM } from "@/components/typing/best";
import { TYPING, ogFonts } from "@/lib/og/assets";
import { readResultPath } from "@/lib/typing-shared";

// The link preview of a shared typing result, drawn like the result screen: the field turns green
// when the score beats Vipin's, the number is set large, and the two lanes race on one scale.
export const alt = `A result from Vipin’s typing test, set against Vipin’s best of ${VIPIN_BEST_WPM} words a minute.`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// In handwriting, so it carries no digits (as on the result screen).
function note(wpm: number) {
  if (wpm > VIPIN_BEST_WPM) return "Faster than Vipin.";
  if (wpm === VIPIN_BEST_WPM) return "Neck and neck with Vipin.";
  return "Can you do better?";
}

function Lane({ label, value, share, fill }: { label: string; value: number; share: number; fill: string }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 22, fontSize: 25 }}>
      <div style={{ display: "flex", width: 112 }}>{label}</div>
      <div style={{ display: "flex", flex: 1, height: 18, borderRadius: 999, backgroundColor: TYPING.tone }}>
        <div style={{ display: "flex", width: `${share * 100}%`, height: "100%", borderRadius: 999, backgroundColor: fill }} />
      </div>
      <div style={{ display: "flex", justifyContent: "flex-end", width: 64, fontWeight: 500 }}>{value}</div>
    </div>
  );
}

export default async function Image({ params }: { params: { seconds: string; wpm: string } }) {
  const result = readResultPath(params.seconds, params.wpm);
  if (!result) return new Response("Not found", { status: 404 });
  const { seconds, wpm } = result;
  const fonts = await ogFonts();
  const scale = Math.max(VIPIN_BEST_WPM, wpm) * 1.08;

  return new ImageResponse(
    (
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          width: "100%",
          height: "100%",
          padding: "54px 64px 60px",
          fontFamily: "Inter",
          color: TYPING.ink,
          backgroundColor: wpm > VIPIN_BEST_WPM ? TYPING.beat : TYPING.field,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", fontSize: 30, letterSpacing: -0.9 }}>Vipin’s typing test</div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              height: 48,
              padding: "0 22px",
              borderRadius: 999,
              fontSize: 21,
              fontWeight: 500,
              color: TYPING.paper,
              backgroundColor: TYPING.ink,
            }}
          >
            {`${seconds} seconds`}
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", marginTop: 34 }}>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div
              style={{
                display: "flex",
                marginLeft: -12,
                fontSize: 280,
                fontWeight: 600,
                lineHeight: 0.8,
                letterSpacing: 280 * -0.07,
              }}
            >
              {String(wpm)}
            </div>
            <div style={{ display: "flex", marginTop: 26, fontSize: 32 }}>words a minute</div>
          </div>
          <div
            style={{
              display: "flex",
              maxWidth: 460,
              marginBottom: 6,
              fontFamily: "Caveat",
              fontSize: 74,
              fontWeight: 600,
              lineHeight: 1,
              textAlign: "right",
            }}
          >
            {note(wpm)}
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 14, marginTop: "auto" }}>
          <Lane label="Vipin" value={VIPIN_BEST_WPM} share={VIPIN_BEST_WPM / scale} fill={TYPING.ink} />
          <Lane label="This run" value={wpm} share={wpm / scale} fill={TYPING.paper} />
        </div>
      </div>
    ),
    { ...size, fonts }
  );
}
