# Song picks

The "What should I play next?" section on `/about`. A visitor picks a face, gives a name and an
optional line about themselves, searches Spotify for a song, and can add a note. No sign-in.

## Turning it on

1. **Database.** The tables are `rec_visitors` and `song_recs` (migration `drizzle/0001_song_recs.sql`).
   `npx drizzle-kit migrate` applies it to whichever database `DATABASE_URL` points at, so run it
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
  typed past, and remembers answers in the browser. The CDN keeps each search for an hour and the
  server keeps the last 300, so Spotify is asked once per distinct search.
- **Posting** (`POST /api/recs`) is one round trip to Neon: it saves the profile and adds the pick
  together. The browser sends only the Spotify track id; the server looks the track up itself.

## Limits

- Name 24 characters, line about you 60, note 240. Links are refused.
- From one address: 4 posts in ten minutes and 12 a day; 40 searches a minute (Arcjet, with an
  in-memory fallback when `ARCJET_KEY` is missing). Bots and data-centre addresses can't post.
- A visitor can pick a given song once.

## Moderation

Picks show as soon as they are posted. Set `RECS_MODERATION=hold` to keep new ones hidden until you
approve them. Either way:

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
`/api/recs`). Posting again with the same cookie updates their name and face everywhere. The browser
also remembers the profile in `localStorage` to fill the form in next time.
