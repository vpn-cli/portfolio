import { Shantell_Sans } from "next/font/google";

// The writing on the whiteboard: a marker hand, loaded only by the pages that show the board.
export const boardHand = Shantell_Sans({ subsets: ["latin"], variable: "--font-board", display: "swap" });
