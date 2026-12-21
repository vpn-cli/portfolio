# Song picks

The "What should I play next?" section on `/about`. A visitor picks a face, gives a name and an
optional line about themselves, searches Spotify for a song, and can add a note. No sign-in.

The home page shows the newest three picks that have a song, beside what is playing, in the Spotify
band that opens "Beyond the work" (`components/recs/PlayNext.tsx`). It reads the same
`GET /api/recs` as the list, so it adds no query of its own, and its button goes to `/about#songs`.

## Turning it on

1. **Database.** The tables are `rec_visitors` and `song_recs` (migration `drizzle/0001_song_recs.sql`)
   and `song_searches`, the search cache (`drizzle/0002_song_search_cache.sql`).
   `npx drizzle-kit migrate` applies them to whichever database `DATABASE_URL` points at, so run it
   once per Neon branch (dev and production).
2. **Spotify.** Song search uses the same three keys as the now-playing card: `SPOTIFY_CLIENT_ID`,
   `SPOTIFY_CLIENT_SECRET`, `SPOTIFY_REFRESH_TOKEN` (`npm run spotify:connect`). No extra scope is
   needed. Without the keys the section still works: visitors leave a note and type the song's name.

## How it stays cheap

- **The list** (`GET /api/recs`) is one query along the primary key, 12 rows a page, and the CDN
  keeps the answer for 30 seconds (and serves it for up to a minute more while it fetches the next
  one). The database is read about twice a minute, whatever the traffic.
  The list never calls Spotify: each pick stores its own copy of the title, artist, cover and link.
- **Search** (`GET /api/recs/search?q=`) waits for a pause in typing, cancels requests the visitor
  typed past, and remembers answers in the browser. Spotify is asked about each distinct search once
  a day: see the next section.
- **Posting** (`POST /api/recs`) is one round trip to Neon: it saves the profile and adds the pick
  together. The browser sends only the Spotify track id; the server looks the track up itself.

## Search cache and Spotify's limits

Spotify doesn't publish its rate limits and counts every app on one developer account together, so
the site asks it as little as it can.

- **One day of memory.** A search is tidied first (lower case, single spaces), so "Viva  la Vida "
  and "viva la vida" are the same search. Its answer is then kept for 24 hours in three places:
  the CDN, the server's memory (the last 300 searches) and the `song_searches` table, which every
  server instance shares and which survives a deploy. Spotify is only asked when all three miss.
  Rows older than a week are deleted as new ones are written.
- **A budget for the whole site.** Across all visitors, at most 30 new searches a minute and 1,500
  a day reach Spotify. Past that, a new search answers "Too many searches" while searches the site
  already knows keep working.
- **Stopping when told to.** When Spotify answers 429, the server stops calling it until the
  `Retry-After` time it gave has passed, and nothing is retried in between. Search answers 503 with
  the same wait and the now-playing card shows what it last knew. The pause lives in each server
  instance's memory.
- **Now playing.** When nothing is playing, the "last played" answer is reused for five minutes
  instead of being asked for on every refresh.
- **Attribution.** The search box says "Search by Spotify" and every pick links to the song on
  Spotify, as the [developer policy](https://developer.spotify.com/policy) asks.

Spotify's own advice is at
<https://developer.spotify.com/documentation/web-api/concepts/rate-limits>.

## Limits

- Name 24 characters, line about you 60, note 240. Links are refused.
- From one address: 4 posts in ten minutes and 12 a day; 40 searches a minute (Arcjet, with an
  in-memory fallback when `ARCJET_KEY` is missing). Bots and data-centre addresses can't post.
  Searches the server already holds in memory are answered before this check and don't count.
- A visitor can pick a given song once.

## Moderation

Picks show as soon as they are posted: visitors don't wait for approval, and the admin page is for
looking after the list afterwards. Only if you set `RECS_MODERATION=hold` do new ones stay hidden until
you approve them.

### The admin page

Open `/admin` and sign in with `ADMIN_KEY`. It lists every pick, newest first, 40 to a page, with
filters for what is on the list and what is hidden. A Waiting filter and an Approve button appear only
while a pick waits, which happens only with `RECS_MODERATION=hold`. Each pick can be:

- **hidden** or **shown** again. A toast offers Undo for a few seconds.
- **edited**: the face, name and line about them, the song (searched on Spotify, or removed) and the
  note. The same rules as a visitor's post apply: lengths, no links, a song or a note.
- **deleted**, after a second press to confirm. There is no undo for this one.

A visitor's name and face belong to the visitor, not to one pick: editing them changes all their picks
and their scores on the typing board, and the editor says so. If they post again from the same browser,
what they type replaces the edit.

Signing in leaves a cookie that lasts 30 days and is sent only to `/admin`. It holds an expiry and a
signature made with `ADMIN_KEY`, so changing the key signs every browser out. Sign-in allows five
tries in fifteen minutes from one address. The page opens without the intro and makes no sounds, and
once signed in, the browser is left out of analytics, as `?me=1` does (`?me=0` undoes it).

### With curl

The same list and status change, for scripts:

```bash
# everything posted, newest first, with its id and status
curl -H "x-admin-key: $ADMIN_KEY" https://<site>/api/admin/recs

# take one off the list, or approve / put one back with "visible"
curl -X PATCH -H "x-admin-key: $ADMIN_KEY" -H "content-type: application/json" \
     -d '{"id": 12, "status": "hidden"}' https://<site>/api/admin/recs
```

The public list is cached for up to a minute and a half, so a change shows there shortly after.

## Who a visitor is

The server gives each visitor a random id in an `httpOnly` cookie (`rec_vid`, sent only to
`/api/recs`, kept for a year). Posting again with the same cookie updates their name and face
everywhere. The browser also remembers the profile in `localStorage`, so a returning visitor sees
"posting as" with their face and name already filled in, and an Edit button to change them.

The typing board on the home page knows visitors the same way (`docs/typing-board.md`): its endpoint,
`/api/recs/typing`, gets the same cookie, and the face and name are shared.

There are no accounts, so this is per browser. On another device, in a private window or after
clearing site data, the visitor picks a face and name again and counts as someone new.
