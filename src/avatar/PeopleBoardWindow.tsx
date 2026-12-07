/**
 * THE PEOPLE BOARD'S FACE (owner order 2026-12-07,
 * Part G-2): his agents and contract users, each with a
 * status and a last contact, from the construct's own
 * notification records. No location, no tracking — status
 * and last contact only. It stands in the Captain's Office
 * (the board's home) and rises in the FloatingWindow family
 * when called from there.
 */
import { useEffect, useState } from "react";
import { FloatingWindow } from "./windows/FloatingWindow";
import { getOperatorAccessToken } from "./trustedDevice";
import { getPeopleBoard, type PeopleBoardView } from "./constructSearch.server";

export function PeopleBoardPanel() {
  const [view, setView] = useState<PeopleBoardView | null>(null);
  const [note, setNote] = useState<string | null>(null);

  useEffect(() => {
    let live = true;
    void (async () => {
      try {
        const token = await getOperatorAccessToken().catch(() => null);
        if (!token) {
          if (live) setNote("The operator session is gone — sign in again.");
          return;
        }
        const result = await getPeopleBoard({ data: { accessToken: token } });
        if (!live) return;
        if (!result.authorized) {
          setNote("The operator session is gone — sign in again.");
          return;
        }
        setView(result);
      } catch {
        if (live) setNote("The board could not be read on this copy.");
      }
    })();
    return () => {
      live = false;
    };
  }, []);

  if (note) {
    return (
      <p className="people-board__note" role="status">
        {note}
      </p>
    );
  }
  if (!view) {
    return (
      <p className="people-board__note" role="status">
        Reading the board…
      </p>
    );
  }
  if (!view.storageAvailable) {
    return (
      <p className="people-board__note" role="status">
        The board reads the inbox records, and those live on the home core — not reachable on this
        copy.
      </p>
    );
  }
  return (
    <ul className="people-board__list">
      {view.people.map((person) => (
        <li key={person.name} className="people-board__row">
          <span className="people-board__name">{person.name}</span>
          <span className="people-board__role">{person.role}</span>
          <span className="people-board__status">{person.status}</span>
        </li>
      ))}
    </ul>
  );
}

export function PeopleBoardWindow({ onClose }: { onClose: () => void }) {
  return (
    <FloatingWindow
      id="people-board"
      title="People Board — his agents and contracts"
      onClose={onClose}
      initialWidth={520}
      initialHeight={560}
      fitContentHeight
    >
      <PeopleBoardPanel />
    </FloatingWindow>
  );
}
