/**
 * THE UNIFIED SEARCH WINDOW (owner order 2026-12-07,
 * Part G-1): the Batcomputer pull's face. One box, one
 * search across core memory, conversations & decisions, the
 * Ledger, the Case Room, patrol & invoices, and
 * notifications. It rises in the FloatingWindow family, so
 * the presentation law carries it (the deity steps aside,
 * the panel rises, dismissal fades it back). Every hit names
 * its source room; every room this copy cannot reach is
 * named in plain words under the results — nothing hidden,
 * nothing invented.
 */
import { useEffect, useState } from "react";
import { FloatingWindow } from "./windows/FloatingWindow";
import { getOperatorAccessToken } from "./trustedDevice";
import { searchConstruct, type SearchView } from "./constructSearch.server";
import { semanticSearch, type SemanticView } from "./semanticRecall.server";

export function UnifiedSearchWindow({
  seedQuery,
  onClose,
}: {
  /** A query carried in from the bar ("search the ledger for…"). */
  seedQuery?: string | undefined;
  onClose: () => void;
}) {
  const [query, setQuery] = useState(seedQuery ?? "");
  const [view, setView] = useState<SearchView | null>(null);
  const [meaning, setMeaning] = useState<SemanticView | null>(null);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<string | null>(null);

  const runMeaning = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || busy) return;
    setBusy(true);
    setNote(null);
    setView(null);
    try {
      const token = await getOperatorAccessToken().catch(() => null);
      if (!token) {
        setNote("The operator session is gone — sign in again.");
        return;
      }
      const result = await semanticSearch({ data: { accessToken: token, query: trimmed } });
      if (!result.authorized) {
        setNote("The operator session is gone — sign in again.");
        return;
      }
      setMeaning(result);
    } catch {
      setNote("The meaning search could not run on this copy.");
    } finally {
      setBusy(false);
    }
  };

  const run = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || busy) return;
    setBusy(true);
    setNote(null);
    try {
      const token = await getOperatorAccessToken().catch(() => null);
      if (!token) {
        setNote("The operator session is gone — sign in again.");
        return;
      }
      const result = await searchConstruct({ data: { accessToken: token, query: trimmed } });
      if (!result.authorized) {
        setNote("The operator session is gone — sign in again.");
        return;
      }
      setView(result);
    } catch {
      setNote("The search could not run on this copy — the core did not answer.");
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => {
    if (seedQuery?.trim()) void run(seedQuery);
    // The seed runs once, when the window is called up with it.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <FloatingWindow
      id="unified-search"
      title="Search — every room of the construct"
      onClose={onClose}
      initialWidth={580}
      initialHeight={620}
      fitContentHeight
    >
      <div className="unified-search">
        <form
          className="unified-search__form"
          onSubmit={(event) => {
            event.preventDefault();
            void run(query);
          }}
        >
          <label className="sr-only" htmlFor="unified-search-input">
            Search every room
          </label>
          <input
            id="unified-search-input"
            className="unified-search__input"
            placeholder="Search memory, the Ledger, the Case Room, patrol, notifications…"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            autoComplete="off"
          />
          <button type="submit" className="unified-search__go" disabled={busy || !query.trim()}>
            {busy ? "Searching…" : "Search"}
          </button>
          <button
            type="button"
            className="unified-search__go"
            disabled={busy || !query.trim()}
            onClick={() => void runMeaning(query)}
            title="Recall by meaning — the home core's embedding models (Part H-2)"
          >
            By meaning
          </button>
        </form>
        {meaning && (
          <>
            <p className="unified-search__note" role="status">
              {meaning.note}
            </p>
            {meaning.hits.length > 0 && (
              <ul className="unified-search__hits">
                {meaning.hits.map((hit, index) => (
                  <li key={`meaning-${index}`} className="unified-search__hit">
                    <span className="unified-search__room">
                      Core memory — {hit.grade} · {hit.memoryClass}
                    </span>
                    <span className="unified-search__title">{hit.title}</span>
                    <span className="unified-search__at">
                      {hit.at.slice(0, 10)} — closeness {hit.score}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </>
        )}
        {note && (
          <p className="unified-search__note" role="status">
            {note}
          </p>
        )}
        {view && (
          <>
            {view.hits.length === 0 ? (
              <p className="unified-search__note" role="status">
                Nothing in the searched rooms carries that word.
              </p>
            ) : (
              <ul className="unified-search__hits">
                {view.hits.map((hit, index) => (
                  <li key={`${hit.room}-${index}`} className="unified-search__hit">
                    <span className="unified-search__room">
                      {hit.room}
                      {hit.label ? ` — ${hit.label}` : ""}
                    </span>
                    <span className="unified-search__title">{hit.title}</span>
                    <span className="unified-search__excerpt">{hit.excerpt}</span>
                    {hit.at && <span className="unified-search__at">{hit.at.slice(0, 10)}</span>}
                  </li>
                ))}
              </ul>
            )}
            <p className="unified-search__rooms">
              Searched: {view.searchedRooms.join(", ") || "none"}.
              {view.unavailableRooms.length > 0 &&
                ` Not reachable on this copy: ${view.unavailableRooms.join(", ")} — those rooms live on the home core.`}
            </p>
          </>
        )}
      </div>
    </FloatingWindow>
  );
}
