"use client";

import { useState } from "react";
import Image from "next/image";
import { ZoomIn, ZoomOut } from "lucide-react";
import { TransitionLink } from "@/components/motion/RouteTransition";
import resumePicture from "@/public/resume-preview.webp";
import links from "@/content/resume-links.json";
import "./resume.css";

/** The résumé as a sheet of paper. Its links are where the PDF has them (scripts/render-resume.mjs). */
export function ResumeSheet() {
  // Phones only: a whole A4 page is too small to read there, so it can be made wider than the screen
  // and moved sideways.
  const [zoomed, setZoomed] = useState(false);

  return (
    <div>
      <button type="button" className="pill resume-zoom" onClick={() => setZoomed((on) => !on)}>
        {zoomed ? <ZoomOut className="h-4 w-4" aria-hidden="true" /> : <ZoomIn className="h-4 w-4" aria-hidden="true" />}
        {zoomed ? "Fit to screen" : "Zoom in to read"}
      </button>
      <div className="resume-window" data-zoomed={zoomed || undefined}>
        <div className="resume-sheet">
          <Image
            src={resumePicture}
            alt="The résumé, as a picture of its one page. Open the PDF to read it as text."
            priority
            quality={85}
            sizes={zoomed ? "760px" : "(min-width: 1560px) 1000px, (min-width: 1024px) 66vw, 94vw"}
          />
          {links.map((link) => (
            <TransitionLink
              key={link.href}
              href={link.href}
              target={link.href.startsWith("mailto:") ? undefined : "_blank"}
              rel="noopener noreferrer"
              aria-label={link.label}
              trackLocation="resume_sheet"
              className="resume-link"
              style={{
                left: `${link.left}%`,
                top: `${link.top}%`,
                width: `${link.width}%`,
                height: `${link.height}%`,
              }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
