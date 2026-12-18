# The typing board

"They beat me" closes the typing test on the home page (`components/typing/Board.tsx`): everyone who
typed faster than Vipin's best (`VIPIN_BEST_WPM` in `components/typing/best.ts`), fastest first, for the
length of test that is chosen. A visitor who beats the number can put their score on it with a face and
a name, the same ones the song picks use. No sign-in.

## Turning it on

The table is `typing_scores` (migration `drizzle/0003_typing_scores.sql`). Like the song picks'
tables, `npx drizzle-kit migrate` applies it to whichever database `DATABASE_URL` points at, so run it
once per Neon branch (dev and production). Until it exists, the board answers "The board is resting".

## How a score gets on the board

The browser never sends a number. It sends the words the test showed, up to the one being typed when
the clock stopped, and what was typed for each. `POST /api/recs/typing` scores them again with the same
function the test uses (`scoreOf` in `lib/typing-shared.ts`) and refuses a run the test couldn't have
produced (`checkRun` in `lib/typing.ts`):

- a word that isn't in the test's list, or the same word twice in a row (the test never does that);
- a typed word with a space in it, or over-typed by more than the test allows;
- a list of words that doesn't match what was typed;
- a test that isn't 15 or 30 seconds long;
- a score over 300 words a minute, which is treated as a script, not a person;
- a score that doesn't beat Vipin's best.

The table checks the same ranges again (`seconds in (15, 30)`, `wpm between 1 and 300`).

Someone who reads the code can still make up a run that passes. That is what the rate limits and
moderation below are for.

## One score per visitor

Each visitor keeps one score per length of test. A faster run replaces it and moves its date on; a
slower one leaves it, and the visitor is told their best stays. The board lists the fastest
eight for each length, only scores that still beat `VIPIN_BEST_WPM`, so raising that number takes
slower scores off without touching the table.

The visitor is the one the song picks know: the endpoint sits under `/api/recs`, so the `rec_vid`
cookie (path `/api/recs`) reaches it, and the face and name live in `rec_visitors`. Changing them on
either updates both. The board's form has no line about you, so it never clears one set on the song
picks.

## Limits

- From one address: 6 scores in ten minutes and 20 a day (Arcjet, with an in-memory fallback when
  `ARCJET_KEY` is missing). Bots and data-centre addresses can't post. A refused run doesn't use up a turn.
- Name 24 characters, with the song picks' rules: no links, no keyboard mashing.
- The board (`GET /api/recs/typing`) is cached by the CDN for 30 seconds and served for up to a minute
  more while the next copy is fetched, like the song list.

## Moderation

`RECS_MODERATION=hold` holds new scores, like new song picks, until you approve them. Either way:

```bash
# every score, newest first, with its id and status
curl -H "x-admin-key: $ADMIN_KEY" https://<site>/api/admin/typing

# take one off the board, or approve / put one back with "visible"
curl -X PATCH -H "x-admin-key: $ADMIN_KEY" -H "content-type: application/json" \
     -d '{"id": 3, "status": "hidden"}' https://<site>/api/admin/typing
```

A score you hid stays hidden when its visitor posts a faster one.
