/**
 * THE GAMES ROSTER — the seven cybersecurity learning games the
 * Captain ordered inside his command (2026-12-05): "Get them
 * inside my command right away."
 *
 * Standing doctrine (his word, 2026-12-05): the games' logic is
 * cross-referenced against his real cybersecurity defense
 * program and protocols — another route into more defense
 * mechanisms. Defense stays on 24/7; offense is for danger
 * needs only, when going dark opens the war room. He has not
 * played them yet; he plans to play and beat all of them.
 *
 * Play modes, verified 2026-12-05:
 *  - Bitburner's official web version sits on GitHub Pages and
 *    sends no X-Frame-Options and no frame-ancestors CSP, so it
 *    EMBEDS and plays inside the construct.
 *  - Microcorruption answers X-Frame-Options: DENY (and a
 *    default-src 'self' CSP) — it REFUSES framing, so its entry
 *    opens the real site in a new tab. Stated plainly, never
 *    faked with a dead frame.
 *  - The five Steam titles open their Steam pages.
 */

export type GamePlayMode = "embed" | "external";

export type GameEntry = {
  id: string;
  name: string;
  /** "Free" or "Paid" — the reel's word, kept exact. */
  price: "Free" | "Paid";
  /** Release year where the reel names one (Uplink, 2001). */
  year?: number;
  playMode: GamePlayMode;
  /** Where Play / Open goes. */
  url: string;
  /** What you do in it — one line, from the reel. */
  whatYouDo: string;
  /** What it teaches — one line. */
  teaches: string;
};

export const GAMES_ROSTER: readonly GameEntry[] = [
  {
    id: "bitburner",
    name: "Bitburner",
    price: "Free",
    playMode: "embed",
    url: "https://bitburner-official.github.io/",
    whatYouDo:
      "Run a hacking empire by writing JavaScript that automates it — your scripts hack, grow, and weaken servers while you sleep.",
    teaches: "JavaScript automation and scripting real attacks as code.",
  },
  {
    id: "microcorruption",
    name: "Microcorruption",
    price: "Free",
    playMode: "external",
    url: "https://microcorruption.com",
    whatYouDo:
      "Crack electronic locks in a browser by working a debugger on real MSP430 assembly, level by level.",
    teaches: "Assembly, debuggers, and how embedded systems break.",
  },
  {
    id: "exapunks",
    name: "Exapunks",
    price: "Paid",
    playMode: "external",
    url: "https://store.steampowered.com/app/716490/EXAPUNKS/",
    whatYouDo:
      "Write EXA assembly viruses that crawl networks and do the job — from hacking a bank to turning a game console against itself.",
    teaches: "Assembly thinking: small programs, registers, and parallelism.",
  },
  {
    id: "hackmud",
    name: "Hackmud",
    price: "Paid",
    playMode: "external",
    url: "https://store.steampowered.com/app/469920/hackmud/",
    whatYouDo:
      "A multiplayer hacking game — your JavaScript runs against other players' systems, and theirs runs against yours.",
    teaches: "JavaScript under fire: trust, scams, and defense against live opponents.",
  },
  {
    id: "grey-hack",
    name: "Grey Hack",
    price: "Paid",
    playMode: "external",
    url: "https://store.steampowered.com/app/605230/Grey_Hack/",
    whatYouDo:
      "Live inside a Linux-like desktop and hack it with GreyScript — alone or multiplayer, in early access.",
    teaches: "A full operating system's worth of hacking, end to end.",
  },
  {
    id: "hacknet",
    name: "Hacknet",
    price: "Paid",
    playMode: "external",
    url: "https://store.steampowered.com/app/365450/Hacknet/",
    whatYouDo:
      "Follow a dead hacker's trail by typing real UNIX-like commands into a terminal — no menus, just the shell.",
    teaches: "Terminal fluency: real commands, real file systems.",
  },
  {
    id: "uplink",
    name: "Uplink",
    price: "Paid",
    year: 2001,
    playMode: "external",
    url: "https://store.steampowered.com/app/1510/Uplink/",
    whatYouDo:
      "The 2001 original: take hacking contracts, bounce connections around the world, and delete your logs before the trace closes in.",
    teaches: "Log discipline and trace evasion — covering your tracks is the game.",
  },
] as const;

export function gameById(id: string): GameEntry | null {
  return GAMES_ROSTER.find((game) => game.id === id) ?? null;
}
