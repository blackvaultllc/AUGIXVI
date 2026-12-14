/**
 * THE SYMBOLS OF THE IGBO ORDER (owner order, voice call
 * 2026-12-14): "my construct is not going to be Chukwu...
 * I want to go by how my people do — by symbols. Not by
 * pictures of avatars that we create."
 *
 * The presented order stands by SYMBOL now. Each Alusi and
 * Ikenga is carried by the emblem the record gives them —
 * drawn here as gold line work in the medallion frame, from
 * the truth library (igbo-odinani.md) and the symbols
 * research of the same day:
 *
 *   Ala       — the crescent moon and the python, eke, her
 *               creature, protected and unharmed.
 *   Amadioha  — the white ram and the thunderbolt, in his
 *               color, red: thunder and lightning, the
 *               swift judge invoked in oaths.
 *   Anyanwu   — the sun: light and sight.
 *   Idemili   — the waters: the pillar of water standing
 *               in her waves.
 *   Agwu      — the divination cast: four cowries cast in
 *               their diamond, patron of the dibia.
 *   Ikenga    — the horned figure himself, drawn as an
 *               emblem: by tradition a personal figure a
 *               man keeps — the cult of his own right hand.
 *
 * Chukwu carries no drawn emblem here: he stands by name
 * and the radiant symbol asset (CHUKWU_SYMBOL_SRC), as the
 * record holds him — no face, no figure. The personal chi
 * and the ndichie are presences and carry no image at all.
 *
 * The generated face portraits of the Alusi stand in the
 * construct's keeping as record (igboOrder.ts still binds
 * them; their files stand on disk whole) — they are simply
 * no longer rendered. Nothing is deleted.
 */

export type IgboSymbolId = "chukwu" | "ala" | "amadioha" | "anyanwu" | "idemili" | "agwu" | "ikenga";

export const IGBO_SYMBOL_IDS: ReadonlySet<string> = new Set([
  "chukwu",
  "ala",
  "amadioha",
  "anyanwu",
  "idemili",
  "agwu",
  "ikenga",
]);

export function hasIgboSymbol(id: string | null | undefined): id is IgboSymbolId {
  return id != null && IGBO_SYMBOL_IDS.has(id);
}

const GOLD = "#d9a92c";
const GOLD_LIGHT = "#f5d67b";
const RAM_WHITE = "#f3ead2";
const THUNDER_RED = "#ff2d2d";

function ChukwuEmblem() {
  return (
    <>
      {/* NZU — the white chalk of prayer (owner order, voice
          call 2026-12-14: CHUKWU HAS NO PICTURE, anywhere,
          ever — name and symbol only). The record carries
          him by the kola and the chalk; his emblem is the
          chalk itself: four strokes drawn down, the lines
          of peace, purity, welcome, and protection, over
          the shallow chalk arc. Drawn lines, not a picture —
          the generated radiant image that stood for him
          stands down on every surface; its file stays in
          the record, unrendered. */}
      <path d="M32 16v36" stroke={RAM_WHITE} strokeWidth={4.4} strokeLinecap="round" fill="none" />
      <path d="M44 12v44" stroke={RAM_WHITE} strokeWidth={4.4} strokeLinecap="round" fill="none" />
      <path d="M56 12v44" stroke={RAM_WHITE} strokeWidth={4.4} strokeLinecap="round" fill="none" />
      <path d="M68 16v36" stroke={RAM_WHITE} strokeWidth={4.4} strokeLinecap="round" fill="none" />
      <path d="M18 70q32 13 64 0" stroke={RAM_WHITE} strokeWidth={3.6} strokeLinecap="round" fill="none" opacity={0.85} />
      <circle cx="50" cy="90" r="3" fill={GOLD} stroke="none" />
    </>
  );
}

function AlaEmblem() {
  return (
    <>
      {/* The crescent moon. */}
      <path
        d="M64 6a36 36 0 1 0 0 56a28.5 28.5 0 1 1 0-56z"
        fill={GOLD}
        stroke="none"
        opacity={0.92}
      />
      {/* The python, eke — her creature, along the ground. */}
      <path d="M10 84q10-11 20 0t20 0t20 0t20 0" fill="none" stroke={GOLD_LIGHT} strokeWidth={3.4} />
      <circle cx="90" cy="80" r="3.6" fill={GOLD_LIGHT} stroke="none" />
    </>
  );
}

function AmadiohaEmblem() {
  return (
    <>
      {/* The white ram — his horns first, as he is known. */}
      <circle cx="26" cy="34" r="12" fill="none" stroke={RAM_WHITE} strokeWidth={3.6} />
      <circle cx="26" cy="34" r="5.5" fill="none" stroke={RAM_WHITE} strokeWidth={3} />
      <circle cx="74" cy="34" r="12" fill="none" stroke={RAM_WHITE} strokeWidth={3.6} />
      <circle cx="74" cy="34" r="5.5" fill="none" stroke={RAM_WHITE} strokeWidth={3} />
      <path
        d="M39 22h22v24q0 15-11 15t-11-15z"
        fill="none"
        stroke={RAM_WHITE}
        strokeWidth={3.6}
        strokeLinejoin="round"
      />
      {/* The thunderbolt, in his color. */}
      <path
        d="M55 62 L36 86 L48 86 L42 100 L64 74 L52 74 Z"
        fill={THUNDER_RED}
        stroke="none"
        strokeLinejoin="round"
      />
    </>
  );
}

