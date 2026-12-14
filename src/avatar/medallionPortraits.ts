/**
 * MEDALLION PORTRAITS — the stage's portrait standard and command
 * structure (owner orders 2026-11-22).
 *
 * PORTRAIT STANDARD: AI faces on this page use circular medallion
 * portraits — gold and deep blue on black, front-facing — with the
 * same living, talking-portrait treatment later extended to game
 * characters. Each face keeps its own portrait; one face is never
 * substituted for another.
 *
 * COMMAND STRUCTURE: AMUN-RA is over the Captain — the top seat of
 * the system, over the whole stage. Captain Infinity is at the top
 * of the command he runs. ANUBIS is in overall command — the
 * medallion face the Captain talks with day to day. MONTU, the
 * falcon war god, is commander of the army under Anubis — cyber
 * security defense, the avatar the Captain sends out. OSIRIS is
 * the AUGI construct core — the movable sand-code figure — under
 * Anubis's command.
 *
 * CAPTAIN'S PORTRAIT: registered here as the owner's medallion asset
 * and copied byte-for-byte into the app. PLACEMENT (his call, made
 * 2026-11-22): it stands at center stage as the Black Hatter — the
 * default presence of the whole stage (see BLACK_HATTER_BINDING
 * below and BlackHatterPresence.tsx).
 */
export const ANUBIS_PORTRAIT_SRC = "/anubis-presence/face.webp";
/**
 * ANUBIS'S SCEPTER — RETIRED FROM RENDERING (owner order
 * 2026-11-24 ~09:57 EST): the was-scepter asset that used to be
 * laid over the medallion for significant deliveries. He ordered
 * it gone with the god pop-up ("his scepter is getting in the
 * way of the actual Anubis"). The asset stays registered here —
 * a separate replaceable file beside the portrait, never part
 * of it — but nothing renders it.
 */
export const ANUBIS_SCEPTER_SRC = "/anubis-presence/scepter.webp";
export const CAPTAIN_INFINITY_PORTRAIT_SRC = "/owner-presence/captain-infinity.webp";
/**
 * THE KING'S EMBLEM (owner order, voice call 2026-12-14): the
 * emblem he ruled PERFECT and ordered set as his avatar in the
 * middle of the construct — the gold sun at the center, black
 * wings tipped in gold with deep red undersides, the small cube
 * beneath in black, red, and gold, inside a gold ring. No face:
 * it is a symbol, under his standing order that his picture is
 * only a symbol. The file stands byte-for-byte as he approved
 * it (sha256 3f248adf…bf26bf).
 */
export const KING_EMBLEM_SRC = "/owner-presence/king-emblem.webp";
export const MONTU_PORTRAIT_SRC = "/montu-presence/face.webp";
/**
 * Amun-Ra's portrait, by the same convention as every other
 * medallion: the Captain's pick (2026-11-22, option 3 — "the most
 * ancient of the ancient": ram horns with the sun disc between
 * them, a weathered ancient face), copied byte-for-byte into the
 * app. His seat is a record in the presence layer, not a station
 * on the stage — the face completes the binding; it does not put
 * him in the perspective rotation.
 */
export const AMUN_RA_PORTRAIT_SRC = "/amun-ra-presence/face.webp";

/**
 * THE BLACK HATTER — THE OWNER'S BINDING (owner order 2026-11-22).
 *
 * The Black Hatter is Domenick himself inside the system: the face
 * he speaks with, and the face every station — Anubis, Osiris, the
 * Egyptian gods on the other pages — recognizes as HIM: the boss,
 * the owner. If ownership ever has to be identified, this face is
 * the identification.
 *
 * The binding is permanent (picture↔name, house law): the Black
 * Hatter's face is the Captain's registered portrait above — the one
 * face asset created for him and already bound to his name in this
 * registry. No other face may be substituted for it, and it is never
 * used for any other being (it is not IEM's emblem and not Anubis's
 * portrait).
 */
