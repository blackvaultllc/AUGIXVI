/**
 * OSIRIS'S CALL POP-UP (owner order 2026-11-26 ~04:32 CST,
 * superseding his standing place of 2026-11-24 ~16:57 EST —
 * the Captain's refinement over his screenshot of the deployed
 * build): the stage renders this medallion only while Osiris
 * holds the call.
 *
 * Osiris's medallion sits BARE on the stage at the top-left —
 * no blue box, no panel, no border, no chat attached — animated
 * with his own clips as before, "chilling with his animations."
 * His medallion look itself was good; only the keys and their
 * placement were wrong. The chat window is the Captain's own
 * window now (it stands along the bottom, no god inside it), so
 * Osiris's four window keys — anchor, reset, three-lines menu,
 * minus: the same four functions they have always had — live
 * HERE, inside his selection menu:
 *
 * - A THREE-LINES button stands on his medallion. Tapping it
 *   pops his menu open: the four keys in one HORIZONTAL row of
 *   round icons, and a MESSAGE option beside them.
 * - The MESSAGE option turns his eyes to his BAR (below).
 *
 * THE BAR, NOT A BOX (owner order 2026-12-06, superseding the
 * message screen above): "get rid of the box and put a bar on
 * the screen and i can do it that way and when he responds
 * back i see it there." A single slim BAR stands under Osiris:
 * the Captain types in it and the line goes to Osiris directly
 * (his own direct-message path, separate from the main chat
 * window). The bar wears the Matrix dress: black, gold, red —
 * no blue anywhere. Typed commands (including /wordbox on and
 * /wordbox off) ride the same command line as every other line
 * he sends.
 *
 * HIS ANSWER STANDS IN A SPEECH BUBBLE (owner order 2026-12-06,
 * his phone screenshot, superseding the response's seat in the
 * bar): the bar's answer block grew upward from the bottom of
 * the screen and buried Osiris under his own words. His words:
 * the answer is "supposed to pop up like it's coming out of
 * Osiris's mouth just like every other construct" — a comic
 * speech bubble anchored at his head, its tail pointing at his
 * mouth. The bubble hangs on THIS medallion (never the bar):
 * capped in height, his words scrolling inside it, his red
 * name standing at its head as it stood in the bar. The bar is
 * the typing line only now. This bubble is NOT the word box:
 * the cream box and its /wordbox law stand untouched.
 * - Tapping his FACE turns the conversation to Osiris and
 *   opens the chat window addressed to him (every god his own
 *   chat — the clean-screen law, kept): he is reached in the
 *   main window by addressing him there, or by /Osiris.
 *
 * The menu folds away on an outside press or Escape — a tool
 * he opens, never furniture (the MedallionMenu discipline).
 *
 * THE MENU STACK + THE FOUR KEYS INSIDE IT (owner orders
 * 2026-12-07): the four keys that stood on the stage's left
 * side — paperclip, smiley, mic, sparkles — are OFF the
 * screen: "put that inside those three little lines and get
 * rid of it from the screen. I don't want to see it there."
 * They render inside this menu (the stage passes them as
 * menuTools), above the ability switches. And the whole
 * menu — key row, tools, switches, ledger — stands in ONE
 * stack portaled to the stage root and seated by the sheet
 * in clear space at every width, capped and scrolling
 * inside itself: his snapshot showed the old downward menu
 * with its lower rows cut off behind the chat bar, and on
 * the phone he "can't see anything." Every row of the menu
 * is visible when it is open — that is the law now.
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
  Menu,
  MessageSquare,
  Minus,
  Radar,
  RotateCcw,
  Send,
  Volume2,
  VolumeX,
} from "lucide-react";
import { AugiePresence } from "./AugiePresence";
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
export type OsirisBarControls = {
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
export type OsirisAbility = "eyes" | "voice" | "ears" | "sensors";

export type OsirisAbilities = Record<OsirisAbility, boolean>;

/** The menu's outward controls — /help opens his ledger
 *  through these (the ledger lives in this menu now). */
export type OsirisMenuControls = {
  openLedger: () => void;
};

export function OsirisMedallion({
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
  onBarControls,
  abilities = { eyes: false, voice: false, ears: false, sensors: false },
  onToggleAbility,
  onMenuControls,
  menuTools,
  toolsOpen,
  onToolsOpenChange,
  line,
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
  /** His face tapped: the conversation turns to Osiris and his
   *  chat window opens, addressed to him. */
  onSelectFace: () => void;
  /** A line sent from his bar under him. */
  onDirectMessage: (text: string) => void;
  /** The bar's outward controls, registered while he stands
   *  (the left icon rail sends and inserts through them);
   *  cleared with null when the seat hides. */
  onBarControls?: (controls: OsirisBarControls | null) => void;
  /** The abilities' standing state, read from the real paths
   *  (his eyes, his voice, his ears, his sensors). The stage
   *  always passes it; a bare render reads all-off. */
  abilities?: OsirisAbilities;
  /** A switch in his menu flipped: the stage drives the real
   *  path the switch names. */
  onToggleAbility?: (ability: OsirisAbility) => void;
  /** The menu's outward controls (/help opens the ledger
   *  through them); cleared with null when the seat hides. */
  onMenuControls?: (controls: OsirisMenuControls | null) => void;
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
  line?: string;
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
    return registerPanel("osiris-tools");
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
            <label className="sr-only" htmlFor="osiris-bar-input">
              Message for Osiris
            </label>
            <input
              id="osiris-bar-input"
              ref={barInputRef}
              className="osiris-medallion__bar-input"
              placeholder="Message the Seat"
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              onKeyDown={onBarKeyDown}
              autoComplete="off"
            />
            <button
              type="submit"
              className="osiris-medallion__bar-send"
              disabled={!draft.trim()}
              aria-label="Send the message to King Zero"
              title="Send to King Zero"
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
      <div className="osiris-medallion__menu" role="menu" aria-label="King Zero's keys">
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
      className={`osiris-medallion${speaking ? " osiris-medallion--speaking" : ""}`}
      ref={rootRef}
    >
      <div
        className="osiris-medallion__face"
        role="button"
        tabIndex={0}
        aria-label="Talk to King Zero — turn the chat to him"
        title="King Zero — tap to turn the chat to him"
        onClick={onSelectFace}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            onSelectFace();
          }
        }}
      >
        <AugiePresence
          ready={ready}
          avatarState={avatarState}
          voiceListening={voiceListening}
          acting={acting}
          captioned={false}
        />
      </div>
      {/* HIS SPEECH BUBBLE (owner order 2026-12-06, his phone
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
          aria-label={`Osiris said: ${line}`}
        >
          <span className="osiris-medallion__speech-name">Osiris</span>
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
