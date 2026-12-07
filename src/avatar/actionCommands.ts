/**
 * ACTION COMMANDS — the construct DOES, not just says
 * (owner orders 2026-12-07): "Open a browser. Open YouTube."
 * opens the construct's own browser view; "Go play Michael
 * Jackson Thriller" types the title into the YouTube view's
 * search, searches, and plays the top result.
 *
 * This module is the pure half: it reads one line of command
 * text — typed in the bar, or spoken through the same voice
 * input the bar already takes (both roads arrive as the same
 * command text in the stage's handler) — and returns the
 * action it names, or null when the line names no action, so
 * the rest of the command chain keeps the line. The stage
 * executes: the views are the house's own windows (the
 * Player for YouTube, the Browser window for the web), and
 * both ride the FloatingWindow base — so the Part B
 * presentation stands for them too: the view rises in its
 * own container, the deity steps aside, and putting it away
 * fades it back.
 *
 * The report lines live here too, so what the construct says
 * it did is pinned by tests: it reports the action in the
 * bubble in plain words, and a thing it cannot do says so
 * plainly. Nothing here touches the voice — Osiris's voice
 * does not change (owner order 2026-12-07); these are words
 * he says, in the voice he already has.
 *
 * YouTube is first-class, the way the house already treats
 * it: its view is the Player, whose search embed plays the
 * top result for a name and whose direct embed plays a link
 * — the embeddable road YouTube itself offers. Other sites
 * open in the Browser window; a site that refuses to stand
 * inside another page shows the window's standing note and
 * its direct road, and the report never pretends a page
 * stood when it did not.
 *
 * Plain TS, no I/O — the stage and the windows do the work.
 */

export type ActionCommand =
  | { kind: "open-browser"; url: string | null; name: string }
  | { kind: "search-youtube"; query: string }
  | { kind: "search-construct"; query: string }
  | { kind: "translate"; text: string; language: string | null }
  | { kind: "security-record" }
  | { kind: "close-view"; target: "player" | "browser" | "any" };

/** Named sites the browser knows by name alone. YouTube is
 *  deliberately absent — it opens in its own view (the
 *  Player), through the stage's standing road. */
const NAMED_SITES: Record<string, { url: string; name: string }> = {
  google: { url: "https://www.google.com", name: "Google" },
  wikipedia: { url: "https://en.wikipedia.org", name: "Wikipedia" },
  github: { url: "https://github.com", name: "GitHub" },
  facebook: { url: "https://www.facebook.com", name: "Facebook" },
  instagram: { url: "https://www.instagram.com", name: "Instagram" },
  twitter: { url: "https://x.com", name: "X" },
  x: { url: "https://x.com", name: "X" },
};

function clean(text: string): string {
  return text.toLowerCase().replace(/\s+/g, " ").trim().replace(/[.!]+$/, "");
}

/** A token that carries its own address: a full URL, or a
 *  dotted host (example.com, en.wikipedia.org/wiki/…). */
function urlFromToken(token: string): { url: string; name: string } | null {
  const t = token.trim();
  if (/^https?:\/\/\S+$/i.test(t)) {
    try {
      return { url: t, name: new URL(t).hostname.replace(/^www\./, "") };
    } catch {
      return null;
    }
  }
  if (/^[a-z0-9-]+(\.[a-z0-9-]+)+(\/\S*)?$/i.test(t) && !t.includes(" ")) {
    return { url: `https://${t}`, name: t.split("/")[0]?.replace(/^www\./, "") ?? t };
  }
  return null;
}

/**
 * Read one command line for an ACTION. Returns null when
 * the line names none — the ordinary command chain keeps it.
 */
