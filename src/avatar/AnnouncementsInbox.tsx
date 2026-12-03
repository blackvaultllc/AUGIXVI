/**
 * ANNOUNCEMENTS INBOX — the reading half of the Captain's
 * announcement button (owner order 2026-12-03), shared by the
 * signed-in sides that receive his word: Violet's side and
 * Khadija's side each mount it with their own door.
 *
 * What stands here is only what the server says stands for
 * that reader — everyone-announcements and their department's,
 * UNREAD FIRST — each unread entry carrying its own mark-read
 * button. Nothing is derived in the browser, nothing is
 * invented: an empty record reads as an empty panel, in plain
 * words.
 */
import { useCallback, useEffect, useRef, useState } from "react";
import type { AnnouncementForReader } from "./announcements";

export interface AnnouncementsInboxData {
  announcements: AnnouncementForReader[];
  unread: number;
}

interface AnnouncementsInboxProps {
  /** The panel's heading, in the side's own words. */
  heading: string;
  /** One plain line under the heading: whose word this is. */
  intro: string;
  /** Read this reader's announcements through their own door. */
  load: () => Promise<AnnouncementsInboxData | null>;
  /** Mark one announcement read through the same door. */
  markRead: (announcementId: string) => Promise<boolean>;
}

function dayTime(at: number): string {
  return new Date(at).toLocaleString([], {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export function AnnouncementsInbox({ heading, intro, load, markRead }: AnnouncementsInboxProps) {
  const [data, setData] = useState<AnnouncementsInboxData | null>(null);
  const [failed, setFailed] = useState(false);
  // The doors ride in refs: a parent's re-render must never
  // re-read the record — the panel reads on mount and on a
  // mark, and at no other time.
  const loadRef = useRef(load);
  loadRef.current = load;
  const markReadRef = useRef(markRead);
  markReadRef.current = markRead;

  const refresh = useCallback(async () => {
    const next = await loadRef.current().catch(() => null);
    if (next) {
      setData(next);
      setFailed(false);
    } else {
      setFailed(true);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  return (
    <section className="announce-inbox" aria-label={heading}>
      <h2 className="announce-inbox__title">
        {heading}
        {data && data.unread > 0 && (
          <span className="announce-inbox__badge">
            {data.unread} new
          </span>
        )}
      </h2>
      <p className="announce-inbox__intro">{intro}</p>
      {failed && !data && (
        <p className="announce-inbox__line">
          Announcements could not be read from here right now.
        </p>
      )}
      {data && data.announcements.length === 0 && (
        <p className="announce-inbox__line">No announcements yet.</p>
      )}
      {data &&
        data.announcements.map((a) => (
          <article
            key={a.id}
            className={`announce-inbox__entry${a.read ? "" : " announce-inbox__entry--unread"}`}
          >
            <div className="announce-inbox__meta">
              <span>{a.audienceLabel}</span>
              <span>{dayTime(a.at)}</span>
              {!a.read && <span className="announce-inbox__new">NEW</span>}
            </div>
            <p className="announce-inbox__text">{a.text}</p>
            {!a.read && (
              <button
                type="button"
                className="announce-inbox__button"
                onClick={() => {
                  void markReadRef.current(a.id).then((ok) => {
                    if (ok) void refresh();
                  });
                }}
              >
                Mark read
              </button>
            )}
          </article>
        ))}
    </section>
  );
}
