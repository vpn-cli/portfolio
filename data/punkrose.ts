// punkrose: a design case study. It has its own shape (DesignStudy), because the four engineering case
// studies (data/projects.ts) speak about backends, benchmarks and bugs, and this one speaks about screens.
//
// Where the facts come from:
//   · the app's repository, github.com/vpn-cli/spotify-wrapper, at commit 4c76004 (25 Dec 2026)
//   · its written study (STUDY.md beside the app's pictures), its DESIGN.md and its MOTION_PLAN.md
//   · docs/case-study-captures.md in this repo says which picture shows what, and which songs are invented
// Every number below has its source next to it on the page.

import { FUN_PROJECTS } from "@/content/fun";

const fun = FUN_PROJECTS.find((project) => project.slug === "punkrose")!;
const commit = (hash: string) => `${fun.repo}/commit/${hash}`;

/** One picture: its name in data/punkrose-pictures.json, and the words that go with it. */
export interface Shot {
  name: string;
  /** A few words, shown when the picture is opened large. */
  title: string;
  alt: string;
  /** One more sentence for the large view. */
  note?: string;
  /** "own": the app with my own playlists. "ownText": the same, and it shows lyrics or memory notes, which are
   *  sample text. "sample": invented or sample songs. "none": no songs in it. */
  data?: "own" | "ownText" | "sample" | "none";
}

export interface Film {
  /** Its name in data/punkrose-pictures.json under "films". */
  name: string;
  /** What the film shows, for a screen reader and for the still that stands in with reduced motion. */
  label: string;
  /** A few handwritten words under it. */
  note?: string;
}

/** The albums whose page colours the sheets of the study stand on (components/design-study/panels.css). */
export type AlbumName = "rose" | "blue" | "cream" | "green" | "night" | "yellow";

export interface StudyMetric {
  value: string;
  label: string;
  how: string;
}

export interface CompareTab {
  id: string;
  label: string;
  before: Shot;
  after: Shot;
  was: string[];
  now: string[];
}

export interface Fault {
  title: string;
  wrong: string;
  why: string;
  changed: string;
  commitHash: string;
  commitUrl: string;
  before?: Shot;
  after?: Shot;
}

/** A row of an idea and the pictures that were drawn for it. */
export interface Option {
  label: string;
  shot: Shot;
  chosen?: boolean;
}

export interface Gesture {
  id: string;
  /** The album that plays in its film: the stripe takes that album's page colour. */
  album: AlbumName;
  /** The few words under the film. */
  caption: string;
  title: string;
  text: string;
  facts: string[];
  film: Film;
  commitHash: string;
  commitUrl: string;
}

export type ActionBlock =
  | {
      kind: "materials";
      id: string;
      hand: string;
      heading: string;
      say: string;
      film?: Film;
      edge: { heading: string; text: string; pairs: { label: string; before: Shot; after: Shot }[]; source: string };
    }
  | {
      kind: "colour";
      id: string;
      hand: string;
      heading: string;
      say: string;
      film?: Film;
      mixes: { heading: string; text: string; chips: { name: string; hex: string; use: string }[]; source: string };
      stress: { text: string; shots: Shot[] };
    }
  | {
      kind: "choices";
      id: string;
      hand: string;
      heading: string;
      say: string;
      choices: {
        id: string;
        title: string;
        text: string;
        layout: "crops" | "phones" | "bars";
        options: Option[];
        after?: { text: string; shots: Shot[] };
        source: string;
      }[];
    }
  | { kind: "gestures"; id: string; hand: string; heading: string; say: string; gestures: Gesture[] }
  | {
      kind: "states";
      id: string;
      hand: string;
      heading: string;
      say: string;
      loading: { title: string; text: string; before: Shot; after: Shot; source: string };
      start: { title: string; text: string; before: Shot; after: Shot };
    }
  | {
      kind: "stickers";
      id: string;
      hand: string;
      heading: string;
      say: string;
      /** All 45 cut stickers by file name. The ones in "later" are not in the app yet. */
      all: string[];
      later: string[];
      wallNote: string;
      /** Where the 35 work, counted in the app's list of stickers. */
      where: string;
      change: { text: string; shot: Shot };
      source: string;
    }
  | {
      kind: "seasons";
      id: string;
      hand: string;
      heading: string;
      say: string;
      /** A day with a film shows the film in place of its picture, where the film exists. */
      /** Said over the row of days, which is longer than the page is wide. */
      rail: string;
      days: { when: string; label: string; shot: Shot; film?: Film }[];
      facts: string[];
      source: string;
    }
  | { kind: "faults"; id: string; hand: string; heading: string; say: string; faults: Fault[] };

export interface DesignStudy {
  slug: string;
  title: string;
  year: string;
  category: string;
  role: string;
  timeline: string;
  tagline: string;
  lead: string;
  stack: string[];
  links: { demo: string; repo: string; demoNote: string };
  metrics: StudyMetric[];
  /** The cover picture is drawn by components/design-study/Pie.tsx: one player, cut into six albums. */
  cover: { alt: string; caption: string };
  situation: {
    heading: string;
    summary: string;
    compare: { beforeLabel: string; afterLabel: string; tabs: CompareTab[]; footnote: string };
    notesTitle: string;
    notes: string[];
  };
  task: {
    heading: string;
    summary: string;
    goals: { title: string; target: string; detail: string }[];
  };
  /** What stands beside the letter A: the choices come after it, one sheet each. */
  actionIntro: { heading: string; summary: string };
  action: ActionBlock[];
  /** The large sheets in the app's own look. Each stands where its subject is. */
  panels: {
    /** The first view of the app after the cover: three screens, the middle one higher. */
    idea: { heading: string; shots: Shot[] };
    /** The first screen of the live demo. In the headline one word lies on a strip of tape, as in the app. */
    start: {
      heading: { before: string; taped: string; after: string };
      text: string;
      /** A handwritten line: this is the screen that a visitor of the demo sees. */
      note: string;
      phone: Shot;
      computer: Shot;
    };
    colour: {
      heading: string;
      text: string;
      /** A handwritten word under the three colours. */
      note: string;
      /** What plays in the film and from which second. The three colours are read from the film's own
       *  pixels: the page beside the record, the play button, and the darkest part of the words Now Playing. */
      albums: { from: number; name: string; page: string; colour: string; ink: string }[];
    };
    /** One design in six albums: a stripe for each, with the player and Home of that album. */
    six: {
      heading: string;
      text: string;
      note: string;
      stripes: { album: AlbumName; song: string; artist: string; player: Shot; home: Shot }[];
    };
    /** The player with notes around it. All measures are points of the 402 x 874 screen. */
    player: {
      heading: string;
      shot: Shot;
      caption: string;
      notes: {
        title: string;
        text: string;
        side: "left" | "right";
        /** Where the note's dot sits on the screen. */
        at: [x: number, y: number];
        /** The part of the screen the note is about, and how round its corners are. */
        box: [x: number, y: number, width: number, height: number];
        round: number;
      }[];
    };
    /** The four materials, each cut out of a real screen. They lie on the sheet without a box. */
    materials: { parts: { id: "record" | "paper" | "tape" | "stickers"; name: string; text: string; shot: Shot }[] };
    /** The computer version: its first screens against today, then the same window at five moments. */
    journey: {
      heading: string;
      /** A handwritten line under the picture: what to do with it. */
      hint: string;
      before: { date: string; text: string; shot: Shot };
      after: { date: string; text: string; shot: Shot };
      story: { heading: string; text: string };
      steps: {
        id: string;
        when: string;
        name: string;
        text: string;
        home: Shot;
        record: Shot;
        commitHash: string;
        commitUrl: string;
      }[];
      source: string;
    };
    /** One computer window, cut by two slanted lines into three albums. A press shows one album whole. */
    desk: {
      heading: string;
      text: string;
      /** A handwritten line beside the three album buttons. */
      hint: string;
      /** The whole cut picture in words, for a screen reader. */
      alt: string;
      cuts: { album: AlbumName; song: string; artist: string; shot: Shot }[];
    };
    /** Christmas and New Year: Home and the player on the album's rose, the fireworks on a strip of wine red. */
    seasons: {
      heading: { first: string; second: string };
      /** Home at Christmas: the film where it can play, the picture where not. */
      home: { shot: Shot; film: Film };
      player: Shot;
      midnight: Shot;
      /** Handwritten, where the three phones are a row to slide. */
      slide: string;
    };
    /** Snoopy's jobs: real parts of the app, each with a sticker at work. The cards lie on the sheet as they are. */
    snoopy: {
      heading: string;
      jobs: { id: "sleep" | "search" | "next" | "toast"; label: string; shot: Shot }[];
      /** The stickers that stand on the cover when the song changes: six at a time, and a button for six more. */
      greeters: { label: string; more: string; back: string; alt: string; sets: string[][] };
      /** Whose the characters are. Small, at the foot of the sheet. */
      credit: string;
    };
    /** The page behind a shared link, in a computer window and on a phone, with 30 songs to choose from
     *  (data/punkrose-share.json has their names and the colours of their pages). */
    share: {
      heading: string;
      text: string;
      /** The number of the song that is on the big page when the sheet opens. */
      first: string;
      /** The page's entrance, filmed for one song. It plays once, and only while that song is the first. */
      entrance: { song: string; computer: Film; phone: Film };
      /** Handwritten, under the big picture. */
      notes: string[];
      /** Handwritten, at the wall of 30 pages. */
      wall: string;
      /** What a chat shows for the link, in a message bubble. */
      card: { hand: string; shot: Shot; title: string; text: string; site: string };
      facts: { title: string; text: string; file: string }[];
      source: string;
      commitHash: string;
      commitUrl: string;
    };
    /** The system behind the screens, on the blue of an album: the seven questions of the door, three
     *  numbers and the small map. The questions, the map, the middle number and the words of the link
     *  come from the system study (data/punkrose-system.ts), so both pages say the same. */
    system: {
      heading: { first: string; second: string };
      card: {
        title: string;
        /** Handwritten, on the card. */
        hint: string;
        /** The number of the question that is open when the sheet opens. */
        first: number;
        /** One short answer for each question, in the order of the questions. */
        answers: { says: string; stamp?: boolean }[];
      };
      /** The big words on the right. The second value is the median of the system study. */
      numbers: { value: string; text: string }[];
      /** Small, after the system study's own source line. */
      source: string;
      /** Handwritten, under the small map. */
      map: string;
    };
  };
  /** The reading parts about the other screens, on paper: more of the computer, the iPhone simulator, the widget. */
  screens: {
    computer: { hand: string; heading: string; text: string; more: Shot[]; source: string };
    iphone: { hand: string; heading: string; text: string; shots: Shot[]; source: string };
    widget: { heading: string; text: string; shots: { label: string; shot: Shot }[]; source: string };
  };
  result: {
    heading: string;
    summary: string;
    outcomes: { metric: string; before: string; after: string; source: string }[];
    tests: string;
    learned: { title: string; text: string }[];
    next: string;
    tryIt: string[];
    wall: { caption: string; shots: Shot[] };
  };
  hello: { heading: string; text: string };
  /** Very small, alone in a corner, the last thing on the page. */
  footerLine: string;
}

