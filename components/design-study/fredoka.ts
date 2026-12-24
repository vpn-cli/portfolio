import localFont from "next/font/local";

// Fredoka, the rounded letters of the app itself (SIL Open Font License). The large panels of the
// study are set in it, so they look like the app and not like the page around them.
export const fredoka = localFont({
  src: "./fonts/fredoka.woff2",
  weight: "300 700",
  display: "swap",
  variable: "--font-fredoka",
  fallback: ["ui-rounded", "system-ui", "sans-serif"],
});
