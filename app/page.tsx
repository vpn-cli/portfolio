import { HomeHero } from "@/components/home/HomeHero";
import { WorkStrip } from "@/components/home/WorkStrip";
import { HomeMore } from "@/components/home/HomeMore";
import { FunRoom } from "@/components/fun/FunRoom";
import { ContactPanel } from "@/components/contact/ContactPanel";
import { siteConfig } from "@/content/site";
import { getGithubActivity } from "@/lib/github";
import "@/components/surfaces/paper.css";
import "@/components/home/home.css";

export default async function HomePage() {
  const github = siteConfig.socials.find((social) => social.icon === "github")!;
  const activity = await getGithubActivity(github.handle);

  return (
    <main className="warm-scope home-page">
      <HomeHero />
      <WorkStrip />
      <FunRoom place="home" />
      <HomeMore activity={activity} />
      <ContactPanel location="home_contact" />
    </main>
  );
}
