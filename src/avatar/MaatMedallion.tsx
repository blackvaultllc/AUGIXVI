/**
 * MA'AT'S MEDALLION — THE SEAT, IN HER NAME (owner order,
 * voice call 2026-12-08 — THE LIVE SWAP, on the approved proof
 * of the Ma'at Exact Avatar — Stage Sandbox: "Yep, put that.
 * Go ahead and put that for mines."): Ma'at takes the center
 * medallion seat in the same value Osiris held it — the seat's
 * whole furniture is hers now: her living face (MaatPresence —
 * her own clips, waking on open, the idle loop as her living
 * state, her working clip with the gold headphones she wears
 * herself, making into milestone on a run), her name plate
 * (MA'AT — Truth · Balance · Order — moved off her to the
 * stage's bottom-left corner by his order 2026-12-09; the
 * stage renders it now, not this seat), her
 * speech bubble below her chin with its tail up at her mouth,
 * her BAR under her, and the seat's three-lines menu stack
 * with its keys, message tools, ability switches, and ledger.
 *
 * THE SEAT'S DRESS IS UNCHANGED: the stylesheet seats this
 * furniture through the .osiris-medallion* class names across
 * §32–§58 of the fix sheet, and those names stand as the
 * seat's stylesheet identity — the occupant, the labels, the
 * face, and the words are Ma'at's; the dress is the seat's.
 * Osiris's own medallion component (OsirisMedallion.tsx)
 * stands in the codebase unrendered, like every superseded
 * seat before it; nothing of his is deleted. Osiris himself
 * stands ON CALL (his order, the same call): the stage raises
 * his CalledGodPopUp when the Captain calls him.
 *
 * THE BAR, NOT A BOX (standing law, carried over whole): one
 * slim bar under her — he types in it and the line goes
 * through the seat's direct-message path; her answer stands
 * in her speech bubble at her mouth, never in the bar. The
 * phone seat stands as fixed (the 2026-12-08 phone pass):
 * position fixed at the screen's bottom with the safe-area
 * inset. Typed commands ride the same command line as every
 * other line he sends. THE RECORD KEY stands at the bar's
 * left end (owner order 2026-12-08, the voice repair): the
 * record-and-send flow — press, speak, send — on the stage
 * itself, never in a menu, and her reply STANDS in her
 * bubble until he sends his next line (the seat line, kept
 * by the stage — no timer takes it down).
 *
 * THE STRIP IS GONE — THE KEYS STAND IN THE BAR ROW
 * (owner order 2026-12-09, his desktop screenshot + voice
 * call): the standing container that stood above the bar,
 * with its idle placeholder sentence, is REMOVED entirely
 * — no standing box, no placeholder, on any surface. His
 * words live where he works: while he records,
 * the words the ear has heard so far stand INSIDE the bar
 * itself, in the message field's place; after he sends, his
 * line stands in the conversation's record (the History
 * window reads it back) and her answer stands in her
 * bubble, as before. The strip's keys moved INTO the bar
 * row, PC and phone alike, small, beside the send key, in
 * his order: the mic, the field, her Eyes, History
 * (small, beside send), send. Speak up takes his fallback
 * in the same order — the three-lines menu — since with
 * all three keys the row crowds the field on the phone.
 * The top cluster's History key stands down — one
 * History, by the send key.
 * While her eyes are open, the small live preview rides
 * just above the bar's right end — it exists only while
 * the camera stands open; it is not a standing container.
 *
 * HER FACE TAPPED: the conversation returns to the daily
 * seat — her — and a called god standing forward (Osiris on
 * call) is sent back to his standing place by the stage.
 * The same tap asks her for the next of her judged actions
 * (the wave-look move, 2026-12-08): she performs them from
 * the seat, one per tap, in rotation.
 * She is reached by typing in her bar.
 *
 * THE MENU STACK + THE FOUR KEYS INSIDE IT (standing law,
 * carried over whole): the stage's four keys live inside the
 * three-lines menu (passed as menuTools), above the ability
 * switches, and the whole menu stands in ONE stack portaled
 * to the stage root, capped and scrolling inside itself, so
 * every row is visible when it is open, at every width.
 *
 * THE VOICE INDICATORS SWITCH (owner order, voice call
 * 2026-12-09): her menu also carries the standing of the
 * stage's top-left voice cluster — her ear's mark, the
 * measured level, her voice's mark, his heard words — as a
 * labeled switch beside her ability switches, so he can hide
 * or show the indicators from here as from the corner
 * itself. The stage owns the state; the cluster itself is
 * VoiceStatusCluster.tsx.
 *
 * THE CONVERSATION SWITCH (owner order, voice call
 * 2026-12-09): her menu carries conversation mode — talk
 * with her hands-free, the ear open and reopening on its
 * own — as a labeled switch beside the others. It is one
 * of the mode's three doors (the typed "/converse on" and
 * the spoken "talk with me" are the others); there is no
 * call button, by his word. The mode's law and cycle live
 * in conversationMode.ts; the stage owns the standing.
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
import { MaatPresence } from "./MaatPresence";
import type { EarState } from "./localEar";
import { registerPanel } from "./presentation";
import { CommandsDocument } from "./CommandBox";
import type { AvatarState } from "./AvatarBridge";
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
export type MaatBarControls = {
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
export type MaatAbility = "eyes" | "voice" | "ears" | "sensors";

export type MaatAbilities = Record<MaatAbility, boolean>;

/** The menu's outward controls — /help opens his ledger
 *  through these (the ledger lives in this menu now). */