export function parseActionCommand(rawText: string): ActionCommand | null {
  const text = clean(rawText);

  // SECURITY RECORD (owner order 2026-12-07): his typed
  // command — "security record" — is a trigger for the
  // standing Stop Safety recording (lawBase + stop mode,
  // 2026-11-26). The parse is EXACT and anchored on
  // purpose: the phrase must be the whole command (with at
  // most a "start" / "montu" lead), so an ordinary line
  // that merely mentions a security record stays with the
  // ordinary chain and starts nothing. The stage opens the
  // Stop Safety window carrying the start intent; the
  // recording itself still starts only through the guarded
  // server path — operator session re-verified, a camera
  // whose hearing is armed, the ALL-STOP refusing — the
  // same gates the panel button passes. The typed phrase
  // opens the door; it does not pick the lock.
  if (
    /^(?:(?:start|begin)\s+(?:the\s+)?)?security\s+record(?:ing)?$/.test(text) ||
    /^montu[,:]?\s+(?:start\s+(?:the\s+)?)?security\s+record(?:ing)?$/.test(text) ||
    /^security\s+record\s+(?:on|now|start)$/.test(text)
  ) {
    return { kind: "security-record" };
  }

  // PUT IT AWAY: "close the player", "close youtube", "close
  // the browser", "put it away", "put the player away".
  if (/^(?:put it away|close it|put that away)$/.test(text)) {
    return { kind: "close-view", target: "any" };
  }
  const close =
    /^(?:close|shut|dismiss)\s+(?:the\s+)?(player|youtube|browser|video|music|view|window)$/.exec(text) ??
    /^put\s+(?:the\s+)?(player|youtube|browser|video|music|view|window)\s+away$/.exec(text);
  if (close?.[1]) {
    return { kind: "close-view", target: close[1] === "browser" ? "browser" : "player" };
  }

  // THE BATCOMPUTER PULL (Part G-1): "search for X", "search
  // the construct for X", "find X", "look up X" — one search
  // across every room, UNLESS the line names YouTube (its own
  // road below) or a room of the house (those fall to the
  // construct search too — every room is searched and the
  // hits name their rooms). The plain "search X" form is NOT
  // claimed: too many ordinary lines begin that way.
  const constructSearch =
    /^(?:search|find|look up)\s+(?:the\s+construct\s+)?for\s+(.+)$/.exec(text) ??
    /^search\s+(?:memory|the ledger|the case room|notifications?|patrol|invoices?|everything)\s+for\s+(.+)$/.exec(text);
  if (constructSearch?.[1] && !/youtube/.test(text)) {
    return { kind: "search-construct", query: constructSearch[1].trim() };
  }

  // MOTHER BOX — TRANSLATION (comic amendment, 2026-12-07):
  // "translate hello to spanish", "translate this: …",
  // "how do you say … in french". His translator work is a
  // first-class door, reachable from the bar like every
  // other operator function.
  const translateTo = /^translate\s+(.+?)\s+(?:in)?to\s+([a-z][a-z\s]*)$/.exec(text);
  if (translateTo?.[1] && translateTo[2]) {
    return { kind: "translate", text: translateTo[1].trim(), language: translateTo[2].trim() };
  }
  const translateBare = /^translate\s+(?:this\s*:\s*)?(.+)$/.exec(text);
  if (translateBare?.[1]) {
    return { kind: "translate", text: translateBare[1].trim(), language: null };
  }
  const howSay = /^how do you say\s+(.+?)\s+in\s+([a-z][a-z\s]*)$/.exec(text);
  if (howSay?.[1] && howSay[2]) {
    return { kind: "translate", text: howSay[1].trim(), language: howSay[2].trim() };
  }

  // SEARCH YOUTUBE: "search youtube for X", "search for X on
  // youtube", "look up X on youtube".
  const search =
    /^(?:search|look up)\s+(?:on\s+)?youtube\s+(?:for\s+)?(.+)$/.exec(text) ??
    /^(?:search|look up)\s+(?:for\s+)?(.+?)\s+on\s+youtube$/.exec(text);
  if (search?.[1]) return { kind: "search-youtube", query: search[1].trim() };

  // OPEN THE BROWSER: "open a browser", "open the browser",
  // "open browser", and "open <site>" for a named or addressed
  // site other than YouTube (YouTube's own road is the
  // stage's: its view is the Player).
  if (/^open\s+(?:a\s+|the\s+)?browser$/.test(text)) {
    return { kind: "open-browser", url: null, name: "the web" };
  }
  const openSite = /^open\s+(?:the\s+|a\s+)?(\S+(?:\s+\S+)?)$/.exec(text);
  if (openSite?.[1]) {
    const token = openSite[1].trim();
    if (token !== "youtube" && token !== "the player" && token !== "player") {
      const addressed = urlFromToken(token.replace(/\s+/g, ""));
      if (addressed) return { kind: "open-browser", ...addressed };
      const named = NAMED_SITES[token.replace(/\s+/g, "")];
      if (named) return { kind: "open-browser", ...named };
    }
  }
  return null;
}

/**
 * The play road's seed, from the stage's standing phrasings
 * plus his: "play X", "go play X", "put on X", "open player
 * X", "youtube X". Null when the line is none of them.
 */
export function parsePlayCommand(rawText: string): string | null {
  const text = rawText.trim();
  const match =
    /^(?:go\s+)?(?:play|put on)\s+(?:some\s+)?(?:music\s+)?(.+)$/i.exec(text) ??
    /^(?:open\s+)?(?:player|youtube)\s+(.+)$/i.exec(text);
  const seed = match?.[1]?.trim();
  return seed ? seed : null;
}

/* ------------------------------------------------------------------ */
/* The report lines — what he says he did, in the bubble               */
/* ------------------------------------------------------------------ */

/** Playing: a link plays directly; a name plays the top
 *  search result. The line says which, plainly. */
export function playReport(seed: string, isDirectLink: boolean): string {
  return isDirectLink
    ? "Playing your link on YouTube."
    : `Playing the top result for “${seed}” on YouTube.`;
}

export function searchReport(query: string): string {
  return `Searching YouTube for “${query}” — the top result plays in the player.`;
}

export function openBrowserReport(name: string): string {
  return name === "the web"
    ? "The browser is up. Name a site and I will take it there."
    : `The browser is up — ${name} stands in it. If the frame stays blank, the site refuses to be framed; its direct road stands under the frame.`;
}

export function openYouTubeReport(): string {
  return "YouTube is up — its view is the player. Name a song or a video and I will play it.";
}

export function closeReport(what: string | null): string {
  return what ? `${what} is put away.` : "Nothing is open to put away.";
}

export function constructSearchReport(query: string): string {
  return `Searching every room for “${query}” — the results stand in the search window, each with its room named.`;
}

/** Security record: the window carries the start intent;
 *  whether recording actually began is the window's own
 *  note, from the guarded server path — this line never
 *  claims a recording the gates did not pass. */
export function securityRecordReport(): string {
  return "Security record — the Stop Safety window is up and the start is going through its gates. Recording begins only through a camera whose hearing is armed; the window states which camera, or why not.";
}

export function translateReport(language: string | null): string {
  return language
    ? `Translating into ${language} — the translation stands in its window.`
    : "The translator is up — give me the words and the language, and I will carry them across.";
}
