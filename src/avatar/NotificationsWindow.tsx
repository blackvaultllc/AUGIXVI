/**
 * NOTIFICATIONS — the Captain's inbox, REBUILT (owner order
 * 2026-12-07: "Fix it" — the bell was a dense, unreadable
 * data wall). What stands now:
 *
 *   · THREE TABS by who sent it — DEITIES (the house itself:
 *     system activity, Anubis's suggestions and captures),
 *     CONTRACTS (contract users, e.g. Richard Davis through
 *     his shared page), AGENTS (his people: Violet, Britt
 *     Britt, Khadija — and his mother Sandra, whose word
 *     about her Praise God page arrives through that site's
 *     feedback relay). The sorting rule lives in
 *     notificationCategories.ts: by the sender's role, from
 *     the source record first; an entry that fits no named
 *     sender still lands under its closest tab — nothing is
 *     hidden, nothing is lost.
 *   · BOLD, READABLE ROWS in the house dress (black, gold,
 *     red; strong contrast, larger type): the sender's name
 *     stands first, then the title, the time, and a short
 *     preview. Unread rows carry the red mark.
 *   · A THREAD ON THE TAP: open any entry and the whole
 *     message stands, with every reply he has written under
 *     it. He replies IN PLACE — words, or words with a
 *     picture, an audio clip, or a video (notification
 *     notificationReplies.ts); the files ride the Case Room's road onto
 *     the core). He is the owner: the reply goes out under
 *     his operator authority with no extra gate, and the
 *     thread states where it went — posted to her
 *     announcements when she has a reader side here
 *     (Violet, Khadija), or standing in the thread on the
 *     core. No delivery is ever dressed up.
 *   · TWO DOORS: the bell on the stage, and his Office —
 *     the same panel stands in both (the Office renders
 *     NotificationsPanel in its own room).
 *
 * The law underneath is unchanged: every entry was derived
 * from a real record in the core and names the record it
 * came from — no event, no entry. Captures show their
 * reasoning and offer the picture itself, shown from the
 * core on his tap (through the sector door, which checks
 * the file against the record) and downloadable from there.
 * The PROPERTY FEED still stands under the Deities tab:
 * the outside camera's record for Bellwood Haven ("Anubis
 * security"), with its export. Nothing from inside the
 * house is ever in the feed — the writer refuses interior
 * zones in code.
 *
 * Operator-only: every read re-verifies the operator
 * session server-side, like every window in this house.
 * Where a store lives on the core and this surface has none
 * (the Worker), the panel says so plainly — the honest
 * unavailable state, like the Captain's Deck.
 *
 * FORMATTING (owner order 2026-12-08, from his eye-check):
 * long entries never run as one wall again — every entry
 * stands as CATEGORY, then its own DATE AND TIME line, then
 * its body in real paragraphs, each entry separated from
 * the next; and the type across the panel runs BOLDER and
 * larger, so it reads clearly against the Matrix behind
 * the glass (the dress is stage-fix-round.css §54b).
 */
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { FloatingWindow } from "./windows/FloatingWindow";
import { getSupabaseClientConfig } from "./operatorAuth.server";
import {
  exportPropertyFeed,
  getInboxRequests,
  getNotificationReplies,
  getNotifications,
  getPropertyFeed,
  getReplyAttachment,
  markAllNotificationsRead,
  markNotificationRead,
  postNotificationReply,
  type InboxView,
  type PropertyFeedView,
} from "./notifications.server";
import { getSectorStill } from "./sectorWatch.server";
import type { AnubisNotification } from "./cameras/anubisInbox";
import {
  categorizeNotifications,
  notificationSender,
  NOTIFICATION_TABS,
  type NotificationTab,
} from "./notificationCategories";
import {
  repliesForEntry,
  replyMediaKind,
  type NotificationReply,
} from "./notificationReplies";
import type { SectionRequest } from "./sectionRequests";

async function loadAuthClient(): Promise<SupabaseClient | null> {
  let url = import.meta.env["VITE_SUPABASE_URL"]?.trim();
  let publishableKey = import.meta.env["VITE_SUPABASE_PUBLISHABLE_KEY"]?.trim();
  if (!url || !publishableKey) {
    const config = (await getSupabaseClientConfig().catch(() => null)) ?? null;
    url = config?.url?.trim();
    publishableKey = config?.publishableKey?.trim();
  }
  if (!url || !publishableKey) return null;
  return createClient(url, publishableKey, {
    auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false },
  });
}

