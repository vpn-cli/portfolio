import type { CSSProperties, ReactNode } from "react";
import "./phone.css";

/** The colour a screen is mostly made of, as OKLCH chroma and hue (scripts/punkrose-pictures.mjs reads it from the picture). */
export type Tint = [chroma: number, hue: number];

/** Gives the phone the colour of the album on its screen: its shadow takes it, and so does the light behind it. */
export function phoneTint(tint?: Tint): CSSProperties | undefined {
  return tint ? ({ "--iph-c": tint[0], "--iph-h": tint[1] } as CSSProperties) : undefined;
}

interface PhoneBodyProps {
  /** The screen: a picture or a film that already has the clock, the camera and the home bar in it. */
  children: ReactNode;
  /** Width / height of the screen, where the content has no size of its own (a film). */
  ratio?: string;
}

// An iPhone around a whole phone screen. It stands inside an element with the class "iph", which gives
// it its width. Every measure follows that width, in the proportions of a 402 x 874 pt screen: the
// screen's corner is 62 pt, the black bezel 11 pt, the metal edge 4 pt. A crop of a screen and a
// before / after comparison get no phone: there it would only be noise.
export function PhoneBody({ children, ratio }: PhoneBodyProps) {
  return (
    <span className="iph-box">
      <span className="iph-keys" aria-hidden="true">
        <i />
        <i />
        <i />
        <i />
      </span>
      <span className="iph-body">
        <span className="iph-glass">
          <span className="iph-screen" style={ratio ? { aspectRatio: ratio } : undefined}>
            {children}
          </span>
        </span>
      </span>
    </span>
  );
}
