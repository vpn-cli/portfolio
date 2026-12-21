"use client";

import { startTransition, useEffect, useRef, useState, useTransition } from "react";
import { SiSpotify } from "react-icons/si";
import { toast } from "sonner";
import { changeStatus, editPick, removePick } from "@/app/admin/actions";
import { Avatar, avatarLabel } from "@/components/recs/avatars";
import { Cover, ago, useSongSearch } from "@/components/recs/parts";
import type { ActionResult, AdminPick, PickStatus } from "@/lib/admin-shared";
import { markOwnerBrowser } from "@/lib/owner-visit";
import { AVATAR_IDS, REC_LIMITS, type AvatarId, type TrackPick, type TrackResult } from "@/lib/recs-shared";

const STATE: Record<PickStatus, string> = {
  visible: "On the list",
  pending: "Waiting for approval",
  hidden: "Hidden",
};

// A toast for a change that can be taken back. Its Undo is quiet, like the rest of this page.
function undoable(message: string, undo: () => void) {
  const id = `admin-${Date.now()}`;
  toast(message, {
    id,
    duration: 6000,
    action: (
      <button
        type="button"
        className="adm-toast-undo"
        data-sound="none"
        onClick={() => {
          toast.dismiss(id);
          undo();
        }}
      >
        Undo
      </button>
    ),
  });
}

function restoreStatus(id: number, status: PickStatus) {
  startTransition(async () => {
    const result = await changeStatus(id, status);
    if ("error" in result) toast(result.error);
  });
}

/** What a finished change says in a toast, and how to take it back if it can be. */
type Notice = { message: string; undo?: () => void };

export function PickList({ picks, canSearch, empty }: { picks: AdminPick[]; canSearch: boolean; empty: string }) {
  const listRef = useRef<HTMLOListElement>(null);
  // The row whose action may take it off this view. If it goes, the keyboard carries on from the row
  // that takes its place.
  const leaving = useRef<number | null>(null);
  // Kept here, not in the row, because a row that is deleted or filtered out never gets to say it.
  const [notice, setNotice] = useState<Notice | null>(null);

  // Whoever gets this far is the owner: leave this browser out of analytics, as ?me=1 does.
  useEffect(() => markOwnerBrowser(), []);

  // A change is announced when the list on screen shows it, not when the server answers.
  useEffect(() => {
    if (!notice) return;
    if (notice.undo) undoable(notice.message, notice.undo);
    else toast(notice.message);
  }, [notice]);

  useEffect(() => {
    const index = leaving.current;
    leaving.current = null;
    if (index === null) return;
    const focused = document.activeElement;
    if (focused && focused !== document.body && focused.isConnected) return;
    const rows = listRef.current?.children;
    const next = rows?.length ? (rows[Math.min(index, rows.length - 1)] as HTMLElement) : null;
    (next ?? document.getElementById("admin-title"))?.focus();
  }, [picks]);

  if (!picks.length) {
    return (
      <div className="rec-empty adm-empty">
        <p className="rec-empty-hand">{empty}</p>
      </div>
    );
  }

  return (
    <ol ref={listRef} className="adm-list">
      {picks.map((pick, index) => (
        <PickRow
          key={pick.id}
          pick={pick}
          canSearch={canSearch}
          onAction={(mayLeave) => (leaving.current = mayLeave ? index : null)}
          onDone={setNotice}
        />
      ))}
    </ol>
  );
}

type Mode = "view" | "edit" | "delete";
type ButtonRef = React.RefObject<HTMLButtonElement | null>;

