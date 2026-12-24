import type { CSSProperties } from "react";
import { PhoneBody } from "./Phone";
import { picture } from "./pictures";
import "./pie.css";

/** The six albums of the cover picture, clockwise from the first cut, as scripts/punkrose-pictures.mjs
 *  cuts them. `colour` is the strong colour of the album, read from the pixels of its player screen. */
export const PIE_ALBUMS = [
  { song: "Moon (And It Went Like)", colour: "#49afd6" },
  { song: "Be My Baby", colour: "#d48f66" },
  { song: "as the light fades", colour: "#0474d8" },
  { song: "Goodbye Yellow Brick Road", colour: "#dfb946" },
  { song: "What Once Was", colour: "#9b2463" },
  { song: "green to blue", colour: "#70bb85" },
] as const;

interface PieProps {
  alt: string;
  sizes: string;
  /** On a cover, where the picture is the first thing seen. */
  eager?: boolean;
  className?: string;
}

// One player, cut like a pie into six albums, on a pie of the same six colours. The phone's screen is one
// picture (the script cuts it). The six slices behind the phone are drawn here, from the middle of the
// record and at the same angles, so each cut runs on from the screen onto the page. The element takes its
// size from where it stands, and the phone follows that size: it shows from its top to just under the record.
export function Pie({ alt, sizes, eager, className }: PieProps) {
  const pic = picture("pie-player");
  if (!pic) return null;
  const slices = Object.fromEntries(PIE_ALBUMS.map((album, at) => [`--pie-${at + 1}`, album.colour])) as CSSProperties;

  return (
    <span className={className ? `pie ${className}` : "pie"} style={slices}>
      <span className="pie-box">
        <span className="pie-field" aria-hidden="true" />
        <span className="pie-phone iph">
          <PhoneBody>
            {/* eslint-disable-next-line @next/next/no-img-element -- the copies are made ahead by scripts/punkrose-pictures.mjs */}
            <img
              src={pic.src}
              srcSet={pic.srcSet}
              sizes={sizes}
              width={pic.width}
              height={pic.height}
              alt={alt}
              loading={eager ? "eager" : "lazy"}
              fetchPriority={eager ? "high" : undefined}
              decoding="async"
              draggable={false}
            />
          </PhoneBody>
        </span>
      </span>
    </span>
  );
}
