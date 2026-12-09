/**
 * UNIVERSAL SLASH-COMMAND CATALOG (owner order 2026-11-11).
 * One authoritative list of EVERY command Osiris can act on — nothing
 * hidden. It backs three surfaces at once:
 *   1. the "/" pop-up menu while typing in the chat box,
 *   2. the /help full document,
 *   3. the Commands tab inside the Command box.
 * Pure data + filtering — unit-testable, no DOM.
 */

export type SlashCommand = {
  /** Canonical slash form, e.g. "/fly". */
  command: string;
  /** Plain-words one-liner shown in the menu, the doc and the Commands tab. */
  description: string;
  /** Which Command-box tab the capability belongs to. */
  category: "movement" | "scene" | "interface" | "tools" | "comms" | "memory" | "system";
  /** Also usable by speaking it aloud (most can). */
  voice?: boolean;
  /** Example the operator can say/type, when it differs from the slash form. */
  example?: string;
};

export const SLASH_COMMANDS: readonly SlashCommand[] = [
  // MOVEMENT — Osiris's body in the live world
  {
    command: "/walk",
    description: "Walk around and explore on foot.",
    category: "movement",
    voice: true,
    example: "walk around",
  },
  {
    command: "/run",
    description: "Switch to running speed.",
    category: "movement",
    voice: true,
    example: "run",
  },
  {
    command: "/fly",
    description: "Take flight — superman flight through the world.",
    category: "movement",
    voice: true,
    example: "fly",
  },
  {
    command: "/jump",
    description: "Jump once, right where he stands.",
    category: "movement",
    voice: true,
    example: "jump",
  },
  {
    command: "/stop",
    description: "Stop moving and hold position.",
    category: "movement",
    voice: true,
    example: "stop",
  },
  {
    command: "/come back",
    description: "Return to the operator and hold nearby.",
    category: "movement",
    voice: true,
    example: "come back",
  },
  {
    command: "/idle",
    description: "Relax into idle standing.",
    category: "movement",
    voice: true,
    example: "idle",
  },
  {
    command: "/speed",
    description: "Set movement speed, e.g. /speed 1.5.",
    category: "movement",
    voice: true,
    example: "speed 1.5",
  },

  {
    command: "/transform spaceship",
    description:
      'Transform into the Enterprise — flat circular saucer disc, two glowing nacelles behind. "land" reforms him back.',
    category: "scene",
    voice: true,
    example: "transform into a spaceship",
  },
  {
    command: "/transform wolf",
    description: "Transform into an actual wolf — four legs, head with snout and ears, tail.",
    category: "scene",
    voice: true,
    example: "transform into a wolf",
  },
  {
    command: "/transform orb",
    description: "Transform into a particle circle with three lines standing on top.",
    category: "scene",
    voice: true,
    example: "transform into the orb",
  },
  {
    command: "/land",
    description: "Land and reform back into Osiris from any transform.",
    category: "scene",
    voice: true,
    example: "land",
  },

  // SCENE — size, shaping, world material
  {
    command: "/go home",
    description: "Fly down from orbit into the live world (his house).",
    category: "scene",
    voice: true,
    example: "go home",
  },
  {
    command: "/go to your house",
    description: "Same as /go home — enter the live world.",
    category: "scene",
    voice: true,
    example: "go to your house",
  },
  {
    command: "/go to space",
    description: "Fly back up to the Earth orbital view.",
    category: "scene",
    voice: true,
    example: "go to space",
  },
  {
    command: "/shrink",
    description: "Shrink to compact form — small enough to walk anywhere.",
    category: "scene",
    voice: true,
    example: "shrink",
  },
  {
    command: "/grow",
    description: "Return to full size.",
    category: "scene",
    voice: true,
    example: "full size",
  },
  {
    command: "/look around",
    description: "Look around the surroundings.",
    category: "scene",
    voice: true,
    example: "look around",
  },
  {
    command: "/make <thing>",
    description: "Materialize an object in the world (water, mountain, wall…).",
    category: "scene",
    voice: true,
    example: "make a wall",
  },
  {
    command: "/reshape <thing> into <thing>",
    description: "Reshape an existing object into something else.",
    category: "scene",
    voice: true,
    example: "reshape the water into a wall",
  },

  // INTERFACE — the screen itself
  {
    command: "/clear screen",
    description:
      "Hide the interface — only Osiris and the world remain. Hot key: C (or Ctrl+Shift+C); Esc brings it back.",
    category: "interface",
    voice: true,
    example: "clear screen",
  },
  {
    command: "/show screen",
    description: "Bring the Command box and HUD back.",
    category: "interface",
    voice: true,
    example: "show screen",
  },
  {
    command: "/minimize",
    description: "Collapse the Command box to just the chat bar.",
    category: "interface",
    voice: false,
  },
  {
    command: "/restore",
    description: "Expand the Command box again.",
    category: "interface",
    voice: false,
  },
  {
    command: "/wordbox on",
    description:
      "Bring back the word box — the speech bubble beside the speaking god, with the quote of the day and status lines. Off by default (owner order 2026-12-06); the choice is saved.",
    category: "interface",
    voice: false,
  },
  {
    command: "/wordbox off",
    description:
      "Hide the word box. Replies come by voice and the chat thread only. This is the default.",
    category: "interface",
    voice: false,
  },
  {
    command: "/help",
    description: "Open the full capability document — every command, tab and setting.",
    category: "interface",
    voice: false,
  },

  // WINDOWS — movable windows he can open himself or on order
  {
    command: "/avatar",
    description:
      "Open AUGI's avatar — the sand construct in his own container box (he no longer holds center stage; the Black Hatter does).",
    category: "interface",
    voice: true,
    example: "open AUGI avatar",
  },
  {
    command: "/notepad",
    description: "Open the Notepad window — private notes, only you see them.",
    category: "interface",
    voice: true,
    example: "open notepad",
  },
  {
    command: "/chalkboard",
    description: "Open the Chalkboard — write on it, or have Osiris write on it.",
    category: "interface",
    voice: true,
    example: "open chalkboard",
  },
  {
    command: "/player",
    description:
      "Open the YouTube player — paste a link or type a song name. Links and playlists are saved.",
    category: "interface",
    voice: true,
    example: "open player",
  },
  {
    command: "/cube",
    description:
      "Open the AR Cube room — point the camera at a face of the cube and pick a model (same as /ar cube).",
    category: "interface",
    voice: true,
    example: "open the cube",
  },
  {
    command: "/my cube",
    description: "Open My Cube — Metatron's cube, operator-verified.",
    category: "interface",
    voice: true,
    example: "open my cube",
  },
  {
    command: "/knowledge",
    description: "Open the Knowledge panel — import documents, review saved memory.",
    category: "interface",
    voice: true,
    example: "open knowledge",
  },

  // HIS WORLD — office, crew, battle
  {
    command: "/office",
    description:
      'Walk into the office — fade to black with sand, then he walks in. Say "hey, let\'s go to office".',
    category: "scene",
    voice: true,
    example: "hey, let's go to office",
  },
  {
    command: "/battle",
    description:
      "Open the blue battle box — Attack / Magic / Items / Run with inline subcategories, for role-play fights.",
    category: "scene",
    voice: true,
    example: "hey Osiris, let's go do some role playing games",
  },
  {
    command: "/call <worker>",
    description:
      "Call a worker by name or department — e.g. /call Amun or /call Defense Watch. They suggest; you decide.",
    category: "system",
    voice: true,
    example: "call the Defense Watch",
  },

  // TOOLS — senses and analysis
  {
    command: "/analyze room",
    description: "Analyze the live camera frame and open the Room Analyzer.",
    category: "tools",
    voice: true,
    example: "analyze the room",
  },
  {
    command: "/ar cube",
    description:
      "Open the AR Cube room — point the camera at a face of the cube and pick a model: Squishy, Gold Cube, Heart or Castle.",
    category: "tools",
    voice: true,
    example: "open the ar cube",
  },
  {
    command: "/picture analysis",
    description:
      "Open Picture Analysis — the analytic window: scan the room with the camera or analyze a picture file. Answered locally on the Parrot.",
    category: "tools",
    voice: true,
    example: "open picture analysis",
  },
  {
    command: "/legend of logic",
    description:
      "Open the Game room — DIJA'S Academy presents Legend of Logic, the full game, playable inside Augie. Progress saves on this machine.",
    category: "tools",
    voice: true,
    example: "open legend of logic",
  },
  {
    command: "/game",
    description: "Open the Game room — Legend of Logic, playable inside Augie.",
    category: "tools",
    voice: true,
    example: "play the game",
  },
  {
    command: "/world of logic",
    description:
      "Open the World of Logic room — the Captain's outside battles from the VoiceWave Command Deck: walk the grass and the woods, read a monster's lesson, fight it per-turn, capture tame viruses. Progress saves on this machine.",
    category: "tools",
    voice: true,
    example: "open world of logic",
  },
  {
    command: "/reply history",
    description:
      "Open the Reply history — everything Augie has said, newest first, kept on this device.",
    category: "tools",
    voice: true,
    example: "open reply history",
  },
  {
    command: "/pulse",
    description:
      "Open Pulse — presence and motion from the camera, a heart-rate estimate from face color (an estimate, never a guess), and the room's sound frequencies. All read live on this machine; nothing is recorded.",
    category: "tools",
    voice: true,
    example: "open pulse",
  },
  {
    command: "/gate log",
    description:
      "Open the Gate Log — every recorded knock on the gate (probe paths like /.env and /wp-admin), with time, source address, and user agent, newest first. Kept on this machine.",
    category: "tools",
    voice: true,
    example: "open gate log",
  },
  {
    command: "/sandbox",
    description:
      "Open the Sandbox — an attack-simulation and antivirus-design bench: pick a modeled attack (phishing takeover, ransomware, worm, USB drop), step it stage by stage across a drawn network, see what the defender sees at each stage, and derive the antivirus blueprint that hooks it. Simulation only — no real malware runs there.",
    category: "tools",
    voice: true,
    example: "open sandbox",
  },
  {
    command: "/listening mode",
    description:
      "Open Listening Mode — arm it and Augie records the conversation from that moment, on this machine only, silently, taking no actions until he hears the wake word Osiris. The LISTENING indicator stays visible while armed, and the recap shows only what was actually recorded. Other voices are kept in their own labeled speaker stores, never merged into the operator's voiceprint.",
    category: "tools",
    voice: true,
    example: "open listening mode",
  },
  {
    command: "/library",
    description:
      "Open the Library — the offline books on this machine (Wikipedia, WikiMed, Wikibooks, Appropedia, Simple English), organized on Domenick's shelves: his DNA roots first, then law, medicine, survival, science, the deep shelves, archaeology, and the Academy shelf. Search them and read articles without any internet.",
    category: "tools",
    voice: true,
    example: "open the library",
  },
  {
    command: "/law",
    description:
      "Open the Law Desk — ask a law question and get an answer grounded only in the library's books, with the source cited after it. Knowledge from books, not a licensed attorney. If no dedicated law book has landed yet, the desk says so and cites the general books instead.",
    category: "tools",
    voice: true,
    example: "open the law desk",
  },
  {
    command: "/analytics",
    description:
      "Open Office Analytics — every department's real status (Security, Knowledge, Brain, Academy, Systems, Finance, Social Media), read live from the sources inside this app. A department with no in-app source reads UNAVAILABLE, never invented activity.",
    category: "tools",
    voice: true,
    example: "open office analytics",
  },
  {
    command: "/anatomy",
    description:
      "Open Augi Anatomy — the visual map of Augie's core brain schema with the deep tuning settings in one place, plus named configuration versions you can save ('this version right here') and restore. Operator-only; keys and credentials are never settings and never appear there.",
    category: "tools",
    voice: true,
    example: "open anatomy",
  },
  {
    command: "/tests",
    description:
      "Open the Test Area — Domenick's compare-and-contrast board: every ability (voice in, voice out, vision, picture analysis, library, rooms, settings persistence, Pulse assets, watch, wand, cube) with a runnable end-to-end test. A verdict shows WORKS only with a real run behind it, ages to STALE after a day, and failures carry their reasons into the Logs.",
    category: "tools",
    voice: true,
    example: "open the test area",
  },
  {
    command: "/listening",
    description:
      "Open Listening Mode (the wand): Augie records the conversation on this device from the moment it is turned on, shows its LISTENING indicator the whole time, stays silent, and wakes only when the operator says 'Osiris' — then the recap of what was said is one tap away. Sessions save locally in the data core only.",
    category: "tools",
    voice: true,
    example: "open listening mode",
  },
  {
    command: "/logs",
    description:
      "Open the Logs window — the service journal with the reason for every cough, the gate log, and Augie's event log (update checks, repair proposals, test results) in one place. Checking for updates is automatic; applying one is recorded and runs through the deploy path, never silently.",
    category: "tools",
    voice: true,
    example: "open the logs",
  },
  {
    command: "/beach",
    description:
      "Change the living world around Augie to the Beach — sand, palms reshaped from his own pine code, and particle waves that roll. He stays himself; only the world changes.",
    category: "scene",
    voice: true,
    example: "take me to the beach",
  },
  {
    command: "/desert",
    description: "Change the living world to the Desert — dunes, cacti, a low sun.",
    category: "scene",
    voice: true,
    example: "show me the desert",
  },
  {
    command: "/park",
    description:
      "Change the living world to the Park — the original particle pines at home, a winding path, a bench, citizens strolling.",
    category: "scene",
    voice: true,
    example: "go to the park",
  },
  {
    command: "/coffee shop",
    description:
      "Change the living world to the Coffee Shop — a counter with a barista, patrons at tables, and a regular who walks in, orders, and sits down.",
    category: "scene",
    voice: true,
    example: "take me to the coffee shop",
  },
  {
    command: "/office scene",
    description:
      "Change the living world to the Office — the Command deck's office in particles, the crew at their desks. (Different from the office walk-in: 'go to the office' still walks him in.)",
    category: "scene",
    voice: true,
    example: "office scene",
  },
  {
    command: "/what do you see",
    description: "Describe what the camera sees right now.",
    category: "tools",
    voice: true,
    example: "what do you see",
  },
  {
    command: "/odds <question>",
    description: "Probability odds on a question (Command terminal).",
    category: "tools",
    voice: true,
    example: "/odds will it rain tomorrow",
  },
  {
    command: "/theory <question>",
    description: "Deep theory reasoning on a question (Command terminal).",
    category: "tools",
    voice: true,
    example: "/theory why is the sky blue",
  },
  {
    command: "/report list",
    description: "List security reports (Command terminal).",
    category: "tools",
    voice: false,
  },

  // COMMS — voice and silence
  {
    command: "/converse on",
    description:
      "Conversation mode — talk with her hands-free: the ear stays open, she answers aloud, and the ear reopens on its own for your next line. No button between turns. Also a switch in her three-lines menu.",
    category: "comms",
    voice: true,
    example: "talk with me",
  },
  {
    command: "/converse off",
    description: "End conversation mode — back to press-and-send voice messages.",
    category: "comms",
    voice: true,
    example: "end conversation",
  },
  {
    command: "/osiris",
    description: "Wake word — get his attention (also: Usir).",
    category: "comms",
    voice: true,
    example: "Hey Osiris",
  },
  {
    command: "/mute",
    description: "Silence mode: he stops talking until called by name.",
    category: "comms",
    voice: true,
    example: "don't talk",
  },
  {
    command: "/unmute",
    description: "End silence mode — he talks again.",
    category: "comms",
    voice: true,
    example: "Osiris",
  },

  // MEMORY — remembering things for the operator
  {
    command: "/remember <fact>",
    description: "Remember something permanently, e.g. /remember my daughter's birthday is May 3.",
    category: "memory",
    voice: true,
    example: "remember I prefer the dark theme",
  },

  {
    command: "/cloudkeys",
    description:
      "Open the Cloud Keys panel — green/red lights per provider, operator only. Values never shown.",
    category: "system",
    voice: true,
    example: "open cloud keys",
  },

  {
    command: "/lab",
    description:
      "Open the investigative lab — File #1 CAR-T blood-training, File #2 Tree of Life, science core with the 118-element periodic table, the apothecary, knowledge graph, spellbook, quest log and the Book of Secrets.",
    category: "system",
    voice: true,
    example: "open my lab",
  },
  {
    command: "/oracle",
    description:
      "Give a lab document to Oracle, the apothecary keeper on Hyrule Herb — queued in the tunnel, sends only when you say push the tunnel.",
    category: "system",
    voice: true,
    example: "hey, can you give that to Oracle",
  },

  // SYSTEM — knowledge and the familiars
  {
    command: "/summon",
    description: "Call Osiris to full attention.",
    category: "system",
    voice: true,
    example: "Osiris, attend",
  },
  {
    command: "/present",
    description: "Have him present the file board.",
    category: "system",
    voice: true,
    example: "front the file",
  },
  {
    command: "/demon wolf <order>",
    description: "Demon Wolf (attack/protect) takes an order.",
    category: "system",
    voice: true,
    example: "demon wolf, protect the house",
  },
  {
    command: "/thunder wolf <order>",
    description: "Thunder Wolf (scout/speed) takes an order.",
    category: "system",
    voice: true,
    example: "thunder wolf, scout ahead",
  },
] as const;

