import { gsap } from "gsap";

// A song's cover, or a folded note, lifted off the form and dropped onto its place in the list.

export interface FlightSource {
  rect: DOMRect;
  /** The cover to fly. A song without artwork flies a blank sleeve; a note with no song flies a folded note. */
  art: string | null;
  kind: "record" | "note";
  /** Colours copied from the page: the flyer lives on <body>, outside the warm palette's scope. */
  tint: string;
  ink: string;
}

/** Where the thing to fly sits in the form right now, read before the form is cleared. */
export function readSource(form: HTMLFormElement | null, art: string | null, hasTrack: boolean): FlightSource | null {
  const el = form?.querySelector<HTMLElement>(hasTrack ? ".rec-picked .rec-cover" : "textarea");
  if (!el) return null;
  const box = el.getBoundingClientRect();
  if (box.bottom < 0 || box.top > window.innerHeight) return null;
  // A note leaves from the corner of the text box, folded small.
  const rect = hasTrack ? box : new DOMRect(box.left + 14, box.top + 12, 44, 44);
  const style = getComputedStyle(el);
  const tint = hasTrack ? style.backgroundColor : style.getPropertyValue("--paper").trim() || style.backgroundColor;
  return { rect, art: hasTrack ? art : null, kind: hasTrack ? "record" : "note", tint, ink: style.color };
}

/** Flies a copy from the source to the target along an arc, then removes it. Returns a cancel. */
export function fly(source: FlightSource, target: DOMRect, duration: number, onLand: () => void) {
  const from = source.rect;
  const el = document.createElement(source.art ? "img" : "span");
  if (source.art && el instanceof HTMLImageElement) {
    el.src = source.art;
    el.alt = "";
  }
  el.className = "rec-flyer";
  el.dataset.kind = source.kind;
  el.setAttribute("aria-hidden", "true");
  Object.assign(el.style, {
    left: `${from.left}px`,
    top: `${from.top}px`,
    width: `${from.width}px`,
    height: `${from.height}px`,
    backgroundColor: source.tint,
    color: source.ink,
  });
  document.body.appendChild(el);

  const dx = target.left - from.left;
  const dy = target.top - from.top;
  const scale = target.width / from.width;
  // The longer the trip, the higher the arc, within reason.
  const lift = Math.min(170, Math.max(80, Math.hypot(dx, dy) * 0.3));
  const state = { t: 0 };

  const tween = gsap.to(state, {
    t: 1,
    duration: duration / 1000,
    ease: "power1.inOut",
    onUpdate() {
      const t = state.t;
      const arc = Math.sin(Math.PI * t);
      const x = dx * t;
      const y = dy * t - 4 * lift * t * (1 - t);
      const s = (1 + (scale - 1) * t) * (1 + 0.14 * arc);
      el.style.transform = `translate3d(${x}px, ${y}px, 0) rotate(${-13 * arc}deg) scale(${s})`;
      // A note tucks itself into the entry as it lands.
      if (source.kind === "note") el.style.opacity = String(t < 0.8 ? 1 : (1 - t) / 0.2);
    },
    onComplete() {
      el.remove();
      onLand();
    },
  });

  return () => {
    tween.kill();
    el.remove();
  };
}