function PickRow({
  pick,
  canSearch,
  onAction,
  onDone,
}: {
  pick: AdminPick;
  canSearch: boolean;
  onAction: (mayLeave: boolean) => void;
  onDone: (notice: Notice) => void;
}) {
  const [mode, setMode] = useState<Mode>("view");
  const [doing, setDoing] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, startAction] = useTransition();
  const editRef = useRef<HTMLButtonElement>(null);
  const deleteRef = useRef<HTMLButtonElement>(null);
  const keepRef = useRef<HTMLButtonElement>(null);
  // The button to hand the keyboard back to once the editor or the question closes.
  const returnTo = useRef<ButtonRef | null>(null);
  const nameId = `pick-${pick.id}-name`;

  // Runs after the commit, so after a save the keyboard waits for the refreshed row.
  useEffect(() => {
    if (mode === "delete") keepRef.current?.focus();
    if (mode === "view" && returnTo.current) {
      returnTo.current.current?.focus();
      returnTo.current = null;
    }
  }, [mode]);

  const close = (back: ButtonRef) => {
    returnTo.current = back;
    setMode("view");
  };

  const act = (label: string, work: () => Promise<ActionResult>, notice: Notice) => {
    setError(null);
    setDoing(label);
    onAction(true);
    startAction(async () => {
      const result = await work();
      // State set after an await needs a transition of its own. Without one it lands before the
      // refreshed list does, and the row shows its old state again for a moment.
      startAction(() => {
        if ("error" in result) {
          onAction(false);
          setError(result.error);
        } else {
          onDone(notice);
        }
      });
    });
  };

  const setStatus = (next: PickStatus) => {
    const before = pick.status;
    const label = next === "hidden" ? "hide" : before === "pending" ? "approve" : "show";
    const message = next === "hidden" ? "Hidden from the list" : before === "pending" ? "Approved" : "Back on the list";
    act(label, () => changeStatus(pick.id, next), { message, undo: () => restoreStatus(pick.id, before) });
  };

  const remove = () => act("delete", () => removePick(pick.id), { message: "Pick deleted" });

  if (mode === "edit") {
    return (
      <li className="adm-pick" data-status={pick.status} data-mode="edit">
        <PickEditor
          pick={pick}
          canSearch={canSearch}
          onClose={(saved) => {
            if (saved) onDone({ message: "Changes saved" });
            close(editRef);
          }}
        />
      </li>
    );
  }

  return (
    <li className="adm-pick" data-status={pick.status} tabIndex={-1} aria-labelledby={nameId} aria-busy={busy || undefined}>
      <Avatar id={pick.avatar} className="rec-face-sm" />
      <div className="adm-pick-body">
        <p className="rec-by" id={nameId}>
          <span className="rec-name">{pick.name}</span>
          {pick.tagline && <span className="rec-tag">{pick.tagline}</span>}
        </p>
        {pick.track && <TrackLink track={pick.track} />}
        {pick.note && <p className="rec-note">{pick.note}</p>}
        <p className="adm-meta">
          <span className="adm-state">{STATE[pick.status]}</span>
          <span className="adm-when">
            <span aria-hidden="true">·</span>
            <When iso={pick.at} />
          </span>
        </p>
      </div>

      {mode === "delete" ? (
        <div
          className="adm-actions adm-confirm"
          role="group"
          aria-labelledby={`${nameId}-ask`}
          onKeyDown={(event) => {
            if (event.key !== "Escape" || busy) return;
            close(deleteRef);
          }}
        >
          <p id={`${nameId}-ask`} className="adm-confirm-text">
            Delete this pick for good?
          </p>
          <button type="button" className="btn-secondary rec-small-btn adm-danger" onClick={remove} disabled={busy}>
            {busy ? "Deleting…" : "Delete it"}
          </button>
          <button
            ref={keepRef}
            type="button"
            className="btn-secondary rec-small-btn"
            disabled={busy}
            onClick={() => close(deleteRef)}
          >
            Keep it
          </button>
        </div>
      ) : (
        <div className="adm-actions" role="group" aria-label={`${pick.name}’s pick`}>
          {pick.status === "pending" && (
            <button type="button" className="btn-primary rec-small-btn" onClick={() => setStatus("visible")} disabled={busy}>
              {busy && doing === "approve" ? "Approving…" : "Approve"}
            </button>
          )}
          {pick.status === "hidden" ? (
            <button type="button" className="btn-secondary rec-small-btn" onClick={() => setStatus("visible")} disabled={busy}>
              {busy && doing === "show" ? "Showing…" : "Show"}
            </button>
          ) : (
            <button type="button" className="btn-secondary rec-small-btn" onClick={() => setStatus("hidden")} disabled={busy}>
              {busy && doing === "hide" ? "Hiding…" : "Hide"}
            </button>
          )}
          <button ref={editRef} type="button" className="btn-secondary rec-small-btn" onClick={() => setMode("edit")} disabled={busy}>
            Edit
          </button>
          <button ref={deleteRef} type="button" className="btn-secondary rec-small-btn" onClick={() => setMode("delete")} disabled={busy}>
            Delete
          </button>
        </div>
      )}

      <p className="rec-error adm-row-error" role="alert">
        {error}
      </p>
    </li>
  );
}

function TrackLink({ track }: { track: TrackPick }) {
  return (
    <a
      className="rec-track adm-track"
      href={track.url}
      target="_blank"
      rel="noopener noreferrer"
      data-cursor-label="Open in Spotify"
      aria-label={`${track.title} by ${track.artists}, opens in Spotify`}
    >
      <Cover src={track.artwork} size={48} />
      <span className="rec-track-text">
        <span className="rec-title">{track.title}</span>
        <span className="rec-artists">{track.artists}</span>
      </span>
      <SiSpotify className="rec-spotify" aria-hidden="true" />
    </a>
  );
}

