import { AboutDesk } from "@/components/about/AboutDesk";
import { AboutNow } from "@/components/about/AboutNow";
import { AboutIntro } from "@/components/about/AboutIntro";
import { AboutWorkbench } from "@/components/about/AboutWorkbench";
import { AboutExperience } from "@/components/about/AboutExperience";
import { AboutPrinciples } from "@/components/about/AboutPrinciples";
import { AboutGallery } from "@/components/about/AboutGallery";
import { AboutSongs } from "@/components/about/AboutSongs";
import { ArtViewerProvider } from "@/components/about/ArtViewer";
import { ContactPanel } from "@/components/contact/ContactPanel";
import "@/components/surfaces/paper.css";
import "@/components/about/about.css";

export default function AboutPage() {
  return (
    <main className="warm-scope about-shell min-h-dvh p-2.5 sm:p-3.5">
      <ArtViewerProvider>
        <AboutDesk />

        <div className="mx-auto w-full max-w-[1320px] px-3 sm:px-8 lg:px-12">
          <AboutNow />
          <AboutIntro />
          <AboutWorkbench />
          <AboutExperience />
          <AboutPrinciples />
          <AboutGallery />
          <AboutSongs />
        </div>
      </ArtViewerProvider>

      <ContactPanel location="about_contact" />
    </main>
  );
}