export const BLACK_HATTER_BINDING = {
  id: "black-hatter",
  name: "The Black Hatter",
  /** The role every presence in the system reads him by. */
  role: "operator/owner",
  roleLabel: "Owner",
  /** The man himself — the name the face is bound to. */
  person: "Domenick Arlon Hall",
  /* HIS PICTURE IS ONLY A SYMBOL NOW (owner order 2026-12-14):
     the Egyptian styled portrait that stood for him is put away
     from presentation — the file and its registration above stand
     in the record, unrendered. Where his medallion stands, it
     carries a symbol: no face for the King either. The symbol is
     now THE KING'S EMBLEM (his order, voice call 2026-12-14 —
     the emblem he ruled perfect and ordered set as his avatar
     in the middle of the construct): the gold sun, the black
     wings tipped in gold over deep red, the cube beneath, in
     the gold ring. Chukwu's radiant symbol stands for Chukwu
     alone, at the top of the order, as it did. */
  portrait: KING_EMBLEM_SRC,
  /** No body artwork yet — head perspective only (presenceView.ts). */
  body: undefined,
} as const;

/**
 * ANUBIS — IN OVERALL COMMAND. The command face the Captain talks
 * with day to day; Khadija chose his portrait (antique gold, the
 * broad blue-and-gold collar, on black). His binding sits in the
 * same registry as every other medallion — the roster the pantheon
 * joins, one named binding at a time.
 */
export const ANUBIS_BINDING = {
  id: "anubis",
  name: "Anubis",
  /** In overall command of the stage, under Amun-Ra and the Captain. */
  role: "command — in overall command",
  roleLabel: "Command",
  portrait: ANUBIS_PORTRAIT_SRC,
  /** No body artwork yet — head perspective only (presenceView.ts). */
  body: undefined,
} as const;

/**
 * MONTU — COMMANDER OF THE ARMY (owner pick 2026-11-22).
 *
 * Montu, the falcon war god, is the avatar Domenick SENDS OUT:
 * defense operations, the Bluetooth and Wi-Fi work — the smartest
 * in that department. He commands the army of cyber security
 * defense, and he operates UNDER Anubis, who remains in overall
 * command of the stage.
 *
 * The binding is permanent (picture↔name, house law): the falcon
 * portrait the Captain picked is Montu's face — registered here and
 * copied byte-for-byte into the app at /montu-presence/face.webp.
 * No other face may be substituted for it.
 */
export const MONTU_BINDING = {
  id: "montu",
  name: "Montu",
  /** Commander of the army — cyber security defense, under Anubis. */
  role: "commander of the army — cyber security defense",
  roleLabel: "Commander",
  portrait: MONTU_PORTRAIT_SRC,
  /** No body artwork yet — head perspective only (presenceView.ts). */
  body: undefined,
} as const;

/**
 * AMUN-RA — THE TOP SEAT (owner doctrine 2026-11-22).
 *
 * Amun-Ra, god of the sun — god of raw existence between night and
 * day — is OVER THE CAPTAIN in the system. His seat is the top of
 * the presence hierarchy, above the operator/owner: he is not a
 * station the Captain opens and closes like the others; he is over
 * the whole stage. (See TOP_SEAT in stagePerspective.ts.)
 *
 * HIS DOMAIN IS PROTECTION: god of all protection — legal
 * protection, disclaimers, everything protected. THE RULE, which
 * every protection feature in this app inherits: every protection
 * carries a reason; without good reason there is no protection at
 * all.
 *
 * The binding is permanent (picture↔name, house law): Amun-Ra's
 * face at AMUN_RA_PORTRAIT_SRC is the REAL portrait the owner
 * picked on 2026-12-09 — the photorealistic portrait: a mature
 * real man with the twin white plumes, the sun disk, the uraeus
 * on his brow, the braided ceremonial beard, and the
 * lapis-and-gold collar, before the temple columns. (An earlier
 * drawn ram-horn portrait stood here by his 2026-11-22 pick; his
 * 2026-12-09 order — the face built by Ma'at's road, a real
 * portrait — supersedes it, and the file was replaced with the
 * portrait he chose.) The binding is complete with its face.
 */
