// The words the hero turns through. Each one has its own colour (home.css), a mark drawn on its word
// (RoleMark) and a 3D prop (RoleScene).
export const ROLES = [
  { id: "vipin", label: "Vipin", lines: ["Hi, I’m", "Vipin"] },
  { id: "developer", label: "Developer", lines: ["I’m a software", "developer"] },
  { id: "artist", label: "Artist", lines: ["I’m an", "artist"] },
  { id: "designer", label: "Designer", lines: ["I’m a", "designer"] },
] as const;

export type RoleId = (typeof ROLES)[number]["id"];

// The developer's word is typed into the headline a key at a time (HomeHero), and the 3D computer's
// keys and screen follow it. When each key goes down, in seconds after the role turns: an uneven
// rhythm, like two fingers finding the keys.
export const KEYSTROKES = [1.1, 1.29, 1.44, 1.66, 1.81, 2.02, 2.14, 2.39, 2.54, 2.77];

// The caret then leaves the word for the line below, where the mark is typed.
export const TYPED_BY = KEYSTROKES[KEYSTROKES.length - 1] + 0.2;

// What has been typed so far, and when the last key went down (performance.now()).
export type Typed = { text: string; at: number };
