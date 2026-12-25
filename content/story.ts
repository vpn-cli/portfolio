// The mascot's name. She never explains it.
export const MASCOT = "Mochi";

// What she says, page by page and section by section. She is fond of Vipin and a little sarcastic about it.
// Every fact in here comes from the résumé, the project READMEs or the page itself; the jokes are hers.

export interface StoryLine {
  text: string;
  // Said instead of `text` on touch screens.
  touch?: string;
  // She blushes while saying it.
  blush?: boolean;
}

export interface StoryChapter {
  id: string;
  // The section this chapter belongs to; it is told when the section reaches mid-screen.
  target: string;
  lines: StoryLine[];
  // Where the story goes on after the last chapter of a page.
  link?: { href: string; label: string };
}

// Short replies to being waved at, to her name being typed, and to being spun.
export const REPLIES = {
  wave: "Oh, hi. Yes, I saw you.",
  dance: "You said my name. Dance break.",
  dizzy: "Whoa. Rude. Everything is spinning.",
} as const;

// What she says after giggling at a pat, in turn.
export const PAT_REPLIES = [
  "Okay, that was nice.",
  "I’ll allow it.",
  "Fine. One more.",
  "I wasn’t blushing. That’s screen glare.",
  "Don’t stop on my account.",
];

// Now and then, when she has been quiet for a while, she asks for a pat.
export const ASKS: StoryLine[] = [
  { text: "Hey. I accept pats. Just saying." },
  {
    text: "I’m not asking for a pat. I’m just standing very close to your cursor.",
    touch: "I’m not asking for a pat. I’m just standing very close to your thumb.",
    blush: true,
  },
  { text: "Hello? Small robot down here. Pats are welcome." },
  { text: "A pat would be nice. No reason.", blush: true },
];

// What she says when a typing test on the page ends, by how the result stands against Vipin's best
// (tierOf in components/typing/best.ts), in turn. No numbers, so one clip fits every score.
export const TYPING_REACTIONS: Record<"beat" | "tie" | "close" | "near" | "far", StoryLine[]> = {
  beat: [
    { text: "Look at you, faster than Vipin. I’m impressed, and a tiny bit offended on Vipin’s behalf." },
    { text: "You beat Vipin. Get your name on the board before a rematch is demanded." },
  ],
  tie: [
    { text: "Dead even with Vipin. I refuse to pick a side. Out loud." },
    { text: "Exactly Vipin’s best. Go again and settle it." },
  ],
  close: [
    { text: "Ooh, close. If I were Vipin, I’d start stretching." },
    { text: "Nearly. One more go and Vipin starts sweating." },
  ],
  near: [
    { text: "Respectable. Vipin isn’t worried yet. Yet." },
    { text: "Getting there. A few more goes and Vipin should start worrying." },
  ],
  far: [
    { text: "A warm-up. Everyone gets one. I won’t tell Vipin." },
    { text: "Shake out your hands and go again. I didn’t see that one." },
  ],
};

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
      { text: `Hi, I’m ${MASCOT}. I live in this corner and I tell the story. You’re welcome.` },
      {
        text: "It’s about Vipin from IIT Kharagpur, who builds backends and drew Clove from Valorant, because he loves Valorant. Of course he does.",
      },
    ],
  },
  {
    id: "trouble",
    target: section("home-work"),
    lines: [
      { text: "Every story needs some trouble. Vipin went and found four." },
      {
        text: "An AI that made things up, scores that couldn’t go missing, a checkout that had to work with Kafka switched off, and sounds that all had to share one key. Relaxing.",
      },
    ],
  },
  {
    id: "fun",
    target: section("home-fun"),
    lines: [
      { text: "And one with no trouble at all. Vipin built a music player for fun and decorated it by hand: paper, tape and 35 stickers." },
      { text: "He says it was only for fun. Then he wrote 142 browser tests for it. Sure." },
    ],
  },
  {
    id: "proof",
    target: section("home-more"),
    lines: [
      { text: "First up is Vipin’s music. Suggest the next song and I’ll pretend it was my idea." },
      {
        text: "Don’t take my word for the rest. I’m biased. The résumé is one page, and the contributions come straight from GitHub.",
        blush: true,
      },
    ],
  },
  {
    id: "typing",
    target: section("home-typing"),
    // The number is VIPIN_BEST_WPM (components/typing/best.ts); change both together.
    lines: [{ text: "Think you’re quick? Vipin’s best is 122 words a minute. Go on, try to beat it. I’ll be gentle about it." }],
  },
  {
    id: "door",
    target: section("contact"),
    lines: [{ text: "That was the short version. The long one starts at Vipin’s desk. I’m coming too." }],
    link: { href: "/about", label: "Go to the desk" },
  },
];