const own = (name: string, title: string, alt: string, note?: string): Shot => ({ name, title, alt, note, data: "own" });
const sample = (name: string, title: string, alt: string, note?: string): Shot => ({
  name,
  title,
  alt,
  note,
  data: "sample",
});
const ownText = (name: string, title: string, alt: string, note?: string): Shot => ({
  name,
  title,
  alt,
  note,
  data: "ownText",
});
const plain = (name: string, title: string, alt: string, note?: string): Shot => ({ name, title, alt, note, data: "none" });

export const punkrose: DesignStudy = {
  slug: fun.slug,
  title: fun.title,
  year: fun.year,
  category: "Made for fun",
  role: fun.role,
  timeline: fun.timeline,
  tagline: fun.tagline,
  lead: fun.lead,
  stack: [
    "Next.js 16",
    "React 19",
    "TypeScript",
    "Tailwind CSS 4",
    "Motion",
    "Base UI",
    "Spotify Web Playback SDK",
    "Vitest",
    "Playwright",
  ],
  links: {
    demo: fun.demo,
    repo: fun.repo,
    demoNote:
      "Spotify limits a personal app to a few listeners. The page opens for everyone, but signing in works only for people I have added.",
  },
  metrics: [
    {
      value: "612",
      label: "small changes in twelve days",
      how: "git log, from the first commit (ce5ce4e, 14 Dec 2026) to 4c76004 on 25 Dec 2026.",
    },
    {
      value: "35",
      label: "stickers, each with a job",
      how: "45 drawings cut from one sheet. 35 work in the app: 27 in public/stickers/snoopy-v2 and 8 in snoopy-winter, at 4c76004.",
    },
    {
      value: "360 px",
      label: "the narrowest phone each screen must fit",
      how: "MOTION_PLAN.md names the widths 360, 390 and 412 px, and the browser tests in e2e/ set a 360 px screen.",
    },
  ],
  cover: {
    alt: "The player of punkrose on a phone, cut like a pie into six slices. Each slice is the same screen with another song playing: light blue, sand, deep blue, yellow, rose and green. The record in the middle is cut the same way, and the small face on it is whole. Behind the phone the same six colours run on to the edges of the picture.",
    caption:
      "One player, cut like a pie into six songs. The layout is the same in every slice. Only the colour changes, and the app takes it from the album cover. Clockwise from the top right:",
  },

  situation: {
    heading: "It worked on day one. On a phone it was a small computer screen.",
    summary:
      "The first version, from 14 Dec, played music and did nothing wrong. But the player's header held four crowded buttons, the queue was cut off inside the player, and every song row carried three or more small icons. Drag the line across the screen: the left side is that first day, the right side is ten days later, with the same invented songs.",
    compare: {
      beforeLabel: "14 Dec, the first day",
      afterLabel: "24 Dec",
      tabs: [
        {
          id: "player",
          label: "Player",
          before: sample(
            "first-player",
            "Player, 14 Dec",
            "The player on the first day: four buttons in the header, a small record over a row of bars, the play buttons, and a queue list that is cut off at the bottom of the screen."
          ),
          after: sample(
            "now-player",
            "Player, 24 Dec",
            "The player ten days later: two buttons in the header, a large record on a paper deck with a tonearm, the play buttons on a paper strip, and at the bottom a Lyrics button, a ticket with the next song, and Snoopy."
          ),
          was: [
            "Four buttons in the header, far from the thumb",
            "The queue starts inside the player and is cut off in the middle of a row",
            "The record is small, over a row of bars",
          ],
          now: [
            "Two buttons in the header",
            "Lyrics, the next song and Snoopy's menu sit under the thumb",
            "The queue has a page of its own, so the record could grow",
          ],
        },
        {
          id: "queue",
          label: "Queue",
          before: sample(
            "first-queue",
            "Queue, 14 Dec",
            "The queue on the first day: a card over a blurred page, with a search field, a Shuffle button and a Clear All button on three rows, and song rows that each have two small arrows, a play button and a cross."
          ),
          after: sample(
            "now-queue",
            "Queue, 24 Dec",
            "The queue ten days later: a page of its own with a paper switch between Up next and Recently played, the hint Hold a song to move it, and song rows with a cross and a plus."
          ),
          was: [
            "Search, Shuffle and Clear All take three rows before the first song",
            "Each song has two arrows, a play button and a cross",
            "It asks you to “drag items or use arrows to reorder”",
          ],
          now: [
            "One row of tools: Shuffle and Clear",
            "Two icons on each song",
            "It says “Hold a song to move it”, and that is all you need to know",
          ],
        },
        {
          id: "home",
          label: "Home",
          before: sample(
            "first-home",
            "Home, 14 Dec",
            "Home on the first day: a card with the current song, then playlists as boxes with square covers, plain headings, and the list of recent songs in one more box."
          ),
          after: sample(
            "now-home",
            "Home, 24 Dec",
            "Home ten days later: the same card with a paper edge, headings on strips of tape, playlist covers as round stickers with a white rim, and song rows with two icons."
          ),
          was: [
            "Playlists are boxes with square covers",
            "Headings are plain text",
            "Every part has the same flat outline",
          ],
          now: [
            "Covers are stickers with a white rim",
            "Headings sit on a strip of tape",
            "What you can press has a thicker lower edge",
          ],
        },
        {
          id: "playlist",
          label: "Playlist",
          before: sample(
            "first-playlist",
            "Playlist, 14 Dec",
            "A playlist on the first day: a white card with the cover, the word PLAYLIST, the name, and four buttons for play, shuffle, edit and delete. Each song row has four small icons."
          ),
          after: sample(
            "now-playlist",
            "Playlist, 24 Dec",
            "The same playlist ten days later: the cover as a tilted photo, the name, two round buttons for shuffle and play, and song rows with two icons."
          ),
          was: [
            "A white card with four buttons: play, shuffle, edit, delete",
            "Four small icons on each song",
            "One song and a half fit on the screen",
          ],
          now: [
            "The cover is a photo, a little tilted",
            "Two round buttons. Edit and delete moved behind the three dots",
            "Two icons on each song, and all three songs fit",
          ],
        },
      ],
      footnote:
        "The first-day pictures are real: I started the version of 14 Dec again from the project's history. The songs in these pictures are invented.",
    },
    notesTitle: "what I saw on day one",
    notes: [
      "Four buttons in the player's header. The thumb reaches none of them without a second hand.",
      "A queue inside the player, cut off in the middle of a row.",
      "To move a song: two arrows of 24 x 24 px, one place for each tap.",
      "A login that was a white card on a blurred page, like any other website.",
    ],
  },

  task: {
    heading: "Make it feel like a phone app that somebody decorated by hand",
    summary:
      "And keep the computer version equally good. Three goals came out of that sentence, and I checked every screen against them.",
    goals: [
      {
        title: "One job per screen",
        target: "Main controls near the thumb",
        detail:
          "The player shows one thing: the record, the song and what comes next. Lyrics moved from the header down to the thumb, and the queue got a page of its own.",
      },
      {
        title: "Decorated by hand",
        target: "One set of paper, tape and stickers",
        detail:
          "Every tile, button and field is cut from the same paper, with a fine ring and a thicker lower edge. Tape holds the headings, and each sticker has a job.",
      },
      {
        title: "The album owns the colour",
        target: "One colour, mixed with white or black",
        detail:
          "Paper, tape, hills, tulips, button and ring are mixes of one colour from the cover. A new cover never breaks the look.",
      },
    ],
  },

  actionIntro: {
    heading: "The choices, one sheet each",
    summary:
      "Each coloured sheet below is one choice about the look, on the page colour of an album I play. Between them, on paper, are the options that I drew and dropped, the states that nobody looks at, and the things that I got wrong first.",
  },

  panels: {
    idea: {
      heading: "A Spotify player that looks decorated by hand",
      shots: [
        own(
          "real-home",
          "Home",
          "Home on a phone: the current song What Once Was on a card with Hello Kitty, playlists as round stickers with a white rim, and the small player at the bottom."
        ),
        own(
          "real-player",
          "The player",
          "The player on a phone: a rose record on a paper deck held by tape, the song's name, a road that Snoopy rides along, and the play buttons."
        ),
        ownText(
          "real-memories",
          "Memories",
          "My memories on a phone: paper cards with a note, the album's photo, a date and a Snoopy sticker.",
          "The notes on the cards are sample text."
        ),
      ],
    },
    start: {
      heading: { before: "Put a", taped: "record", after: "on." },
      text: "The first screen is a full record with Kitty on its edge, these four words and one button. It shows the thing that you get, a record player, and does not explain it.",
      note: "this is what you see when you open the live demo",
      phone: plain(
        "real-login",
        "The first screen on a phone",
        "The first screen of punkrose on a phone: the words Put a record on, with the word record on a strip of striped tape. Under them a large rose record with Hello Kitty looking over its edge and a tonearm, and one button, Connect Spotify."
      ),
      computer: plain(
        "real-computer-login",
        "The first screen on a computer",
        "The same first screen in a computer window: the words and the Connect Spotify button on the left, and the rose record with Hello Kitty filling the right half."
      ),
    },
    colour: {
      heading: "The album owns the colour",
      text: "The app takes one colour from the cover. Paper, tape, hills and buttons are mixed from it.",
      note: "read from the film, frame by frame",
      // Frames 0, 23, 91 and 159 of the film (30 frames a second) are the first ones of each album.
      albums: [
        { from: 0, name: "rose", page: "#eedce6", colour: "#9a2462", ink: "#340a20" },
        { from: 0.76, name: "blue", page: "#daeef6", colour: "#49afd6", ink: "#093a47" },
        { from: 3.02, name: "yellow", page: "#f8f3e1", colour: "#deb945", ink: "#534617" },
        { from: 5.29, name: "sand", page: "#f0e9e3", colour: "#bc9874", ink: "#40301d" },
      ],
    },
    six: {
      heading: "One design, six album colours",
      text: "Nothing here was styled by hand. The same two screens took their colours from six covers in my own playlists.",
      note: "The app on 25 Dec 2026. The small line of lyrics over each title is sample text.",
      stripes: [
        {
          album: "rose",
          song: "What Once Was",
          artist: "Her's",
          player: own(
            "real-player",
            "What Once Was, Her's",
            "The player with a rose album: the page, the record's deck, the road and the play button are rose."
          ),
          home: own(
            "real-home",
            "Home, rose album",
            "Home while What Once Was plays: the page is rose, and the Playing button and the small play buttons on the covers are a deep rose."
          ),
        },
        {
          album: "cream",
          song: "Be My Baby",
          artist: "The Ronettes",
          player: own(
            "real-cream-player",
            "Be My Baby, The Ronettes",
            "The same player with a cream and brown album: the page is a warm cream and the play button is terracotta."
          ),
          home: own(
            "real-cream-home",
            "Home, cream album",
            "Home while Be My Baby plays: the page is a warm cream and the buttons are terracotta."
          ),
        },
        {
          album: "yellow",
          song: "Goodbye Yellow Brick Road",
          artist: "Elton John",
          player: own(
            "real-yellow-player",
            "Goodbye Yellow Brick Road, Elton John",
            "The same player with a yellow album: the page is pale yellow, the play button is mustard, and the long title takes two lines."
          ),
          home: own(
            "real-yellow-home",
            "Home, yellow album",
            "Home while Goodbye Yellow Brick Road plays: the page is pale yellow and the buttons are mustard."
          ),
        },
        {
          album: "green",
          song: "green to blue",
          artist: "daniel.mp3",
          player: own(
            "real-green-player",
            "green to blue, daniel.mp3",
            "The same player with a dark green album: the page is pale green and the play button is green."
          ),
          home: own(
            "real-green-home",
            "Home, green album",
            "Home while a song from a green album plays: the page, the buttons and the small player are green."
          ),
        },
        {
          album: "blue",
          song: "Moon (And It Went Like)",
          artist: "Kid Francescoli",
          player: own(
            "real-blue-player",
            "Moon (And It Went Like), Kid Francescoli",
            "The same player with a light blue album: everything on the screen is light blue, and the play button is a deeper blue."
          ),
          home: own(
            "real-blue-home",
            "Home, light blue album",
            "Home while Moon (And It Went Like) plays: the page is light blue and the buttons are a deeper blue."
          ),
        },
        {
          album: "night",
          song: "as the light fades",
          artist: "a vow",
          player: own(
            "real-night-player",
            "as the light fades, a vow",
            "The same player with a deep blue album: the page is pale blue and the play button is a strong blue."
          ),
          home: own(
            "real-night-home",
            "Home, deep blue album",
            "Home while a song from a deep blue album plays: the page is pale blue and the buttons are a strong blue."
          ),
        },
      ],
    },
    player: {
      heading: "Read it from top to thumb",
      shot: own(
        "real-blue-player",
        "The player, blue album",
        "The player on a phone while a song from a blue album plays. From top to bottom: two buttons in the header, a blue record on a paper deck, the line that is sung now, the song's name, a road with Snoopy on a scooter, the play buttons, and a row with Lyrics, the next song and Snoopy."
      ),
      caption: "The player on 25 Dec 2026, with a song from one of my own playlists. The line of lyrics is sample text.",
      // In the order of the screen, from the top down.
      notes: [
        {
          title: "Tap the record",
          text: "Side B holds your memory of this song.",
          side: "right",
          at: [356, 300],
          box: [13, 127, 376, 366],
          round: 24,
        },
        {
          title: "Live lyrics",
          text: "The line that is sung now, over the title.",
          side: "right",
          at: [238, 511],
          box: [9, 497, 206, 27],
          round: 9,
        },
        {
          title: "The road",
          text: "Snoopy rides to the moon as the song goes on.",
          side: "left",
          at: [14, 631],
          box: [9, 592, 384, 54],
          round: 12,
        },
        {
          title: "The play buttons",
          text: "They sit where the thumb rests.",
          side: "right",
          at: [388, 714],
          box: [11, 680, 380, 80],
          round: 40,
        },
        {
          title: "The last row",
          text: "Lyrics, the next song, and Snoopy’s menu.",
          side: "left",
          at: [14, 800],
          box: [11, 766, 380, 74],
          round: 32,
        },
      ],
    },
    materials: {
      parts: [
        {
          id: "record",
          name: "One record",
          text: "printed with the cover of the album",
          shot: own(
            "cut-record",
            "One record",
            "The record of the player, cut out of the screen: a paper deck held by a strip of tape, a record printed with the cover of Be My Baby, a small smiling face in the middle and a tonearm on its edge."
          ),
        },
        {
          id: "paper",
          name: "Paper",
          text: "a thicker lower edge says “press me”",
          shot: own(
            "cut-paper",
            "Paper",
            "The play buttons of the player: a strip of white paper with a thicker lower edge and a strip of tape, and a round terracotta pause button in its middle."
          ),
        },
        {
          id: "tape",
          name: "Tape",
          text: "it holds a heading",
          shot: own(
            "cut-tape",
            "Tape",
            "A heading from Home: the words Continue Listening on a strip of striped tape, beside a small Snoopy in a green dinosaur suit."
          ),
        },
        {
          id: "stickers",
          name: "Stickers",
          text: "covers and Snoopys with a white rim",
          shot: own(
            "cut-stickers",
            "Stickers",
            "Two playlist covers from Home, cut as round stickers with a white rim. Each has a round play button."
          ),
        },
      ],
    },
    journey: {
      heading: "The computer on day one and today",
      hint: "same song, same window: drag the line",
      before: {
        date: "14 December",
        text: "Flat boxes, line icons, square covers, and a bar chart behind the record.",
        shot: sample(
          "journey-day0",
          "Home on a computer, 14 Dec, 18:18",
          "Home on a computer in its first hour: a side bar under the name Spotify Web Player with thin line icons, a middle column of flat boxes with square covers, and a player column where a round cover stands before a row of bars."
        ),
      },
      after: {
        date: "25 December",
        text: "Paper edges, tape, stickers, and a record player with an arm.",
        shot: sample(
          "journey-today",
          "Home on a computer, 25 Dec",
          "The same window eleven days later: Snoopy and Hello Kitty stickers in the side bar, headings on striped tape, covers cut as round stickers, and a record player with an arm and a smiling label on a sheet of paper."
        ),
      },
      story: {
        heading: "The record, five times",
        text: "On its first evening the computer version was a plain pink web player, and it still carried Spotify's name. For seven days the phone came first, and I even had a rule that the computer version must not change. On 21 December I dropped that rule, and the computer got what the phone had learned in a week. The three columns are the ones from the first hour: menu, page, player. The material changed, not the plan of the page.",
      },
      steps: [
        {
          id: "day0",
          when: "14 Dec, 18:18",
          name: "the first screens",
          text: "Still called Spotify Studio. Thin line icons, flat boxes, a plain dot on the song bar, and bars behind a round cover. The three columns are already there.",
          home: sample(
            "journey-day0",
            "Home on a computer, 14 Dec, 18:18",
            "Home on a computer in its first hour: a side bar under the name Spotify Web Player with thin line icons, a middle column of flat boxes with square covers, and a player column where a round cover stands before a row of bars."
          ),
          record: sample(
            "record-day0",
            "The record, 14 Dec, 18:18",
            "The record box in the first hour: a flat round cover with a plain dot in its middle, and a row of bars behind it."
          ),
          commitHash: "cc55416",
          commitUrl: commit("cc55416"),
        },
        {
          id: "first",
          when: "14 Dec, 19:40",
          name: "the same evening",
          text: "It gets its name and its characters. Hello Kitty and Snoopy are in the menu, Snoopy rides along the song, and Memories is there. The boxes are still flat.",
          home: sample(
            "journey-first",
            "Home on a computer, 14 Dec, 19:40",
            "Home the same evening: the app is now called punkrose.fm, each line of the side bar has a small sticker, Snoopy stands beside the headings, and a small Snoopy on a scooter rides on the song bar. The boxes are still flat."
          ),
          record: sample(
            "record-first",
            "The record, 14 Dec, 19:40",
            "The record box the same evening: still a flat round cover before a row of bars, now with a small bookmark in its middle."
          ),
          commitHash: "848b10f",
          commitUrl: commit("848b10f"),
        },
        {
          id: "week",
          when: "21 Dec",
          name: "one week later",
          text: "What the phone learned in a week comes to the computer: a record player with an arm and a smiling label, titles on tape, and cards with a white rim.",
          home: sample(
            "journey-week",
            "Home on a computer, 21 Dec",
            "Home one week later: the headings lie on strips of striped tape, the playlist cards have a white rim and a round play button, and the player column has a record with grooves, a smiling label and a tonearm."
          ),
          record: sample(
            "record-week",
            "The record, 21 Dec",
            "The record box one week later: a record with grooves, a smiling label in its middle and a tonearm on its edge. The bars are still behind it."
          ),
          commitHash: "df57e87",
          commitUrl: commit("df57e87"),
        },
        {
          id: "round4",
          when: "23 Dec",
          name: "two days later",
          text: "Covers become stickers, and so does the open page in the menu. Many small boxes become one sheet of paper. The bars become a small sea of signs, and the line that is sung stands over the title.",
          home: sample(
            "journey-round4",
            "Home on a computer, 23 Dec",
            "Home on 23 Dec: the playlist covers are cut as round stickers, the open page in the side bar is a sticker with a thick lower edge, the recent songs are rows on one sheet of paper, and a line of the song stands over its title."
          ),
          record: sample(
            "record-round4",
            "The record, 23 Dec",
            "The record box on 23 Dec: the same record player, and where the bars were, small signs drift around the record."
          ),
          commitHash: "8c3fd03",
          commitUrl: commit("8c3fd03"),
        },
        {
          id: "today",
          when: "25 Dec",
          name: "today",
          text: "One paper edge on everything. Hills, tulips and a moon over the song bar. The playlists I follow are there, and the layout is the same with and without a song.",
          home: sample(
            "journey-today",
            "Home on a computer, 25 Dec",
            "The same window eleven days later: Snoopy and Hello Kitty stickers in the side bar, headings on striped tape, covers cut as round stickers, and a record player with an arm and a smiling label on a sheet of paper."
          ),
          record: sample(
            "record-today",
            "The record, 25 Dec",
            "The record box today: the record player lies on a sheet of paper with a white edge, held by a strip of tape at its top."
          ),
          commitHash: "e745e7f",
          commitUrl: commit("e745e7f"),
        },
      ],
      source:
        "All five windows are 1440 x 900 px. I started the old versions again from their commits on 25 Dec 2026 and gave them the same invented songs and covers, so only the design differs. Each change is checked at 1440, 1280 and 1024 px.",
    },
    desk: {
      heading: "On a computer, the player stays",
      text: "It has a column of its own, with the queue under it. This is one window, cut into three albums.",
      hint: "press an album: the whole window takes its colour",
      alt: "Home on a computer at 1440 x 900, cut by two slanted lines into three parts. Each part is the same screen while another album plays: rose on the left with the side bar, light blue in the middle with the playlists, and pale yellow on the right with the player and its record.",
      cuts: [
        {
          album: "rose",
          song: "What Once Was",
          artist: "Her's",
          shot: own(
            "real-computer-home",
            "Home on a computer",
            "Home on a computer at 1440 x 900: a side bar with the pages and a shelf of playlist stickers, a middle column with the current song and playlists, and a player column with the record, the song and the queue."
          ),
        },
        {
          album: "blue",
          song: "Moon (And It Went Like)",
          artist: "Kid Francescoli, Julia Minkin",
          shot: own(
            "real-computer-blue",
            "Home on a computer, blue album",
            "The same Home on a computer while a song from a light blue album plays: the whole screen is light blue."
          ),
        },
        {
          album: "yellow",
          song: "Goodbye Yellow Brick Road",
          artist: "Elton John",
          shot: own(
            "real-computer-yellow",
            "Home on a computer, yellow album",
            "The same Home on a computer while a song from a yellow album plays: the whole screen is pale yellow."
          ),
        },
      ],
    },
    seasons: {
      heading: { first: "Christmas and New Year", second: "come by themselves" },
      home: {
        shot: own(
          "real-xmas-home",
          "Home at Christmas",
          "Home at Christmas: a card with a string of lights, the words Merry Christmas, New Year in 7 days, a snowman Snoopy and a Snoopy on skates, and snowflakes over the page."
        ),
        film: {
          name: "film-christmas",
          label:
            "Home at Christmas on a phone: snow falls over the page, the string of lights glows, and Snoopy skates on the ice of the Merry Christmas card.",
        },
      },
      player: own(
        "real-xmas-player",
        "The player at Christmas",
        "The player at Christmas: snowflakes over the record, small fir trees on the road, and Snoopy on skates in place of the scooter."
      ),
      midnight: plain(
        "real-fireworks",
        "Midnight",
        "Midnight on 1 January: fireworks of small stars over the words Happy New Year 2027 in white and gold, and three Snoopys: one with pompoms, one dancing, and one with a party hat and a cake."
      ),
      slide: "Christmas, the player, midnight: slide the row",
    },
    snoopy: {
      heading: "35 stickers of Snoopy, each with a job",
      jobs: [
        {
          id: "sleep",
          label: "Says good night",
          shot: sample(
            "job-sleep",
            "The sleep timer",
            "The sleep timer: Snoopy in a nightcap sits beside the words Stop the music in, over buttons for 15, 30 and 45 minutes, 1 hour, and the end of this song."
          ),
        },
        {
          id: "search",
          label: "Frowns when a search fails",
          shot: sample(
            "job-search",
            "A search that failed",
            "A card of the search page: Snoopy stands with his hands on his hips and frowns, over the words Error searching. Please try again!"
          ),
        },
        {
          id: "next",
          label: "Sleeps when nothing is next",
          shot: sample(
            "job-next",
            "Nothing is next",
            "The small card for the next song when the queue is empty: Snoopy sleeps under a pink blanket beside the words Next, Nothing yet."
          ),
        },
        {
          id: "toast",
          label: "Dances when you save a song",
          shot: sample(
            "job-toast",
            "Added to a playlist",
            "A dark message: a small dancing Snoopy, the words Added to Late Night Vibes, and an Undo button."
          ),
        },
      ],
      greeters: {
        label: "Six of the 16 that greet a new song",
        more: "six more",
        back: "the first six",
        alt: "Six Snoopy stickers of the 16 that stand on the cover, one after the other, when the song changes.",
        sets: [
          ["guitar", "skateboard", "cookie", "pink-dino", "cat-suit", "sunflower"],
          ["headphones-pink-record", "happy-dance", "strawberries", "headphones-mauve-record", "banana", "pompoms"],
        ],
      },
      credit: "Snoopy © Peanuts Worldwide LLC · Hello Kitty © Sanrio · fan project, not for sale",
    },
    share: {
      heading: "Someone picked this song for you",
      text: "A press on Share makes a link. The page behind it needs no login. It shows a record, the song and two buttons: the song comes first, my app second.",
      first: "05",
      entrance: {
        song: "05",
        computer: {
          name: "share-film-pc-5",
          label:
            "The page of a shared song opens in a computer window: the record lands with a short turn, the arm comes down on it, and the words come up beside it.",
        },
        phone: {
          name: "share-film-phone-5",
          label: "The same page opens on a phone: the record lands, the arm comes down, and the words come up under it.",
        },
      },
      notes: ["Snoopy brings the letter", "the colours come from the cover", "the arm lifts when you point at Listen"],
      wall: "30 songs from my own playlists, 30 pages. I styled one.",
      card: {
        hand: "what a chat shows for the link",
        shot: own(
          "share-card",
          "The card of a shared song",
          "The card that a chat shows for the link of the song Home: a record with the cover on a rose ground, the word punkrose on a strip of tape, the title Home, the artist Edward Sharpe & The Magnetic Zeros, and Snoopy with a letter."
        ),
        title: "Home by Edward Sharpe & The Magnetic Zeros",
        text: "Someone picked this song for you on punkrose. Listen on Spotify.",
        site: "punkrose",
      },
      facts: [
        {
          title: "One song, one link",
          text: "The link is worked out from the song. Whoever shares it, and however often, the address stays the same.",
          file: "src/app/api/share/shareId.ts",
        },
        {
          title: "A late link is worth less",
          text: "The app asks for the link when a menu with Share opens. If it is still not there 1.5 seconds after the tap, the Spotify link goes out, because a phone opens its share sheet only shortly after a tap.",
          file: "src/lib/shareSong.ts",
        },
        {
          title: "Nobody writes on the card",
          text: "The app sends only which song it is. The title, the artist and the cover come from Spotify, so nobody can put own words or an own picture on a card of this site.",
          file: "src/app/api/share/route.ts",
        },
      ],
      source:
        "The 30 pages, the two films and the card were taken on 25 Dec 2026 from the app at commit 4c76004 in its test mode, with songs of my own playlists. The app drew every page and chose every colour itself. The phone is a browser in the shape of an iPhone 17 Pro.",
      commitHash: "5a13469",
      commitUrl: commit("5a13469"),
    },
    system: {
      heading: { first: "Spotify sets the limits.", second: "The app still has to feel quick." },
      card: {
        title: "Every list goes through one door",
        hint: "press a question",
        first: 3,
        answers: [
          { says: "yes" },
          { says: "no" },
          { says: "HIT", stamp: true },
          { says: "share it" },
          { says: "30 in 30 s" },
          { says: "10 s at most" },
          { says: "for later" },
        ],
      },
      numbers: [
        { value: "11 of 12", text: "answers came from the cache when I started the app a second time." },
        { value: "", text: "for a typical answer: first start, second start. Measured by hand on 25 December 2026." },
        { value: "No password here", text: "Sign-in happens at Spotify, with PKCE. The page's code cannot read the 30-day key." },
      ],
      source:
        "The two times are the median of 12 reads on each start, on the same evening. One evening, not monitoring. The limits and the sign-in are in the app's code at commit 4c76004.",
      map: "the six parts, on one board",
    },
  },

  action: [
    {
      kind: "materials",
      id: "materials",
      hand: "the materials",
      heading: "Four materials, and nothing else",
      say: "Every screen is made of these four, so a new screen does not need a new idea.",
      film: {
        name: "film-record",
        label:
          "The player on a phone. A finger taps the record and it turns over: side B has a white label with a memory of this song.",
        note: "a tap turns the record to side B",
      },
      edge: {
        heading: "One edge for everything",
        text: "The row for the iPhone widget had a fine ring and a thicker lower edge. The tiles next to it had a flat line, and the close buttons came in several sizes. I made one set of paper styles for tiles, buttons, fields and windows, and one close button: 44 px for a finger, 36 px for a mouse. The thicker lower edge says “you can press this”. When it is on everything that you can press, people learn it once.",
        pairs: [
          {
            label: "the menu",
            before: sample(
              "edge-menu-before",
              "The menu, before",
              "The menu before: the four tiles and the rows under them have a flat, thin line around them."
            ),
            after: sample(
              "edge-menu-after",
              "The menu, after",
              "The menu after: the four tiles and the rows under them have a fine ring and a thicker lower edge."
            ),
          },
          {
            label: "the queue",
            before: sample(
              "edge-queue-before",
              "The queue, before",
              "The top of the queue before: the switch, the two round buttons and the card of the current song have flat lines."
            ),
            after: sample(
              "edge-queue-after",
              "The queue, after",
              "The top of the queue after: the switch, the two round buttons and the card of the current song have the paper edge."
            ),
          },
          {
            label: "the sleep timer",
            before: sample(
              "edge-timer-before",
              "The sleep timer, before",
              "The sleep timer before: five buttons with a flat, thin line, and a small close button."
            ),
            after: sample(
              "edge-timer-after",
              "The sleep timer, after",
              "The sleep timer after: five paper buttons with a thicker lower edge, and a larger close button."
            ),
          },
        ],
        source:
          "24 comparison pictures of the browser tests were replaced with the new look (commit fa6dc8c). The pictures show sample songs.",
      },
    },
    {
      kind: "colour",
      id: "colour",
      hand: "the colour",
      heading: "The album owns the colour",
      say: "Every cover has other colours, so the app has none of its own. When a song starts, one colour is taken from its cover. The page, the paper, the tape, the hills, the tulips, the button and the ring are all mixes of that one colour with white or with black.",
      film: {
        name: "film-colour",
        label:
          "The player on a phone. Next song is pressed three times. Each time the cover slides out, Snoopy pops up behind it, and the whole player takes the colours of the new album: rose, blue, yellow, sand.",
        note: "next song, three times",
      },
      mixes: {
        heading: "One colour becomes a whole palette",
        text: "No part of the app has a fixed colour value, only names like “ink” and “paper” that are worked out again for each song. These are the values for the rose that the app starts with. The ink reaches a contrast of 13.3 to 1 on the page, and white text on the colour reaches 5.87 to 1.",
        chips: [
          { name: "The colour", hex: "#C2185B", use: "the play button, the open tab, the progress" },
          { name: "Ink", hex: "#4E0A24", use: "the colour with 40% black: text and icons" },
          { name: "Soft ink", hex: "#8A596C", use: "second lines of text" },
          { name: "Ring", hex: "#EAAEC6", use: "the colour with 35% white: the fine ring on cards, rows and buttons" },
          { name: "Light", hex: "#F6DCE6", use: "soft fills and chips" },
          { name: "Page", hex: "#FAEDF2", use: "the page behind everything" },
          { name: "Paper", hex: "#FDF6F8", use: "raised surfaces: tiles and sheets" },
        ],
        source: "DESIGN.md of the app: the default palette for the base colour #C2185B.",
      },
      stress: {
        text: "The test with the longest title: teal, yellow and ink. A long title gets two lines and then three dots, and nothing overlaps. Tests check the contrast of the text on several palettes.",
        shots: [
          sample(
            "colour-teal",
            "Teal, longest title",
            "The lower half of the player with a teal album and a song title that fills two lines and ends in three dots."
          ),
          sample(
            "colour-yellow",
            "Yellow, longest title",
            "The same part of the player with a yellow album. The text is dark brown and stays readable."
          ),
          sample(
            "colour-ink",
            "Ink, longest title",
            "The same part of the player with a dark blue album. The paper is pale blue and the text is dark."
          ),
        ],
      },
    },
    {
      kind: "choices",
      id: "choices",
      hand: "the choices",
      heading: "I drew the options on real screens before I built one",
      say: "Two or three looks, side by side with today's, on the smallest and the largest phone. A picture on a real screen is quicker to judge than a description, and the look that loses costs nothing.",
      choices: [
        {
          id: "under",
          title: "The empty space under the player",
          text: "On a 360 x 740 phone, the space between the Lyrics button and Snoopy was empty: 184 x 56 px, in the easiest place for the thumb. Three ideas: a paper ticket with the next song, one long strip, and the words that are sung now. I chose the ticket. The next song is always in view, and one tap opens the queue.",
          layout: "crops",
          options: [
            {
              label: "before",
              shot: sample(
                "under-before",
                "Under the player, before",
                "The lower part of the player before: a small Lyrics button on the left, Snoopy on the right, and an empty space between them."
              ),
            },
            {
              label: "a ticket",
              chosen: true,
              shot: sample(
                "under-ticket",
                "Idea 1: a ticket",
                "Idea 1: between Lyrics and Snoopy sits a paper ticket with a small cover and the words Next, Lake Day."
              ),
            },
            {
              label: "one strip",
              shot: sample(
                "under-strip",
                "Idea 2: one strip",
                "Idea 2: Lyrics, the next song and Snoopy share one long strip of paper."
              ),
            },
            {
              label: "the words",
              shot: sample(
                "under-words",
                "Idea 3: the words",
                "Idea 3: the space shows the line that is sung now and the line after it."
              ),
            },
          ],
          after: {
            text: "Built, on three phone sizes. With the ticket came a road above the progress bar: Snoopy rides to the moon as the song goes on. On a short phone the clouds and the moon go away first.",
            shots: [
              sample(
                "built-short",
                "Built, 360 x 640",
                "The finished player on a short phone of 360 x 640: the record is smaller, the road has no clouds, and everything fits."
              ),
              sample(
                "built-mid",
                "Built, 360 x 740",
                "The finished player on a phone of 360 x 740: record, song, road, buttons, and the row with Lyrics, the ticket and Snoopy."
              ),
              sample(
                "built-tall",
                "Built, 412 x 892",
                "The finished player on a tall phone of 412 x 892: the same parts with more air, and clouds and a moon over the road."
              ),
            ],
          },
          source: "Drawn and built on 360 x 640, 360 x 740 and 412 x 892. The songs are invented.",
        },
        {
          id: "menu",
          title: "Three looks for the menu",
          text: "In the menu, my playlists were a list of flat boxes that did not match the tiles above them. Three looks: a card with rows, a shelf of stickers, and a round button with a list. I chose the shelf. The same shelf then went into the computer's side bar.",
          layout: "phones",
          options: [
            {
              label: "before",
              shot: sample(
                "look-before",
                "The menu, before",
                "The menu before: four tiles, then the playlists as a list of boxes, and a wide Logout button."
              ),
            },
            {
              label: "rows",
              shot: sample(
                "look-a",
                "Look A: a card with rows",
                "Look A: the playlists as rows with a small cover and an arrow, and a New button beside the heading."
              ),
            },
            {
              label: "a shelf",
              chosen: true,
              shot: sample(
                "look-b",
                "Look B: a shelf of stickers",
                "Look B: the playlists as a shelf of sticker covers that scrolls sideways, with a round New playlist button first."
              ),
            },
            {
              label: "a list",
              shot: sample(
                "look-c",
                "Look C: a round button with a list",
                "Look C: a round plus button with the words New playlist, then the playlists as a list in one card."
              ),
            },
          ],
          source: "The looks lived in a throwaway copy. No code of the app changed until one was chosen. The pictures show sample songs.",
        },
        {
          id: "bar",
          title: "Two ideas for the bottom bar",
          text: "The bottom bar had the same pink as the page, its icons were drawn at 85% strength, and its labels were 11 px. The buttons were overshadowed. Idea A: a strip of white paper, with a tinted sticker for the open page. Idea B: the full album colour. B was stronger, but it competed with the play button. I built A, with icons of 30 px at full strength and labels of 12 to 13 px. Every label still fits on a 360 px phone.",
          layout: "bars",
          options: [
            {
              label: "before",
              shot: sample(
                "bar-before",
                "The bottom bar, before",
                "The bottom bar before: five pale buttons on a pink strip. Home is marked with a slightly darker pink."
              ),
            },
            {
              label: "A: a tinted sticker",
              chosen: true,
              shot: sample(
                "bar-a",
                "Idea A: a tinted sticker",
                "Idea A: the bar is white paper, the icons are stronger, and Home sits on a pale pink sticker with a thicker lower edge."
              ),
            },
            {
              label: "B: the full colour",
              shot: sample(
                "bar-b",
                "Idea B: the full colour",
                "Idea B: the same white bar, with Home on a sticker in the full rose colour and white text."
              ),
            },
          ],
          source: "Commit 95fb135.",
        },
      ],
    },
    {
      kind: "gestures",
      id: "gestures",
      hand: "the gestures",
      heading: "Three moves a thumb tries first",
      say: "Hold and slide, swipe down, hold and move. Each one has a plain tap beside it, because a hidden gesture must never be the only way.",
      gestures: [
        {
          id: "snoopy",
          album: "yellow",
          caption: "Hold Snoopy, slide to Queue",
          title: "Snoopy is a menu",
          text: "The queue and the list of recent songs were in three places, and the player's header was full. Now there is one place in the corner. Hold Snoopy, slide to Queue or Recent, and let go. The choice under the thumb grows and takes the album's colour.",
          facts: [
            "It opens after a hold of 280 ms",
            "It works out the direction of the thumb, so nobody has to hit a small circle",
            "A simple tap works too",
          ],
          film: {
            name: "film-snoopy-yellow",
            label:
              "The player on a phone. A thumb holds Snoopy in the corner, two round buttons come out, the thumb slides to Queue and lets go.",
          },
          commitHash: "93fbba2",
          commitUrl: commit("93fbba2"),
        },
        {
          id: "swipe",
          album: "rose",
          caption: "Swipe the player away",
          title: "Swipe down, from anywhere",
          text: "I tested the app on my phone. The player closed only from its top bar, and my thumb kept trying to pull it down from the record. Now it follows a clear move down that starts anywhere, also on a button. A tap stays a tap.",
          facts: [
            "The swipe starts after 10 px, so a shaky tap still counts as a tap",
            "Three things keep their own finger move: the time line, Snoopy's menu, and scrolling on a very low screen",
          ],
          film: {
            name: "film-swipe",
            label:
              "Home on a phone. A tap on the small player: the cover flies up and becomes the record. Then a finger pulls the player down from the record, and it goes back into the small player.",
          },
          commitHash: "1c8a8c8",
          commitUrl: commit("1c8a8c8"),
        },
        {
          id: "drag",
          album: "blue",
          caption: "Hold a song and move it",
          title: "Hold a song and move it",
          text: "A song could only be moved with two arrows of 24 x 24 px, one place for each tap. Now you hold it. It lifts like a strip of paper, the others make room, and a dashed place shows where it will land before you let go.",
          facts: [
            "A quick swipe still scrolls, and a tap still plays",
            "At the edge the list scrolls by itself",
            "Alt + Up and Alt + Down do the same from the keyboard",
          ],
          film: {
            name: "film-queue-drag-blue",
            label:
              "The queue on a phone. A finger holds a song, it lifts like a strip of paper, the finger moves it while the other songs make room, and drops it.",
          },
          commitHash: "1806625",
          commitUrl: commit("1806625"),
        },
      ],
    },
    {
      kind: "states",
      id: "states",
      hand: "the quiet states",
      heading: "The states that nobody looks at",
      say: "Loading and the first screen. Each is seen for a moment, and together they decide whether the rest feels finished.",
      loading: {
        title: "No empty page while it loads",
        text: "Kitty showed for under a second, and then came an empty pink page until the app was ready. Now Kitty becomes a sticker, a record slides out and turns, and at the end Kitty flies to her place at the top left. The loading picture ends as a part of the app, so the start feels like one movement.",
        before: plain(
          "loading-before",
          "Loading, before",
          "Twelve frames of the first four seconds before: Kitty for half a second, then an empty pink page with a few notes until the end."
        ),
        after: plain(
          "loading-after",
          "Loading, after",
          "Twelve frames of the same seconds after: Kitty becomes a sticker, a record slides out from behind her with the name punkrose under it, and the last frames show the app."
        ),
        source:
          "Frames from a phone that was slowed down on purpose, so the real times are shorter. The loading screen is gone at most 5 seconds after the page has loaded, also when something fails. Commit db91ca3.",
      },
      start: {
        title: "The first screen says what you get",
        text: "The login was a white card on a blurred app, like any other website. Now it is a full record with Kitty on its edge, the words “Put a record on.” and one button. It shows the thing that you get, a record player, and does not explain it.",
        before: plain(
          "start-before",
          "The first screen, before",
          "The first screen before: a white card in the middle of a blurred page, with the name punkrose.fm, one line of text and a Connect Spotify button."
        ),
        after: plain(
          "start-after",
          "The first screen, after",
          "The first screen after, on the iPhone simulator: the words Put a record on, a large rose record with Kitty looking over its edge and a tonearm, and one Connect Spotify button at the bottom."
        ),
      },
    },
    {
      kind: "stickers",
      id: "stickers",
      hand: "the stickers",
      heading: "A Snoopy for each job",
      say: "I had a sheet with many Snoopy drawings. The app used 19 of them, and the same one stood for several messages. A script cut 45 stickers out of the sheet. I laid out every idea with before and after pictures, and then 35 went into the app, each to a place where it means something.",
      all: [
        "banana",
        "big-heart-woodstock",
        "cake",
        "blue-book",
        "blue-puffer",
        "bow-strawberries",
        "cat-suit",
        "chef",
        "cookie",
        "flowers-bunch",
        "giggle",
        "glasses-thumb",
        "grumpy",
        "guitar",
        "happy-dance",
        "head-heart",
        "headphones-black-record",
        "headphones-mauve-record",
        "headphones-pink-record",
        "heart-box",
        "heart-frame",
        "heart-wings",
        "hibiscus",
        "hug-bow",
        "love-letters",
        "mouse",
        "mummy",
        "nightcap",
        "pink-blanket",
        "pink-dino",
        "pink-puffer-heart",
        "pink-puffer-woodstock",
        "pompoms",
        "popcorn",
        "pyjama-hat",
        "red-flower-frame",
        "red-flowers",
        "skateboard",
        "skating",
        "snowman",
        "star-frame",
        "strawberries",
        "sunflower",
        "weights",
        "woodstock-flower",
      ],
      later: [
        "big-heart-woodstock",
        "blue-book",
        "chef",
        "giggle",
        "head-heart",
        "mouse",
        "mummy",
        "popcorn",
        "pyjama-hat",
        "weights",
      ],
      wallNote: "All 45, as the script cut them. The 10 pale ones wait for a job.",
      where:
        "Of the 35 at work, 12 lie on the memory cards and 8 belong to the holidays. The other 15 have jobs like the ones above: a song change, a message, the sleep timer.",
      change: {
        text: "At a song change there are now 16 Snoopys instead of 4, and 5 more in winter. He stands in front of the cover, so the cover no longer cuts off his head.",
        shot: sample(
          "sticker-change",
          "21 Snoopys for a new song",
          "A sheet of 21 small pictures of the top of the record during a song change, each with another Snoopy sticker standing in front of the cover."
        ),
      },
      source:
        "The 27 new files together have 356 KB, and each one loads only when it is needed (commit 74cad8c). A test checks that every name has a file. The 35 are counted in the app's list, src/components/music/stickerConfig.ts.",
    },
    {
      kind: "seasons",
      id: "seasons",
      hand: "the seasons",
      heading: "Christmas and New Year come by themselves",
      say: "The app looked the same on every day of the year. Now the date on the phone decides. From 23 to 30 December there is snow, a string of lights and a skating rink on Home, and Snoopy skates along the song. On 31 December a clock counts down. The last ten seconds and the fireworks fill the screen. Nobody has to switch anything on or off.",
      rail: "three more moments, from 31 December to 2 January",
      days: [
        {
          when: "31 Dec",
          label: "a clock counts down",
          shot: own(
            "real-eve-home",
            "31 December",
            "Home on 31 December: a wine red card with the words New Year in and a clock that shows 05 hours, 41 minutes and 12 seconds, and Snoopy with a party hat and a cake."
          ),
        },
        {
          when: "23:59:54",
          label: "the last ten seconds",
          shot: plain("midnight-count", "The last ten seconds", "The whole screen is wine red, with a large white 6 in the middle."),
        },
        {
          when: "1 and 2 Jan",
          label: "and it stays for two days",
          shot: own(
            "real-newyear-home",
            "1 and 2 January",
            "Home on 1 January: a wine red card with the words Happy New Year 2027, two Snoopys and a Fireworks button."
          ),
        },
      ],
      facts: [
        "It is made of the same paper as the rest: the snowflakes have the ring of the stickers, and all colours except the gold come from the album",
        "The snow ends after less than a minute and then draws nothing, to save battery",
        "The code for a season loads only on its days",
        "People who asked their phone for less motion get the scene without movement",
      ],
      source:
        "Each part was tried on a phone and a computer with the clock set to that day (commit 6a71df8). The pictures are from 25 Dec 2026, with the app's clock moved to each day.",
    },
    {
      kind: "faults",
      id: "faults",
      hand: "the mistakes",
      heading: "Four things that I got wrong first",
      say: "Three of them I saw myself, with the app in my hand. One the tests found. Each card ends with the commit that fixed it.",
      faults: [
        {
          title: "Lyrics: correct, but flat",
          wrong:
            "The first lyrics were centred, with a soft blur. Then I applied a contrast rule to them, and they became plain text at the left. Every line passed the rule, and the screen looked cheap.",
          why: "A rule is not the goal. The contrast rule belongs to the words that people read now, not to every line on the screen.",
          changed:
            "Centred again. The line that is sung now is dark and a little larger, the next line stays readable, and the lines further away get softer. The test now checks this look.",
          commitHash: "78859d3",
          commitUrl: commit("78859d3"),
          before: sample(
            "lyrics-flat",
            "Lyrics: correct, but flat",
            "The lyrics before: every line is at the left in the same dark colour, and the line that is sung now is only a little bolder."
          ),
          after: sample(
            "lyrics-depth",
            "Lyrics with depth",
            "The lyrics after: the lines are centred, the line that is sung now is dark and larger, and the lines above and below fade out."
          ),
        },
        {
          title: "The player without a song still wore the first design",
          wrong:
            "The player got a new look several times. Then I saw it without a song: a black record, a white play button on pink, no paper edge, and the words “No track loaded”.",
          why: "The code had two separate drawings, one for each case, and every test picture had a song. So no test could see the fault.",
          changed:
            "One layout for both. Without a song a plain pink record sleeps, Snoopy waits at the start of his road, and it says “Nothing playing yet. Pick a song and the record wakes up”. A new test draws the player in both cases and asks for the same parts.",
          commitHash: "5871b64",
          commitUrl: commit("5871b64"),
          before: plain(
            "empty-before",
            "Without a song, before",
            "The player without a song before: a flat pink square with a note in it and a black record behind, the words No track loaded, and pale buttons with no paper."
          ),
          after: plain(
            "empty-after",
            "Without a song, after",
            "The player without a song after: the same paper deck with a plain pink record that sleeps, the words Nothing playing yet, Snoopy at the start of his road, and the paper buttons at rest."
          ),
        },
        {
          title: "A pink glow around a tan album",
          wrong:
            "When the player closed, the cover flew back to the small player with a pink glow around it, also when the album was tan, blue or green.",
          why: "The shadow of the flying cover was a fixed pink value. It was written before the album owned the colour, and it was the one place that I had missed.",
          changed: "The shadow now takes the album's colour, like everything else on the screen.",
          commitHash: "bd3e394",
          commitUrl: commit("bd3e394"),
          before: sample(
            "glow-before",
            "The glow, before",
            "Close view of the flying cover on a tan page before: a pink glow lies under the cover's lower edge."
          ),
          after: sample(
            "glow-after",
            "The glow, after",
            "The same view after: the glow under the cover is tan, like the page."
          ),
        },
        {
          title: "The search field lost two pixels",
          wrong:
            "After the new paper edge went onto everything, the search field was 42 px high. A finger needs 44.",
          why: "The paper edge replaced the field's old 2 px border, and I wrote its smallest height as 42 px. Nobody would have seen it, but a finger would have felt it.",
          changed: "44 px again, one line. The browser tests found it, because they measure every control that a finger can press.",
          commitHash: "dfff7af",
          commitUrl: commit("dfff7af"),
        },
      ],
    },
  ],

  screens: {
    computer: {
      hand: "on a computer",
      heading: "Three columns, and the same four materials",
      text: "The layout is the computer's own. The playlists from the phone's menu stand as stickers in the side bar, the page is in the middle, and the player keeps its column on every page. The materials are the phone's. A phone and a computer read the same styles, not copies of them.",
      more: [
        ownText(
          "real-computer-memories",
          "Memories on a computer",
          "Memories on a computer: four paper cards, each with a note, a photo of an album and a date, beside the player column."
        ),
        own(
          "real-computer-playlist",
          "A playlist on a computer",
          "The playlist stay bright, sunshine on a computer: the cover as a stack of photos, the buttons Play and Shuffle, and a numbered list of songs in the middle column. The player stays on the right."
        ),
        ownText(
          "real-computer-lyrics",
          "Lyrics on a computer",
          "The lyrics on a computer: they take the middle column, with the line that is sung now dark and the lines further away softer. The record keeps turning on the right.",
          "The lines are sample text, not the song's real words."
        ),
      ],
      source:
        "The app on 25 Dec 2026 at 1440 x 900, with my own playlists. The lyrics and the notes on the memory cards are sample text.",
    },
    iphone: {
      hand: "on an iPhone",
      heading: "On an iPhone that I do not have",
      text: "I have an Android phone and I work on a Windows PC, so I had never seen the app on an iPhone. A job on a Mac at GitHub starts Apple's iPhone simulator, opens the app in a frame of its own, and takes a picture of each screen: 17 screens, six Christmas screens and four New Year screens in one run. The rounded corners, the camera and the bar at the bottom change what fits. The simulator also showed two faults that no other test had shown: coloured strips above and under the first screen, and a cut title in the widget.",
      shots: [
        sample(
          "iphone-home",
          "Home on the iPhone simulator",
          "Home on the iPhone simulator, full screen around the camera, with the time 9:41 at the top."
        ),
        sample(
          "iphone-player",
          "The player on the iPhone simulator",
          "The player on the iPhone simulator: the header sits under the camera, and the bottom row clears the bar at the bottom of the phone."
        ),
        sample("iphone-queue", "The queue on the iPhone simulator", "The queue on the iPhone simulator, with four songs."),
        sample(
          "iphone-memories",
          "Memories on the iPhone simulator",
          "Memories on the iPhone simulator: two memory cards over the small player and the bottom bar."
        ),
        sample(
          "iphone-xmas",
          "Christmas on the iPhone simulator",
          "Home at Christmas on the iPhone simulator, with the card Merry Christmas and a string of lights."
        ),
        plain(
          "iphone-fireworks",
          "Midnight on the iPhone simulator",
          "Midnight on the iPhone simulator: Happy New Year 2027 with fireworks and three Snoopys on a wine red screen."
        ),
      ],
      source:
        "The songs are invented. Fixes: the strips, commit 2e8dea8, and the widget's title, commit a9d86a3. A test on a real iPhone is still open.",
    },
    widget: {
      heading: "A widget, for free and without the App Store",
      text: "A web app cannot put a widget on the iPhone's Home Screen. So a script for the free app Scriptable draws it: small, medium and large, light and dark. iOS looks for a new song only every 15 to 60 minutes, so the widget says when the song started, and not that it plays now.",
      shots: [
        {
          label: "large",
          shot: sample(
            "widget-large",
            "The large widget",
            "The large widget on an iPhone Home Screen: a record in its cover, the song Street Lamp Radio, the words Started at 9:38, an Open button, and under it today's memory with a small photo."
          ),
        },
        {
          label: "medium, dark",
          shot: sample(
            "widget-medium",
            "The medium widget, dark",
            "The medium widget in the dark look: the record in its cover, the song, the words Heard at 7:05 and an Open button."
          ),
        },
        {
          label: "small",
          shot: sample(
            "widget-small",
            "The small widget",
            "The small widget: a record with Snoopy on his scooter, and the song's name under it."
          ),
        },
      ],
      source: "Checked in Apple's simulator, with invented songs. The widget has its own key and never sees the Spotify login.",
    },
  },

  result: {
    heading: "One job on each screen, and one look on every size",
    summary:
      "The player now shows one thing: the record, the song and what comes next. The same paper, tape and stickers are on a phone, on a computer and in the iPhone simulator. These three changes I could measure.",
    outcomes: [
      {
        metric: "Moving a song in the queue",
        before: "Two arrows of 24 x 24 px, one place for each tap",
        after: "Hold the song and drag it. Alt + Up and Alt + Down from the keyboard",
        source: "Commit 1806625 · tested with a simulated finger on 360 and 390 px phones",
      },
      {
        metric: "Lost pictures while the player opens and closes",
        before: "2 when it opens and 4 when it closes, with the Christmas snow on",
        after: "0 and 0. The snow and the lights rest while the player moves",
        source: "A test browser slowed down 4 times, on a quiet computer. On a busy one: from 14 to 2 · commit 8e4e39b",
      },
      {
        metric: "From a tap to the picture, changing tabs",
        before: "243 to 470 ms",
        after: "45 to 159 ms",
        source: "A slowed-down test browser, on a test version. It shows the direction, not the times of a real phone",
      },
    ],
    tests:
      "Behind every screen: 1,353 unit tests, all passing at 4c76004, and 142 browser tests that run on phones and a computer in GitHub Actions (the “e2e” workflow).",
    learned: [
      {
        title: "A rule is not the goal",
        text: "The lyrics followed the contrast rule and were flat. Since then I ask what a rule is for before I apply it to a whole screen.",
      },
      {
        title: "Draw it on the real screen",
        text: "A look on a real screen is quicker to judge than words about it. And the look that loses costs nothing, because no code of the app changes until one is chosen.",
      },
      {
        title: "Decoration needs a job",
        text: "Snoopy's road shows how far the song is. The thicker edge says “press me”. A sticker says what happened before you read the words.",
      },
      {
        title: "Look at the state without data",
        text: "The player without a song kept the first design through several new looks, because every picture that I checked had a song in it.",
      },
    ],
    next: "A test on a real iPhone. So far every iPhone picture comes from Apple's simulator. And the real battery use: my numbers come from a test browser that was slowed down on purpose, so they show the direction and not what a phone really spends.",
    tryIt: [
      "Open punkrose.vercel.app. The first screen is a record, the words “Put a record on.” and one button.",
      "Signing in works only with a Spotify account that I have added, because Spotify limits a personal app to a few listeners.",
      "To see every screen without an account, clone the repository and follow its README. Without SPOTIFY_LIVE=1 it starts in mock mode, with invented songs.",
      "Add ?season=christmas or ?season=midnight to the address to see a season on another day.",
    ],
    wall: {
      caption: "punkrose on 25 Dec 2026, with my own playlists. Lyrics and memory notes are sample text.",
      shots: [
        own("real-home", "Home", "Home: the current song What Once Was, playlists as stickers, and recently played songs."),
        own(
          "real-playlists",
          "Playlists",
          "Your playlists: 14 playlists in a list, each with its cover and number of songs, and a New button."
        ),
        own(
          "real-playlist",
          "stay bright, sunshine",
          "The playlist stay bright, sunshine: the cover as a stack of photos, 20 songs, and round buttons for shuffle and play."
        ),
        own(
          "real-green-home",
          "Home, green album",
          "Home while a song from a green album plays: the page, the buttons and the small player are green."
        ),
        own("real-queue", "The queue", "The queue: the song that plays now, and nine songs under Up next, each with a cross and a plus."),
        ownText(
          "real-side-b",
          "Side B",
          "The player with the record turned to side B: the label holds a memory, Road trip, Windows down, the whole way home, October 2026.",
          "The note on the record is sample text."
        ),
        ownText(
          "real-lyrics",
          "Lyrics",
          "The lyrics: centred lines, with the line that is sung now dark and the others soft.",
          "The lines are sample text, not the song's real words."
        ),
        own(
          "real-night-home",
          "Home, deep blue album",
          "Home while a song from a deep blue album plays: the page is pale blue and the buttons are a strong blue."
        ),
        ownText(
          "real-memories",
          "Memories",
          "My memories: paper cards with a note, the album's photo, a date and a Snoopy sticker.",
          "The notes on the cards are sample text."
        ),
        own(
          "real-more",
          "The menu",
          "The menu: four tiles, the shelf of playlist stickers, a row to install the app and a switch for vibration."
        ),
        own(
          "real-cream-home",
          "Home, cream album",
          "Home while Be My Baby plays: the page is a warm cream and the buttons are terracotta."
        ),
      ],
    },
  },

  hello: {
    heading: "Want to see how a screen got its shape?",
    text: "I like to talk about the choices behind an interface: what I drew, what I threw away, and why.",
  },

  footerLine: "Personal fan project, not for sale. Snoopy belongs to Peanuts, Hello Kitty to Sanrio, and every album cover and other character to its owner.",
};
