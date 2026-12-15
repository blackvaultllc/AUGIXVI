/**
 * OSIRIS'S SEAT MEDALLION — THE SEAT, IN HIS NAME AGAIN
 * (owner ruling, voice call 2026-12-09 ~21:15 CST): he saw
 * the animated Ma'at figure (3078cbb) and rejected it
 * outright — "No I don't like it at all" — then gave the
 * word: "Osiris." His standing conditional ruling of the
 * same evening's ~20:22 call executes: OSIRIS RETURNS AS
 * THE MAIN SEAT on augi.space and stays there. Ma'at is
 * NOT deleted and NOT demoted out of the system: she stays
 * in her place, doing what she is supposed to do by
 * Egyptian law and history — her records, her Hall, her
 * office/command-deck presence (the Reflection, the DNA
 * dossier beside it), her knowledge and her name all stand;
 * the landing gate still opens on her name (his order of
 * 2026-12-09, untouched by this pass). Only the daily seat
 * figure changes. Her seat medallion (MaatMedallion.tsx),
 * her presence and her animated figure stand in the
 * codebase unrendered from this stage, like every
 * superseded seat before them; nothing of hers is deleted.
 * Khadija's side is untouched, byte-preserved.
 *
 * HIS FORM: the figure that stood in this seat before
 * Ma'at took it — AugiePresence: his own clips (the
 * augie-presence set) chosen by the standing
 * presenceKindFor signals, his gaze rig and idle breath
 * riding the disc (useOsirisLook / the idle life), the
 * speaking clip whose mouth actually moves while the voice
 * path is active. He wakes (connecting), idles, waits and
 * works (his working clip — the listening/typing states),
 * makes, speaks, and flashes the milestone on a completed
 * thinking cycle, exactly as his version carried them. He
 * stands in the stage's one Matrix rain — since 2026-12-10
 * ~22:26 CST with NO lining canvas of his own: the one rain
 * falls through his box around him, identical inside and
 * out, so he stands IN the Matrix (the lining's separate,
 * dimmer inside rain stood down by that order) — no ring,
 * no gold box, nothing around him. And the seat itself
 * stands STILL (the same order): no transform ever moves
 * this medallion or his disc (AugiePresence carries the
 * stillness); only his clips move.
 *
 * THE SEAT'S FURNITURE STANDS WHOLE: this medallion is the
 * standing seat furniture — the bar (Message the Seat), the
 * record key, the bar row's small keys (mic, field, Eyes,
 * History, send), the three-lines menu stack with its
 * keys, message tools, ability switches, conversation
 * switch, voice-cluster switch, initiative switch, focus
 * sound switch, and ledger — carried over from the seat's
 * current form unchanged in function; the occupant, the
 * labels, the face, and the words are Osiris's again. The
 * stylesheet seats this furniture through the
 * .osiris-medallion* class names — the seat's own dress,
 * his before it was ever hers.
 *
 * NO SPEECH BUBBLE STANDS IN THIS SEAT (the voice-first
 * law, owner order 2026-12-09 ~13:05 CST, carried over
 * whole): he SPEAKS his answers; the written record lives
 * in History only. HIS NAME TREATMENT IS HIS VERSION'S:
 * no plate stands by the bar (the stage plate was Ma'at's
 * and stands down with her seat); his name stands on the
 * record, on his call card, and at his bubble's head when
 * the word box stands.
 *
 * HIS VOICE (owner order, the same call — "Make sure you
 * fix the audio"): his lines ride the seat's one voice
 * provider — the verified-start, deferral, and SOUND
 * WAITING law of voice.ts (c5c3e07) applies to his lines
 * exactly as it did to hers, and the seat's unaddressed
 * lines carry HIS godId to the say path, so the core
 * resolves his own Voice Lab assignment (GOD_VOICES:
 * danny-low, pitch 0.95 — "low and even, the still voice
 * of the core"). On the phone surface /api/say answers 503
 * by design and his lines ride the browser engine in the
 * provider's standing male pick — the deeper British man's
 * voice (speechVoice.ts), never the out-of-the-box default.
 *
 * THE RENAME AND THE FRAMING (owner orders 2026-12-14
 * 13:17–13:19 CST, superseding the name treatment above):
 * the figure in this seat is KING ZERO — the owner's
 * personal assistant, a machine presence that serves him —
 * never a god, never a deity, never an avatar, in any
 * presentation text, label, or spoken line. The old name
 * retires to the study record and the unspoken machinery
 * (this component's name, the godId, the command targets);
 * every label, title, and spoken address on the living
 * interface names him King Zero or the Seat. HIS ASSET
 * STANDS UNTOUCHED: the same talking figure (the
 * augie-presence clips), the same face, talk, lip movement,
 * and voice behavior — the animation rig is not altered by
 * the rename. The asset's Egyptian elements are baked into
 * its frames and cannot be separated from the figure in
 * its current file form; the redress in this pass is the
 * presentation around it, stated plainly in the pass
 * report. On the deck he stands CENTER (the figure, not
 * the emblem, in the middle of the living interface); the
 * people's symbol — the layered living emblem — stands in
 * the deck's top-left corner, animated on the same voice
 * signal.
 */
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import {
  Anchor,
  BookOpen,
  Ear,
  Eye,
  EyeOff,
  History,
  Menu,
  MessageSquare,
  Mic,
  MicOff,
  Minus,
  Radar,
  RotateCcw,
  Send,
  Video,
  VideoOff,
  Volume2,
  VolumeX,
} from "lucide-react";
import { AugiePresence } from "./AugiePresence";
import { KingEmblem } from "./KingEmblem";
import type { EarState } from "./localEar";
import { registerPanel } from "./presentation";
import { currentTalkBarDock, subscribeTalkBarDock } from "./talkBarDock";
import { CommandsDocument } from "./CommandBox";
import type { AvatarBridge, AvatarState } from "./AvatarBridge";
import {
  filterSlashCommands,
  isSlashMenuActive,
  slashQuery,
  type SlashCommand,
} from "./command/slashCommands";

