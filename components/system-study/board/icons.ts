// The small pictures of the board: on its buttons, and in front of a line of words.
// They are drawn with the same hand as the board. Each fits a square of 24.

import { arc, box, curve, dash, ellipse, head, line, path, seeded, TAU, type Hand, type Pt } from "./rough";

const NEAT: Hand = { rough: 0.32, bow: 0.4 };
// The pictures in front of a line of words are very small: the pen goes over them once.
const THIN: Hand = { rough: 0.3, bow: 0.4, once: true };
const rand = seeded("icons");

const house = (lift = 0) =>
  path(rand, [[3.5, 11.5 + lift], [12, 4.2 + lift], [20.5, 11.5 + lift]], NEAT) + box(rand, 6, 11.5 + lift, 12, 8.5 - lift, 1.2, NEAT) + line(rand, [12, 20], [12, 15.5 + lift], NEAT);

const heart: Pt[] = [
  [12, 20],
  [5, 13.4],
  [4, 8.6],
  [7.6, 5.2],
  [12, 8.4],
  [16.4, 5.2],
  [20, 8.6],
  [19, 13.4],
  [12, 20],
];

export const ICONS = {
  /** Open Home again */
  home: house(),
  /** Open Home the first time: the house, and a small star for "new" */
  new: house(2) + line(rand, [19.5, 1.6], [19.5, 7], NEAT) + line(rand, [16.8, 4.3], [22.2, 4.3], NEAT),
  /** Press play */
  play: path(rand, [[7.5, 4.5], [19, 12], [7.5, 19.5]], NEAT, true),
  /** Save a memory */
  heart: curve(rand, heart, NEAT),
  /** Open lyrics: lines of words */
  lines: line(rand, [4, 6.5], [20, 6.5], NEAT) + line(rand, [4, 12], [16.5, 12], NEAT) + line(rand, [4, 17.5], [19, 17.5], NEAT),
  /** Draw it again */
  again: arc(rand, 12, 12, 7.6, 7.6, -1.05, TAU - 2.2, NEAT) + head(rand, [15.8, 5.4], [-0.87, -0.5], 5.6, NEAT),
  plus: line(rand, [5.5, 12], [18.5, 12], NEAT) + line(rand, [12, 5.5], [12, 18.5], NEAT),
  minus: line(rand, [5.5, 12], [18.5, 12], NEAT),

  // ━━━ What a part holds ━━━
  /** A login, a secret */
  key: ellipse(rand, 7.4, 12, 4.2, 4.2, THIN) + line(rand, [11.6, 12], [21.5, 12], THIN) + line(rand, [17.2, 12], [17.2, 16], THIN) + line(rand, [20.8, 12], [20.8, 15.2], THIN),
  /** A phone, a widget on it */
  phone: box(rand, 7, 2.6, 10, 18.8, 2.4, THIN) + dash(rand, [10.4, 18], [13.6, 18], THIN),
  /** A link to share */
  link: box(rand, 2.8, 10.6, 10.6, 6.4, 3.1, THIN) + box(rand, 10.6, 7, 10.6, 6.4, 3.1, THIN),
  /** Something that is kept for a time */
  clock: ellipse(rand, 12, 12, 8.4, 8.4, THIN) + line(rand, [12, 12.2], [12, 7], THIN) + line(rand, [12, 12.2], [15.8, 14], THIN),
  /** A limiter: a gate */
  gate: line(rand, [4.6, 4.5], [4.6, 20], THIN) + line(rand, [19.4, 4.5], [19.4, 20], THIN) + line(rand, [4.6, 8.6], [19.4, 8.6], THIN) + line(rand, [4.6, 15.4], [19.4, 15.4], THIN) + dash(rand, [4.6, 15.4], [19.4, 8.6], THIN),
  /** A circuit breaker: a fuse */
  fuse: line(rand, [1.8, 12], [5.6, 12], THIN) + box(rand, 5.6, 8.2, 12.8, 7.6, 2, THIN) + line(rand, [18.4, 12], [22.2, 12], THIN) + path(rand, [[8.2, 12], [10.2, 9.9], [12, 14.1], [13.8, 9.9], [15.8, 12]], { rough: 0.2, bow: 0.2, once: true }),
  /** Sound */
  note: ellipse(rand, 8.2, 17.4, 3.4, 2.7, THIN) + line(rand, [11.5, 17.2], [11.5, 4.4], THIN) + line(rand, [11.5, 4.4], [18.6, 7.6], THIN),
  /** Lines of words, each with its time */
  timed:
    [6.5, 12, 17.5].map((y, k) => ellipse(rand, 4.6, y, 1, 1, { rough: 0.2, once: true }) + line(rand, [8.4, y], [[20, 16.6, 18.8][k], y], THIN)).join(""),
  /** A list */
  list: [6.5, 12, 17.5].map((y) => dash(rand, [3.6, y], [5.4, y], THIN) + line(rand, [8.6, y], [20, y], THIN)).join(""),
  /** Zustand's bear */
  bear:
    ellipse(rand, 6.3, 6.9, 2.7, 2.7, THIN) +
    ellipse(rand, 17.7, 6.9, 2.7, 2.7, THIN) +
    ellipse(rand, 12, 13, 7.4, 6.8, THIN) +
    ellipse(rand, 9.3, 11.4, 0.7, 0.7, { rough: 0.15, once: true }) +
    ellipse(rand, 14.7, 11.4, 0.7, 0.7, { rough: 0.15, once: true }) +
    ellipse(rand, 12, 15, 2.5, 1.9, { rough: 0.25, once: true }),
  /** A person */
  person: ellipse(rand, 12, 7.6, 3.9, 3.9, THIN) + arc(rand, 12, 21, 7.6, 7.4, TAU / 2, TAU, THIN),
  /** Something locked */
  lock: box(rand, 5.4, 10.6, 13.2, 9.6, 2, THIN) + arc(rand, 12, 10.6, 4.2, 5.2, TAU / 2, TAU, THIN) + dash(rand, [12, 14.2], [12, 16.8], THIN),
  /** Work that a machine does */
  gear:
    ellipse(rand, 12, 12, 5.6, 5.6, THIN) +
    ellipse(rand, 12, 12, 1.9, 1.9, { rough: 0.25, once: true }) +
    [0, 1, 2, 3, 4, 5, 6, 7].map((k) => {
      const way: Pt[] = [[1, 0], [0.71, 0.71], [0, 1], [-0.71, 0.71], [-1, 0], [-0.71, -0.71], [0, -1], [0.71, -0.71]];
      const [x, y] = way[k];
      return dash(rand, [12 + x * 6.2, 12 + y * 6.2], [12 + x * 9.2, 12 + y * 9.2], { rough: 0.25, once: true });
    }).join(""),
  /** Something fast, or power */
  bolt: path(rand, [[13.4, 2.8], [6, 13.2], [11.6, 13.2], [10.4, 21.2], [18, 10.4], [12.4, 10.4]], THIN, true),
  /** A file, a document */
  doc: path(rand, [[6, 3.2], [14.2, 3.2], [18.4, 7.6], [18.4, 20.8], [6, 20.8]], THIN, true) + dash(rand, [9, 11], [15.4, 11], THIN) + dash(rand, [9, 15], [15.4, 15], THIN),
  /** A shop's cart */
  cart: path(rand, [[2.6, 4.6], [5.6, 4.6], [8.2, 15.4], [18.6, 15.4], [20.6, 7.6], [6.4, 7.6]], THIN) + ellipse(rand, 9.6, 19, 1.5, 1.5, { rough: 0.25, once: true }) + ellipse(rand, 17.2, 19, 1.5, 1.5, { rough: 0.25, once: true }),
  /** A message to somebody */
  bell: arc(rand, 12, 11.4, 6, 7, TAU / 2, TAU, THIN) + line(rand, [6, 11.4], [5, 17.2], THIN) + line(rand, [18, 11.4], [19, 17.2], THIN) + line(rand, [3.8, 17.2], [20.2, 17.2], THIN) + dash(rand, [10.6, 20.2], [13.4, 20.2], THIN),
  /** Looking for something */
  search: ellipse(rand, 10.4, 10.4, 6.2, 6.2, THIN) + line(rand, [15, 15], [20.6, 20.6], THIN),
  /** Numbers, a measurement */
  bars: line(rand, [3.6, 20.4], [20.6, 20.4], THIN) + box(rand, 5.6, 12, 3.4, 8.4, 0.6, THIN) + box(rand, 10.6, 6.4, 3.4, 14, 0.6, THIN) + box(rand, 15.6, 9.6, 3.4, 10.8, 0.6, THIN),
  /** A letter */
  mail: box(rand, 3.4, 5.6, 17.2, 12.8, 1.6, THIN) + path(rand, [[3.8, 6.6], [12, 13], [20.2, 6.6]], THIN),
  /** Code */
  code: path(rand, [[8.6, 6.6], [3.4, 12], [8.6, 17.4]], THIN) + path(rand, [[15.4, 6.6], [20.6, 12], [15.4, 17.4]], THIN) + dash(rand, [13.4, 4.8], [10.6, 19.2], THIN),
  /** Something that is protected */
  shield: curve(rand, [[12, 2.8], [19.4, 5.6], [18.8, 13], [12, 21.2], [5.2, 13], [4.6, 5.6], [12, 2.8]], { rough: 0.16, once: true }),
  /** Talk, a chat */
  chat: box(rand, 3.2, 4.2, 17.6, 12, 3, THIN) + path(rand, [[8, 16.2], [7.2, 20.6], [12.4, 16.2]], THIN),
  /** A film, a stream */
  video: box(rand, 2.8, 6.4, 13, 11.2, 2, THIN) + path(rand, [[15.8, 10.6], [21.2, 7.6], [21.2, 16.4], [15.8, 13.4]], THIN),
  /** Done, right */
  check: path(rand, [[4.4, 12.6], [9.6, 18], [19.8, 6]], THIN),
  /** Not allowed, wrong */
  cross: line(rand, [5.6, 5.6], [18.4, 18.4], THIN) + line(rand, [18.4, 5.6], [5.6, 18.4], THIN),
  /** A game, a score */
  ball: ellipse(rand, 12, 12, 8.4, 8.4, THIN) + arc(rand, 3.6, 12, 6, 7.6, -0.9, 0.9, THIN) + arc(rand, 20.4, 12, 6, 7.6, TAU / 2 - 0.9, TAU / 2 + 0.9, THIN),
  /** Money, a payment */
  card: box(rand, 2.8, 5.6, 18.4, 12.8, 2, THIN) + line(rand, [3, 9.8], [21, 9.8], THIN) + dash(rand, [6, 14.6], [10.4, 14.6], THIN),
  /** A parcel, an order */
  parcel: box(rand, 4, 7.2, 16, 12.8, 1.2, THIN) + line(rand, [4, 11.4], [20, 11.4], THIN) + line(rand, [12, 7.2], [12, 11.4], THIN),
  /** A database, something that is stored */
  store: ellipse(rand, 12, 6.4, 7, 2.9, THIN) + line(rand, [5, 6.4], [5, 17.6], THIN) + line(rand, [19, 6.4], [19, 17.6], THIN) + arc(rand, 12, 17.6, 7, 2.9, 0, TAU / 2, THIN),
  /** Events in a row, a queue */
  queue: box(rand, 2.6, 8.4, 5, 7.2, 0.8, THIN) + box(rand, 9.5, 8.4, 5, 7.2, 0.8, THIN) + box(rand, 16.4, 8.4, 5, 7.2, 0.8, THIN),
  /** The world outside, the web */
  globe: ellipse(rand, 12, 12, 8.4, 8.4, THIN) + ellipse(rand, 12, 12, 3.6, 8.4, { rough: 0.25, once: true }) + dash(rand, [3.8, 12], [20.2, 12], THIN),
  /** Something to see: a screen, a preview */
  eye: curve(rand, [[2.8, 12], [7, 7.4], [12, 6.2], [17, 7.4], [21.2, 12], [17, 16.6], [12, 17.8], [7, 16.6], [2.8, 12]], { rough: 0.14, once: true }) + ellipse(rand, 12, 12, 2.7, 2.7, { rough: 0.25, once: true }),
  /** A warning */
  warn: path(rand, [[12, 3.6], [21, 19.6], [3, 19.6]], THIN, true) + dash(rand, [12, 9.4], [12, 14.2], THIN) + ellipse(rand, 12, 17, 0.5, 0.5, { rough: 0.1, once: true }),
  /** A robot, a model that writes */
  spark: path(rand, [[12, 3], [13.8, 10.2], [21, 12], [13.8, 13.8], [12, 21], [10.2, 13.8], [3, 12], [10.2, 10.2]], { rough: 0.25, bow: 0.3, once: true }, true),
} as const;

export type IconName = keyof typeof ICONS;
