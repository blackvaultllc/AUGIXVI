/**
 * THE GHOST POOL'S FACE (owner orders 2026-12-07, the
 * registrations pass): the agent numbers registry, standing
 * in the Captain's Office beside the People Board.
 *
 * Three classes, shown as three classes — never blended:
 * the STRAIGHT agents (the only numbers with full agent
 * standing), the HELD 015 (not the pool's to give), and
 * the GHOST pool (every unoccupied number, held here until
 * he invites someone in under one). A ghost reads "Ghost
 * NNN" everywhere on this panel — the class is in the
 * name, so no surface here can present a ghost as a
 * straight agent. Richard Davis stands as what he is: a
 * client, no number.
 *
 * Invitations are DRAFTS. The panel saves drafts and shows
 * the email text; it has no send button and sends nothing.
 * The invitation goes out only when the owner sends the
 * email himself / says the word, and he marks its state
 * here by hand.
 */
import { useCallback, useEffect, useState } from "react";
import { getOperatorAccessToken } from "./trustedDevice";
import {
  draftGhostInvitation,
  getGhostPool,
  markGhostInvitation,
  type GhostPoolView,
} from "./ghostAgents.server";
import { designationFor } from "./ghostAgents";

export function GhostPoolPanel() {
  const [view, setView] = useState<GhostPoolView | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [number, setNumber] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");

  const refresh = useCallback(async () => {
    const token = await getOperatorAccessToken().catch(() => null);
    if (!token) {
      setNote("The operator session is gone — sign in again.");
      return;
    }
    const result = await getGhostPool({ data: { accessToken: token } }).catch(() => null);
    if (!result || !result.authorized) {
      setNote("The operator session is gone — sign in again.");
      return;
    }
    setView(result);
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const saveDraft = async () => {
    const token = await getOperatorAccessToken().catch(() => null);
    if (!token) {
      setNote("The operator session is gone — sign in again.");
      return;
    }
    const parsed = Number.parseInt(number, 10);
    if (!Number.isInteger(parsed)) {
      setNote("Give the draft a number from the pool first.");
      return;
    }
    setBusy(true);
    try {
      const result = await draftGhostInvitation({
        data: { accessToken: token, number: parsed, inviteeName: name, inviteeEmail: email },
      });
      setNote(result.note);
      if (result.ok) {
        setNumber("");
        setName("");
        setEmail("");
      }
    } catch {
      setNote("The core did not answer — no draft was saved.");
    } finally {
      setBusy(false);
      void refresh();
    }
  };

  const mark = async (id: string, status: "sent" | "accepted" | "declined") => {
    const token = await getOperatorAccessToken().catch(() => null);
    if (!token) return;
    setBusy(true);
    try {
      const result = await markGhostInvitation({ data: { accessToken: token, id, status } });
      setNote(result.note);
    } catch {
      setNote("The core did not answer — nothing was marked.");
    } finally {
      setBusy(false);
      void refresh();
    }
  };

  if (!view) {
    return (
      <p className="people-board__note" role="status">
        {note ?? "Reading the registry…"}
      </p>
    );
  }

  return (
    <div className="ghost-pool">
      <p className="people-board__note">
        <strong>Straight agents</strong> — the only numbers with full agent standing.
      </p>
      {view.straight.map((agent) => (
        <p key={agent.number} className="people-board__note">
          <strong>{agent.designation}</strong> — {agent.name}. {agent.standing}
        </p>
      ))}

      <p className="people-board__note">
        <strong>Held</strong> — not occupied, and not the pool&rsquo;s to give.
      </p>
      {view.held.map((held) => (
        <p key={held.number} className="people-board__note">
          <strong>{held.designation}</strong> — {held.note}
        </p>
      ))}
      {view.clients.map((client) => (
        <p key={client.name} className="people-board__note">
          <strong>{client.name}</strong> — {client.standing}
        </p>
      ))}

      <p className="people-board__note">
        <strong>The Ghost Pool</strong> — {view.poolCount} unoccupied numbers held in this office.
        A person invited in under one of them is a <strong>ghost agent</strong>: a number, not a
        straight agent&rsquo;s standing. Ghost numbers read “Ghost NNN” everywhere — registry,
        this panel, any badge.
      </p>

      {!view.storageAvailable ? (
        <p className="people-board__note">
          The invitation drafts live on the core machine — this surface has no local store, so
          drafts can only be made from the Parrot copy.
        </p>
      ) : (
        <>
          <p className="people-board__note">
            <strong>Invitation drafts</strong> — a draft goes nowhere until you send the email.
          </p>
          {view.invitations.length === 0 && (
            <p className="people-board__note">No invitations on file.</p>
          )}
          {view.invitations.map((invitation) => (
            <div key={invitation.id} className="people-board__note">
              <p>
                <strong>{designationFor(invitation.number)}</strong> — {invitation.inviteeName} (
                {invitation.inviteeEmail}) · {invitation.status}
                {invitation.sentAt ? ` · sent ${new Date(invitation.sentAt).toLocaleDateString()}` : ""}
              </p>
              <p>
                <em>{invitation.emailSubject}</em>
              </p>
              <pre style={{ whiteSpace: "pre-wrap" }}>{invitation.emailBody}</pre>
              <div>
                <button type="button" className="captains-office__btn" disabled={busy} onClick={() => void mark(invitation.id, "sent")}>
                  I sent it
                </button>{" "}
                <button type="button" className="captains-office__btn" disabled={busy} onClick={() => void mark(invitation.id, "accepted")}>
                  Accepted
                </button>{" "}
                <button type="button" className="captains-office__btn" disabled={busy} onClick={() => void mark(invitation.id, "declined")}>
                  Declined
                </button>
              </div>
            </div>
          ))}

          <div className="people-board__note">
            <label>
              Ghost number{" "}
              <input
                type="text"
                inputMode="numeric"
                value={number}
                onChange={(e) => setNumber(e.target.value)}
                placeholder="e.g. 42"
                disabled={busy}
                style={{ width: 70 }}
              />
            </label>{" "}
            <label>
              Name{" "}
              <input type="text" value={name} onChange={(e) => setName(e.target.value)} disabled={busy} />
            </label>{" "}
            <label>
              Email{" "}
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} disabled={busy} />
            </label>{" "}
            <button type="button" className="captains-office__btn captains-office__btn--gold" disabled={busy} onClick={() => void saveDraft()}>
              Save invitation draft
            </button>
          </div>
        </>
      )}
      {note && (
        <p className="people-board__note" role="status">
          {note}
        </p>
      )}
    </div>
  );
}
