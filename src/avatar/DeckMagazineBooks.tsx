/**
 * THE MAGAZINE & BOOKS SHELF — his publications drawn as a
 * shelf (owner order, voice call 2026-12-15: the magazine
 * saved into the construct, in a section of its own, so he
 * can check on his magazine and books). Every publication
 * on the record stands as one row: its name, its issue
 * line, its date and page count as the file measures, and
 * a door that opens the file itself. The shelf draws only
 * on PUBLICATIONS (publications.ts) — the record of what
 * stands published, never a list of what is planned.
 */
import { PUBLICATIONS } from "./publications";

export function DeckMagazineBooks() {
  return (
    <div className="office-deck__pubs">
      <p className="office-deck__note">
        {PUBLICATIONS.length} {PUBLICATIONS.length === 1 ? "publication" : "publications"} on the
        shelf — the magazine and books as they stand, each door opening the file itself.
      </p>
      <div className="office-deck__pubs-rows">
        {PUBLICATIONS.map((pub) => (
          <a
            key={pub.id}
            className="office-deck__pub"
            href={pub.file}
            target="_blank"
            rel="noreferrer"
          >
            <span className="office-deck__pub-title">{pub.title}</span>
            <span className="office-deck__pub-meta">
              {pub.issue} · {pub.date} · {pub.pages} pages
            </span>
            <span className="office-deck__pub-blurb">{pub.blurb}</span>
            <span className="office-deck__pub-door">OPEN THE MAGAZINE →</span>
          </a>
        ))}
      </div>
      <p className="office-deck__note">
        The shelf holds what stands published. A new issue or a book takes its place here when it
        is made.
      </p>
    </div>
  );
}
