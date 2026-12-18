import { Caveat } from "next/font/google";

// The site's handwriting: the note beside a picture, and the margin notes in a case study.
// Its digits have no slashed zero, so numbers stay in the display face.
export const hand = Caveat({ subsets: ["latin"], variable: "--font-hand", display: "swap" });