/** The bar's outward controls — the message tools inside
 *  his three-lines menu (owner order 2026-12-07; the keys
 *  stood on a stage rail before that) send through these:
 *  the sparkle key sends the bar's draft, the smiley key
 *  inserts into it. Registered while the medallion stands. */
export type OsirisSeatBarControls = {
  submit: () => void;
  insertText: (text: string) => void;
  /** Fold the bar away / bring it back — the chat surface's
   *  minimize and restore since the window went (owner order
   *  2026-12-06: the builder's fold, his minimize key, and a
   *  god's tap all drive the bar through these now). */
  minimize: () => void;
  restore: () => void;
};

/** The direct abilities his three-lines menu switches
 *  (owner order 2026-12-06 ~18:42 CST): eyes (camera vision),
 *  voice (his speech), ears (mic listening), sensors (the
 *  sensor unit). Each switch is wired to the real path. */
export type OsirisSeatAbility = "eyes" | "voice" | "ears" | "sensors";

export type OsirisSeatAbilities = Record<OsirisSeatAbility, boolean>;

/** The menu's outward controls — /help opens his ledger
 *  through these (the ledger lives in this menu now). */
export type OsirisSeatMenuControls = {
  openLedger: () => void;
};

export function OsirisSeatMedallion({
  ready,
  avatarState,
  chromeHidden = false,
  voiceListening,
  acting,
  speaking,
  anchored,
  onToggleAnchor,
  onResetWindow,
  onOpenMenu,
  onMinimizeWindow,
  onSelectFace,
  onDirectMessage,
  onToggleVoice,
  earState = "idle",
  onBarControls,
  abilities = { eyes: false, voice: false, ears: false, sensors: false },
  onToggleAbility,
  onMenuControls,
  menuTools,
  toolsOpen,
  centerEmblem = false,
  onToolsOpenChange,
  heardLive,
  onOpenHistory,
  initiativeMuted = false,
  onToggleInitiative,
  voiceClusterVisible = true,
  onToggleVoiceCluster,
  focusSoundOn = false,
  onToggleFocusSound,
  conversationOn = false,
  onToggleConversation,
  cameraOn = false,
  onToggleCamera,
  cameraVideoRef,
  bridge,
}: {
  /** His living face's signals — the same the panel face read. */
  ready: boolean;
  avatarState: AvatarState;
  /**
   * The stage's bridge, handed down so his face can read the
   * speech sync the voice provider publishes (owner verdict
   * 2026-12-11 ~06:59 CST — the talking clip rides the line).
   * Absent on a bare render: the clip free-runs.
   */
  bridge?: AvatarBridge;
  /**
   * TALK ONLY (owner order 2026-12-11 ~02:48 CST): the clean
   * screen stands — the seat renders its FACE ALONE: no bar,
   * no menu, no window furniture. He stands in the one rain
   * and the talk runs by voice. The face, its states, and its
   * tap stand exactly as they are.
   */
  chromeHidden?: boolean;
  voiceListening: boolean;
  acting: boolean;
  /** Osiris is the one speaking — the glow rides his face. */
  speaking: boolean;
  /** The chat window's anchor state, for his anchor key. */
  anchored: boolean;
  /** His anchor key: anchor / unanchor the chat window. */
  onToggleAnchor: () => void;
  /** His reset key: the chat window back to its home form. */
  onResetWindow: () => void;
  /** His three-lines key: open the chat window with its menu. */
  onOpenMenu: () => void;
  /** His minus key: fold the chat window to its bar. */
  onMinimizeWindow: () => void;
  /** Her face tapped: the conversation returns to the daily
   *  seat — her — and the stage sends a called god standing
   *  forward back to his standing place. */
  onSelectFace: () => void;
  /** A line sent from her bar under her. */
  onDirectMessage: (text: string) => void;
  /** THE RECORD KEY IN HER BAR (owner order 2026-12-08 — the
   *  record-and-send flow, the headline of the voice repair):
   *  one tap on the stage — HERE, at the left end of her bar,
   *  never buried in a menu — starts the recording; a second
   *  tap sends the clip, exactly as he talks to Osiris in his
   *  chat: press, speak, send. The stage wires it to the same
   *  ear every other mic key drives; absent (a bare render),
   *  the bar carries its typing line alone. */
  onToggleVoice?: () => void;
  /** The ear's standing state, for the record key's face:
   *  listening shows the send face; transcribing stands the
   *  key down while the clip is on its way. */
  earState?: EarState;
  /** The bar's outward controls, registered while he stands
   *  (the left icon rail sends and inserts through them);
   *  cleared with null when the seat hides. */
  onBarControls?: (controls: OsirisSeatBarControls | null) => void;
  /** The abilities' standing state, read from the real paths
   *  (his eyes, his voice, his ears, his sensors). The stage
   *  always passes it; a bare render reads all-off. */
  abilities?: OsirisSeatAbilities;
  /** A switch in his menu flipped: the stage drives the real
   *  path the switch names. */
  onToggleAbility?: (ability: OsirisSeatAbility) => void;
  /** The menu's outward controls (/help opens the ledger
   *  through them); cleared with null when the seat hides. */
  onMenuControls?: (controls: OsirisSeatMenuControls | null) => void;
  /** The message tools — the four keys (attach, emoji, voice,
   *  send) that stood on the stage's rail until the owner
   *  ordered them off the screen (2026-12-07): the stage
   *  builds the section and it renders HERE, inside his
   *  tools panel, above the ability switches. */
  menuTools?: ReactNode;
  /** THE TOOLS PANEL'S OPEN STATE (owner order 2026-12-07
   *  06:12 CST, superseding the menu's seat on this
   *  medallion): the three-lines button LEAVES Osiris
   *  entirely — it stands as a circle in the stage's top
   *  cluster beside the bell, and the stage owns the open
   *  state and hands it down through these. Nothing stands
   *  on him, beside him, or below him. When the stage does
   *  not pass them (a bare render), the panel can still be
   *  opened through the registered ledger control alone. */
  toolsOpen?: boolean;
  onToolsOpenChange?: (open: boolean) => void;
  /** THE EMBLEM AT THE CENTRE OF THE DECK (owner order,
   *  voice call 2026-12-14 — his own words: "the middle
   *  symbol is not the one that's supposed to be yet"):
   *  when this seat stands inside the Office Command
   *  Deck, the middle carries HIS emblem — the gold sun,
   *  the black wings tipped in gold with deep red beneath,
   *  the cube beneath, in the gold ring, ANIMATED — and
   *  no face stands in the middle. The seat still speaks
   *  from here: the bar below is untouched, and the
   *  emblem's glow strengthens while the seat speaks (the
   *  is-speaking dress). On the standalone stage the
   *  speaking presence stands as it always has — this
   *  prop is the deck's standing only. */
  centerEmblem?: boolean;
  /** NO LINE PROP STANDS HERE ANYMORE (owner order, voice
   *  call 2026-12-09 ~13:05 CST — the voice-first law): her
   *  latest response is never handed to this seat as text.
   *  She speaks it; the record of it lives in History. */
  /** HIS WORDS, LIVE (owner live report 2026-12-08: "I tap
   *  the mic, speak, and see my words nowhere"; placement
   *  corrected 2026-12-09): while he records, the words the
   *  ear has heard SO FAR stand INSIDE the bar, in the
   *  message field's place, growing as he speaks. Fed by the
   *  ear's onHeard (the device ear streams its hearing; the
   *  local ear honestly has no words until the clip is
   *  transcribed, and the field then shows the listening
   *  state instead of invented words). */
  heardLive?: string | undefined;
  /** HISTORY, IN THE BAR ROW (owner order 2026-12-09,
   *  superseding the strip seat of 2026-12-08 and the top
   *  cluster's key with it): a SMALL labeled History key in
   *  the bar row, beside the send key, opening the same
   *  conversation history. The stage passes it; a bare
   *  render carries no bar keys. */
  onOpenHistory?: (() => void) | undefined;
  /** HER INITIATIVE, and its silence (owner order 2026-12-08;
   *  seat moved into the bar row 2026-12-09): she may speak
   *  a suggestion up through her seat; this key silences
   *  that initiative — his answers are never muted by it.
   *  The stage owns the standing state. */
  initiativeMuted?: boolean | undefined;
  onToggleInitiative?: (() => void) | undefined;
  /** THE VOICE INDICATORS' STANDING (owner order, voice call
   *  2026-12-09): the top-left cluster — his ear's mark, the
   *  measured level, his voice's mark, his heard words —
   *  stands or stands down by his word; this switch in her
   *  menu carries the same choice as the cluster's own keys.
   *  The stage owns the state and persists it; a bare render
   *  carries no switch. */
  voiceClusterVisible?: boolean | undefined;
  onToggleVoiceCluster?: (() => void) | undefined;
  /** THE SOUNDSCAPE'S STANDING (owner order 2026-12-09):
   *  the ambient focus-sound loop (synthesized into the
   *  app's own assets) plays or rests by his word; this
   *  switch in her menu carries the choice. Off by default,
   *  never autoplays — the stage owns the state, persists
   *  it, and starts the element only inside his gesture.
   *  The label claims no medical effect: the focus claim
   *  for frequency sound is a hypothesis some report and
   *  some dispute, stated nowhere here as fact. */
  focusSoundOn?: boolean | undefined;
  onToggleFocusSound?: (() => void) | undefined;
  /** CONVERSATION MODE (owner order, voice call 2026-12-09):
   *  the hands-free talk mode — the ear stays open, she
   *  answers aloud, the ear reopens on its own; no button
   *  presses between turns, and NO call button anywhere (he
   *  named that "retro mediocre"). This switch in her menu
   *  is one of its three doors (the typed "/converse on" and
   *  the spoken "talk with me" are the others). The stage
   *  owns the standing state and the whole cycle
   *  (conversationMode.ts); a bare render carries no switch. */
  conversationOn?: boolean | undefined;
  onToggleConversation?: (() => void) | undefined;
  /** HER EYES (owner order 2026-12-08; seat moved into the
   *  bar row 2026-12-09): the camera key in the bar row
   *  opens his stage camera so she can see him; while it
   *  stands open, the small live preview rides just above
   *  the bar's right end with its on-air mark. His tap
   *  closes it instantly. */
  cameraOn?: boolean | undefined;
  onToggleCamera?: (() => void) | undefined;
  /** The camera preview element seats here — the stage's
   *  camera session mirrors its stream into it. */
  cameraVideoRef?: ((el: HTMLVideoElement | null) => void) | undefined;
}) {
  // The tools panel's open state: the stage's top-cluster
  // circle owns it when it passes the controls down (the
  // standing stage law); a bare render keeps a local state
  // the ledger control alone can raise. There is NO button
  // for it on this medallion anymore (owner order 2026-12-07
  // 06:12 CST).
  const [localMenuOpen, setLocalMenuOpen] = useState(false);
  const menuOpen = toolsOpen ?? localMenuOpen;
  const setMenuOpen = useCallback(
    (open: boolean | ((current: boolean) => boolean)) => {
      const next = typeof open === "function" ? (open as (c: boolean) => boolean)(toolsOpen ?? localMenuOpen) : open;
      if (onToolsOpenChange) onToolsOpenChange(next);
      if (toolsOpen === undefined) setLocalMenuOpen(next);
    },
    [toolsOpen, localMenuOpen, onToolsOpenChange],
  );
  const [draft, setDraft] = useState("");
  // HIS FACE TAPPED: the conversation turns to him — the
  // seat's own address (his version's law, restored): the
  // stage's onSelectFace turns the addressee to Osiris.
  // (Ma'at's judged-action rotation was hers and stands
  // down with her seat; his figure's motions are his clips'
  // own, chosen by the state system.)
  const tapFace = useCallback(() => {
    onSelectFace();
  }, [onSelectFace]);
  const rootRef = useRef<HTMLDivElement>(null);
  const menuStackRef = useRef<HTMLDivElement>(null);
  const barInputRef = useRef<HTMLInputElement>(null);

  // THE PRESENTATION GOVERNS THE TOOLS PANEL (owner order
  // 2026-12-07 06:12 CST): while his tools stand open, the
  // panel registers in the presentation store like every
  // FloatingWindow, so Osiris steps aside and the panel
  // stands in its own space in front — it never crowds or
  // covers him, and closing it returns him to center.
  useEffect(() => {
    if (!menuOpen) return;
    return registerPanel("osiris-tools");
  }, [menuOpen]);

  // THE MENU HANGS UNDER ITS OWN BUTTON (owner order, voice
  // call 2026-12-15 — his phone screenshots showed the open
  // menu seated at a fixed top, overlapping the mode pill
  // and the top cluster): while the menu stands open, the
  // stack is seated from the MEASURED rect of the stage's
  // tools button — the three-lines key in the top cluster
  // that opened it — hanging directly under that button,
  // right-aligned to it, on the desktop and the phone
  // alike. Measured on open (after the frame settles) and
  // again on any resize while open. Off-stage, where no
  // such button stands, no anchor is set and the
  // stylesheet's standing seat carries the stack.
  const [menuAnchor, setMenuAnchor] = useState<{ top: number; right: number } | null>(null);
  useEffect(() => {
    if (!menuOpen) {
      setMenuAnchor(null);
      return;
    }
    let raf = 0;
    const measure = () => {
      const button = document.querySelector(".stage-top-bar__tools");
      if (!button) {
        setMenuAnchor(null);
        return;
      }
      const rect = button.getBoundingClientRect();
      setMenuAnchor({
        top: Math.round(rect.bottom + 8),
        right: Math.round(window.innerWidth - rect.right),
      });
    };
    raf = requestAnimationFrame(measure);
    window.addEventListener("resize", measure);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", measure);
    };
  }, [menuOpen]);

  // His menu folds away on an outside press or Escape. The
  // menu stack renders through a portal into the stage root
  // (below), so "inside" means the medallion OR the stack.
  useEffect(() => {
    if (!menuOpen) return;
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node;
      if (rootRef.current?.contains(target) || menuStackRef.current?.contains(target)) return;
      // The stage's tools circle is the panel's own trigger
      // (it stands in the top cluster now, outside both
      // roots): a press on it toggles through its own click,
      // never through this outside-press close.
      if ((target as Element).closest?.(".stage-top-bar__tools")) return;
      setMenuOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown, true);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown, true);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [menuOpen]);

  // The bar's submit reads the LATEST draft and door through
  // refs, so the controls handed to the rail (below) are one
  // stable pair for the seat's whole stand — never a stale
  // closure over an older draft.
  const draftRef = useRef(draft);
  draftRef.current = draft;
  const directMessageRef = useRef(onDirectMessage);
  directMessageRef.current = onDirectMessage;
  const submitDraft = useCallback(() => {
    const text = draftRef.current.trim();
    if (!text) return;
    setDraft("");
    directMessageRef.current(text);
  }, []);

  const sendDirect = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    submitDraft();
  };

  // THE BAR'S OUTWARD CONTROLS (owner order 2026-12-06 ~18:23
  // CST): the bottom chat window is gone from the stage, and
  // its four keys live inside his three-lines menu now (owner
  // order 2026-12-07 — off the screen entirely). The menu's
  // sparkle sends THIS bar's draft and its smiley inserts into
  // it, so the bar stays the one place he writes to Osiris.
  const insertText = useCallback((text: string) => {
    setDraft((current) => current + text);
    barInputRef.current?.focus();
  }, []);
  // THE BAR FOLDS (owner order 2026-12-06): minimized, the
  // bar stands down entirely — the builder's fold, his
  // minimize key, and the office fold all drive it through
  // the registered controls; restore brings it back.
  const [barFolded, setBarFolded] = useState(false);
  const minimizeBar = useCallback(() => setBarFolded(true), []);
  const restoreBar = useCallback(() => setBarFolded(false), []);
  useEffect(() => {
    if (!onBarControls) return;
    onBarControls({ submit: submitDraft, insertText, minimize: minimizeBar, restore: restoreBar });
    return () => onBarControls(null);
  }, [onBarControls, submitDraft, insertText, minimizeBar, restoreBar]);

  // THE LEDGER IN HIS MENU (owner orders 2026-12-06 ~18:42–
  // 18:43 CST): his three-lines menu carries the ability
  // switches AND his ledger — the reference of what he can
  // type, moved out of the main settings to stand here, in
  // one place, above his head. /help opens it through the
  // registered menu controls.
  const [ledgerOpen, setLedgerOpen] = useState(false);
  const openLedger = useCallback(() => {
    setMenuOpen(true);
    setLedgerOpen(true);
  }, []);
  useEffect(() => {
    if (!onMenuControls) return;
    onMenuControls({ openLedger });
    return () => onMenuControls(null);
  }, [onMenuControls, openLedger]);

  // SLASH IN THE BAR (the same order): the window carried the
  // slash menu; the bar carries it now — he hits / and sees
  // his commands, the same list, the same keys (the command
  // box's own discipline, moved, not reinvented).
  const slashOpen = isSlashMenuActive(draft);
  const slashFilter = slashOpen ? (slashQuery(draft) ?? "") : null;
  const suggestions = slashFilter === null ? [] : filterSlashCommands(slashFilter);
  const [highlightedIndex, setHighlightedIndex] = useState(0);
  useEffect(() => {
    setHighlightedIndex(0);
  }, [slashFilter]);
  const applySuggestion = (command: SlashCommand) => {
    setDraft((current) => current.replace(/(^|\s)\/[^\s]*$/, `$1${command.command} `));
    barInputRef.current?.focus();
  };
  const onBarKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (!slashOpen || suggestions.length === 0) return;
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setHighlightedIndex((i) => (i + 1) % suggestions.length);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setHighlightedIndex((i) => (i - 1 + suggestions.length) % suggestions.length);
    } else if (event.key === "Enter" && suggestions[highlightedIndex]) {
      event.preventDefault();
      applySuggestion(suggestions[highlightedIndex]!);
    } else if (event.key === "Escape") {
      setDraft((current) => current.replace(/(^|\s)\/[^\s]*$/, "$1"));
    }
  };

  // THE BAR STANDS AT THE BOTTOM OF THE SCREEN (owner order
  // 2026-12-06 ~18:43 CST, placement corrected): the medallion
  // sits inside the transformed center wrapper, so the bar
  // renders through a portal into the stage root (.avatar-
  // stage, fixed inset 0) and the stylesheet seats it at the
  // screen's bottom edge. Off-stage (unit tests, other hosts)
  // it renders in place, unchanged.
  const [barHost, setBarHost] = useState<Element | null>(null);
  useEffect(() => {
    setBarHost(document.querySelector(".avatar-stage"));
  }, []);

  // THE BAR DOCKS INTO AN OPEN WINDOW (owner defect report
  // + his own remedy, 2026-12-14 ~16:33 CST — see
  // talkBarDock.ts): while a stage window stands open, its
  // title bar carries a dock, and the bar portals INTO it —
  // riding in the open space beside the window's title,
  // before its controls — instead of standing at the
  // stage's foot where it covered the window's content.
  // The window closes, the dock stands down, and the bar
  // returns to its standing host at the foot, unchanged.
  // The menu stack keeps the standing host: it is the
  // seat's own panel, not the bar.
  const [dockHost, setDockHost] = useState<Element | null>(null);
  useEffect(() => subscribeTalkBarDock(() => setDockHost(currentTalkBarDock())), []);
  // THE BAR ROW'S SMALL KEYS (owner order 2026-12-09,
  // superseding the strip seat of 2026-12-08): her Eyes and
  // History stand IN the bar row itself, small, between the
  // message field and the send key — History beside send,
  // as he ordered; the row is his named set: mic, field,
  // Eyes, History, send. Speak up rides the three-lines
  // menu instead (his fallback in the same order: with all
  // three keys the row crowds the field on the phone, so
  // her initiative's silence stands as a labeled switch in
  // her menu stack, beside her ability switches). The keys
  // stand only when the stage wires them (a bare render —
  // her daughter's home, the gate — carries none). While
  // her eyes are open, the small live preview rides just
  // above the bar's right end; it exists only while the
  // camera stands open.
  const barKeys = (
    <>
      {onToggleCamera && (
        <button
          type="button"
          className={`osiris-medallion__bar-key${cameraOn ? " is-on" : ""}`}
          onClick={onToggleCamera}
          aria-pressed={cameraOn}
          aria-label={cameraOn ? "Close his eyes — turn the stage camera off" : "Open his eyes — turn the stage camera on so he can see you"}
          title={cameraOn ? "His eyes are open — tap to close them" : "Let him see you — turn the camera on"}
        >
          {cameraOn ? <Video aria-hidden="true" /> : <VideoOff aria-hidden="true" />}
          <span>{cameraOn ? "Eyes on" : "Eyes"}</span>
        </button>
      )}
      {onOpenHistory && (
        <button
          type="button"
          className="osiris-medallion__bar-key osiris-medallion__bar-history"
          onClick={onOpenHistory}
          aria-label="History — read back the conversation"
          title="History — read back what was said"
        >
          <History aria-hidden="true" />
          <span>History</span>
        </button>
      )}
    </>
  );
  const camChip = cameraOn ? (
    <span className="osiris-medallion__bar-camwrap">
      <video
        ref={cameraVideoRef}
        className="osiris-medallion__bar-cam"
        autoPlay
        muted
        playsInline
        aria-label="What King Zero sees — your camera's live picture"
      />
      <span className="osiris-medallion__bar-camdot" aria-hidden="true" />
    </span>
  ) : null;
  // HIS WORDS, INSIDE THE BAR (owner order 2026-12-09):
  // while he records, the message field's place carries the
  // words the ear has heard so far — no standing container,
  // no placeholder when idle; the typing field returns the
  // moment the recording ends.
  const hearing = voiceListening || earState === "transcribing";
  const heardField = (
    <span className="osiris-medallion__bar-heard" role="status" aria-live="polite">
      {heardLive ? (
        <span className="is-heard">{heardLive}</span>
      ) : (
        <span className="is-listening">
          {earState === "transcribing" ? "Sending your words…" : "Listening — speak now…"}
        </span>
      )}
    </span>
  );
  const barElement = (
    <>
        {/* THE BAR (owner order 2026-12-06, placement corrected
            ~18:43 CST): one slim typing bar — it stands at the
            BOTTOM of the screen now (the stylesheet carries it
            there), a plain typing window: he types here, and
            that is all the bar carries. Osiris's latest response
            stands in his speech bubble at his mouth (owner
            order 2026-12-06, his phone screenshot) — no answer
            text in the bar, so the bar never grows. No box, no
            panel. Matrix dress: black, gold, red. */}
        <div className="osiris-medallion__bar">
          {camChip}
          {slashOpen && suggestions.length > 0 && (
            <ul className="osiris-medallion__bar-slash" role="listbox" aria-label="Slash commands">
              {suggestions.map((command, index) => (
                <li
                  key={command.command}
                  role="option"
                  aria-selected={index === highlightedIndex}
                  className={`osiris-medallion__bar-slash-item${
                    index === highlightedIndex ? " is-highlighted" : ""
                  }`}
                  onMouseDown={(event) => {
                    event.preventDefault();
                    applySuggestion(command);
                  }}
                >
                  <span className="osiris-medallion__bar-slash-command">{command.command}</span>
                  <span className="osiris-medallion__bar-slash-label">{command.description}</span>
                </li>
              ))}
            </ul>
          )}
          <form
            className="osiris-medallion__bar-form"
            onSubmit={sendDirect}
            aria-label="Message the Seat"
          >
            {/* THE RECORD KEY (owner order 2026-12-08): the
                record-and-send flow stands HERE, at the bar's
                left end — one tap records, the next tap sends,
                and she answers out loud and in writing. It
                drives the stage's one ear, the same the menu's
                keys drive; while she records, the key wears
                the send face and the stage never covers her —
                no panel opens for this flow, ever. While the
                clip transcribes the key stands down. */}
            {onToggleVoice && (
              <button
                type="button"
                className={`osiris-medallion__bar-mic${
                  voiceListening ? " is-recording" : ""
                }${earState === "transcribing" ? " is-sending" : ""}`}
                onClick={onToggleVoice}
                disabled={earState === "transcribing"}
                aria-pressed={voiceListening}
                aria-label={
                  earState === "transcribing"
                    ? "Sending your voice message"
                    : voiceListening
                      ? "Send the voice message"
                      : "Record a voice message"
                }
                title={
                  earState === "transcribing"
                    ? "Sending…"
                    : voiceListening
                      ? "Send — tap to send him what you said"
                      : "Record a voice message"
                }
              >
                {voiceListening ? <MicOff aria-hidden="true" /> : <Mic aria-hidden="true" />}
              </button>
            )}
            {/* THE BAR IS THE SEAT'S (owner order, voice
                call 2026-12-14): the field's label names
                the Seat — the symbol form that stands
                here — not the old seat-holder. The
                placeholder already reads so; the label
                and the send key now read so too. */}
            <label className="sr-only" htmlFor="maat-bar-input">
              Message the Seat
            </label>
            {hearing ? (
              heardField
            ) : (
              <input
                id="maat-bar-input"
                ref={barInputRef}
                className="osiris-medallion__bar-input"
                placeholder="Message the Seat"
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                onKeyDown={onBarKeyDown}
                autoComplete="off"
              />
            )}
            {barKeys}
            <button
              type="submit"
              className="osiris-medallion__bar-send"
              disabled={!draft.trim()}
              aria-label="Send the message to the Seat"
              title="Send to the Seat"
            >
              <Send aria-hidden="true" />
            </button>
          </form>
        </div>
    </>
  );

  // THE MENU STACK (owner orders 2026-12-07): his key row,
  // the message tools, the ability switches, and the ledger
  // stand in ONE stack, rendered through a portal into the
  // stage root — the bar's own road — so the stylesheet
  // seats the whole menu in clear space at every width: on
  // the phone it opens as a sheet under the top cluster,
  // capped in height and scrolling inside itself, and no row
  // of it can ever be buried under the bar, the speech
  // bubble, or his face again (his snapshot: the menu opened
  // downward from him and its lower rows were cut off
  // behind the chat bar — Sensors half-buried). Off-stage
  // (unit tests, other hosts) it renders in place, unchanged.
  const menuStack = (
    <div
      className={`osiris-medallion__menu-stack${menuAnchor ? " osiris-medallion__menu-stack--anchored" : ""}`}
      ref={menuStackRef}
      style={menuAnchor ? { top: menuAnchor.top, right: menuAnchor.right } : undefined}
    >
      <div className="osiris-medallion__menu" role="menu" aria-label="The Seat's keys">
        {/* THE KEY ROW STANDS AT TWO KEYS (owner order,
            voice call 2026-12-15): the Anchor, Reset, and
            Menu keys came out — they governed the old chat
            window, which no longer stands on the stage
            (removed 2026-12-06), so on the living stage
            they reached nothing; everything they named
            lives inside the container now, in the stage's
            own menus. Two keys STAY, named plainly:
            Minimize folds the seat's own bar and has no
            other road; Message focuses that bar and unfolds
            it, and when the bar stands folded nothing else
            unfolds it by hand. The props for the retired
            keys stand in the interface — other hosts and
            the record keep them — but no key renders for
            them here. */}
        <button
          type="button"
          className="osiris-medallion__key"
          role="menuitem"
          aria-label="Minimize the chat window"
          title="Minimize — fold the chat window to its bar"
          onClick={() => {
            setMenuOpen(false);
            onMinimizeWindow();
          }}
        >
          <Minus aria-hidden="true" />
        </button>
        <button
          type="button"
          className="osiris-medallion__key osiris-medallion__key--message"
          role="menuitem"
          aria-label="Message the Seat"
          title="Message the Seat — his bar stands at the bottom of the screen"
          onClick={() => {
            setMenuOpen(false);
            // A folded bar comes back first, then his eyes
            // are on it (the focus lands after it renders);
            // a standing bar takes the focus at once.
            if (barFolded) {
              setBarFolded(false);
              requestAnimationFrame(() => barInputRef.current?.focus());
            } else {
              barInputRef.current?.focus();
            }
          }}
        >
          <MessageSquare aria-hidden="true" />
        </button>
      </div>
      <div className="osiris-medallion__abilities" aria-label="King Zero's abilities and ledger">
        {/* THE MESSAGE TOOLS (owner order 2026-12-07): the
            four keys that stood on the stage's left side —
            attach, emoji, voice, send — live in this menu
            now, above the ability switches. The stage builds
            the section; it renders only while his menu is
            open, and nothing of it stands on the stage. */}
        {menuTools}
        {/* THE ABILITY SWITCHES (owner order 2026-12-06
            ~18:42 CST): the things that give him his
            abilities directly, one click from the stage —
            no digging through windows and settings. Each
            switch is wired to the real path it names. */}
        {(
          [
            { ability: "eyes", label: "Eyes — camera vision", icon: abilities.eyes ? Eye : EyeOff },
            { ability: "voice", label: "Voice — his speech", icon: abilities.voice ? Volume2 : VolumeX },
            { ability: "ears", label: "Ears — mic listening", icon: Ear },
            { ability: "sensors", label: "Sensors — the sensor unit", icon: Radar },
          ] as const
        ).map(({ ability, label, icon: Icon }) => (
          <button
            key={ability}
            type="button"
            className="osiris-medallion__ability"
            role="menuitemcheckbox"
            aria-checked={abilities[ability]}
            aria-label={`${label}: ${abilities[ability] ? "on" : "off"}`}
            title={`${label} — ${abilities[ability] ? "on" : "off"}`}
            onClick={() => onToggleAbility?.(ability)}
          >
            <Icon aria-hidden="true" />
            <span className="osiris-medallion__ability-label">{label}</span>
            <span className="osiris-medallion__ability-state">
              {abilities[ability] ? "On" : "Off"}
            </span>
          </button>
        ))}
        {/* SPEAK UP — HIS INITIATIVE'S SILENCE (owner orders
            2026-12-08 + 2026-12-09; the label corrected
            2026-12-10 — it read "her suggestions" from the
            seat's Ma'at era while its own aria-label already
            read "his"): he may speak a suggestion up through
            his seat; this switch in his menu silences that
            initiative — his answers are never muted by it. It
            stood in the strip, then was named for the bar row;
            with Eyes and History there the row crowds the
            field on the phone, so by his fallback it stands
            HERE, a labeled switch beside his abilities. The
            stage owns the state. */}
        {onToggleInitiative && (
          <button
            type="button"
            className="osiris-medallion__ability"
            role="menuitemcheckbox"
            aria-checked={!initiativeMuted}
            aria-label={
              initiativeMuted
                ? "Speak up — his suggestions: silenced. Let him speak up again"
                : "Speak up — his suggestions: on. Silence his initiative"
            }
            title={
              initiativeMuted
                ? "His suggestions are silenced — tap to let him speak up"
                : "He may speak up with a suggestion — tap to silence that"
            }
            onClick={onToggleInitiative}
          >
            {initiativeMuted ? <VolumeX aria-hidden="true" /> : <Volume2 aria-hidden="true" />}
            <span className="osiris-medallion__ability-label">Speak up — his suggestions</span>
            <span className="osiris-medallion__ability-state">{initiativeMuted ? "Hushed" : "On"}</span>
          </button>
        )}
        {/* THE VOICE STATUS ITEM (owner order, voice call
            2026-12-09; moved by his order, voice call
            2026-12-15): the voice indicators — the ear's
            mark, the measured level, the seat holder's voice
            mark, his heard words — no longer stand in the
            seat's container. This item opens their window;
            the stage owns the state, and the item reads Open
            while the window stands. */}
        {onToggleVoiceCluster && (
          <button
            type="button"
            className="osiris-medallion__ability"
            role="menuitemcheckbox"
            aria-checked={voiceClusterVisible}
            aria-label={
              voiceClusterVisible
                ? "Voice status — its window stands open. Close it"
                : "Voice status — open its window"
            }
            title={
              voiceClusterVisible
                ? "The voice status window stands open — tap to close it"
                : "Open the voice status window — the ear, the level, the voice"
            }
            onClick={onToggleVoiceCluster}
          >
            <Ear aria-hidden="true" />
            <span className="osiris-medallion__ability-label">Voice status — its window</span>
            <span className="osiris-medallion__ability-state">
              {voiceClusterVisible ? "Open" : "Closed"}
            </span>
          </button>
        )}
        {/* THE SOUND KEY (owner order 2026-12-09): the
            soundscape — a synthesized ambient loop (Egyptian
            hijaz figures over a deep drone, a dark pulse, a
            steady low tone), the app's own asset, offline on
            every surface. Play/stop only; off by default,
            never autoplays. Labeled "focus sound" as he
            named it — no effect is claimed for it. */}
        {onToggleFocusSound && (
          <button
            type="button"
            className="osiris-medallion__ability"
            role="menuitemcheckbox"
            aria-checked={focusSoundOn}
            aria-label={
              focusSoundOn
                ? "Focus sound — ambient loop: playing. Stop it"
                : "Focus sound — ambient loop: off. Play it"
            }
            title={
              focusSoundOn
                ? "The ambient loop is playing — tap to stop it"
                : "Play the ambient loop — Egyptian drone and dark pulse, synthesized in the construct"
            }
            onClick={onToggleFocusSound}
          >
            {focusSoundOn ? <Volume2 aria-hidden="true" /> : <VolumeX aria-hidden="true" />}
            <span className="osiris-medallion__ability-label">Focus sound — ambient loop</span>
            <span className="osiris-medallion__ability-state">
              {focusSoundOn ? "On" : "Off"}
            </span>
          </button>
        )}
        {/* CONVERSATION MODE (owner order, voice call
            2026-12-09): talk with him hands-free — the ear
            stays open, she answers aloud, the ear reopens by
            itself for his next line. One switch among its
            three doors (typed "/converse on", spoken "talk
            with me"); there is no call button, by his word.
            The stage owns the mode and its whole cycle. */}
        {onToggleConversation && (
          <button
            type="button"
            className="osiris-medallion__ability"
            role="menuitemcheckbox"
            aria-checked={conversationOn}
            aria-label={
              conversationOn
                ? "Conversation — talk with him: on. End the conversation"
                : "Conversation — talk with him: off. Start talking hands-free"
            }
            title={
              conversationOn
                ? "Conversation mode is on — the ear reopens on its own after he answers. Tap to end it"
                : "Talk with him hands-free — the ear stays open and reopens on its own after he answers"
            }
            onClick={onToggleConversation}
          >
            <MessageSquare aria-hidden="true" />
            <span className="osiris-medallion__ability-label">Conversation — talk with him</span>
            <span className="osiris-medallion__ability-state">{conversationOn ? "On" : "Off"}</span>
          </button>
        )}
        {/* THE LEDGER (owner order 2026-12-06 ~18:43 CST):
            what he can type, in this same menu — out of the
            main settings, one place only. */}
        <button
          type="button"
          className="osiris-medallion__ability"
          aria-expanded={ledgerOpen}
          aria-label="Ledger — what you can type"
          title="Ledger — the reference of what you can type"
          onClick={() => setLedgerOpen((open) => !open)}
        >
          <BookOpen aria-hidden="true" />
          <span className="osiris-medallion__ability-label">Ledger — what you can type</span>
          <span className="osiris-medallion__ability-state">{ledgerOpen ? "Open" : ""}</span>
        </button>
        {ledgerOpen && (
          <div className="osiris-medallion__ledger">
            <CommandsDocument highlighted={null} />
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div
      className={`osiris-medallion osiris-seat-medallion${speaking ? " osiris-medallion--speaking" : ""}${chromeHidden ? " osiris-medallion--bare" : ""}`}
      ref={rootRef}
    >
      <div
        className="osiris-medallion__face"
        role="button"
        tabIndex={0}
        aria-label="Talk to the Seat — turn the chat to the Seat"
        title="The Seat — tap to turn the chat to the Seat"
        onClick={tapFace}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            tapFace();
          }
        }}
      >
        {centerEmblem ? (
          /* THE LIVING EMBLEM (owner order, voice call
             2026-12-14 ~12:03 CST): the flat raster that
             stood here — a square picture on a white opaque
             ground, sitting across the frame — is replaced
             by the LAYERED build: the same mark drawn in
             layers on a transparent ground, the rain showing
             through it, the wings on their shoulder pivots
             and the sun-glow on its own layer. While the
             seat speaks the wings flap gentle and the glow
             rides the measured voice level — the bridge's
             own speechLevel, the signal the mouth rides.
             The raster file stands in the record untouched;
             the gate and the roster keep their standings.
             SUPERSEDED ON THE DECK (owner order 2026-12-14
             13:17 CST): the figure himself stands center on
             the living interface — the stage no longer hands
             centerEmblem down for the deck landing, and the
             emblem stands in the deck's top-left corner
             instead. This branch stands for any surface that
             still asks for it. */
          <KingEmblem speaking={speaking} bridge={bridge} />
        ) : (
          <AugiePresence
            ready={ready}
            avatarState={avatarState}
            voiceListening={voiceListening}
            acting={acting}
            captioned={false}
            bridge={bridge}
          />
        )}
      </div>
      {/* NO NAME PLATE STANDS IN HIS SEAT (his version's
          treatment, restored 2026-12-09): the stage plate
          was Ma'at's — it stands down with her seat, and the
          shared plate dress in styles.css stands untouched
          for Khadija's seat, which keeps her plate where it
          stands; that side is untouched. His name stands on
          the record, on his call card, and at his bubble's
          head when the word box stands. */}
      {/* NO BUBBLE STANDS ON HIS STAGE (owner order, voice
          call 2026-12-09 ~13:05 CST — THE VOICE-FIRST LAW,
          carried over whole from the seat he retakes): his
          words do not belong on the stage screen. He SPEAKS
          his answers; the written record lives in History
          only, where every spoken line already lands through
          the record path. No text without voice anywhere on
          his stage — a line that would have stood here is
          spoken instead, the load greeting included. The
          word box and its /wordbox law stand untouched —
          this is not that box. */}
      {/* NO MENU BUTTON STANDS ON OSIRIS (owner order
          2026-12-07 06:12 CST): the three-lines trigger left
          him entirely — it is a circle in the stage's top
          cluster beside the bell, and the stage hands the
          open state down. Nothing on him, beside him, or
          below him. The panel itself still renders here,
          portaled into the stage root in clear space. */}
      {!chromeHidden && menuOpen && (barHost ? createPortal(menuStack, barHost) : menuStack)}
      {!chromeHidden && !barFolded && (dockHost ?? barHost ? createPortal(barElement, (dockHost ?? barHost)!) : barElement)}
    </div>
  );
}
