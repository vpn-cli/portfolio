import { HomeHero } from "@/components/home/HomeHero";
import { WorkStrip } from "@/components/home/WorkStrip";
import { HomeMore } from "@/components/home/HomeMore";
import "@/components/surfaces/paper.css";
import "@/components/home/home.css";

export default function HomePage() {
  return (
    <main className="warm-scope home-page">
      <HomeHero />
      <WorkStrip />
      <HomeMore />
    </main>
  );
}
