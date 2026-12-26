import { projects, CaseStudy } from "@/data/projects";
import { SITE_URL } from "./site-url";

export type Project = CaseStudy;
export type { CaseStudy };

// The order of the projects on every page, first to last. The narrator tells them in the same order:
// change PROJECTS and the `next` links in content/story.ts with it. A project not named here comes last.
const PROJECT_ORDER = ["stream-mart", "appforge", "woodnote", "sockets"];
const placeOf = (slug: string) => {
  const place = PROJECT_ORDER.indexOf(slug);
  return place < 0 ? PROJECT_ORDER.length : place;
};

export interface ProjectDecision {
  title: string;
  description: string;
}

export interface ProjectArchitectureStep {
  id: string;
  label: string;
  role: string;
  tech: string;
}

export interface ProjectMetricResult {
  value: string;
  label: string;
  source: string;
}

export interface ProjectCodeSnippet {
  filename: string;
  language: string;
  code: string;
  explanation?: string;
}

export interface Experience {
  period: string;
  role: string;
  company: string;
  description: string;
}

export const siteConfig = {
  // === PERSONAL IDENTITY ===
  name: "Vipin Kaushik",
  firstName: "Vipin",
  // Where the site is deployed: metadataBase, the sitemap and links people share use it.
  url: SITE_URL,
  // After the name in the browser tab, search results and link previews.
  tagline: "Portfolio",
  city: "New Delhi",
  country: "India",
  avatar: "/avatar.jpg",
  timezone: "Asia/Kolkata",
  email: "vipinkaushik20771041@gmail.com",
  // Availability line per resume
  status: "Graduating April 2027, looking for SDE roles",
  bio: "I build full-stack web applications and the backend systems behind them, mostly with Next.js, Node.js, and PostgreSQL.",
  // For search results and link previews, where the hero's pills aren't there to say it.
  summary: "I build backends. Sometimes I make them pretty. IIT Kharagpur ’27, open to SDE roles.",
  story: "I focus on distributed systems, real-time data streaming, and scalable web architectures built with modern web standards.",
  whatIDoNow: "Today I build full-stack applications with Next.js, TypeScript, and Node.js, backed by PostgreSQL and event-driven Kafka message queues.",
  whatIDoBest: {
    title: "Full-Stack & Backend Systems",
    description: "Building distributed systems, real-time WebSocket pipelines, and reliable microservices architectures.",
  },

  // === SOCIAL PLATFORMS (GitHub & LinkedIn) ===
  socials: [
    { label: "GitHub", handle: "vpn-cli", url: "https://github.com/vpn-cli", icon: "github" },
    { label: "LinkedIn", handle: "vpnk2003", url: "https://www.linkedin.com/in/vpnk2003", icon: "linkedin" },
  ],

  // === TECH STACK (Exact app icons matching reference) ===
  techStack: [
    // Core languages & frameworks
    { name: "TypeScript", icon: "typescript", category: "Language", color: "#3178C6" },
    { name: "JavaScript", icon: "javascript", category: "Language", color: "#F7DF1E" },
    { name: "C++", icon: "cplusplus", category: "Language", color: "#00599C" },
    { name: "React", icon: "react", category: "Frontend", color: "#61DAFB" },
    { name: "Next.js", icon: "nextjs", category: "Framework", color: "#000000" },
    { name: "Node.js", icon: "nodejs", category: "Runtime", color: "#5FA04E" },
    // Backend & data
    { name: "Express", icon: "express", category: "Backend", color: "#0A0A0A" },
    { name: "PostgreSQL", icon: "postgres", category: "Database", color: "#4169E1" },
    { name: "Drizzle", icon: "drizzle", category: "ORM", color: "#C5F74F" },
    { name: "Kafka", icon: "kafka", category: "Streaming", color: "#231F20" },
    { name: "Redis", icon: "redis", category: "Database", color: "#FF4438" },
    { name: "Zod", icon: "zod", category: "Validation", color: "#3E67B1" },
    // Infra & tools
    { name: "Docker", icon: "docker", category: "DevOps", color: "#2496ED" },
    { name: "GitHub Actions", icon: "githubactions", category: "DevOps", color: "#2088FF" },
    { name: "Vitest", icon: "vitest", category: "Testing", color: "#6E9F18" },
    { name: "k6", icon: "k6", category: "Testing", color: "#7D64FF" },
    { name: "Vercel", icon: "vercel", category: "Cloud", color: "#000000" },
    { name: "Supabase", icon: "supabase", category: "Database", color: "#3FCF8E" },
    { name: "Tailwind CSS", icon: "tailwind", category: "Styling", color: "#06B6D4" },
    { name: "GSAP", icon: "gsap", category: "Animation", color: "#0AE448" },
    { name: "Figma", icon: "figma", category: "Design", color: "#F24E1E" },
    { name: "Git", icon: "git", category: "Tooling", color: "#F03C2E" },
  ],

  // === PROJECTS & CASE STUDIES ===
  projects: [...(projects as Project[])].sort((a, b) => placeOf(a.slug) - placeOf(b.slug)),

  // === EXPERIENCE ===
  experience: [
    {
      period: "May 2026 to Jul 2026",
      role: "Full-Stack Developer Intern",
      company: "Clairvyn AI",
      description: "AI floor-planning platform. Built Next.js UI panels, a Paytm subscription paywall, GitHub Actions + Docker deploys to AWS EC2, and fixed N+1 queries in Node.js pipelines.",
    },
    {
      period: "Mar 2025 to May 2025",
      role: "Frontend Engineering Intern",
      company: "Unnati",
      description: "SME onboarding platform. Built an admin dashboard, a reusable React design system, and accessible (WCAG 2.1) components.",
    },
  ] as Experience[],
};