async function accessToken(): Promise<string | null> {
  const client = await loadAuthClient();
  if (!client) return null;
  return (await client.auth.getSession()).data.session?.access_token ?? null;
}

function dayTime(at: number): string {
  return new Date(at).toLocaleString([], {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

/**
 * The full stamp an entry is headed by (owner order
 * 2026-12-08): the DATE and the TIME on their own line,
 * separated out from the category and the body — never run
 * into the text.
 */
function fullWhen(at: number): string {
  return new Date(at).toLocaleString([], {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

/** The property feed's kinds, in plain words — the category line of a feed report. */
const FEED_KIND_LABEL: Record<string, string> = {
  "person-in": "Person in",
  "person-out": "Person out",
  delivery: "Delivery",
  vehicle: "Vehicle",
  suspicious: "Suspicious activity",
};

/**
 * A long entry body, stood as its own paragraphs (owner
 * order 2026-12-08): blank lines in the record become real
 * separation on the page, so a four-paragraph entry reads
 * as four paragraphs — never one wall.
 */
function bodyParagraphs(text: string): string[] {
  const parts = text
    .split(/\n\s*\n/)
    .map((part) => part.trim())
    .filter((part) => part.length > 0);
  return parts.length > 0 ? parts : [text];
}

function kindLabel(entry: AnubisNotification): string {
  switch (entry.kind) {
    case "suggestion":
      return "His suggestion";
    case "system":
      return "System";
    case "capture":
      return "Picture kept";
    case "request":
      return "A request for you";
    case "announcement":
      return "Announcement";
  }
}

function downloadTextFile(fileName: string, content: string) {
  const blob = new Blob([content], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = fileName;
  anchor.click();
  URL.revokeObjectURL(url);
}

function readFileAsBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === "string" ? reader.result : "";
      const comma = result.indexOf(",");
      resolve(comma > -1 ? result.slice(comma + 1) : result);
    };
    reader.onerror = () => reject(reader.error ?? new Error("read failed"));
    reader.readAsDataURL(file);
  });
}

/**
 * THE PANEL — the whole rebuilt inbox, without window
 * chrome, so the bell's window and the Captain's Office
 * stand the same room. onClose, when given, is the way back
 * (the Office's "back" — the bell's window closes by its X).
 */
export function NotificationsPanel({ onClose }: { onClose?: () => void }) {
  const [inbox, setInbox] = useState<InboxView | null>(null);
  const [feed, setFeed] = useState<PropertyFeedView | null>(null);
  const [requests, setRequests] = useState<SectionRequest[]>([]);
  const [replies, setReplies] = useState<NotificationReply[]>([]);
  const [denied, setDenied] = useState(false);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [tab, setTab] = useState<NotificationTab>("deities");
  const [openEntryId, setOpenEntryId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState("");
  const [replyFile, setReplyFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  /** Kept stills the Captain has opened — file name → data URL, loaded on his tap only. */
  const [stills, setStills] = useState<Record<string, string>>({});
  /** Reply attachments he has opened — reply id → data URL. */
  const [attachmentUrls, setAttachmentUrls] = useState<Record<string, string>>({});

  const refresh = useCallback(async () => {
    const token = await accessToken().catch(() => null);
    if (!token) {
      setDenied(true);
      return;
    }
    const [nextInbox, nextFeed, nextRequests, nextReplies] = await Promise.all([
      getNotifications({ data: { accessToken: token } }).catch(() => null),
      getPropertyFeed({ data: { accessToken: token } }).catch(() => null),
      getInboxRequests({ data: { accessToken: token } }).catch(() => null),
      getNotificationReplies({ data: { accessToken: token } }).catch(() => null),
    ]);
    if (nextInbox && !nextInbox.authorized) {
      setDenied(true);
      return;
    }
    if (nextInbox) setInbox(nextInbox);
    if (nextFeed) setFeed(nextFeed);
    if (nextRequests?.authorized) setRequests(nextRequests.requests);
    if (nextReplies?.authorized) setReplies(nextReplies.replies);
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const requestsById = useMemo(
    () => new Map(requests.map((r) => [r.id, r])),
    [requests],
  );
  const piles = useMemo(
    () => (inbox ? categorizeNotifications(inbox.entries, requestsById) : null),
    [inbox, requestsById],
  );
  const openEntry = inbox?.entries.find((e) => e.id === openEntryId) ?? null;
  const openReplies = useMemo(
    () => (openEntry ? repliesForEntry(replies, openEntry.id) : []),
    [replies, openEntry],
  );

  const run = async (fn: (token: string) => Promise<{ note: string }>) => {
    const token = await accessToken().catch(() => null);
    if (!token) {
      setDenied(true);
      return;
    }
    setBusy(true);
    try {
      const result = await fn(token);
      setNote(result.note);
    } catch {
      setNote("The core did not answer — nothing was changed.");
    } finally {
      setBusy(false);
      void refresh();
    }
  };

  const openThread = (entry: AnubisNotification) => {
    setOpenEntryId(entry.id);
    setReplyText("");
    setReplyFile(null);
    if (!entry.read) {
      void run((token) =>
        markNotificationRead({ data: { accessToken: token, entryId: entry.id } }),
      );
    }
  };

  const showStill = async (file: string) => {
    const token = await accessToken().catch(() => null);
    if (!token) return;
    const r = await getSectorStill({ data: { accessToken: token, file } }).catch(() => null);
    if (r?.dataUrl) {
      setStills((prev) => ({ ...prev, [file]: r.dataUrl as string }));
    } else if (r) {
      setNote(r.note);
    }
  };

  const showAttachment = async (reply: NotificationReply) => {
    const token = await accessToken().catch(() => null);
    if (!token || !reply.attachment) return;
    const r = await getReplyAttachment({
      data: { accessToken: token, replyId: reply.id },
    }).catch(() => null);
    if (r?.ok && r.dataBase64) {
      setAttachmentUrls((prev) => ({
        ...prev,
        [reply.id]: `data:${r.mime};base64,${r.dataBase64}`,
      }));
    } else if (r) {
      setNote(r.note);
    }
  };

  const sendReply = async () => {
    if (!openEntry) return;
    const token = await accessToken().catch(() => null);
    if (!token) {
      setDenied(true);
      return;
    }
    setBusy(true);
    try {
      let attachment: { fileName: string; mime: string; dataBase64: string } | null = null;
      if (replyFile) {
        if (!replyMediaKind(replyFile.type)) {
          setNote("That file is not a picture, an audio clip, or a video — the house does not send it.");
          return;
        }
        attachment = {
          fileName: replyFile.name,
          mime: replyFile.type,
          dataBase64: await readFileAsBase64(replyFile),
        };
      }
      const result = await postNotificationReply({
        data: { accessToken: token, entryId: openEntry.id, text: replyText, attachment },
      });
      setNote(result.note);
      if (result.ok) {
        setReplyText("");
        setReplyFile(null);
        if (fileInputRef.current) fileInputRef.current.value = "";
      }
    } catch {
      setNote("The core did not answer — the reply was not filed.");
    } finally {
      setBusy(false);
      void refresh();
    }
  };

  const exportFeed = async () => {
    const token = await accessToken().catch(() => null);
    if (!token) {
      setDenied(true);
      return;
    }
    setBusy(true);
    try {
      const result = await exportPropertyFeed({ data: { accessToken: token } });
      setNote(result.note);
      if (result.ok && result.content) downloadTextFile(result.fileName, result.content);
    } catch {
      setNote("The core did not answer — nothing was exported.");
    } finally {
      setBusy(false);
    }
  };

  const renderStill = (entry: AnubisNotification) => (
    <>
      {entry.kind === "capture" && entry.reasoning && (
        <p className="window-inbox__note">
          Why this picture was kept (the reasoning saved with it): {entry.reasoning}
        </p>
      )}
      {entry.kind === "capture" && entry.still && (
        <div className="window-inbox__still">
          {stills[entry.still] ? (
            <>
              <img
                src={stills[entry.still]}
                alt={`Kept picture ${entry.still}`}
                style={{ display: "block", maxWidth: "100%", borderRadius: 6 }}
              />
              <a
                className="window-btn"
                href={stills[entry.still]}
                download={entry.still}
                style={{ display: "inline-block", marginTop: 6 }}
              >
                Download this picture
              </a>
            </>
          ) : (
            <button
              type="button"
              className="window-btn"
              onClick={() => void showStill(entry.still)}
            >
              Show picture ({entry.still})
            </button>
          )}
        </div>
      )}
    </>
  );

  return (
    <div className="window-inbox inbox-rebuilt">
      {onClose && (
        <div className="window-inbox__actions">
          <button type="button" className="window-btn" onClick={onClose}>
            Back
          </button>
        </div>
      )}
      {denied ? (
        <p className="window-inbox__note">
          The operator session is gone — sign in again to read the inbox.
        </p>
      ) : !inbox ? (
        <p className="window-inbox__note">Reading the inbox…</p>
      ) : !inbox.storageAvailable ? (
        <p className="window-inbox__note">
          The inbox lives on the core machine — this surface has no local inbox store, so his
          updates can only be read from the Parrot copy.
        </p>
      ) : openEntry ? (
        <div className="inbox-thread">
          <div className="window-inbox__actions">
            <button
              type="button"
              className="window-btn"
              onClick={() => setOpenEntryId(null)}
            >
              Back to the inbox
            </button>
          </div>
          <p className="inbox-thread__sender">
            {notificationSender(openEntry, requestsById).name}
          </p>
          <p className="inbox-thread__role">
            {notificationSender(openEntry, requestsById).role} · {kindLabel(openEntry)}
          </p>
          <p className="inbox-thread__when">{fullWhen(openEntry.at)}</p>
          <p className="inbox-thread__title">{openEntry.title}</p>
          {bodyParagraphs(openEntry.text).map((paragraph, i) => (
            <p key={i} className="inbox-thread__text">
              {paragraph}
            </p>
          ))}
          {renderStill(openEntry)}
          {openReplies.length > 0 && (
            <div className="inbox-thread__replies">
              <p className="inbox-thread__replies-head">Your replies</p>
              {openReplies.map((reply) => (
                <div key={reply.id} className="inbox-reply">
                  <p className="inbox-reply__meta">
                    You · {dayTime(reply.at)}
                  </p>
                  {reply.text &&
                    bodyParagraphs(reply.text).map((paragraph, i) => (
                      <p key={i} className="inbox-reply__text">
                        {paragraph}
                      </p>
                    ))}
                  {reply.attachment && (
                    <div className="inbox-reply__attachment">
                      {attachmentUrls[reply.id] ? (
                        reply.attachment.mediaKind === "image" ? (
                          <img
                            src={attachmentUrls[reply.id]}
                            alt={reply.attachment.fileName}
                            style={{ display: "block", maxWidth: "100%", borderRadius: 6 }}
                          />
                        ) : reply.attachment.mediaKind === "audio" ? (
                          <audio controls src={attachmentUrls[reply.id]} />
                        ) : (
                          <video
                            controls
                            src={attachmentUrls[reply.id]}
                            style={{ display: "block", maxWidth: "100%", borderRadius: 6 }}
                          />
                        )
                      ) : (
                        <button
                          type="button"
                          className="window-btn"
                          onClick={() => void showAttachment(reply)}
                        >
                          Show the {reply.attachment.mediaKind} you sent ({reply.attachment.fileName})
                        </button>
                      )}
                    </div>
                  )}
                  <p className="inbox-reply__delivery">{reply.delivery}</p>
                </div>
              ))}
            </div>
          )}
          <div className="inbox-composer">
            <label className="inbox-composer__label" htmlFor="inbox-reply-text">
              Reply to {notificationSender(openEntry, requestsById).name}
            </label>
            <textarea
              id="inbox-reply-text"
              className="inbox-composer__text"
              value={replyText}
              onChange={(e) => setReplyText(e.target.value)}
              rows={3}
              maxLength={2000}
              placeholder="Write your reply…"
            />
            <div className="inbox-composer__row">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*,audio/*,video/*"
                className="inbox-composer__file"
                aria-label="Attach a picture, an audio clip, or a video"
                onChange={(e) => setReplyFile(e.target.files?.[0] ?? null)}
              />
              <button
                type="button"
                className="window-btn inbox-composer__send"
                disabled={busy || (!replyText.trim() && !replyFile)}
                onClick={() => void sendReply()}
              >
                Send reply
              </button>
            </div>
            {replyFile && (
              <p className="window-inbox__note">
                Attached: {replyFile.name} — it goes with the reply, onto the core.
              </p>
            )}
          </div>
        </div>
      ) : (
        <>
          <p className="window-inbox__note">
            Everything here came from a real record in the core, and every entry names the
            record it came from. No event, no entry.{" "}
            {inbox.unread > 0 ? `${inbox.unread} unread.` : "Nothing unread."}
          </p>
          {inbox.unread > 0 && (
            <div className="window-inbox__actions">
              <button
                type="button"
                className="window-btn"
                disabled={busy}
                onClick={() =>
                  void run((token) => markAllNotificationsRead({ data: { accessToken: token } }))
                }
              >
                Mark all read
              </button>
            </div>
          )}
          <div className="inbox-tabs" role="tablist" aria-label="Notifications by sender">
            {NOTIFICATION_TABS.map((t) => {
              const pile = piles?.[t.id] ?? [];
              const unread = pile.filter((e) => !e.read).length;
              return (
                <button
                  key={t.id}
                  type="button"
                  role="tab"
                  aria-selected={tab === t.id}
                  className={`inbox-tabs__tab${tab === t.id ? " inbox-tabs__tab--active" : ""}`}
                  onClick={() => setTab(t.id)}
                >
                  {t.label} · {pile.length}
                  {unread > 0 ? ` · ${unread} unread` : ""}
                </button>
              );
            })}
          </div>
          {(piles?.[tab] ?? []).length === 0 ? (
            <p className="window-inbox__note">
              {tab === "deities"
                ? "Nothing from the house itself stands here right now."
                : tab === "contracts"
                  ? "No contract messages stand here right now. When a contract user writes through their shared page, it lands in this tab."
                  : "None of your people have written right now. When an agent or a member of the household writes, it lands in this tab."}
            </p>
          ) : (
            (piles?.[tab] ?? []).map((entry) => {
              const sender = notificationSender(entry, requestsById);
              return (
                <button
                  key={entry.id}
                  type="button"
                  className={`inbox-row${entry.read ? "" : " inbox-row--unread"}`}
                  onClick={() => openThread(entry)}
                >
                  <span className="inbox-row__sender">{sender.name}</span>
                  <span className="inbox-row__meta">
                    {sender.role} · {kindLabel(entry)} · {dayTime(entry.at)}
                    {entry.read ? "" : " · UNREAD"}
                  </span>
                  <span className="inbox-row__title">{entry.title}</span>
                  <span className="inbox-row__preview">{entry.text}</span>
                </button>
              );
            })
          )}

          {tab === "deities" && (
            <div className="window-inbox__feed">
              <p className="window-inbox__meta">
                <strong>Property feed — “Anubis security” for Bellwood Haven</strong>
              </p>
              <p className="window-inbox__note">
                The OUTSIDE camera's record only: suspicious activity and vehicles at the front
                of the property, kept for incident reports and property knowledge reports.
                Nothing from inside the house is ever in this feed — the feed writer refuses
                interior cameras in code, by zone; there is no switch that changes that.
              </p>
              {!feed || !feed.storageAvailable ? (
                <p className="window-inbox__note">
                  The property feed lives on the core machine — it can only be read from the
                  Parrot copy.
                </p>
              ) : feed.entries.length === 0 ? (
                <p className="window-inbox__note">
                  Nothing in the feed yet. The first confirmed front event or judgment picture
                  lands here on its own.
                </p>
              ) : (
                <>
                  {feed.entries.slice(0, 30).map((entry) => (
                    <article key={entry.id} className="feed-entry">
                      <p className="feed-entry__category">
                        {FEED_KIND_LABEL[entry.kind] ?? entry.kind}
                        {entry.draft ? " · Draft reading (below the event line)" : ""}
                      </p>
                      <p className="feed-entry__when">
                        {entry.cameraName} · {fullWhen(entry.at)}
                      </p>
                      {bodyParagraphs(entry.reasoning).map((paragraph, i) => (
                        <p key={i} className="feed-entry__body">
                          {paragraph}
                        </p>
                      ))}
                      <p className="feed-entry__picture">
                        {entry.capture ? `Picture kept: ${entry.capture}.` : "No picture kept."}
                      </p>
                    </article>
                  ))}
                  <div className="window-inbox__actions">
                    <button
                      type="button"
                      className="window-btn"
                      disabled={busy}
                      onClick={() => void exportFeed()}
                    >
                      Export the property feed (JSON)
                    </button>
                  </div>
                  <p className="window-inbox__note">
                    The export is one JSON file with every feed entry and the picture file names
                    it refers to — hand it to the Bellwood Haven records. The pictures themselves
                    live on the core in ~/.local/share/augie/sector-events/.
                  </p>
                </>
              )}
            </div>
          )}
        </>
      )}
      {note && (
        <p className="window-hint" role="status">
          {note}
        </p>
      )}
    </div>
  );
}

export function NotificationsWindow({ onClose }: { onClose: () => void }) {
  return (
    <FloatingWindow
      id="anubis-inbox"
      title="Notifications — the Captain's inbox"
      onClose={onClose}
      initialWidth={560}
      initialHeight={600}
      fitContentHeight
    >
      <NotificationsPanel />
    </FloatingWindow>
  );
}
