"use client";

import type { DesignStudy } from "@/data/punkrose";
import { HandArrow } from "@/components/case-study/CaseStudyBits";
import { Film } from "./Film";
import { Band } from "./Panels";
import { Pic, PicSet } from "./Pic";
import { film } from "./pictures";
import "./seasons.css";

// ━━━ 11. Christmas and New Year come by themselves ━━━
// Home and the player at Christmas stand on the rose of the album and run off the sheet's lower edge.
// The fireworks of midnight stand higher, on a strip of wine red that goes from the top of the sheet to
// its foot and out to the right edge of the window. Home is a film: the snow falls.
export function SeasonsPanel({ slug, id, panel }: { slug: string; id: string; panel: DesignStudy["panels"]["seasons"] }) {
  const clip = film(panel.home.film.name) ? panel.home.film : null;
  const sizes = "(min-width: 1400px) 392px, (min-width: 700px) 28vw, 280px";

  return (
    <Band id={id} slug={slug} album="rose" labelledBy="dp-seasons-h" className="dp-seasons">
      <div className="cs-wrap dp-wrap">
        <div className="dp-hero dp-seasons-hero">
          <div className="dp-seasons-top">
            <h2 id="dp-seasons-h" className="dp-h">
              <span>{panel.heading.first} </span>
              <span>{panel.heading.second}</span>
            </h2>
            <p className="cs-hand dp-slide-hint">
              <span>{panel.slide}</span>
              <HandArrow />
            </p>
          </div>

          <PicSet shots={[...(clip ? [] : [panel.home.shot]), panel.player, panel.midnight]}>
            <ul className="dp-seasons-row">
              <li>{clip ? <Film clip={clip} /> : <Pic shot={panel.home.shot} shape="iphone" sizes={sizes} />}</li>
              <li>
                <Pic shot={panel.player} shape="iphone" sizes={sizes} />
              </li>
              <li data-night>
                <Pic shot={panel.midnight} shape="iphone" sizes={sizes} />
              </li>
            </ul>
          </PicSet>
        </div>
      </div>
    </Band>
  );
}