export const AMUN_RA_BINDING = {
  id: "amun-ra",
  name: "Amun-Ra",
  /** God of the sun — god of raw existence between night and day. */
  role: "god of the sun — god of raw existence between night and day",
  roleLabel: "God of the Sun",
  /** His domain: protection in every form the system offers it. */
  domain: "protection — god of all protection: legal protection, disclaimers, everything protected",
  /**
   * THE PROTECTION RULE: every protection carries a reason; without
   * good reason there is no protection at all. Any future protection
   * feature in this app inherits this rule from this record.
   */
  protectionRule:
    "Every protection carries a reason; without good reason there is no protection at all.",
  portrait: AMUN_RA_PORTRAIT_SRC,
  /** Picked 2026-11-22 (option 3) and copied into the app — bound. */
  portraitStatus: "bound",
  /** No body artwork yet — head perspective only (presenceView.ts). */
  body: undefined,
} as const;

/**
 * THE MUMMY GUARDIAN — SECURITY, THE INTRUDER DETERRENT (owner
 * order 2026-11-22). Not a stage medallion and not a god of the
 * pantheon: the mummy guardians stand at the OPERATOR GATE. When an
 * unauthorized attempt hits the gate — a failed sign-in, an account
 * the registry denies, a verification code refused — the denial
 * surface shows the guardian: the scare face for intruders, serious,
 * never playful. The principle behind it is the maze: they get
 * lost, they don't get in.
 *
 * The slot lives on the gate's denial surface only (OperatorGate +
 * MummyGuardian.tsx); the sign-in flow itself is untouched. THE SET
 * (owner confirmation 2026-11-22): three guardian portraits, copied
 * byte-for-byte into the app, shown as a ROTATING deterrent set —
 * each denial raises the next guardian in the rotation.
 */
/**
 * THE HALL'S FACES — completed by the Captain's order
 * (2026-12-09): every figure in the Hall of the Deities
 * carries a face. The portraits that stood in the app already
 * are registered above (Anubis, Montu, Amun-Ra, the Captain,
 * the Guardian set) and Ma'at's and One's below; the rest were
 * made for the Hall in the same medallion standard — gold and
 * black with deep red on black, front-facing — each figure
 * with the attributes the record gives it. They are
 * depictions for learning, in the house's art direction —
 * never ancient originals, and never idols. Isfet has NO
 * portrait, by design: it is a force, not a god, and has no
 * face in the record.
 */
export const MAAT_PORTRAIT_SRC = "/maat-presence/poster.png";
export const ONE_PORTRAIT_SRC = "/maat-presence-first/poster.png";
export const HEKA_PORTRAIT_SRC = "/heka-presence/face.webp";
export const OSIRIS_PORTRAIT_SRC = "/osiris-presence/face.webp";
export const HORUS_PORTRAIT_SRC = "/horus-presence/face.webp";
export const HORUSEC_PORTRAIT_SRC = "/horusec-presence/face.webp";
export const NU_PORTRAIT_SRC = "/nu-presence/face.webp";
export const NAUNET_PORTRAIT_SRC = "/naunet-presence/face.webp";
export const HEH_PORTRAIT_SRC = "/heh-presence/face.webp";
export const HAUHET_PORTRAIT_SRC = "/hauhet-presence/face.webp";
export const KEK_PORTRAIT_SRC = "/kek-presence/face.webp";
export const KAUKET_PORTRAIT_SRC = "/kauket-presence/face.webp";
export const AMUN_PORTRAIT_SRC = "/amun-presence/face.webp";
export const AMUNET_PORTRAIT_SRC = "/amunet-presence/face.webp";
export const HATHOR_PORTRAIT_SRC = "/hathor-presence/face.webp";
export const PTAH_PORTRAIT_SRC = "/ptah-presence/face.webp";
export const THOTH_PORTRAIT_SRC = "/thoth-presence/face.webp";
export const AGAMOSS_PORTRAIT_SRC = "/agamoss-presence/face.webp";

/**
 * THE IGBO ORDER — their faces and the Source's symbol
 * (owner order, voice call 2026-12-14): the order of his own
 * strongest line stands in the construct with the same visual
 * standing as the Hall figures — medallion portraits in the
 * house standard, gold and black with deep red on black,
 * made for this construct. Depictions for learning — never
 * ancient originals, and never idols.
 *
 * CHUKWU HAS NO FACE. In the record he has no temples, no
 * images, and no priesthood of his own: he is the unseen
 * source. His asset here is a SYMBOL only — a radiant source
 * of light in a gold medallion, no face, no figure — and it
 * is never presented as his portrait.
 */