export type MaatMenuControls = {
  openLedger: () => void;
};

export function MaatMedallion({
  ready,
  avatarState,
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
  onToolsOpenChange,
  line,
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
}: {
  /** His living face's signals — the same the panel face read. */
  ready: boolean;
  avatarState: AvatarState;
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
   *  tap sends the clip, exactly as he talks to Ma'at in his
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
  onBarControls?: (controls: MaatBarControls | null) => void;
  /** The abilities' standing state, read from the real paths
   *  (his eyes, his voice, his ears, his sensors). The stage
   *  always passes it; a bare render reads all-off. */
  abilities?: MaatAbilities;
  /** A switch in his menu flipped: the stage drives the real
   *  path the switch names. */
  onToggleAbility?: (ability: MaatAbility) => void;
  /** The menu's outward controls (/help opens the ledger
   *  through them); cleared with null when the seat hides. */
  onMenuControls?: (controls: MaatMenuControls | null) => void;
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
  /** Osiris's latest response — it stands in his speech
   *  bubble at his mouth, where the Captain reads it (the
   *  2026-12-06 speech-bubble law; the bar is input only). */
  line?: string | undefined;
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
   *  that initiative — her answers are never muted by it.
   *  The stage owns the standing state. */
  initiativeMuted?: boolean | undefined;
  onToggleInitiative?: (() => void) | undefined;
  /** THE VOICE INDICATORS' STANDING (owner order, voice call
   *  2026-12-09): the top-left cluster — her ear's mark, the
   *  measured level, her voice's mark, his heard words —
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
  // HER ACTIONS (owner order 2026-12-08, the wave-look move):
  // a tap on her face asks her for the next of her judged
  // motions — the wave, the thumbs up, the orb play, in
  // rotation — through this signal counter into her presence.
  // The tap still returns the conversation to her seat first,
  // as it always has.
  const [actionSignal, setActionSignal] = useState(0);
  const tapFace = useCallback(() => {
    onSelectFace();
    setActionSignal((n) => n + 1);
  }, [onSelectFace]);
  const rootRef = useRef<HTMLDivElement>(null);
  const menuStackRef = useRef<HTMLDivElement>(null);
  const barInputRef = useRef<HTMLInputElement>(null);
  const speechScrollRef = useRef<HTMLDivElement>(null);

  // HIS WORDS SCROLL INSIDE THE BUBBLE (owner order 2026-12-06):
  // as his answer lands — whole or streaming in pieces — the
  // bubble's scroll follows the newest words to the bottom, so
  // the Captain always reads the end of what Osiris is saying
  // without the bubble ever growing past its cap.
  useEffect(() => {
    const scroller = speechScrollRef.current;
    if (scroller) scroller.scrollTop = scroller.scrollHeight;
  }, [line]);

  // THE PRESENTATION GOVERNS THE TOOLS PANEL (owner order
  // 2026-12-07 06:12 CST): while his tools stand open, the
  // panel registers in the presentation store like every
  // FloatingWindow, so Osiris steps aside and the panel
  // stands in its own space in front — it never crowds or
  // covers him, and closing it returns him to center.
  useEffect(() => {
    if (!menuOpen) return;
    return registerPanel("maat-tools");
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
          aria-label={cameraOn ? "Close her eyes — turn the stage camera off" : "Open her eyes — turn the stage camera on so she can see you"}
          title={cameraOn ? "Her eyes are open — tap to close them" : "Let her see you — turn the camera on"}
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
        aria-label="What Ma'at sees — your camera's live picture"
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
            aria-label="Message Ma'at"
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
                      ? "Send — tap to send her what you said"
                      : "Record a voice message"
                }
              >
                {voiceListening ? <MicOff aria-hidden="true" /> : <Mic aria-hidden="true" />}
              </button>
            )}
            <label className="sr-only" htmlFor="maat-bar-input">
              Message for Ma'at
            </label>
            {hearing ? (
              heardField
            ) : (
              <input
                id="maat-bar-input"
                ref={barInputRef}
                className="osiris-medallion__bar-input"
                placeholder="Message Ma'at"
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
              aria-label="Send the message to Ma'at"
              title="Send to Ma'at"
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
    <div className="osiris-medallion__menu-stack" ref={menuStackRef}>
      <div className="osiris-medallion__menu" role="menu" aria-label="Ma'at's keys">
        <button
          type="button"
          className="osiris-medallion__key"
          role="menuitem"
          aria-label={anchored ? "Unanchor the chat window" : "Anchor the chat window"}
          aria-pressed={anchored}
          title={
            anchored
              ? "The chat window is anchored at its home — tap to unanchor it"
              : "Anchor the chat window at its home corner"
          }
          onClick={() => {
            setMenuOpen(false);
            onToggleAnchor();
          }}
        >
          <Anchor aria-hidden="true" />
        </button>
        <button
          type="button"
          className="osiris-medallion__key"
          role="menuitem"
          aria-label="Reset the chat window to its home form"
          title="Reset — the chat window back to its home form"
          onClick={() => {
            setMenuOpen(false);
            onResetWindow();
          }}
        >
          <RotateCcw aria-hidden="true" />
        </button>
        <button
          type="button"
          className="osiris-medallion__key"
          role="menuitem"
          aria-label="Open the chat window's menu"
          title="Menu — the chat window's tools and settings"
          onClick={() => {
            setMenuOpen(false);
            onOpenMenu();
          }}
        >
          <Menu aria-hidden="true" />
        </button>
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
          aria-label="Message Ma'at"
          title="Message Ma'at — her bar stands at the bottom of the screen"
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
      <div className="osiris-medallion__abilities" aria-label="Ma'at's abilities and ledger">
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
            { ability: "voice", label: "Voice — her speech", icon: abilities.voice ? Volume2 : VolumeX },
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
        {/* SPEAK UP — HER INITIATIVE'S SILENCE (owner orders
            2026-12-08 + 2026-12-09): she may speak a
            suggestion up through her seat; this switch in her
            menu silences that initiative — her answers are
            never muted by it. It stood in the strip, then
            was named for the bar row; with Eyes and History
            there the row crowds the field on the phone, so
            by his fallback it stands HERE, a labeled switch
            beside her abilities. The stage owns the state. */}
        {onToggleInitiative && (
          <button
            type="button"
            className="osiris-medallion__ability"
            role="menuitemcheckbox"
            aria-checked={!initiativeMuted}
            aria-label={
              initiativeMuted
                ? "Speak up — her suggestions: silenced. Let her speak up again"
                : "Speak up — her suggestions: on. Silence her initiative"
            }
            title={
              initiativeMuted
                ? "Her suggestions are silenced — tap to let her speak up"
                : "She may speak up with a suggestion — tap to silence that"
            }
            onClick={onToggleInitiative}
          >
            {initiativeMuted ? <VolumeX aria-hidden="true" /> : <Volume2 aria-hidden="true" />}
            <span className="osiris-medallion__ability-label">Speak up — her suggestions</span>
            <span className="osiris-medallion__ability-state">{initiativeMuted ? "Hushed" : "On"}</span>
          </button>
        )}
        {/* THE VOICE INDICATORS SWITCH (owner order, voice
            call 2026-12-09): the top-left cluster — her ear's
            mark, the measured level, her voice's mark, his
            heard words — hides or shows at his word, here as
            in the corner itself. The stage owns the state. */}
        {onToggleVoiceCluster && (
          <button
            type="button"
            className="osiris-medallion__ability"
            role="menuitemcheckbox"
            aria-checked={voiceClusterVisible}
            aria-label={
              voiceClusterVisible
                ? "Voice indicators — top-left: shown. Hide them"
                : "Voice indicators — top-left: hidden. Show them"
            }
            title={
              voiceClusterVisible
                ? "The voice indicators stand at the top-left — tap to hide them"
                : "The voice indicators are hidden — tap to show them at the top-left"
            }
            onClick={onToggleVoiceCluster}
          >
            <Ear aria-hidden="true" />
            <span className="osiris-medallion__ability-label">Voice indicators — top-left</span>
            <span className="osiris-medallion__ability-state">
              {voiceClusterVisible ? "Shown" : "Hidden"}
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
            2026-12-09): talk with her hands-free — the ear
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
                ? "Conversation — talk with her: on. End the conversation"
                : "Conversation — talk with her: off. Start talking hands-free"
            }
            title={
              conversationOn
                ? "Conversation mode is on — the ear reopens on its own after she answers. Tap to end it"
                : "Talk with her hands-free — the ear stays open and reopens on its own after she answers"
            }
            onClick={onToggleConversation}
          >
            <MessageSquare aria-hidden="true" />
            <span className="osiris-medallion__ability-label">Conversation — talk with her</span>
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
      className={`osiris-medallion maat-medallion${speaking ? " osiris-medallion--speaking" : ""}`}
      ref={rootRef}
    >
      <div
        className="osiris-medallion__face"
        role="button"
        tabIndex={0}
        aria-label="Ma'at — the daily seat. Tap to return the conversation to her"
        title="Ma'at — tap to return the conversation to her seat"
        onClick={tapFace}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            tapFace();
          }
        }}
      >
        <MaatPresence
          ready={ready}
          avatarState={avatarState}
          voiceListening={voiceListening}
          acting={acting}
          captioned={false}
          actionSignal={actionSignal}
        />
      </div>
      {/* HER NAME PLATE — MOVED OFF HER (owner order, voice
          call 2026-12-09): the gold plate that stood under
          her face in this seat is gone from the medallion —
          "nothing around her but her." The plate itself is
          not deleted: the stage stands it in the bottom-left
          corner, clear of her and clear of her bar, with its
          text unchanged (AvatarStage.tsx, dressed in
          stage-fix-round.css §65). Khadija's own seat keeps
          her plate where it stands — that side is untouched. */}
      {/* HER SPEECH BUBBLE (owner order 2026-12-06, his phone
          screenshot): his latest answer pops up at his mouth in
          a comic bubble — black, gold border, his red name at
          its head, a tail pointing back at his mouth — anchored
          to THIS medallion so it rides his head at every size.
          The stylesheet caps its height and seats it beside him
          on the wide stage, and on the phone below his chin,
          its tail up at his mouth (owner eye-check 2026-12-07:
          the seat above his head was unreadable and is
          retired); his words scroll inside it (the effect
          above follows the newest line to the bottom). It
          folds with his bar — his chat surface stands down
          whole, as it did when the answer stood in the bar.
          Not the word box: that law is untouched. */}
      {line && !barFolded && (
        <div
          className="osiris-medallion__speech"
          role="status"
          aria-label={`Ma'at said: ${line}`}
        >
          <span className="osiris-medallion__speech-name">Ma'at</span>
          <div className="osiris-medallion__speech-scroll" ref={speechScrollRef}>
            <p className="osiris-medallion__speech-text">{line}</p>
          </div>
          <span className="osiris-medallion__speech-tail" aria-hidden="true" />
        </div>
      )}
      {/* NO MENU BUTTON STANDS ON OSIRIS (owner order
          2026-12-07 06:12 CST): the three-lines trigger left
          him entirely — it is a circle in the stage's top
          cluster beside the bell, and the stage hands the
          open state down. Nothing on him, beside him, or
          below him. The panel itself still renders here,
          portaled into the stage root in clear space. */}
      {menuOpen && (barHost ? createPortal(menuStack, barHost) : menuStack)}
      {!barFolded && (barHost ? createPortal(barElement, barHost) : barElement)}
    </div>
  );
}