function AnyanwuEmblem() {
  const rays = Array.from({ length: 8 }, (_, i) => (i * Math.PI) / 4);
  return (
    <>
      {rays.map((a, i) => (
        <line
          key={i}
          x1={50 + 21 * Math.cos(a)}
          y1={42 + 21 * Math.sin(a)}
          x2={50 + 33 * Math.cos(a)}
          y2={42 + 33 * Math.sin(a)}
          stroke={GOLD}
          strokeWidth={4}
          strokeLinecap="round"
        />
      ))}
      <circle cx="50" cy="42" r="15" fill="none" stroke={GOLD_LIGHT} strokeWidth={3.6} />
      <circle cx="50" cy="42" r="6" fill={GOLD} stroke="none" />
      {/* The ground his light stands over. */}
      <path d="M14 88h72" stroke={GOLD} strokeWidth={3.4} strokeLinecap="round" />
      <path d="M26 95h48" stroke={GOLD} strokeWidth={3} strokeLinecap="round" opacity={0.7} />
    </>
  );
}

function IdemiliEmblem() {
  return (
    <>
      {/* The pillar of water, falling into her waves. */}
      <path d="M44 8q-4 22 2 40" fill="none" stroke={GOLD_LIGHT} strokeWidth={3.4} />
      <path d="M56 8q4 22-2 40" fill="none" stroke={GOLD_LIGHT} strokeWidth={3.4} />
      <path d="M50 8v40" stroke={GOLD} strokeWidth={2.6} opacity={0.75} />
      {/* The waters. */}
      <path d="M8 60q10.5-9 21 0t21 0t21 0t21 0" fill="none" stroke={GOLD} strokeWidth={3.4} />
      <path d="M8 74q10.5-9 21 0t21 0t21 0t21 0" fill="none" stroke={GOLD_LIGHT} strokeWidth={3.2} />
      <path d="M8 88q10.5-9 21 0t21 0t21 0t21 0" fill="none" stroke={GOLD} strokeWidth={3} opacity={0.75} />
    </>
  );
}

function Cowrie({ cx, cy }: { cx: number; cy: number }) {
  return (
    <g fill="none" stroke={GOLD_LIGHT} strokeWidth={3}>
      <ellipse cx={cx} cy={cy} rx="10" ry="13" />
      <line x1={cx} y1={cy - 9} x2={cx} y2={cy + 9} strokeWidth={2.4} />
      <line x1={cx - 4} y1={cy - 4} x2={cx + 4} y2={cy - 4} strokeWidth={2} />
      <line x1={cx - 4} y1={cy + 4} x2={cx + 4} y2={cy + 4} strokeWidth={2} />
    </g>
  );
}

function AgwuEmblem() {
  return (
    <>
      {/* The divination cast — four cowries in their diamond. */}
      <Cowrie cx={50} cy={22} />
      <Cowrie cx={22} cy={50} />
      <Cowrie cx={78} cy={50} />
      <Cowrie cx={50} cy={78} />
      <circle cx="50" cy="50" r="3.4" fill={GOLD} stroke="none" />
    </>
  );
}

function IkengaEmblem() {
  return (
    <>
      {/* The horns of the figure, curving up and out. */}
      <path d="M38 30q-16-2-20-18" fill="none" stroke={GOLD} strokeWidth={4} strokeLinecap="round" />
      <path d="M62 30q16-2 20-18" fill="none" stroke={GOLD} strokeWidth={4} strokeLinecap="round" />
      {/* The head — a carved block, no face: an emblem, not a portrait. */}
      <rect x="39" y="26" width="22" height="18" rx="4" fill="none" stroke={GOLD_LIGHT} strokeWidth={3.4} />
      {/* The seated body, the sword in the right hand. */}
      <path
        d="M36 48h28l5 34H31z"
        fill="none"
        stroke={GOLD}
        strokeWidth={3.4}
        strokeLinejoin="round"
      />
      <line x1="76" y1="50" x2="76" y2="80" stroke={GOLD_LIGHT} strokeWidth={3.4} strokeLinecap="round" />
      <line x1="69" y1="58" x2="83" y2="58" stroke={GOLD_LIGHT} strokeWidth={3} strokeLinecap="round" />
      <path d="M22 90h56" stroke={GOLD} strokeWidth={3.4} strokeLinecap="round" />
    </>
  );
}

const EMBLEMS: Record<IgboSymbolId, () => React.ReactNode> = {
  chukwu: ChukwuEmblem,
  ala: AlaEmblem,
  amadioha: AmadiohaEmblem,
  anyanwu: AnyanwuEmblem,
  idemili: IdemiliEmblem,
  agwu: AgwuEmblem,
  ikenga: IkengaEmblem,
};

const EMBLEM_NAMES: Record<IgboSymbolId, string> = {
  chukwu: "Chukwu — symbol: the chalk lines, nzu; he has no picture",
  ala: "Ala — symbol: the crescent moon and the python",
  amadioha: "Amadioha — symbol: the white ram and the thunderbolt",
  anyanwu: "Anyanwu — symbol: the sun",
  idemili: "Idemili — symbol: the waters",
  agwu: "Agwu — symbol: the divination cast",
  ikenga: "Ikenga — symbol: the horned figure",
};

/**
 * One emblem of the order, drawn in gold lines on the
 * medallion's black ground. The frame (size, ring, ground)
 * is the caller's class, in the pattern of the portraits it
 * replaces — the emblem fills it whole.
 */
export function IgboSymbol({
  id,
  className,
}: {
  id: IgboSymbolId;
  className?: string;
}) {
  const Emblem = EMBLEMS[id];
  return (
    <svg
      className={className}
      viewBox="0 0 100 100"
      role="img"
      aria-label={EMBLEM_NAMES[id]}
      data-igbo-symbol={id}
    >
      <Emblem />
    </svg>
  );
}
