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
  markGhostRegistrationStatus,
  recordGhostApplication,
  type GhostPoolView,
} from "./ghostAgents.server";
import { designationFor } from "./ghostAgents";
import { GHOST_ROLES, ghostRoleLabel, type GhostRole } from "./ghostRegistry";

export function GhostPoolPanel() {
  const [view, setView] = useState<GhostPoolView | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [number, setNumber] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [appName, setAppName] = useState("");
  const [appEmail, setAppEmail] = useState("");
  const [appLocation, setAppLocation] = useState("");
  const [appRole, setAppRole] = useState<GhostRole>("customer-hunter");
  const [appNumber, setAppNumber] = useState("");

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

  const saveApplication = async () => {
    const token = await getOperatorAccessToken().catch(() => null);
    if (!token) {
      setNote("The operator session is gone — sign in again.");
      return;
    }
    const parsed = appNumber.trim() === "" ? null : Number.parseInt(appNumber, 10);
    if (parsed !== null && !Number.isInteger(parsed)) {
      setNote("The number asked for must be a number, or left blank for the next free slot.");
      return;
    }
    setBusy(true);
    try {
      const result = await recordGhostApplication({
        data: {
          accessToken: token,
          name: appName,
          email: appEmail,
          location: appLocation,
          role: appRole,
          requestedNumber: parsed,
        },
      });
      setNote(result.note);
      if (result.ok) {
        setAppName("");
        setAppEmail("");
        setAppLocation("");
        setAppNumber("");
      }
    } catch {
      setNote("The core did not answer — no application was recorded.");
    } finally {
      setBusy(false);
      void refresh();
    }
  };

  const markRegistration = async (id: string, markStatus: "active" | "vacated") => {
    const token = await getOperatorAccessToken().catch(() => null);
    if (!token) return;
    setBusy(true);
    try {
      const result = await markGhostRegistrationStatus({ data: { accessToken: token, id, mark: markStatus } });
      setNote(result.note);
    } catch {
      setNote("The core did not answer — nothing was marked.");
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

      <p className="people-board__note">
        <strong>The slots</strong> — every number in the house, at a glance:{" "}
        <strong>{view.slotCounts.seated} seated</strong> · <strong>{view.slotCounts.held} held</strong>{" "}
        · <strong>{view.slotCounts.applied} applied</strong> · <strong>{view.slotCounts.active} active</strong>{" "}
        · <strong>{view.slotCounts.vacant} vacant</strong> · {view.slotCounts.total} in all. A vacant
        slot is empty structure — no name, no email, no invitation. An application fills a slot as
        applied; it seats nobody. Seating anyone is your word alone.
      </p>
      <div className="ghost-pool__slots" aria-label="Agent number slots">
        {view.slots.map((slot) => (
          <span
            key={slot.number}
            className={`ghost-pool__slot ghost-pool__slot--${slot.state}`}
            title={
              slot.state === "seated"
                ? `${slot.designation} — ${slot.name ?? ""}`
                : slot.state === "held"
                  ? `${slot.designation} — held for somebody else`
                  : slot.state === "applied"
                    ? `${slot.designation} — ${slot.name ?? ""} · ${slot.role ? ghostRoleLabel(slot.role) : ""} · applied, pending your approval`
                    : slot.state === "active"
                      ? `${slot.designation} — ${slot.name ?? ""} · ${slot.role ? ghostRoleLabel(slot.role) : ""} · active`
                      : `${slot.designation} — vacant`
            }
          >
            {String(slot.number).padStart(3, "0")}
          </span>
        ))}
      </div>

      {view.storageAvailable && (
        <>
          <p className="people-board__note">
            <strong>The registry desk</strong> — ghost agents are in and out. They never see this
            construct; it does not exist to them. This desk only registers them: the registration
            goes to the IEM website, and that is where they sign in and see their own account.
          </p>
          {view.registrations.length === 0 && (
            <p className="people-board__note">No registrations on file.</p>
          )}
          {view.registrations.map((registration) => (
            <div key={registration.id} className="people-board__note">
              <p>
                <strong>{designationFor(registration.number)}</strong> — {registration.name} (
                {registration.email}) · {registration.location} · {ghostRoleLabel(registration.role)}{" "}
                · <strong>{registration.status}</strong>
                {registration.seatedAt
                  ? ` · seated ${new Date(registration.seatedAt).toLocaleDateString()}`
                  : ""}
                {registration.vacatedAt
                  ? ` · rotated out ${new Date(registration.vacatedAt).toLocaleDateString()}`
                  : ""}
              </p>
              {registration.status !== "vacated" && (
                <div>
                  {registration.status === "applied" && (
                    <>
                      <button type="button" className="captains-office__btn captains-office__btn--gold" disabled={busy} onClick={() => void markRegistration(registration.id, "active")}>
                        Seat on my word
                      </button>{" "}
                    </>
                  )}
                  <button type="button" className="captains-office__btn" disabled={busy} onClick={() => void markRegistration(registration.id, "vacated")}>
                    Rotate out
                  </button>
                </div>
              )}
            </div>
          ))}

          <p className="people-board__note">
            <strong>The agent application</strong> — the job sign up lives on the IEM website.
            Applications arrive from there through the intake door and land here as applied,
            pending your approval; the recognition goes back to IEM in the export below.{" "}
            {view.intakeConfigured
              ? "The intake door is keyed and open on this machine."
              : "The intake door is CLOSED on this machine — no intake key is set, so no application can arrive until you set one."}{" "}
            This form is your own hand record, for an application that reaches you any other way —
            name, email, location, and the job. Recording one fills a slot as applied, pending your
            approval.
          </p>
          <div className="people-board__note">
            <label>
              Name{" "}
              <input type="text" value={appName} onChange={(e) => setAppName(e.target.value)} disabled={busy} />
            </label>{" "}
            <label>
              Email{" "}
              <input type="email" value={appEmail} onChange={(e) => setAppEmail(e.target.value)} disabled={busy} />
            </label>{" "}
            <label>
              Location{" "}
              <input type="text" value={appLocation} onChange={(e) => setAppLocation(e.target.value)} disabled={busy} />
            </label>{" "}
            <label>
              Job{" "}
              <select value={appRole} onChange={(e) => setAppRole(e.target.value as GhostRole)} disabled={busy}>
                {GHOST_ROLES.map((r) => (
                  <option key={r.role} value={r.role}>
                    {r.label}
                  </option>
                ))}
              </select>
            </label>{" "}
            <label>
              Number asked for{" "}
              <input
                type="text"
                inputMode="numeric"
                value={appNumber}
                onChange={(e) => setAppNumber(e.target.value)}
                placeholder="blank = next free"
                disabled={busy}
                style={{ width: 110 }}
              />
            </label>{" "}
            <button type="button" className="captains-office__btn captains-office__btn--gold" disabled={busy} onClick={() => void saveApplication()}>
              Record application
            </button>
          </div>

          {view.registryExport && (
            <>
              <p className="people-board__note">
                <strong>The IEM export</strong> — the registration as it goes to the IEM website.
                Only an <strong>active</strong> agent may sign in there; applied and rotated out
                agents may not.
              </p>
              <pre style={{ whiteSpace: "pre-wrap" }}>{JSON.stringify(view.registryExport, null, 2)}</pre>
            </>
          )}
        </>
      )}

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