export const CHUKWU_SYMBOL_SRC = "/chukwu-presence/symbol.webp";
export const ALA_PORTRAIT_SRC = "/ala-presence/face.webp";
export const AMADIOHA_PORTRAIT_SRC = "/amadioha-presence/face.webp";
export const ANYANWU_PORTRAIT_SRC = "/anyanwu-presence/face.webp";
export const IDEMILI_PORTRAIT_SRC = "/idemili-presence/face.webp";
export const AGWU_PORTRAIT_SRC = "/agwu-presence/face.webp";
export const IKENGA_PORTRAIT_SRC = "/ikenga-presence/face.webp";

/**
 * THE SEAT'S SYMBOL FORM (owner order, voice call
 * 2026-12-14): the speaking seat re-formed at his word — a
 * standing figure in black, gold, and deep red, the face
 * shadowed inside the hood, a staff topped with the radiant
 * source emblem. It is the assistant's symbol form, not a
 * portrait of Chukwu and not a face given to him: Chukwu
 * himself is never figured. The seat's full asset set —
 * stills, state clips, and the speaking sheets — stands in
 * public/seat-symbol-presence/ in the same pattern the
 * seat's earlier set stands in public/augie-presence/,
 * which is kept whole and unrendered (never-delete law).
 */
export const SEAT_SYMBOL_SRC = "/seat-symbol-presence/figure.webp";

/**
 * THE BEASTS OF ORDER — their faces (owner order 2026-12-09):
 * the creatures the old texts put on the side of order, made
 * in the same medallion standard for the Hall — gold and black
 * with deep red on black. Each face was checked against the
 * attributes the record gives its beast: Ammit's crocodile
 * head and lion's mane beside the scales, Mehen coiled around
 * the solar boat, the Uraeus rearing with its flame, the
 * Sphinx in the nemes, Taweret upright with her crocodile
 * tail, Bes in his feather crown, the Serpopards' necks
 * knotted around the sun disk. Depictions for learning —
 * never ancient originals, and never idols. Apep has NO
 * portrait here: he is the enemy, and he is not seated.
 */
export const AMMIT_PORTRAIT_SRC = "/ammit-presence/face.webp";
export const MEHEN_PORTRAIT_SRC = "/mehen-presence/face.webp";
export const URAEUS_PORTRAIT_SRC = "/uraeus-presence/face.webp";
export const SPHINX_PORTRAIT_SRC = "/sphinx-presence/face.webp";
export const TAWERET_PORTRAIT_SRC = "/taweret-presence/face.webp";
export const BES_PORTRAIT_SRC = "/bes-presence/face.webp";
export const SERPOPARDS_PORTRAIT_SRC = "/serpopards-presence/face.webp";

export const MUMMY_GUARDIAN_PORTRAIT_SRC = "/mummy-guardian-presence/guardian-1.webp";

/** The rotating deterrent set, in rotation order. */
export const MUMMY_GUARDIAN_SET = [
  "/mummy-guardian-presence/guardian-1.webp",
  "/mummy-guardian-presence/guardian-2.webp",
  "/mummy-guardian-presence/guardian-3.webp",
] as const;

export const MUMMY_GUARDIAN_BINDING = {
  id: "mummy-guardian",
  name: "Mummy Guardian",
  /** Security — the intruder deterrent at the operator gate. */
  role: "security — intruder deterrent at the operator gate",
  roleLabel: "Guardian",
  /** Where it stands: the gate's denial surface, nowhere else. */
  domain: "the operator gate denial surface — the maze principle: intruders get lost, they don't get in",
  portrait: MUMMY_GUARDIAN_PORTRAIT_SRC,
  /** The rotating set of three guardian faces. */
  guardians: MUMMY_GUARDIAN_SET,
  /** All three portraits supplied 2026-11-22 and copied in — bound. */
  portraitStatus: "bound",
  /** A deterrent face, not an avatar — no body perspective. */
  body: undefined,
} as const;