export const CATEGORY_LABELS: Readonly<Record<SlashCommand["category"], string>> = {
  movement: "Movement",
  scene: "Scene & world",
  interface: "Interface",
  tools: "Tools & analysis",
  comms: "Voice & silence",
  memory: "Memory",
  system: "System & familiars",
};

export const CATEGORY_ORDER: readonly SlashCommand["category"][] = [
  "movement",
  "scene",
  "interface",
  "tools",
  "comms",
  "memory",
  "system",
];

/** Commands matching what the operator has typed after "/" (empty → all). */
export function filterSlashCommands(query: string): SlashCommand[] {
  const q = query.trim().toLowerCase().replace(/^\//, "");
  if (!q) return [...SLASH_COMMANDS];
  return SLASH_COMMANDS.filter(
    (c) => c.command.toLowerCase().includes(q) || c.description.toLowerCase().includes(q),
  );
}

/** True when the last token of the draft starts with "/" (menu should show). */
export function isSlashMenuActive(draft: string): boolean {
  return /(?:^|\s)\/[^\s]*$/.test(draft);
}

/** The typed token after the last "/", without the slash, or null. */
export function slashQuery(draft: string): string | null {
  const match = draft.match(/(?:^|\s)\/([^\s]*)$/);
  return match ? match[1]! : null;
}
