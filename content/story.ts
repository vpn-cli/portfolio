// The mascot's name: the last three letters of Vipin, and it stays pinned to the corner.
export const MASCOT = "Pin";

// What it says, page by page and section by section.
// Every fact in here comes from the résumé, the project READMEs or the page itself.

export interface StoryLine {
  text: string;
  // Said instead of `text` on touch screens.
  touch?: string;
}

export interface StoryChapter {
  id: string;
  // The section this chapter belongs to; it is told when the section reaches mid-screen.
  target: string;
  lines: StoryLine[];
  // Where the story goes on after the last chapter of a page.
  link?: { href: string; label: string };
}

// Short replies to being waved at, spun or patted. The pat count is added in front when it is known.
export const REPLIES = {
  wave: "Hi!",
  dance: "Yay!",
  dizzy: "Whoa. Everything is spinning.",
  pat: "Hehe. Thank you.",
} as const;

// The file name of a line's voice clip under public/voice. The site and scripts/story-voice/generate.mjs
// both use it, so a line whose words change simply has no clip until the voice is made again.
export function clipId(text: string): string {
  let hash = 0x811c9dc5;
  for (let index = 0; index < text.length; index++) {
    hash = Math.imul(hash ^ text.charCodeAt(index), 0x01000193);
  }
  return (hash >>> 0).toString(16).padStart(8, "0");
}

const section = (id: string) => `[data-story="${id}"]`;

const HOME: StoryChapter[] = [
  {
    id: "hello",
    target: section("home-hero"),
    lines: [
      { text: `Hi, I’m ${MASCOT}. That’s the last three letters of Vipin, and I’m pinned to this corner.` },
      { text: "I’ll tell you about Vipin, who studies chemical engineering, builds backends and once drew a frog wizard." },
    ],
  },
  {
    id: "trouble",
    target: section("home-work"),
    lines: [
      { text: "Every story needs some trouble. Vipin’s came in threes." },
      {
        text: "An AI that made things up, scores that couldn’t go missing, and a checkout that had to work with Kafka switched off.",
      },
    ],
  },
  {
    id: "proof",
    target: section("home-more"),
    lines: [
      { text: "You don’t have to take my word for it. The résumé is one page, and the green squares come straight from GitHub." },
    ],
  },
  {
    id: "door",
    target: section("contact"),
    lines: [{ text: "That was the short version. The long one starts at Vipin’s desk." }],
    link: { href: "/about", label: "Go to the desk" },
  },
];

const ABOUT: StoryChapter[] = [
  {
    id: "desk",
    target: section("about-desk"),
    lines: [
      {
        text: "You found the desk. Go on, move something, or click it for a closer look. I’ll wait.",
        touch: "You found the desk. Swipe through it, and tap anything for a closer look. I’ll wait.",
      },
      { text: "The photo is from a beach. Vipin drew everything else." },
    ],
  },
  {
    id: "now",
    target: section("about-now"),
    lines: [{ text: "This part changes while you’re away. The clock is real, so check it before you expect a quick reply." }],
  },
  {
    id: "twist",
    target: section("about-background"),
    lines: [{ text: "Plot twist: the degree is in chemical engineering." }],
  },
  {
    id: "workshop",
    target: section("about-workbench"),
    lines: [{ text: "These are small simulations of how the real projects behave. Press everything." }],
  },
  {
    id: "internships",
    target: section("about-experience"),
    lines: [
      { text: "Then came two internships." },
      { text: "At Clairvyn AI, a pile of database queries became two, and the wait was cut by about half." },
    ],
  },
  {
    id: "rules",
    target: section("about-principles"),
    lines: [{ text: "Every hero has a few rules. These are the ones Vipin builds by." }],
  },
  {
    id: "gallery",
    target: section("about-gallery"),
    lines: [{ text: "My favourite chapter. No servers, only pencils and pixels." }],
  },
  {
    id: "songs",
    target: section("about-songs"),
    lines: [{ text: "Your turn to add something. Pick a face and leave a song. I’d pick the robot." }],
  },
  {
    id: "today",
    target: section("contact"),
    lines: [{ text: "And that brings us to today. The next chapter might have you in it." }],
    link: { href: "/projects", label: "Read the projects" },
  },
];

const PROJECTS: StoryChapter[] = [
  {
    id: "three",
    target: "[aria-labelledby='work-title']",
    lines: [{ text: "Three projects, three kinds of trouble. Scroll, and I’ll tell you each one." }],
  },
  {
    id: "appforge",
    target: "#appforge",
    lines: [
      { text: "AppForge turns a sentence into a working screen. The catch is that AI makes things up." },
      { text: "So every piece is checked against strict rules before it gets drawn." },
    ],
  },
  {
    id: "sportz",
    target: "#sockets",
    lines: [
      { text: "Sportz is a live score feed. For the big test, two servers sent 625,000 updates to 5,000 connections." },
      { text: "Not one went missing." },
    ],
  },
  {
    id: "streammart",
    target: "#stream-mart",
    lines: [
      { text: "For StreamMart, Vipin switched Kafka off and sent 500 checkouts anyway." },
      { text: "When Kafka came back, all 500 orders were there. No duplicates." },
    ],
  },
  {
    id: "person",
    target: "[aria-labelledby='work-contact']",
    lines: [{ text: "Three troubles, three endings. Now meet the person behind them." }],
    link: { href: "/about", label: "Meet Vipin" },
  },
];

const CASE_STUDY_OPENINGS: Record<string, { opening: string; next: { href: string; label: string } }> = {
  appforge: {
    opening: "This is the long version of AppForge: how an AI that makes things up learned to follow rules.",
    next: { href: "/work/sockets", label: "Next story: Sportz" },
  },
  sockets: {
    opening: "This is the long version of Sportz: how two servers learned to act like one.",
    next: { href: "/work/stream-mart", label: "Next story: StreamMart" },
  },
  "stream-mart": {
    opening: "This is the long version of StreamMart: how a checkout keeps working when Kafka doesn’t.",
    next: { href: "/about", label: "Meet Vipin" },
  },
};

function caseStudy(slug: string): StoryChapter[] {
  const study = CASE_STUDY_OPENINGS[slug];
  if (!study) return [];
  return [
    { id: "opening", target: "#hook", lines: [{ text: study.opening }] },
    { id: "trouble", target: "#situation", lines: [{ text: "First, the trouble. This is what was going wrong." }] },
    { id: "plan", target: "#task", lines: [{ text: "And this is what Vipin set out to do about it." }] },
    {
      id: "machine",
      target: "#action",
      lines: [{ text: "Here’s the machine that came out of it. Pick a part to see what it does." }],
    },
    {
      id: "choices",
      target: "#decisions",
      lines: [{ text: "Every choice gives something up. These are the trade-offs." }],
    },
    { id: "bugs", target: "#bugs", lines: [{ text: "The scary chapter: four real bugs, and how each one was fixed." }] },
    {
      id: "ending",
      target: "#result",
      lines: [{ text: "And this is how it ended. Every result says where it was measured." }],
      link: study.next,
    },
  ];
}

// Every page with a story. scripts/story-voice/generate.mjs reads this to voice each line.
export const STORY_PAGES = [
  "/",
  "/about",
  "/projects",
  ...Object.keys(CASE_STUDY_OPENINGS).map((slug) => `/work/${slug}`),
];

export function storyFor(pathname: string): StoryChapter[] {
  if (pathname === "/") return HOME;
  if (pathname === "/about") return ABOUT;
  if (pathname === "/projects") return PROJECTS;
  if (pathname.startsWith("/work/")) return caseStudy(pathname.slice("/work/".length));
  return [];
}
