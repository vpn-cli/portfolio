"use client";

import { useState, useEffect } from "react";
import { ArrowUpRight, Copy, Check, Mail, Sun, Moon, MapPin } from "lucide-react";
import { trackEvent } from "@/lib/analytics";
import { notify } from "@/components/feedback/notify";
import { Magnetic } from "@/components/feedback/Magnetic";

interface LocalTimeState {
  timeStr: string;
  isSun: boolean;
  statusText: string;
}

function getIstStatus(): LocalTimeState {
  const now = new Date();

  const hourFormatter = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Kolkata",
    hour: "numeric",
    hourCycle: "h23",
  });
  const hour24 = parseInt(hourFormatter.format(now), 10);

  const timeStr = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Kolkata",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).format(now);

  const isSun = hour24 >= 8 && hour24 < 20;
  const isNight = hour24 >= 22 || hour24 < 8;
  const statusText = isNight
    ? "probably asleep, I'll reply in the morning"
    : "I usually reply within a day";

  return { timeStr, isSun, statusText };
}

export function AboutContact() {
  const email = "vipinkaushik20771041@gmail.com";
  const [copied, setCopied] = useState(false);
  const [timeState, setTimeState] = useState<LocalTimeState | null>(null);

  useEffect(() => {
    const update = () => {
      setTimeState(getIstStatus());
    };
    update();

    const now = new Date();
    const msToNextMinute = (60 - now.getSeconds()) * 1000 - now.getMilliseconds();
    let intervalId: ReturnType<typeof setInterval> | null = null;
    const timeoutId = setTimeout(() => {
      update();
      intervalId = setInterval(update, 60000);
    }, Math.max(50, msToNextMinute));

    return () => {
      clearTimeout(timeoutId);
      if (intervalId) clearInterval(intervalId);
    };
  }, []);

  const markCopied = () => {
    setCopied(true);
    notify("Email copied", email);
    setTimeout(() => setCopied(false), 1600);
  };

  const handleCopy = async () => {
    trackEvent("email_copy", { location: "about_contact" });
    try {
      if (typeof navigator !== "undefined" && navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(email);
        markCopied();
        return;
      }
      throw new Error("Clipboard API unavailable");
    } catch {
      try {
        const textarea = document.createElement("textarea");
        textarea.value = email;
        textarea.style.position = "fixed";
        textarea.style.opacity = "0";
        document.body.appendChild(textarea);
        textarea.focus();
        textarea.select();
        (document as any).execCommand?.("copy");
        document.body.removeChild(textarea);
        markCopied();
      } catch {
        /* Clipboard copy failed silently */
      }
    }
  };

  const mailUrl = `mailto:${email}?subject=Opportunity%20Inquiry%20-%20Vipin%20Kaushik`;

  return (
    <section
      aria-labelledby="contact-heading"
      className="paper-grain mt-[clamp(7.5rem,12vw,12rem)] overflow-hidden rounded-[28px] sm:rounded-[36px] lg:rounded-[44px]"
    >
      <div className="mx-auto w-full max-w-[1320px] px-5 py-14 sm:px-8 sm:py-20 lg:px-12 lg:py-24">
        <h2
          id="contact-heading"
          data-sr="rise"
          className="font-display text-[clamp(3.5rem,15vw,7rem)] font-normal leading-[0.88] tracking-[-0.06em] text-[var(--text-primary)] lg:text-[clamp(6.5rem,10.4vw,10.25rem)]"
        >
          <span>Get in touch</span>
        </h2>

        <p
          data-sr
          className="mt-10 max-w-[52ch]! text-[clamp(1.3125rem,2.3vw,2.125rem)] leading-[1.2]! tracking-[-0.02em] text-[var(--text-primary)] lg:mt-12"
        >
          I&apos;m looking for full-time software engineering roles starting after I graduate in
          April 2027. Email me if you want to talk about backend systems or design.
        </p>

        <div data-sr className="mt-12 flex flex-col gap-6 lg:mt-16 lg:flex-row lg:items-center lg:justify-between">
          <button
            onClick={handleCopy}
            type="button"
            data-press
            data-sound="custom"
            title="Copy email address"
            aria-label={copied ? "Email copied to clipboard" : `Copy email address ${email}`}
            className="inline-flex min-h-[44px] max-w-full items-center gap-4 self-start text-left text-[clamp(1.3125rem,2.3vw,2.125rem)] tracking-[-0.025em] text-[var(--text-primary)]"
          >
            <span className="break-all sm:break-normal">{email}</span>
            <span className="fb-round-btn shrink-0" aria-hidden="true">
              {copied ? <Check className="h-[18px] w-[18px]" /> : <Copy className="h-[18px] w-[18px]" />}
            </span>
          </button>

          <Magnetic className="self-start lg:self-auto">
            <a
              href={mailUrl}
              data-cta="primary"
              data-ph-capture-attribute-location="about_contact"
              onClick={() =>
                trackEvent("outbound_click", {
                  destination: "email",
                  url: mailUrl,
                  location: "about_contact",
                  label: "Send mail",
                })
              }
              className="btn-primary about-cta"
            >
              <Mail className="h-[18px] w-[18px] text-current" aria-hidden="true" />
              <span>Send an email</span>
              <ArrowUpRight className="h-[18px] w-[18px] text-current" aria-hidden="true" />
            </a>
          </Magnetic>
        </div>

        <ul data-sr aria-label="Where and when" className="mt-8 flex min-h-[34px] flex-wrap gap-2 tabular-nums">
          <li className="pill">
            <MapPin className="h-4 w-4" aria-hidden="true" />
            IIT Kharagpur
          </li>
          <li className="pill pill-wrap">
            {timeState ? (
              <>
                {timeState.isSun ? (
                  <Sun className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Moon className="h-4 w-4" aria-hidden="true" />
                )}
                <span>
                  {timeState.timeStr} in India, {timeState.statusText}
                </span>
              </>
            ) : (
              <span className="invisible" aria-hidden="true">
                9:27 AM in India, I usually reply within a day
              </span>
            )}
          </li>
        </ul>
      </div>
    </section>
  );
}
