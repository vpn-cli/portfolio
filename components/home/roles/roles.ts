// The words the hero turns through. Each one has its own colour (home.css), a mark drawn on its word
// (RoleMark) and a 3D prop (RoleScene).
export const ROLES = [
  { id: "vipin", label: "Vipin", lines: ["Hi, I’m", "Vipin"] },
  { id: "developer", label: "Developer", lines: ["I’m a software", "developer"] },
  { id: "artist", label: "Artist", lines: ["I’m an", "artist"] },
  { id: "designer", label: "Designer", lines: ["I’m a", "designer"] },
] as const;

export type RoleId = (typeof ROLES)[number]["id"];
