import { siteConfig } from "@/content/site";
import { AboutHero, AboutIntro } from "@/components/about/AboutHero";
import { AboutWorkbench } from "@/components/about/AboutWorkbench";
import { AboutExperience } from "@/components/about/AboutExperience";
import { AboutPrinciples } from "@/components/about/AboutPrinciples";
import { AboutGallery } from "@/components/about/AboutGallery";
import { AboutCurrentFocus } from "@/components/about/AboutCurrentFocus";
import { AboutContact } from "@/components/about/AboutContact";
import "@/components/surfaces/paper.css";
import "@/components/about/about.css";

export default function AboutPage() {
  return (
    <main className="warm-scope about-shell min-h-dvh p-2.5 sm:p-4 lg:p-5">
      <AboutHero status={siteConfig.status} />

      <div className="mx-auto w-full max-w-[1320px] px-3 sm:px-8 lg:px-12">
        <AboutIntro />
        <AboutWorkbench />
        <AboutExperience />
        <AboutPrinciples />
        <AboutGallery />
        <AboutCurrentFocus />
      </div>

      <AboutContact />
    </main>
  );
}
