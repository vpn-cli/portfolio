// Vipin's own browsers are left out of analytics, so testing the site doesn't count as a visit.
// Opening any page with ?me=1 marks this browser for good; ?me=0 undoes it.
const KEY = "portfolio:me";

let checkedUrl = false;

function readUrlOnce(): void {
  if (checkedUrl) return;
  checkedUrl = true;

  const url = new URL(window.location.href);
  const me = url.searchParams.get("me");
  if (me !== "1" && me !== "0") return;

  try {
    if (me === "1") window.localStorage.setItem(KEY, "1");
    else window.localStorage.removeItem(KEY);
  } catch {}

  // Take the switch out of the address bar so it isn't bookmarked or shared by accident.
  url.searchParams.delete("me");
  window.history.replaceState(window.history.state, "", url.pathname + url.search + url.hash);
}

/** Marks this browser as the owner's for good, as ?me=1 does. The admin page calls it once signed in. */
export function markOwnerBrowser(): void {
  try {
    window.localStorage.setItem(KEY, "1");
  } catch {}
}

export function isOwnerBrowser(): boolean {
  if (typeof window === "undefined") return false;
  readUrlOnce();
  try {
    return window.localStorage.getItem(KEY) === "1";
  } catch {
    return false;
  }
}
