"use client";

import { Download } from "lucide-react";
import { trackEvent } from "@/lib/analytics";

const PDF = "/resume.pdf";

const track = (label: string) =>
  trackEvent("outbound_click", { destination: "resume", url: PDF, location: "resume_page", label });

export function ResumeActions() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <a
        href={PDF}
        download="Vipin-Kaushik-Resume.pdf"
        className="btn-primary px-6 text-[15px]"
        onClick={() => track("Download résumé")}
      >
        <Download className="h-[18px] w-[18px]" aria-hidden="true" />
        Download PDF
      </a>
      <a
        href={PDF}
        target="_blank"
        rel="noopener"
        className="btn-secondary px-6 text-[15px]"
        onClick={() => track("Open résumé PDF")}
      >
        Open PDF
      </a>
    </div>
  );
}
