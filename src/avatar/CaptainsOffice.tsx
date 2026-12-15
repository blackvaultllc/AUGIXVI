/**
 * CAPTAIN ZERO'S OFFICE (owner order 2026-11-27 ~22:28 CST):
 * "Make Captain Zero's office — it's my own office to be
 * left alone, work in focus, but if emergency any of the
 * gods can come in there and ask if they can speak with me
 * if it's important."
 *
 * A stage screen, like the HEXO cube view: his Matrix Wall
 * stands as the ground, and the room itself is plain — a
 * plate, the law in one line, and quiet. Nothing in here
 * reaches for him. His work is one reach away, never a
 * lockout: "Talk to Anubis" steps out and opens Anubis's
 * chat, and the Leave pill at the top-left returns him to
 * the stage.
 *
 * THE QUIET, real in the build: while this screen stands,
 * the stage does not render the god pop-ups at all (the
 * privacy gate in AvatarStage), and reports land in the
 * record silently, as they always collect. The ONE thing
 * that pierces the quiet is derived from real standing
 * records only (captainsOffice.ts, off alertRing.ts):
 *
 * - THE KNOCK, AS A NOTIFICATION (owner refinement
 *   2026-11-27 ~23:07 CST): "a message can come through
 *   from the notifications that one of them would like to
 *   speak to me. And if I click on the notification, I can
 *   let them in my office. And when they're done, they
 *   just go back to what they're doing." A standing knock
 *   is written into the record through notify() under the
 *   god's own name (the stage's half), and in the room it
 *   stands as the notification card: the god's name, the
 *   ask, the emergency mark, the real reason. Clicking
 *   "Let him in" admits the god INTO THE OFFICE — the room
 *   does not close; the conversation (the chat, addressed
 *   to that god) stands open inside the room, and the room
 *   carries his panel: he is here, and the way to send him
 *   back. Ending it sends the god back to his work; the
 *   Captain stays in his Office. "Not now" dismisses the
 *   knock for the standing alert it answers to; a grown
 *   count knocks again.
 * - KHADIJA'S LINE — not a knock and never gated like one:
 *   while her call rings in the Daddy Inbox, the Office
 *   carries the line plainly, with the way to her call
 *   (the Logs window, where her Answer button stands).
 * - THE STUDY (owner order 2026-11-28 ~14:51 CST): his
 *   private learning area stands INSIDE this room — a
 *   "Study" button opens it in the room's own layer. It
 *   changes none of the quiet: no god is called, nothing
 *   pops, nothing is written to the record by reading or
 *   testing here (the quick test's last scores live on the
 *   device, like the Binary program's progress). While the
 *   Study stands, the door's business (knocks, a guest)
 *   waits behind it; Khadija's line does not wait — it
 *   stands over the Study too, as it stands over everything
 *   in this room. Leaving the Study returns the room.
 * - THE CASE ROOM (owner order 2026-12-06): a very private
 *   room inside this room — his custody case: documents he
 *   uploads, a timeline, his notes. A "Case Room" button
 *   opens it in the room's own layer, under the same quiet
 *   law as the Study (the door's business waits behind it;
 *   Khadija's line does not). It stands nowhere else: no
 *   route, no other menu, and its contents answer only his
 *   verified operator session through the case endpoints —
 *   the room is built empty and he fills it himself.
 * - THE COMMAND DECK (owner order 2026-12-07): the HUD
 *   board he approved from the sandbox stands in this room
 *   too — tiles, Osiris's center core and clock, the Matrix
 *   window, gauges, the Agamoss panel, the roster, the log,
 *   and real levers — fed by the Captain's Deck pipe and
 *   the inbox, real data only; an unlinked source says so.
 * - THE IDEAS BENCH (owner order 2026-12-15): his own ideas
 *   toward the NASA OSDR data, kept in this room and judged
 *   the way NASA judges — each idea a card with its grade
 *   on the challenge's five criteria at their official
 *   weights, and the three comparisons: against NASA's
 *   data, against the published record, and the gap neither
 *   holds. The grades are the graded files' own (ideasBench.ts);
 *   the intake is a standing practice, stated on the panel.
 */
