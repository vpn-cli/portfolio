# The mascot's voice

Pin can read the story aloud (the speaker button in its bubble). The voice is recorded ahead of
time, one clip per line, so every visitor hears the same voice whatever their browser or device.

## How it works

- `content/story.ts` holds every line Pin can say: the chapters of each page and the short replies
  to being waved at, spun or patted (`REPLIES`).
- `scripts/story-voice/generate.mjs` reads those lines and speaks each one with
  [Kokoro](https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX), an open speech model that
  runs on this machine. No text is sent to a service and nothing runs when a visitor loads the site.
- Each clip is saved as `public/voice/<id>.mp3` (mono, 24 kHz, 48 kbit/s). The id comes from the
  line's words (`clipId` in `content/story.ts`), and `content/story-voice.json` lists the ids.
- `components/narrator/voice.ts` plays the clip for the line on screen and fetches the next line's
  clip early so it starts without a gap. The mascot's mouth moves until the clip ends.

A line without a clip (for example one that was just reworded) is read by the browser's own voice,
and the dev console says which line it was. The pat count changes with every pat, so the bubble
shows the count while the voice says the plain "Hehe. Thank you."

## After changing a line

```bash
cd scripts/story-voice && npm install   # once; about 400 MB, and the model downloads on first run
cd ../.. && npm run story:voice         # makes clips for new lines, removes clips no line uses
```

Needs `ffmpeg` on the PATH. Commit the changed files in `public/voice/` and `content/story-voice.json`.

## Choosing another voice

```bash
npm run story:voice -- --samples          # writes one file per voice to scripts/story-voice/samples/
npm run story:voice -- --voice am_puck    # makes every clip again in that voice
```

The voice in use is recorded in `content/story-voice.json`. If the model stresses a word wrongly, add
a spelling for it to `SAY` in the generator; only the voice uses it, the words on screen stay as written.
