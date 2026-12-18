import { SongRecs } from "@/components/recs/SongRecs";
import { hand } from "@/components/surfaces/hand";

// Visitors leave a song, or a note, for the next thing to play.
export function AboutSongs() {
  return (
    <section
      id="songs"
      aria-labelledby="songs-heading"
      data-story="about-songs"
      className={`about-section pt-[clamp(5rem,9vw,8.5rem)] ${hand.variable}`}
    >
      <h2
        id="songs-heading"
        data-sr="rise"
        className="font-display text-[clamp(2.25rem,6vw,5.75rem)] font-normal leading-[0.95] tracking-[-0.055em] text-[var(--text-primary)]"
      >
        <span>What should I play next?</span>
      </h2>
      <p
        data-sr
        className="mt-10 max-w-[40ch]! text-[clamp(1.3125rem,2.3vw,2.125rem)] leading-[1.2]! tracking-[-0.02em] text-[var(--text-primary)] sm:mt-12"
      >
        Leave a song and a line about why. It goes on the list for everyone who visits.
      </p>

      <SongRecs />
    </section>
  );
}
