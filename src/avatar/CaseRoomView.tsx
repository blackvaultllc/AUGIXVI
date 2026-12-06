/**
 * THE CASE ROOM — a very private room inside Captain Zero's
 * Office (owner order 2026-12-06): his custody case, his
 * documentation, nobody else's business.
 *
 * It stands in the Office's own layer, like the Study, and it
 * exists nowhere else: no route, no menu outside this room, no
 * trace in any other surface. Its contents never live in this
 * browser — every read and write goes through the owner-gated
 * case endpoints, which answer only his verified operator
 * session. Without that session the room stays closed and says
 * so; on a copy that cannot reach the home core's store, it
 * says that plainly instead of pretending to hold his files.
 *
 * Built empty. He uploads the documentation himself.
 */
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, Download, Lock, Save, Trash2, Upload } from "lucide-react";
import { getOperatorAccessToken } from "./trustedDevice";
import {
  addCaseTimelineEntry,
  deleteCaseDocument,
  deleteCaseTimelineEntry,
  downloadCaseDocument,
  getCaseRoom,
  saveCaseNotes,
  uploadCaseDocument,
  type CaseRoomView as CaseRoomData,
} from "./caseRoom.server";
import {
  formatCaseBytes,
  CASE_DOCUMENT_MAX_BYTES,
  type CaseDocumentMeta,
  type CaseTimelineEntry,
} from "./caseRoom";

type RoomState =
  | { kind: "loading" }
  | { kind: "closed" }
  | { kind: "unavailable" }
  | { kind: "ready"; data: CaseRoomData };

/** File bytes → base64 in chunks, so a large file never blows the stack. */
async function fileToBase64(file: File): Promise<string> {
  const buffer = await file.arrayBuffer();
  const bytes = new Uint8Array(buffer);
  let binary = "";
  const CHUNK = 0x8000;
  for (let offset = 0; offset < bytes.length; offset += CHUNK) {
    binary += String.fromCharCode(...bytes.subarray(offset, offset + CHUNK));
  }
  return btoa(binary);
}

