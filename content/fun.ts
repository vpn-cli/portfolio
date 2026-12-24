/** Made for fun: projects with no client and no brief, told from the design side.
 *
 *  They are not in siteConfig.projects (the four engineering projects). They have their own room on the
 *  home page and on /projects, and their own kind of case study (components/design-study). */
export interface FunProject {
  slug: string;
  title: string;
  year: string;
  role: string;
  timeline: string;
  /** One sentence, for the room, the page's description and the share picture. */
  tagline: string;
  /** What the room says under the name. */
  lead: string;
  demo: string;
  repo: string;
  /** The pictures on the room's wall, left to right: names from data/punkrose-pictures.json. */
  wall: { name: string; alt: string }[];
}

export const FUN_PROJECTS: FunProject[] = [
  {
    slug: "punkrose",
    title: "punkrose",
    year: "2026",
    role: "Design and code",
    timeline: "14 to 25 Dec 2026",
    tagline: "A music player for Spotify that looks handmade.",
    lead: "A music player for Spotify that looks handmade: paper, tape and stickers, a record that spins, and colours taken from each album cover.",
    demo: "https://punkrose.vercel.app",
    repo: "https://github.com/vpn-cli/spotify-wrapper",
    wall: [
      {
        name: "real-home",
        alt: "punkrose on a phone: Home, with the current song, playlists as round stickers and the small player at the bottom.",
      },
      {
        name: "real-player",
        alt: "The player: a rose record on a paper deck, the song's name, a road that Snoopy rides along, and the play buttons.",
      },
      {
        name: "real-blue-player",
        alt: "The same player with a blue album: the paper, the record's deck and the buttons are all blue.",
      },
      {
        name: "real-playlist",
        alt: "A playlist page: the cover as a tilted photo, two round buttons, and a list of songs.",
      },
      {
        name: "real-lyrics",
        alt: "The lyrics: centred lines, the line that is sung now in dark ink, the lines further away softer.",
      },
    ],
  },
];

export const funProject = (slug: string) => FUN_PROJECTS.find((project) => project.slug === slug);