const ABOUT: StoryChapter[] = [
  {
    id: "desk",
    target: section("about-desk"),
    lines: [
      {
        text: "You found the desk. Go on, move something, or click it for a closer look. I won’t tell.",
        touch: "You found the desk. Swipe through it, and tap anything for a closer look. I won’t tell.",
      },
      { text: "The photo is from a beach. Vipin drew everything else. I supervised." },
    ],
  },
  {
    id: "now",
    target: section("about-now"),
    lines: [
      { text: "This part updates itself, unlike me. The clock is real, so check it before you expect a quick reply." },
    ],
  },
  {
    id: "background",
    target: section("about-background"),
    lines: [{ text: "Backend first, design on the side. I’d have picked the other order, but nobody asked me." }],
  },
  {
    id: "workshop",
    target: section("about-workbench"),
    lines: [{ text: "These are small simulations of how the real projects behave. Press everything. I always do." }],
  },
  {
    id: "internships",
    target: section("about-experience"),
    lines: [
      { text: "Then came two internships." },
      { text: "At Clairvyn AI, a pile of database queries became two, and the wait was cut by about half. Not bad." },
    ],
  },
  {
    id: "rules",
    target: section("about-principles"),
    lines: [{ text: "Every hero has a few rules. These are the ones Vipin builds by. I follow most of them." }],
  },
  {
    id: "gallery",
    target: section("about-gallery"),
    lines: [{ text: "My favourite chapter. No servers, only pencils and pixels. I’d hang these in my corner.", blush: true }],
  },
  {
    id: "songs",
    target: section("about-songs"),
    lines: [{ text: "Your turn. Pick a face and leave a song. I’d pick the robot, but I’m biased.", blush: true }],
  },
  {
    id: "today",
    target: section("contact"),
    lines: [{ text: "And that brings us to today. The next chapter might have you in it. No pressure." }],
    link: { href: "/projects", label: "Read the projects" },
  },
];

const PROJECTS: StoryChapter[] = [
  {
    id: "four",
    target: "[aria-labelledby='work-title']",
    lines: [{ text: "Four projects, four kinds of trouble. Scroll, and I’ll tell you each one. Try to keep up." }],
  },
  {
    id: "appforge",
    target: "#appforge",
    lines: [
      { text: "AppForge turns a sentence into a working screen. The catch is that AI makes things up. I would never." },
      { text: "So every piece is checked against strict rules before it gets drawn." },
    ],
  },
  {
    id: "sportz",
    target: "#sockets",
    lines: [
      { text: "Sportz is a live score feed. For the big test, two servers sent 625,000 updates to 5,000 connections." },
      { text: "Not one went missing. I counted. Fine, the test counted." },
    ],
  },
  {
    id: "streammart",
    target: "#stream-mart",
    lines: [
      { text: "For StreamMart, Vipin switched Kafka off and sent 500 checkouts anyway. On purpose." },
      { text: "When Kafka came back, all 500 orders were there. No duplicates. Show-off." },
    ],
  },
  {
    id: "woodnote",
    target: "#woodnote",
    lines: [
      { text: "woodnote is the sounds this site makes, packed up so any site can have them. 39 sounds, and not one audio file." },
      { text: "They all play in one key, so no two ever clash. I tried to sing along. We don’t talk about it.", blush: true },
    ],
  },
  {
    id: "punkrose",
    target: "#made-for-fun",
    lines: [
      { text: "This room is different. punkrose is a music player that looks handmade. Nobody asked for it. Vipin made it for fun." },
      { text: "Every song brings its own colours, from its album cover. I asked for a sticker of me. Still waiting.", blush: true },
    ],
  },
  {
    id: "person",
    target: "[aria-labelledby='work-contact']",
    lines: [{ text: "Four troubles, four endings. Now meet the person behind them. I’ll introduce you." }],
    link: { href: "/about", label: "Meet Vipin" },
  },
];