// Said the way the public list says it. The exact time, in this browser's time zone, shows on hover.
function When({ iso }: { iso: string }) {
  const ref = useRef<HTMLTimeElement>(null);
  useEffect(() => {
    ref.current?.setAttribute("title", new Date(iso).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" }));
  }, [iso]);
  return (
    <time ref={ref} dateTime={iso} suppressHydrationWarning>
      {ago(iso)}
    </time>
  );
}

type Song = { kind: "keep" } | { kind: "remove" } | { kind: "new"; track: TrackResult };

function PickEditor({
  pick,
  canSearch,
  onClose,
}: {
  pick: AdminPick;
  canSearch: boolean;
  onClose: (saved: boolean) => void;
}) {
  const base = `pick-${pick.id}-edit`;
  const [name, setName] = useState(pick.name);
  const [avatar, setAvatar] = useState<AvatarId>(pick.avatar);
  const [tagline, setTagline] = useState(pick.tagline ?? "");
  const [note, setNote] = useState(pick.note ?? "");
  const [song, setSong] = useState<Song>({ kind: "keep" });
  const [error, setError] = useState<string | null>(null);
  const [saving, startSaving] = useTransition();
  const nameRef = useRef<HTMLInputElement>(null);

  useEffect(() => nameRef.current?.focus(), []);

  const track: TrackPick | null = song.kind === "new" ? song.track : song.kind === "keep" ? pick.track : null;
  const left = REC_LIMITS.note - [...note].length;

  // The name and face belong to the visitor, not to this pick.
  const elsewhere = [
    pick.otherPicks === 1 ? "their other pick" : pick.otherPicks > 1 ? `their ${pick.otherPicks} other picks` : "",
    pick.scores > 0 ? "the typing board" : "",
  ]
    .filter(Boolean)
    .join(" and ");
  const hint = elsewhere
    ? `The name and face also show on ${elsewhere}, so the change lands there too. If they post again, what they type replaces it.`
    : "If they post again, the name and face they use replace these.";

  const save = (event: React.FormEvent) => {
    event.preventDefault();
    if (saving) return;
    if (!name.trim()) {
      setError("Add a name.");
      nameRef.current?.focus();
      return;
    }
    if (!track && !note.trim()) {
      setError("A pick needs a song or a note. Add one, then save.");
      return;
    }
    setError(null);
    startSaving(async () => {
      const result = await editPick({
        id: pick.id,
        name,
        avatar,
        tagline,
        note,
        song: song.kind === "new" ? { kind: "new", id: song.track.id } : song,
      });
      // As in a row's actions: its own transition, so the editor stays until the saved row is ready.
      startSaving(() => {
        if ("error" in result) setError(result.error);
        else onClose(true);
      });
    });
  };

  return (
    <form className="adm-edit" onSubmit={save} noValidate aria-labelledby={`${base}-title`}>
      <h2 id={`${base}-title`} className="adm-edit-title">
        Edit {pick.name}’s pick
      </h2>

      <fieldset className="rec-field">
        <legend className="rec-label">Face</legend>
        <div className="rec-faces">
          {AVATAR_IDS.map((id) => (
            <label key={id} className="rec-face">
              <input type="radio" name={`${base}-avatar`} value={id} checked={avatar === id} onChange={() => setAvatar(id)} />
              <Avatar id={id} />
              <span className="sr-only">{avatarLabel(id)}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="adm-edit-pair">
        <div className="rec-field">
          <label className="rec-label" htmlFor={`${base}-name`}>
            Name
          </label>
          <input
            ref={nameRef}
            id={`${base}-name`}
            className="rec-input"
            value={name}
            onChange={(event) => setName(event.target.value)}
            maxLength={REC_LIMITS.name}
            autoComplete="off"
            required
            aria-describedby={`${base}-hint`}
          />
        </div>
        <div className="rec-field">
          <label className="rec-label" htmlFor={`${base}-tagline`}>
            Line about them <span className="rec-optional">(optional)</span>
          </label>
          <input
            id={`${base}-tagline`}
            className="rec-input"
            value={tagline}
            onChange={(event) => setTagline(event.target.value)}
            maxLength={REC_LIMITS.tagline}
            autoComplete="off"
            aria-describedby={`${base}-hint`}
          />
        </div>
      </div>
      <p id={`${base}-hint`} className="rec-fine adm-edit-hint">
        {hint}
      </p>

      <SongField base={base} original={pick.track} song={song} setSong={setSong} canSearch={canSearch} />

      <div className="rec-field">
        <label className="rec-label" htmlFor={`${base}-note`}>
          Note {track && <span className="rec-optional">(optional)</span>}
        </label>
        <textarea
          id={`${base}-note`}
          className="rec-input"
          rows={3}
          value={note}
          onChange={(event) => setNote(event.target.value)}
          maxLength={REC_LIMITS.note}
          aria-describedby={`${base}-left`}
        />
        <p id={`${base}-left`} className="rec-fine" hidden={left > 40}>
          {left} characters left
        </p>
      </div>

      <div className="rec-send">
        <button type="submit" className="btn-primary" disabled={saving}>
          {saving ? "Saving…" : "Save changes"}
        </button>
        <button type="button" className="btn-secondary" onClick={() => onClose(false)} disabled={saving}>
          Cancel
        </button>
      </div>
      <p className="rec-error" role="alert">
        {error}
      </p>
    </form>
  );
}

function SongField({
  base,
  original,
  song,
  setSong,
  canSearch,
}: {
  base: string;
  original: TrackPick | null;
  song: Song;
  setSong: (song: Song) => void;
  canSearch: boolean;
}) {
  const [searching, setSearching] = useState(false);
  const [query, setQuery] = useState("");
  const { results, searching: looking, problem } = useSongSearch(searching ? query : "");
  const searchRef = useRef<HTMLInputElement>(null);
  const changeRef = useRef<HTMLButtonElement>(null);

  const track = song.kind === "new" ? song.track : song.kind === "keep" ? original : null;

  const start = () => {
    setSearching(true);
    requestAnimationFrame(() => searchRef.current?.focus());
  };
  const stop = () => {
    setSearching(false);
    setQuery("");
    requestAnimationFrame(() => changeRef.current?.focus());
  };
  const choose = (picked: TrackResult) => {
    setSong(picked.id === original?.id ? { kind: "keep" } : { kind: "new", track: picked });
    stop();
  };

  if (searching) {
    return (
      <div className="rec-field">
        <label className="rec-label" htmlFor={`${base}-search`}>
          Song
        </label>
        <div className="adm-search">
          <input
            ref={searchRef}
            id={`${base}-search`}
            className="rec-input"
            type="text"
            inputMode="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={(event) => {
              // Enter takes the first song found; it never saves the form.
              if (event.key === "Enter") {
                event.preventDefault();
                if (results?.[0]) choose(results[0]);
              } else if (event.key === "Escape") {
                event.preventDefault();
                stop();
              }
            }}
            maxLength={REC_LIMITS.queryMax}
            placeholder="Search a song or an artist"
            autoComplete="off"
            spellCheck={false}
            enterKeyHint="search"
          />
          <button type="button" className="btn-secondary rec-small-btn" onClick={stop}>
            Cancel
          </button>
        </div>
        {(results !== null || looking || problem) && (
          <div className="rec-results">
            {results && results.length > 0 && (
              <ul aria-label="Songs found" data-lenis-prevent>
                {results.map((result) => (
                  <li key={result.id}>
                    <button type="button" className="rec-option adm-option" onClick={() => choose(result)}>
                      <Cover src={result.thumb} size={40} />
                      <span className="rec-track-text">
                        <span className="rec-option-title">{result.title}</span>
                        <span className="rec-artists">{result.artists}</span>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
            {looking && !results?.length && <p className="rec-results-note">Searching…</p>}
            {!looking && results?.length === 0 && (
              <p className="rec-results-note">Nothing found for that. Try the artist’s name too.</p>
            )}
            {problem && <p className="rec-results-note">{problem}</p>}
          </div>
        )}
        <p className="sr-only" role="status">
          {results ? `${results.length} songs found.` : ""}
        </p>
        <p className="rec-fine rec-by-spotify">
          <SiSpotify aria-hidden="true" />
          Search by Spotify
        </p>
      </div>
    );
  }

  return (
    <div className="rec-field">
      <p className="rec-label" id={`${base}-song`}>
        Song
      </p>
      <div className="rec-picked" role="group" aria-labelledby={`${base}-song`}>
        {track ? (
          <>
            <Cover src={track.artwork} size={56} />
            <p className="rec-track-text">
              <span className="rec-title">{track.title}</span>
              <span className="rec-artists">{track.artists}</span>
            </p>
          </>
        ) : (
          <p className="adm-nosong">{original ? "The song comes off when you save." : "No song on this pick."}</p>
        )}
        <div className="adm-song-actions">
          {canSearch && (
            <button ref={changeRef} type="button" className="btn-secondary rec-small-btn" onClick={start}>
              {track ? "Change" : "Add a song"}
            </button>
          )}
          {song.kind !== "keep" ? (
            <button type="button" className="btn-secondary rec-small-btn" onClick={() => setSong({ kind: "keep" })}>
              Undo
            </button>
          ) : (
            track && (
              <button type="button" className="btn-secondary rec-small-btn" onClick={() => setSong({ kind: "remove" })}>
                Remove
              </button>
            )
          )}
        </div>
      </div>
      {!canSearch && <p className="rec-fine">Song search is off until the Spotify keys are set.</p>}
    </div>
  );
}
