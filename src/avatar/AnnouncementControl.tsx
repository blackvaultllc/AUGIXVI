/**
 * THE ANNOUNCEMENT CONTROL — the Captain's announcement button
 * (owner order 2026-12-03: "make sure my announcement button is
 * working if I want to send an announcement to everybody" —
 * and to one department directly when it is for them).
 *
 * It stands in the operator Status panel, under the Update
 * control, in the same gold record style. He writes, picks the
 * audience — EVERYONE, or one department from the house list —
 * and taps twice to send (the second tap is the confirm, like
 * the update button beside it). The server re-verifies his
 * operator session on every call: his is the only hand on this
 * button. What he sent stands below, newest first, with the
 * read marks his people have left on each — the record, never
 * a guess.
 */
import { useCallback, useEffect, useState } from "react";
import {
  getOperatorAnnouncements,
  postAnnouncement,
  type OperatorAnnouncementsView,
} from "./announcements.server";
import { getOperatorAccessToken } from "./trustedDevice";
import { DEPARTMENTS } from "./departments";
import { AUDIENCE_EVERYONE, type Announcement } from "./announcements";

function dayTime(at: number): string {
  return new Date(at).toLocaleString([], {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function readWords(a: Announcement): string {
  const others = a.readBy.filter((r) => r !== "operator");
  if (others.length === 0) return "Not marked read yet.";
  const names = others.map((r) => (r === "violet" ? "Violet" : "Khadija"));
  return `Read by ${names.join(" and ")}.`;
}

export function AnnouncementControl() {
  const [view, setView] = useState<OperatorAnnouncementsView | null>(null);
  const [denied, setDenied] = useState(false);
  const [text, setText] = useState("");
  const [audience, setAudience] = useState<string>(AUDIENCE_EVERYONE);
  const [confirming, setConfirming] = useState(false);
  const [note, setNote] = useState<string | null>(null);

  const load = useCallback(async () => {
    const token = await getOperatorAccessToken().catch(() => null);
    if (!token) {
      setDenied(true);
      return;
    }
    const next = await getOperatorAnnouncements({ data: { accessToken: token } }).catch(
      () => null,
    );
    if (next && !next.authorized) {
      setDenied(true);
      return;
    }
    if (next) setView(next);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const send = useCallback(async () => {
    const token = await getOperatorAccessToken().catch(() => null);
    if (!token) {
      setDenied(true);
      return;
    }
    const res = await postAnnouncement({
      data: { accessToken: token, text: text.trim(), audience },
    }).catch(() => null);
    setConfirming(false);
    if (!res) {
      setNote("The announcement could not be sent — nothing went out.");
      return;
    }
    if (!res.authorized) {
      setDenied(true);
      return;
    }
    setNote(res.note);
    if (res.ok) {
      setText("");
      void load();
    }
  }, [text, audience, load]);

  if (denied) {
    return (
      <div className="avatar-announce" aria-label="Send an announcement">
        <div className="avatar-announce__title">ANNOUNCE</div>
        <div className="avatar-announce__line">
          Sign in as the operator to send an announcement.
        </div>
      </div>
    );
  }

  if (!view) {
    return (
      <div className="avatar-announce" aria-label="Send an announcement">
        <div className="avatar-announce__title">ANNOUNCE</div>
        <div className="avatar-announce__line">Reading the announcements record…</div>
      </div>
    );
  }

  return (
    <div className="avatar-announce" aria-label="Send an announcement">
      <div className="avatar-announce__title">ANNOUNCE</div>
      {!view.storageAvailable ? (
        <div className="avatar-announce__line">
          Announcements live on the core machine — this surface cannot send them.
        </div>
      ) : (
        <>
          <label className="avatar-announce__line" htmlFor="announce-audience">
            To
          </label>
          <select
            id="announce-audience"
            className="avatar-announce__select"
            value={audience}
            onChange={(e) => {
              setAudience(e.target.value);
              setConfirming(false);
            }}
          >
            <option value={AUDIENCE_EVERYONE}>Everyone</option>
            {DEPARTMENTS.map((d) => (
              <option key={d.id} value={d.id}>
                {d.label}
              </option>
            ))}
          </select>
          <label className="avatar-announce__line" htmlFor="announce-text">
            Your words
          </label>
          <textarea
            id="announce-text"
            className="avatar-announce__text"
            value={text}
            rows={3}
            maxLength={900}
            placeholder="Type the announcement…"
            onChange={(e) => {
              setText(e.target.value);
              setConfirming(false);
            }}
          />
          {!confirming ? (
            <button
              type="button"
              className="avatar-announce__button"
              disabled={!text.trim()}
              onClick={() => setConfirming(true)}
            >
              Send announcement
            </button>
          ) : (
            <button
              type="button"
              className="avatar-announce__button avatar-announce__button--confirm"
              onClick={() => void send()}
            >
              Tap again to send it
            </button>
          )}
          {note && (
            <div className="avatar-announce__line" role="status">
              {note}
            </div>
          )}
          {view.announcements.length > 0 && (
            <div className="avatar-announce__sent">
              {view.announcements.slice(0, 5).map((a) => (
                <div key={a.id} className="avatar-announce__sent-entry">
                  <div className="avatar-announce__sent-meta">
                    <span>{a.audienceLabel}</span>
                    <span>{dayTime(a.at)}</span>
                  </div>
                  <div className="avatar-announce__sent-text">{a.text}</div>
                  <div className="avatar-announce__sent-read">{readWords(a)}</div>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
