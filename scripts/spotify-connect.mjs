// One-time setup for the "now playing" card. Run: npm run spotify:connect
//
// 1. Create an app at https://developer.spotify.com/dashboard (Spotify Premium is required).
//    Redirect URI: http://127.0.0.1:8888/callback   API: Web API
// 2. Put SPOTIFY_CLIENT_ID and SPOTIFY_CLIENT_SECRET in .env.local.
// 3. Run this script, open the link it prints and approve. It writes SPOTIFY_REFRESH_TOKEN
//    to .env.local. The token is never printed.
import http from "node:http";
import fs from "node:fs";
import crypto from "node:crypto";

const ENV_FILE = new URL("../.env.local", import.meta.url);
const REDIRECT_URI = "http://127.0.0.1:8888/callback";
const SCOPES = "user-read-currently-playing user-read-recently-played";

const readEnv = () => (fs.existsSync(ENV_FILE) ? fs.readFileSync(ENV_FILE, "utf8") : "");
const getVar = (name) =>
  readEnv()
    .match(new RegExp(`^${name}=(.*)$`, "m"))?.[1]
    .trim()
    .replace(/^["']|["']$/g, "");

const clientId = getVar("SPOTIFY_CLIENT_ID");
const clientSecret = getVar("SPOTIFY_CLIENT_SECRET");
if (!clientId || !clientSecret) {
  console.error("Add SPOTIFY_CLIENT_ID and SPOTIFY_CLIENT_SECRET to .env.local first, then run this again.");
  process.exit(1);
}

function saveRefreshToken(token) {
  const line = `SPOTIFY_REFRESH_TOKEN=${token}`;
  const env = readEnv();
  const next = /^SPOTIFY_REFRESH_TOKEN=.*$/m.test(env)
    ? env.replace(/^SPOTIFY_REFRESH_TOKEN=.*$/m, () => line)
    : `${env}${env && !env.endsWith("\n") ? "\n" : ""}${line}\n`;
  fs.writeFileSync(ENV_FILE, next);
}

const state = crypto.randomBytes(16).toString("hex");
const authUrl = `https://accounts.spotify.com/authorize?${new URLSearchParams({
  client_id: clientId,
  response_type: "code",
  redirect_uri: REDIRECT_URI,
  scope: SCOPES,
  state,
})}`;

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url ?? "/", REDIRECT_URI);
  if (url.pathname !== "/callback") {
    res.writeHead(404).end();
    return;
  }
  const finish = (message, code) => {
    res.writeHead(code ? 400 : 200, { "Content-Type": "text/plain; charset=utf-8" }).end(message);
    console.log(message);
    server.close();
    process.exitCode = code;
  };

  if (url.searchParams.get("state") !== state) return finish("The request did not match. Run the script again.", 1);
  const code = url.searchParams.get("code");
  if (!code) return finish("Spotify access was not approved.", 1);

  const response = await fetch("https://accounts.spotify.com/api/token", {
    method: "POST",
    headers: {
      Authorization: `Basic ${Buffer.from(`${clientId}:${clientSecret}`).toString("base64")}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({ grant_type: "authorization_code", code, redirect_uri: REDIRECT_URI }),
  });
  const data = await response.json();
  if (!response.ok || !data.refresh_token) {
    return finish(`Spotify refused the request (${data.error ?? response.status}).`, 1);
  }
  saveRefreshToken(data.refresh_token);
  finish("Connected. SPOTIFY_REFRESH_TOKEN is saved in .env.local. You can close this tab.", 0);
});

server.listen(8888, "127.0.0.1", () => {
  console.log("Open this link, sign in to Spotify and approve:\n");
  console.log(authUrl);
});