const CASE_STUDY_OPENINGS: Record<string, { opening: string; next: { href: string; label: string } }> = {
  appforge: {
    opening: "Get comfortable. This is the long version of AppForge: how an AI that makes things up learned to follow rules.",
    next: { href: "/work/sockets", label: "Next story: Sportz" },
  },
  sockets: {
    opening: "This is the long version of Sportz: how two servers learned to act like one. It took some convincing.",
    next: { href: "/work/stream-mart", label: "Next story: StreamMart" },
  },
  "stream-mart": {
    opening: "This is the long version of StreamMart: how a checkout keeps working when Kafka doesn’t. Yes, that’s allowed.",
    next: { href: "/work/woodnote", label: "Next story: woodnote" },
  },
  woodnote: {
    opening: "This is the long version of woodnote: how the sounds on this site moved out and got a place of their own on npm. They grow up so fast.",
    next: { href: "/about", label: "Meet Vipin" },
  },
};

function caseStudy(slug: string): StoryChapter[] {
  const study = CASE_STUDY_OPENINGS[slug];
  if (!study) return [];
  return [
    { id: "opening", target: "#hook", lines: [{ text: study.opening }] },
    { id: "trouble", target: "#situation", lines: [{ text: "First, the trouble. This is what was going wrong. It gets better." }] },
    { id: "plan", target: "#task", lines: [{ text: "And this is what Vipin set out to do about it." }] },
    {
      id: "machine",
      target: "#action",
      lines: [{ text: "Here’s the machine that came out of it. Pick a part to see what it does. Any part. I’m not picky." }],
    },
    {
      id: "choices",
      target: "#decisions",
      lines: [{ text: "Every choice gives something up. These are the trade-offs. Nobody gets everything, not even me." }],
    },
    {
      id: "bugs",
      target: "#bugs",
      lines: [{ text: "The scary chapter: four real bugs, and how each one was fixed. I hid behind my bubble." }],
    },
    {
      id: "ending",
      target: "#result",
      lines: [{ text: "And this is how it ended. Every result says where it was measured. I insisted." }],
      link: study.next,
    },
  ];
}

// punkrose is a design study, so its chapters follow its own page (data/punkrose.ts) and not the
// engineering casebook. The numbers are the page's own: change both together.
const PUNKROSE: StoryChapter[] = [
  {
    id: "opening",
    target: "#hook",
    lines: [{ text: "This one is different. Nothing is on fire. punkrose is a music player that Vipin built for fun, and this is how it got its look." }],
  },
  {
    id: "idea",
    target: "#idea",
    lines: [{ text: "The whole idea fits in one line: a Spotify player that looks decorated by hand. The rest of the page is how." }],
  },
  {
    id: "start",
    target: "#start",
    lines: [{ text: "This is the first screen a visitor gets. The button opens the real thing. Go on, I’ll wait here." }],
  },
  {
    id: "trouble",
    target: "#situation",
    lines: [{ text: "First, the trouble. On day one it worked, and it looked like a small computer screen. Drag the line and see for yourself." }],
  },
  {
    id: "plan",
    target: "#task",
    lines: [{ text: "And this is what Vipin set out to do about it: three goals, and every screen checked against them." }],
  },
  {
    id: "colour",
    target: "#colour",
    lines: [{ text: "Now the clever part. The app has no colours of its own. Each song brings them, from its album cover." }],
  },
  {
    id: "albums",
    target: "#albums",
    lines: [{ text: "The same screen with six songs, in six sets of colours. Nobody picked them. The covers did." }],
  },
  {
    id: "materials",
    target: "#materials",
    lines: [{ text: "Paper, tape, stickers and one record. That’s the whole kit. I counted twice." }],
  },
  {
    id: "player",
    target: "#player",
    lines: [{ text: "The player is laid out for one hand: what you look at is at the top, what you press is at the bottom." }],
  },
  {
    id: "choices",
    target: "#choices",
    lines: [{ text: "He drew the options on real screens before he built one. The ones that lost are here too. Brave." }],
  },
  {
    id: "gestures",
    target: "#gestures",
    lines: [{ text: "Three moves for a thumb: hold, slide and swipe. Each one also works with a plain tap. I don’t have thumbs, so thank you." }],
  },
  {
    id: "states",
    target: "#states",
    lines: [{ text: "Two screens that you see only for a moment: the loading and the first one. They got the same care as the rest." }],
  },
  {
    id: "computer",
    target: "#computer",
    lines: [{ text: "Now the big screen. The first day is on one side of the line and today is on the other. Drag it. I won’t tell anyone about day one." }],
  },
  {
    id: "desktop",
    target: "#desktop",
    lines: [{ text: "On a computer the player never leaves. It has a column of its own. Press an album and the whole window changes colour." }],
  },
  {
    id: "stickers",
    target: "#stickers",
    lines: [{ text: "45 stickers were cut from one sheet, and 35 got a job. The other ten are still waiting. I know the feeling.", blush: true }],
  },
  {
    id: "seasons",
    target: "#seasons",
    lines: [{ text: "At Christmas it snows in here, and on New Year’s Eve a clock counts down. Nobody has to switch it on." }],
  },
  {
    id: "faults",
    target: "#faults",
    lines: [{ text: "The honest chapter: four things Vipin got wrong first, and the commit that fixed each one. I only laughed a little." }],
  },
  {
    id: "iphone",
    target: "#iphone",
    lines: [{ text: "Vipin doesn’t own an iPhone. So a Mac at GitHub ran a pretend one and took these pictures." }],
  },
  {
    id: "share",
    target: "#share",
    lines: [{ text: "A shared song gets a page of its own, in the colours of its cover. There are 30 here. Press one. I pressed them all." }],
  },
  {
    id: "system",
    target: "#system",
    lines: [{ text: "That was the front. Behind it, every list goes through one door, and the door asks seven questions. Press one." }],
  },
  {
    id: "ending",
    target: "#result",
    lines: [{ text: "And this is how it ended. Every number says where it was measured. I insisted." }],
    link: { href: "/about", label: "Meet Vipin" },
  },
];

