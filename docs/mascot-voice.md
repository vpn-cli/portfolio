# Mochi: the mascot's lines, voice and giggle

Mochi is the small robot in the corner that tells each page's story. She is fond of Vipin and a little
sarcastic about it, blushes when patted or when she admits she is biased, and now and then asks for a pat.

## Where things are

- `content/story.ts` holds everything she can say: the chapters of each page, the replies to being
  waved at, spun or having her name typed (`REPLIES`), what she says after a pat (`PAT_REPLIES`),
  her requests for a pat (`ASKS`) and her word on a finished typing test (`TYPING_REACTIONS`). A line
  with `blush: true` makes her blush while she says it.
  The facts in the lines come from the résumé and the project READMEs; only the jokes are hers.
- `components/narrator/Narrator.tsx` decides what she says and when. With the bubble closed she asks
  for a pat after 40 seconds, then every 90, at most three times a page, never in a hidden tab and
  never after the visitor has stopped the story.
- When the typing test ends, `TypingTest` sends a `typing:result` event on `window`. She answers with
  a line for how the result stands against Vipin's best (`tierOf` in `components/typing/best.ts`,
  the same bands as the result card's verdict), taking turns within each band. The lines have no
  numbers, so one clip fits every score. She stays silent on pages without a story and once the
  visitor has stopped it.
- `components/three/MascotScene.tsx` draws the blush: the cheeks grow and deepen for a few seconds.

## Voice

The speaker button in her bubble reads the story aloud. The voice is recorded ahead of time, one clip
per line, so every visitor hears the same voice whatever their browser or device.

- `scripts/story-voice/generate.mjs` reads the lines and speaks each one with
  [Kokoro](https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX), an open speech model that
  runs on this machine. No text is sent to a service and nothing runs when a visitor loads the site.
- Each clip is saved as `public/voice/<id>.mp3` (mono, 24 kHz, 48 kbit/s). The id comes from the
  line's words (`clipId` in `content/story.ts`), and `content/story-voice.json` lists the ids and
  names the voice, currently `af_bella`.
- `components/narrator/voice.ts` plays the clip for the line on screen and fetches the next line's
  clip early so it starts without a gap. Her mouth moves until the clip ends.

A line without a clip (for example one that was just reworded) is read by the browser's own voice,
and the dev console says which line it was.

## Giggle

When she is patted she giggles, then says one of the pat replies. The bubble shows "Hehe" and the pat
count; the voice leaves those to the giggle. The giggle is a recording of a person, not the speech model:

- File: `public/sounds/giggle.mp3`.
- Source: ["girl_giggling" by Isaaaca](https://freesound.org/people/Isaaaca/sounds/737452/) on
  Freesound, itself cut from
  ["Girl Giggling Cutely" by mvVoiceActing](https://freesound.org/people/mvVoiceActing/sounds/219769/).
  Both are Creative Commons 0 (public domain), so no credit is required. The file here is Freesound's
  MP3 preview, converted to mono, trimmed and levelled.

Every pat gets the giggle, also with the voice off and the site's sounds off: a pat is a click on her,
so the visitor asked for it. Nothing else she does makes a sound unless the voice is on.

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

Without `--voice` the generator keeps the voice the clips already have. If the model stresses a word
wrongly, add a spelling for it to `SAY` in the generator; only the voice uses it, the words on screen
stay as written.