function base64ToBlob(dataBase64: string, mimeType: string): Blob {
  const binary = atob(dataBase64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
  return new Blob([bytes], { type: mimeType || "application/octet-stream" });
}

function addedLabel(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
}

function todayValue(): string {
  return new Date().toISOString().slice(0, 10);
}

export function CaseRoomView({ onClose }: { onClose: () => void }) {
  const [state, setState] = useState<RoomState>({ kind: "loading" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [notesDraft, setNotesDraft] = useState<string | null>(null);
  const [timelineDate, setTimelineDate] = useState(todayValue);
  const [timelineText, setTimelineText] = useState("");
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const load = useCallback(async () => {
    try {
      const token = await getOperatorAccessToken();
      if (!token) {
        setState({ kind: "closed" });
        return;
      }
      const view = await getCaseRoom({ data: { accessToken: token } });
      if (!view.authorized) {
        setState({ kind: "closed" });
        return;
      }
      if (!view.available) {
        setState({ kind: "unavailable" });
        return;
      }
      setState({ kind: "ready", data: view });
      setNotesDraft((current) => current ?? view.notes);
    } catch {
      setState({ kind: "closed" });
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const withToken = useCallback(
    async (work: (token: string) => Promise<void>) => {
      if (busy) return;
      setBusy(true);
      setError("");
      try {
        const token = await getOperatorAccessToken();
        if (!token) {
          setState({ kind: "closed" });
          return;
        }
        await work(token);
      } catch {
        setError("That did not go through. Try again.");
      } finally {
        setBusy(false);
      }
    },
    [busy],
  );

  const onPickFile = (file: File | null) => {
    if (!file) return;
    if (file.size > CASE_DOCUMENT_MAX_BYTES) {
      setError("That file is too large for the case room — the limit is 10 MB.");
      return;
    }
    void withToken(async (token) => {
      const dataBase64 = await fileToBase64(file);
      const result = await uploadCaseDocument({
        data: {
          accessToken: token,
          name: file.name,
          mimeType: file.type || "application/octet-stream",
          dataBase64,
        },
      });
      if (!result.uploaded) {
        setError("The upload was refused. Nothing was added.");
        return;
      }
      setState((current) =>
        current.kind === "ready"
          ? { kind: "ready", data: { ...current.data, documents: result.documents } }
          : current,
      );
    });
  };

  const onOpenDocument = (doc: CaseDocumentMeta) => {
    void withToken(async (token) => {
      const result = await downloadCaseDocument({
        data: { accessToken: token, documentId: doc.id },
      });
      if (!result.found || !result.dataBase64) {
        setError("That document could not be read back. Nothing was changed.");
        return;
      }
      const blob = base64ToBlob(result.dataBase64, result.mimeType ?? doc.mimeType);
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = result.name ?? doc.name;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      setTimeout(() => URL.revokeObjectURL(url), 10_000);
    });
  };

  const onDeleteDocument = (doc: CaseDocumentMeta) => {
    if (confirmDeleteId !== doc.id) {
      setConfirmDeleteId(doc.id);
      return;
    }
    setConfirmDeleteId(null);
    void withToken(async (token) => {
      const result = await deleteCaseDocument({
        data: { accessToken: token, documentId: doc.id },
      });
      if (!result.deleted) {
        setError("That document was not removed.");
        return;
      }
      setState((current) =>
        current.kind === "ready"
          ? { kind: "ready", data: { ...current.data, documents: result.documents } }
          : current,
      );
    });
  };

  const onAddTimeline = () => {
    const text = timelineText.trim();
    if (!text || !timelineDate) return;
    void withToken(async (token) => {
      const result = await addCaseTimelineEntry({
        data: { accessToken: token, date: timelineDate, text },
      });
      if (!result.added) {
        setError("That entry was not added.");
        return;
      }
      setTimelineText("");
      setState((current) =>
        current.kind === "ready"
          ? { kind: "ready", data: { ...current.data, timeline: result.timeline } }
          : current,
      );
    });
  };

  const onDeleteTimeline = (entry: CaseTimelineEntry) => {
    void withToken(async (token) => {
      const result = await deleteCaseTimelineEntry({
        data: { accessToken: token, entryId: entry.id },
      });
      if (!result.deleted) {
        setError("That entry was not removed.");
        return;
      }
      setState((current) =>
        current.kind === "ready"
          ? { kind: "ready", data: { ...current.data, timeline: result.timeline } }
          : current,
      );
    });
  };

  const onSaveNotes = () => {
    if (notesDraft === null) return;
    void withToken(async (token) => {
      const result = await saveCaseNotes({ data: { accessToken: token, notes: notesDraft } });
      if (!result.saved) {
        setError("The notes were not saved.");
        return;
      }
      setState((current) =>
        current.kind === "ready"
          ? { kind: "ready", data: { ...current.data, notesUpdatedAt: result.notesUpdatedAt } }
          : current,
      );
    });
  };

  return (
    <div className="office-case-room" aria-label="The Case Room — private">
      <p className="office-case-room__plate">Case Room</p>
      <p className="office-case-room__law">
        <Lock aria-hidden="true" size={13} /> This room is yours alone, Zero. It stands nowhere
        else, opens only for your sign-in, and nothing in it leaves this house.
      </p>

      {state.kind === "loading" && <p className="office-case-room__note">Opening the room…</p>}

      {state.kind === "closed" && (
        <p className="office-case-room__note">
          The Case Room stays closed without your operator sign-in.
        </p>
      )}

      {state.kind === "unavailable" && (
        <p className="office-case-room__note">
          The case files live on your home core. This copy cannot reach them — open the Case Room on
          the home core to work the case.
        </p>
      )}

      {state.kind === "ready" && (
        <>
          <section className="office-case-room__section" aria-label="Documents">
            <h3 className="office-case-room__heading">Documents</h3>
            <input
              ref={fileInputRef}
              type="file"
              className="office-case-room__file-input"
              aria-label="Choose a document to add"
              onChange={(event) => {
                onPickFile(event.target.files?.[0] ?? null);
                event.target.value = "";
              }}
            />
            <button
              type="button"
              className="captains-office__btn captains-office__btn--gold"
              disabled={busy}
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload aria-hidden="true" size={14} /> Add a document
            </button>
            {state.data.documents.length === 0 ? (
              <p className="office-case-room__note">No documents yet.</p>
            ) : (
              <ul className="office-case-room__list">
                {state.data.documents.map((doc) => (
                  <li key={doc.id} className="office-case-room__item">
                    <span className="office-case-room__item-main">
                      <span className="office-case-room__item-name">{doc.name}</span>
                      <span className="office-case-room__item-meta">
                        {addedLabel(doc.addedAt)} · {formatCaseBytes(doc.sizeBytes)}
                      </span>
                    </span>
                    <span className="office-case-room__item-actions">
                      <button
                        type="button"
                        className="captains-office__btn"
                        disabled={busy}
                        onClick={() => onOpenDocument(doc)}
                      >
                        <Download aria-hidden="true" size={13} /> Open
                      </button>
                      <button
                        type="button"
                        className="captains-office__btn office-case-room__btn--danger"
                        disabled={busy}
                        onClick={() => onDeleteDocument(doc)}
                      >
                        <Trash2 aria-hidden="true" size={13} />
                        {confirmDeleteId === doc.id ? "Remove — sure?" : "Remove"}
                      </button>
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="office-case-room__section" aria-label="Timeline">
            <h3 className="office-case-room__heading">Timeline</h3>
            <div className="office-case-room__form">
              <input
                type="date"
                className="office-case-room__date"
                value={timelineDate}
                onChange={(event) => setTimelineDate(event.target.value)}
                aria-label="Date of the event"
              />
              <input
                type="text"
                className="office-case-room__text"
                value={timelineText}
                onChange={(event) => setTimelineText(event.target.value)}
                placeholder="What happened on that day…"
                aria-label="What happened"
                maxLength={2000}
              />
              <button
                type="button"
                className="captains-office__btn captains-office__btn--gold"
                disabled={busy || !timelineText.trim() || !timelineDate}
                onClick={onAddTimeline}
              >
                Add entry
              </button>
            </div>
            {state.data.timeline.length === 0 ? (
              <p className="office-case-room__note">No entries yet.</p>
            ) : (
              <ul className="office-case-room__list">
                {state.data.timeline.map((entry) => (
                  <li key={entry.id} className="office-case-room__item">
                    <span className="office-case-room__item-main">
                      <span className="office-case-room__item-name">{entry.date}</span>
                      <span className="office-case-room__entry-text">{entry.text}</span>
                    </span>
                    <span className="office-case-room__item-actions">
                      <button
                        type="button"
                        className="captains-office__btn office-case-room__btn--danger"
                        disabled={busy}
                        onClick={() => onDeleteTimeline(entry)}
                        aria-label={`Remove the timeline entry for ${entry.date}`}
                      >
                        <Trash2 aria-hidden="true" size={13} /> Remove
                      </button>
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="office-case-room__section" aria-label="Notes">
            <h3 className="office-case-room__heading">Notes</h3>
            <textarea
              className="office-case-room__notes"
              value={notesDraft ?? ""}
              onChange={(event) => setNotesDraft(event.target.value)}
              placeholder="Private notes for the case…"
              aria-label="Private notes for the case"
              rows={7}
            />
            <div className="office-case-room__form">
              <button
                type="button"
                className="captains-office__btn captains-office__btn--gold"
                disabled={busy || notesDraft === null}
                onClick={onSaveNotes}
              >
                <Save aria-hidden="true" size={14} /> Save notes
              </button>
              {state.data.notesUpdatedAt && (
                <span className="office-case-room__note">
                  Last saved {addedLabel(state.data.notesUpdatedAt)}
                </span>
              )}
            </div>
          </section>
        </>
      )}

      {error && (
        <p className="office-case-room__error" role="alert">
          {error}
        </p>
      )}

      <button type="button" className="captains-office__btn" onClick={onClose}>
        <ArrowLeft aria-hidden="true" size={14} /> Back to the Office
      </button>
    </div>
  );
}
