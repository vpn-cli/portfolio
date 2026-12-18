// Makes the mascot's voice. Every line it can say is read from content/story.ts, spoken by Kokoro
// (a speech model that runs on this machine, so no text is sent anywhere) and saved as
// public/voice/<id>.mp3. content/story-voice.json lists the clips the site may play.
//
//   npm run story:voice                      lines that have no clip yet
//   npm run story:voice -- --voice am_puck   every line again, in another voice
//   npm run story:voice -- --force           every line again, in the same voice
//   npm run story:voice -- --samples         three lines in several voices, to choose by ear
//
// Needs ffmpeg on the PATH, and `npm install` run once in this folder.

import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { KokoroTTS } from "kokoro-js";
import { REPLIES, STORY_PAGES, clipId, storyFor } from "../../content/story.ts";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, "..", "..");
const CLIPS = join(ROOT, "public", "voice");
const MANIFEST = join(ROOT, "content", "story-voice.json");
const SAMPLES = join(HERE, "samples");

const MODEL = "onnx-community/Kokoro-82M-v1.0-ONNX";
const DEFAULT_VOICE = "af_heart";
const SAMPLE_VOICES = ["af_heart", "af_bella", "af_nicole", "bf_emma", "am_puck", "am_fenrir", "am_michael", "bm_fable", "bm_george"];
const SPEED = 1;
// Every clip is brought to the same loudness, about -20 dB.
const LOUDNESS = 0.1;
// Words the model stresses wrongly, and a spelling that makes it say them right. Only the voice uses these.
const SAY = [[/\bbackends\b/g, "back ends"]];

const args = process.argv.slice(2);
const flag = (name) => args.includes(`--${name}`);
const option = (name) => (args.includes(`--${name}`) ? args[args.indexOf(`--${name}`) + 1] : undefined);

function everyLine() {
  const lines = new Set();
  for (const page of STORY_PAGES) {
    for (const chapter of storyFor(page)) {
      for (const line of chapter.lines) {
        lines.add(line.text);
        if (line.touch) lines.add(line.touch);
      }
    }
  }
  for (const reply of Object.values(REPLIES)) lines.add(reply);
  return [...lines];
}

// Rounds off the few peaks that would go past full volume, so a clip with one loud moment isn't turned down whole.
function rounded(sample) {
  const knee = 0.8;
  const size = Math.abs(sample);
  if (size <= knee) return sample;
  return Math.sign(sample) * (knee + (0.97 - knee) * Math.tanh((size - knee) / (0.97 - knee)));
}

// Cuts the silence off both ends, evens out the loudness and fades the edges so nothing clicks.
function tidy(samples, rate) {
  const audible = 0.012;
  let start = 0;
  while (start < samples.length && Math.abs(samples[start]) < audible) start++;
  let end = samples.length - 1;
  while (end > start && Math.abs(samples[end]) < audible) end--;
  start = Math.max(0, start - Math.round(rate * 0.03));
  end = Math.min(samples.length, end + Math.round(rate * 0.14));
  const cut = samples.slice(start, end);

  let squares = 0;
  for (const sample of cut) squares += sample * sample;
  const gain = LOUDNESS / Math.sqrt(squares / cut.length);
  const fadeIn = Math.round(rate * 0.005);
  const fadeOut = Math.round(rate * 0.04);
  for (let index = 0; index < cut.length; index++) {
    const edge = Math.min(1, index / fadeIn, (cut.length - 1 - index) / fadeOut);
    cut[index] = rounded(cut[index] * gain) * edge;
  }
  return cut;
}

function wav(samples, rate) {
  const file = Buffer.alloc(44 + samples.length * 2);
  file.write("RIFF", 0);
  file.writeUInt32LE(36 + samples.length * 2, 4);
  file.write("WAVEfmt ", 8);
  file.writeUInt32LE(16, 16);
  file.writeUInt16LE(1, 20);
  file.writeUInt16LE(1, 22);
  file.writeUInt32LE(rate, 24);
  file.writeUInt32LE(rate * 2, 28);
  file.writeUInt16LE(2, 32);
  file.writeUInt16LE(16, 34);
  file.write("data", 36);
  file.writeUInt32LE(samples.length * 2, 40);
  samples.forEach((sample, index) => file.writeInt16LE(Math.round(Math.max(-1, Math.min(1, sample)) * 32767), 44 + index * 2));
  return file;
}

