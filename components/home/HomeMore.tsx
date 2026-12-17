"use client";

import { AboutTile } from "@/components/tiles/AboutTile";
import { LinksTile } from "@/components/tiles/LinksTile";
import { StackTile } from "@/components/tiles/StackTile";
import { ByteTile } from "@/components/tiles/ByteTile";
import { ContactTile } from "@/components/tiles/ContactTile";

export function HomeMore() {
  return (
    <section aria-labelledby="more-title" className="home-section">
      <div className="home-section-head">
        <h2 id="more-title" data-sr="rise" className="home-h2">
          <span>Beyond the work</span>
        </h2>
      </div>
      <div className="more-grid">
        <div data-sr className="more-about">
          <AboutTile className="h-full w-full" />
        </div>
        <div data-sr className="more-byte">
          <ByteTile className="h-full w-full" />
        </div>
        <div data-sr className="more-links">
          <LinksTile className="h-full w-full" />
        </div>
        <div data-sr className="more-stack">
          <StackTile className="h-full w-full" />
        </div>
        <div data-sr className="more-contact">
          <ContactTile className="h-full w-full" />
        </div>
      </div>

      <footer className="home-footer">
        <span>© {new Date().getFullYear()} Vipin Kaushik</span>
        <span>This site uses privacy-friendly analytics.</span>
      </footer>
    </section>
  );
}
