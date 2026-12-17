"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import { ArrowUpRight, Check, Copy, Moon, Sun } from "lucide-react";
import { siteConfig } from "@/content/site";
import { TransitionLink } from "@/components/motion/RouteTransition";
import { Magnetic } from "@/components/feedback/Magnetic";
import { notify } from "@/components/feedback/notify";
import { registerGSAPPlugins } from "@/lib/motion";
import { trackEvent } from "@/lib/analytics";
import { useIndiaTime } from "./useIndiaTime";
import "./contact.css";

const MAIL_URL = `mailto:${siteConfig.email}?subject=Opportunity%20Inquiry`;

// The last thing on the personal pages: one large invitation, then the practical links.
export function ContactPanel({ location }: { location: "home_contact" | "about_contact" }) {
  const panelRef = useRef<HTMLElement>(null);
  const [copied, setCopied] = useState(false);
  const time = useIndiaTime();

  useGSAP(
    () => {
      registerGSAPPlugins();
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        // The panel slides up over the page edge, and the portrait rolls into the sentence.
        gsap.from(".contact-face", {
          xPercent: -60,
          rotate: -120,
          ease: "none",
          scrollTrigger: { trigger: panelRef.current, start: "top 85%", end: "top 15%", scrub: 0.6 },
        });
      });
      return () => mm.revert();
    },
    { scope: panelRef }
  );

  const copyEmail = async () => {
    trackEvent("email_copy", { location });
    try {
      await navigator.clipboard.writeText(siteConfig.email);
      setCopied(true);
      notify("Email copied", siteConfig.email);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      notify("Couldn’t copy the email", "Select the address and copy it instead.");
    }
  };

  return (
    <section
      ref={panelRef}
      aria-labelledby="contact-title"
      data-story="contact"
      className="contact-panel paper-grain"
    >
      <h2 id="contact-title" className="contact-title">
        <span className="contact-line">
          <span className="contact-face">
            <Image src={siteConfig.avatar} alt="" width={300} height={300} sizes="180px" />
          </span>
          Say hello,
        </span>
        <span className="contact-line">I write back.</span>
      </h2>

      <div className="contact-middle">
        <p className="contact-lead">
          I graduate in April 2027 and I’m looking for software engineering roles. I’m also happy to talk about
          backend systems or drawing.
        </p>
        <Magnetic strength={0.3}>
          <a
            href={MAIL_URL}
            data-press
            className="contact-round"
            onClick={() =>
              trackEvent("outbound_click", { destination: "email", url: MAIL_URL, location, label: "Send an email" })
            }
          >
            Send an email
            <ArrowUpRight className="h-6 w-6" strokeWidth={2} aria-hidden="true" />
          </a>
        </Magnetic>
      </div>

      <button
        type="button"
        data-press
        data-sound="custom"
        onClick={copyEmail}
        aria-label={copied ? "Email copied" : `Copy email address ${siteConfig.email}`}
        className="contact-email"
      >
        <span>{siteConfig.email}</span>
        {copied ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
      </button>

      <footer className="contact-foot">
        <p className="contact-time">
          {time && (
            <>
              {time.isDay ? <Sun aria-hidden="true" /> : <Moon aria-hidden="true" />}
              {time.clock} in India, {time.isAsleep ? "probably asleep" : "usually replies within a day"}
            </>
          )}
        </p>
        <nav aria-label="Footer" className="contact-links">
          <TransitionLink href="/projects" trackLocation={location}>
            Work
          </TransitionLink>
          <TransitionLink href="/about" trackLocation={location}>
            About
          </TransitionLink>
          <TransitionLink href="/resources" trackLocation={location}>
            Resources
          </TransitionLink>
          {siteConfig.socials.map((social) => (
            <a key={social.label} href={social.url} target="_blank" rel="noopener noreferrer">
              {social.label}
            </a>
          ))}
          <a href="/resume.pdf" target="_blank" rel="noopener">
            Résumé
          </a>
        </nav>
        <p>
          © {new Date().getFullYear()} {siteConfig.name}. This site uses privacy-friendly analytics.
        </p>
      </footer>
    </section>
  );
}
