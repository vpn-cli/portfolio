import type { Metadata } from "next";
import { siteConfig } from "@/content/site";
import { PageFooter, PageHeader, pageContainer } from "@/components/surfaces/PageFrame";
import { ResumeActions } from "@/components/resume/ResumeActions";
import { ResumeSheet } from "@/components/resume/ResumeSheet";
import "@/components/surfaces/paper.css";

export const metadata: Metadata = {
  title: `Résumé | ${siteConfig.name}`,
  description: "One page: education, two internships, projects and design work.",
  // Like /resume.pdf (next.config.mjs): for people with the link, not for search results.
  robots: { index: false, follow: true },
};

export default function ResumePage() {
  return (
    <main className="warm-scope min-h-dvh">
      <div className={pageContainer}>
        <PageHeader current="/resume" trackLocation="resume_header" />

        <div className="grid gap-10 pt-8 pb-20 sm:pt-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,2.6fr)] lg:gap-14 lg:pt-10 lg:pb-28">
          <div data-reveal data-reveal-order="2" className="lg:sticky lg:top-10 lg:self-start">
            <h1 className="font-display font-medium text-[clamp(3rem,5.6vw,5.5rem)] leading-[0.95] tracking-[-0.045em]">
              Résumé
            </h1>
            <p className="mt-6 max-w-[30ch] text-[18px] leading-[1.5]">
              One page: education, two internships, projects and design work.
            </p>
            <div className="mt-8">
              <ResumeActions />
            </div>
          </div>

          <div data-reveal data-reveal-order="3" className="min-w-0 lg:w-full lg:max-w-[1000px] lg:justify-self-end">
            <ResumeSheet />
          </div>
        </div>

        <PageFooter />
      </div>
    </main>
  );
}