// The second page of punkrose: the system behind the screens (data/punkrose-system.ts). The numbers
// are the page's own: change both together.
const PUNKROSE_SYSTEM: StoryChapter[] = [
  {
    id: "opening",
    target: "#hook",
    lines: [{ text: "This is the back of the same paper. No phones here. Only what happens after you press Play." }],
  },
  {
    id: "map",
    target: "#situation",
    lines: [{ text: "Six parts, and five journeys through them. Choose one and watch its path light up." }],
  },
  {
    id: "rules",
    target: "#task",
    lines: [{ text: "Three rules. My favourite is the third: never guess about a failure." }],
  },
  {
    id: "keys",
    target: "#keys",
    lines: [{ text: "The login. Four cookies, and the refresh token never reaches the page." }],
  },
  {
    id: "door",
    target: "#request",
    lines: [{ text: "One door, seven questions. Send a request through and see where it ends." }],
  },
  {
    id: "memory",
    target: "#cache",
    lines: [{ text: "How wrong may a list be, and for how long? Each kind of list got its own answer." }],
  },
  {
    id: "budget",
    target: "#limits",
    lines: [{ text: "30 requests in 30 seconds. Press the button and fill the window. I did. Twice.", blush: true }],
  },
  {
    id: "failures",
    target: "#failures",
    lines: [{ text: "Every failure has one answer, and Vipin chose it before the failure came." }],
  },
  {
    id: "ending",
    target: "#result",
    lines: [{ text: "11 of 12 answers came from memory. Measured by hand on one evening, and the page says so." }],
    link: { href: "/work/punkrose", label: "The design study" },
  },
];

// Every page with a story.
export const STORY_PAGES = [
  "/",
  "/about",
  "/projects",
  ...Object.keys(CASE_STUDY_OPENINGS).map((slug) => `/work/${slug}`),
  "/work/punkrose",
  "/work/punkrose/system",
];

export function storyFor(pathname: string): StoryChapter[] {
  if (pathname === "/") return HOME;
  if (pathname === "/about") return ABOUT;
  if (pathname === "/projects") return PROJECTS;
  if (pathname === "/work/punkrose") return PUNKROSE;
  if (pathname === "/work/punkrose/system") return PUNKROSE_SYSTEM;
  if (pathname.startsWith("/work/")) return caseStudy(pathname.slice("/work/".length));
  return [];
}

// Everything she can say aloud. scripts/story-voice/generate.mjs records a clip for each.
export function everyLine(): string[] {
  const lines = new Set<string>();
  const add = (line: StoryLine) => {
    lines.add(line.text);
    if (line.touch) lines.add(line.touch);
  };
  for (const page of STORY_PAGES) {
    for (const chapter of storyFor(page)) chapter.lines.forEach(add);
  }
  ASKS.forEach(add);
  for (const reactions of Object.values(TYPING_REACTIONS)) reactions.forEach(add);
  for (const reply of [...Object.values(REPLIES), ...PAT_REPLIES]) lines.add(reply);
  return [...lines];
}
