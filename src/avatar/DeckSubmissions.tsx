/**
 * THE SUBMISSIONS SECTION — the record of the work filed
 * with the challenge boards, standing in the deck (owner
 * order, voice call 2026-12-15: beside the Magazine &
 * Books shelf, so he can pull it up and read it when a
 * board asks him about an entry). Every entry stands as
 * one block: its name, its status whole, its prize line,
 * its check links shown as plain readable addresses he
 * can copy — each one also a door — and its deadline
 * lines. The money table closes the page, with the
 * record's own honesty line standing under it. The page
 * draws only on SUBMISSION_GROUPS (submissions.ts) — the
 * record of 2026-12-15, whole.
 */
import { SUBMISSION_GROUPS, SUBMISSION_MONEY_LINES } from "./submissions";

export function DeckSubmissions() {
  return (
    <div className="office-deck__subs">
      <p className="office-deck__note">
        Where your entries stand, and where to check them — Domenick Arlon Hall, December 15,
        2026.
      </p>
      {SUBMISSION_GROUPS.map((group) => (
        <div key={group.id} className="office-deck__subs-group">
          <h4 className="office-deck__subs-heading">{group.title}</h4>
          {group.entries.map((entry) => (
            <div key={entry.id} className="office-deck__sub">
              <span className="office-deck__sub-name">{entry.name}</span>
              <span className="office-deck__sub-line">Status: {entry.status}</span>
              {entry.prize && <span className="office-deck__sub-line">{entry.prize}</span>}
              {entry.checkNote && <span className="office-deck__sub-line">{entry.checkNote}</span>}
              {entry.links.map((link) => (
                <span key={link.href} className="office-deck__sub-linkline">
                  {link.label ? `Check it — ${link.label}: ` : "Check it: "}
                  <a
                    className="office-deck__sub-link"
                    href={link.href}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {link.address}
                  </a>
                </span>
              ))}
              {entry.lines.map((line) => (
                <span key={line} className="office-deck__sub-line">
                  {line}
                </span>
              ))}
            </div>
          ))}
          {group.noteAfter && <p className="office-deck__note">{group.noteAfter}</p>}
        </div>
      ))}
      <div className="office-deck__subs-group">
        <h4 className="office-deck__subs-heading">The money, added up</h4>
        {SUBMISSION_MONEY_LINES.map((line) => (
          <p key={line} className="office-deck__sub-money">
            {line}
          </p>
        ))}
      </div>
    </div>
  );
}