import { useState } from "react";
import { ArrowLeft } from "lucide-react";
import { SandboxRain } from "./SandboxRain";
import { StudyView } from "./study/StudyView";
import { CaseRoomView } from "./CaseRoomView";
import { CaptainDeckView } from "./CaptainDeckView";
import { CommandDeckView } from "./CommandDeckView";
import { NotificationsPanel } from "./NotificationsWindow";
import { PeopleBoardPanel } from "./PeopleBoardWindow";
import { GhostPoolPanel } from "./GhostPoolWindow";
import { IdeasBenchPanel } from "./IdeasBenchWindow";
import type { OfficeKnock } from "./captainsOffice";

export function CaptainsOfficeView({
  knocks,
  guest,
  daddyRinging,
  onAdmit,
  onDismiss,
  onGuestLeave,
  onTalkToAnubis,
  onGoToCall,
  onClose,
}: {
  /** The gods at the door right now (already dismissal-filtered by the stage). */
  knocks: OfficeKnock[];
  /** The god standing IN the Office right now, if one was let in. */
  guest: OfficeKnock | null;
  /** Khadija's call is ringing in the Daddy Inbox right now. */
  daddyRinging: boolean;
  /** Admit a god INTO the Office: the room stays; his conversation opens inside it. */
  onAdmit: (knock: OfficeKnock) => void;
  /** Dismiss a knock — "not now", for the standing alert it answers to. */
  onDismiss: (knock: OfficeKnock) => void;
  /** End the guest's visit: he goes back to his work; the Captain stays. */
  onGuestLeave: () => void;
  /** Step out and open the chat, addressed to Anubis. */
  onTalkToAnubis: () => void;
  /** Step out to the Logs window, where her call's Answer button stands. */
  onGoToCall: () => void;
  /** Leave the Office, back to the stage. */
  onClose: () => void;
}) {
  const [studyOpen, setStudyOpen] = useState(false);
  const [caseRoomOpen, setCaseRoomOpen] = useState(false);
  const [deckOpen, setDeckOpen] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);
  const [inboxOpen, setInboxOpen] = useState(false);
  const [peopleOpen, setPeopleOpen] = useState(false);
  const [ghostOpen, setGhostOpen] = useState(false);
  const [benchOpen, setBenchOpen] = useState(false);
  const quiet = !guest && knocks.length === 0 && !daddyRinging && !studyOpen && !caseRoomOpen && !deckOpen && !commandOpen && !inboxOpen && !peopleOpen && !ghostOpen && !benchOpen;
  return (
    <div
      className={`captains-office${guest ? " captains-office--guest" : ""}${studyOpen ? " captains-office--study" : ""}${caseRoomOpen ? " captains-office--case-room" : ""}${benchOpen ? " captains-office--bench" : ""}`}
      role="dialog"
      aria-label="Captain Zero's Office — your private office"
    >
      {/* The Office's ground is the same sandbox Matrix as the
          login and the stage (owner order 2026-12-07 13:17 CST). */}
      <SandboxRain surface="inside" variant="fill" />
      <button
        type="button"
        className="captains-office__leave"
        onClick={onClose}
        aria-label="Leave the Office — back to the stage"
      >
        <ArrowLeft aria-hidden="true" size={15} />
        <span>Leave the Office</span>
      </button>
      <div className="captains-office__content">
        <p className="captains-office__plate">Captain Zero&rsquo;s Office</p>
        <p className="captains-office__law">
          Your office, Zero. In here you are left alone — no god stands, no
          report calls out. Only an emergency knocks, and a knock only asks.
        </p>

        {studyOpen && <StudyView onClose={() => setStudyOpen(false)} />}

        {caseRoomOpen && <CaseRoomView onClose={() => setCaseRoomOpen(false)} />}

        {deckOpen && <CaptainDeckView onClose={() => setDeckOpen(false)} />}

        {commandOpen && <CommandDeckView onClose={() => setCommandOpen(false)} />}

        {inboxOpen && <NotificationsPanel onClose={() => setInboxOpen(false)} />}

        {peopleOpen && (
          <div className="captains-office__people">
            <p className="captains-office__people-plate">People Board — your agents and contracts</p>
            <PeopleBoardPanel />
            <button
              type="button"
              className="captains-office__btn"
              onClick={() => setPeopleOpen(false)}
            >
              Close the board
            </button>
          </div>
        )}

        {ghostOpen && (
          <div className="captains-office__people">
            <p className="captains-office__people-plate">Ghost Pool — the agent numbers registry</p>
            <GhostPoolPanel />
            <button
              type="button"
              className="captains-office__btn"
              onClick={() => setGhostOpen(false)}
            >
              Close the pool
            </button>
          </div>
        )}

        {benchOpen && (
          <div className="captains-office__bench">
            <IdeasBenchPanel />
            <button
              type="button"
              className="captains-office__btn"
              onClick={() => setBenchOpen(false)}
            >
              Close the bench
            </button>
          </div>
        )}

        {daddyRinging && (
          <div className="captains-office__call" role="alert">
            <p className="captains-office__call-line">Khadija is calling.</p>
            <p className="captains-office__call-note">
              Her line does not knock — it reaches you. Her Answer button
              stands in the Logs window.
            </p>
            <button
              type="button"
              className="captains-office__btn captains-office__btn--gold"
              onClick={onGoToCall}
            >
              Go to her call
            </button>
          </div>
        )}

        {!studyOpen && !caseRoomOpen && !inboxOpen && !benchOpen && guest && (
          <div
            className="captains-office__guest"
            role="status"
            aria-label={`${guest.godName} is in your office`}
          >
            <p className="captains-office__guest-line">
              {guest.godName} is in your office.
            </p>
            <p className="captains-office__guest-note">
              He came about: {guest.reason} Speak with him in the chat — it
              stands open here in your office. When you are done, send him
              back and the room is yours again.
            </p>
            <button
              type="button"
              className="captains-office__btn captains-office__btn--gold"
              onClick={onGuestLeave}
            >
              End — send {guest.godName} back
            </button>
            {knocks.some((knock) => knock.signature !== guest.signature) && (
              <p className="captains-office__guest-waiting">
                Another knock waits at the door — it stands when the room is
                free.
              </p>
            )}
          </div>
        )}

        {!studyOpen &&
          !caseRoomOpen &&
          !inboxOpen &&
          !benchOpen &&
          !guest &&
          knocks.map((knock) => (
            <div
              key={knock.signature}
              className="captains-office__knock"
              role="alertdialog"
              aria-label={`Notification — ${knock.godName} would like to speak with you — emergency`}
            >
              <p className="captains-office__knock-line">
                {knock.godName} would like to speak with you.
              </p>
              <p className="captains-office__knock-mark">
                Emergency — he asks to come in.
              </p>
              <p className="captains-office__knock-reason">{knock.reason}</p>
              <div className="captains-office__knock-row">
                <button
                  type="button"
                  className="captains-office__btn captains-office__btn--gold"
                  onClick={() => onAdmit(knock)}
                >
                  Let {knock.godName} in
                </button>
                <button
                  type="button"
                  className="captains-office__btn"
                  onClick={() => onDismiss(knock)}
                >
                  Not now
                </button>
              </div>
            </div>
          ))}

        {quiet && <p className="captains-office__quiet">No one is knocking. The room is yours.</p>}

        {!studyOpen && !caseRoomOpen && !deckOpen && !commandOpen && !inboxOpen && !peopleOpen && !ghostOpen && !benchOpen && !guest && (
          <div className="captains-office__knock-row">
            <button
              type="button"
              className="captains-office__btn captains-office__btn--gold"
              onClick={() => setCommandOpen(true)}
            >
              Command Deck
            </button>
            <button
              type="button"
              className="captains-office__btn captains-office__btn--gold"
              onClick={() => setDeckOpen(true)}
            >
              Captain&apos;s Deck
            </button>
            <button
              type="button"
              className="captains-office__btn captains-office__btn--gold"
              onClick={() => setInboxOpen(true)}
            >
              Notifications
            </button>
            <button
              type="button"
              className="captains-office__btn captains-office__btn--gold"
              onClick={() => setCaseRoomOpen(true)}
            >
              Case Room
            </button>
            <button
              type="button"
              className="captains-office__btn captains-office__btn--gold"
              onClick={() => setPeopleOpen(true)}
            >
              People Board
            </button>
            <button
              type="button"
              className="captains-office__btn captains-office__btn--gold"
              onClick={() => setGhostOpen(true)}
            >
              Ghost Pool
            </button>
            <button
              type="button"
              className="captains-office__btn captains-office__btn--gold"
              onClick={() => setStudyOpen(true)}
            >
              Study
            </button>
            <button
              type="button"
              className="captains-office__btn captains-office__btn--gold"
              onClick={() => setBenchOpen(true)}
            >
              The Ideas Bench
            </button>
            <button
              type="button"
              className="captains-office__btn"
              onClick={onTalkToAnubis}
            >
              Talk to Anubis
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