const scratch = mkdtempSync(join(tmpdir(), "story-voice-"));

function saveMp3(samples, rate, to) {
  const source = join(scratch, "clip.wav");
  writeFileSync(source, wav(samples, rate));
  execFileSync("ffmpeg", [
    "-y", "-loglevel", "error", "-i", source,
    "-ac", "1", "-ar", String(rate), "-c:a", "libmp3lame", "-b:a", "48k",
    "-map_metadata", "-1", "-fflags", "+bitexact", "-id3v2_version", "0",
    to,
  ]);
}

async function speak(tts, text, voice) {
  const respelled = SAY.reduce((line, [word, spelling]) => line.replace(word, spelling), text);
  const spoken = await tts.generate(respelled, { voice, speed: SPEED });
  return { samples: tidy(Float32Array.from(spoken.audio), spoken.sampling_rate), rate: spoken.sampling_rate };
}

const lines = everyLine();
const ids = new Map(lines.map((text) => [clipId(text), text]));
if (ids.size !== lines.length) throw new Error("Two lines got the same clip id. Change clipId in content/story.ts.");

const tts = await KokoroTTS.from_pretrained(MODEL, { dtype: "fp32", device: "cpu" });

if (flag("samples")) {
  const chosen = [lines[0], lines.find((line) => line.includes("Kafka switched off")), REPLIES.dizzy, REPLIES.pat].filter(Boolean);
  mkdirSync(SAMPLES, { recursive: true });
  for (const voice of SAMPLE_VOICES) {
    const parts = [];
    let rate = 24000;
    for (const text of chosen) {
      const clip = await speak(tts, text, voice);
      rate = clip.rate;
      parts.push(clip.samples, new Float32Array(Math.round(rate * 0.45)));
    }
    const joined = new Float32Array(parts.reduce((total, part) => total + part.length, 0));
    let at = 0;
    for (const part of parts) {
      joined.set(part, at);
      at += part.length;
    }
    saveMp3(joined, rate, join(SAMPLES, `${voice}.mp3`));
    console.log(`sample  ${voice}  ${(joined.length / rate).toFixed(1)} s`);
  }
  console.log(`\nListen to the files in ${SAMPLES}, then run: npm run story:voice -- --voice <name>`);
} else {
  const voice = option("voice") ?? DEFAULT_VOICE;
  if (!(voice in tts.voices)) throw new Error(`No voice called ${voice}. Choose from: ${Object.keys(tts.voices).join(", ")}`);
  const before = existsSync(MANIFEST) ? JSON.parse(readFileSync(MANIFEST, "utf8")) : { voice: null };
  const redo = flag("force") || before.voice !== voice;

  mkdirSync(CLIPS, { recursive: true });
  let made = 0;
  let seconds = 0;
  let bytes = 0;
  for (const [id, text] of ids) {
    const file = join(CLIPS, `${id}.mp3`);
    if (redo || !existsSync(file)) {
      const clip = await speak(tts, text, voice);
      saveMp3(clip.samples, clip.rate, file);
      made++;
      seconds += clip.samples.length / clip.rate;
      console.log(`${id}  ${(clip.samples.length / clip.rate).toFixed(1).padStart(4)} s  ${text}`);
    }
    bytes += statSync(file).size;
  }

  let removed = 0;
  for (const name of readdirSync(CLIPS)) {
    if (name.endsWith(".mp3") && !ids.has(name.slice(0, -4))) {
      rmSync(join(CLIPS, name));
      removed++;
    }
  }

  writeFileSync(MANIFEST, `${JSON.stringify({ voice, clips: [...ids.keys()].sort() }, null, 2)}\n`);
  console.log(
    `\n${ids.size} lines in the voice ${voice}: ${made} made (${seconds.toFixed(0)} s of speech), ` +
      `${ids.size - made} kept, ${removed} old ones removed. ${(bytes / 1024).toFixed(0)} KB in public/voice.`
  );
}

rmSync(scratch, { recursive: true, force: true });
