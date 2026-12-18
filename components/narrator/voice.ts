import { clipId } from "@/content/story";
import voiced from "@/content/story-voice.json";

// The mascot's voice. Every line it can say has a recorded clip in public/voice, made ahead of time by
// scripts/story-voice/generate.mjs. A line without a clip is read by the browser's own voice instead.

const CLIPS = new Set(voiced.clips);
// A hundredth of a second of silence.
const SILENCE =
  "data:audio/wav;base64,UklGRnQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YVAAAACAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgA==";

let player: HTMLAudioElement | undefined;
// Clips fetched ahead of time, by address.
const fetched = new Map<string, string>();

function clipFor(text: string) {
  const id = clipId(text);
  if (CLIPS.has(id)) return `/voice/${id}.mp3`;
  if (process.env.NODE_ENV === "development") {
    console.warn(`No voice clip for "${text}". Run npm run story:voice to make it.`);
  }
  return null;
}

// Browsers only let a page start sound from inside a click. Playing a moment of silence in the click
// that turns the voice on lets the same player start every later line by itself.
export function unlockVoice() {
  player ??= new Audio();
  player.src = SILENCE;
  player.play().catch(() => {});
}

// Fetches a line's clip before it is needed, so it starts without a gap.
export function warmVoice(text: string) {
  const url = clipFor(text);
  if (!url || fetched.has(url)) return;
  fetched.set(url, url);
  fetch(url)
    .then((response) => (response.ok ? response.blob() : Promise.reject(new Error(String(response.status)))))
    .then((clip) => fetched.set(url, URL.createObjectURL(clip)))
    .catch(() => fetched.delete(url));
}

function browserVoice(text: string, onEnd: () => void) {
  if (!("speechSynthesis" in window)) {
    const timer = setTimeout(onEnd, text.split(" ").length * 320);
    return () => clearTimeout(timer);
  }
  const speech = new SpeechSynthesisUtterance(text);
  // Some browsers ship far better voices than their default one, and name them this way.
  const better = window.speechSynthesis
    .getVoices()
    .find((voice) => voice.lang.startsWith("en") && /natural|neural|google|samantha/i.test(voice.name));
  if (better) speech.voice = better;
  speech.lang = better?.lang ?? "en-US";
  speech.onend = onEnd;
  speech.onerror = onEnd;
  window.speechSynthesis.speak(speech);
  return () => {
    speech.onend = null;
    speech.onerror = null;
    window.speechSynthesis.cancel();
  };
}

// Says a line and calls onEnd when it has finished. Returns a function that cuts it short.
export function speak(text: string, onEnd: () => void) {
  let over = false;
  let stopBrowserVoice: (() => void) | undefined;
  const end = () => {
    if (over) return;
    over = true;
    onEnd();
  };
  const fallBack = () => {
    if (!over && !stopBrowserVoice) stopBrowserVoice = browserVoice(text, end);
  };

  const url = clipFor(text);
  if (!url) {
    fallBack();
    return () => {
      over = true;
      stopBrowserVoice?.();
    };
  }

  const audio = (player ??= new Audio());
  audio.onended = end;
  audio.onerror = fallBack;
  audio.src = fetched.get(url) ?? url;
  audio.play().catch((error: unknown) => {
    // Cut short by the next line before it began, which is not a failure.
    if (error instanceof DOMException && error.name === "AbortError") return;
    fallBack();
  });

  return () => {
    over = true;
    audio.onended = null;
    audio.onerror = null;
    audio.pause();
    stopBrowserVoice?.();
  };
}
