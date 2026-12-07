/**
 * THE TRANSLATOR — MOTHER BOX (comic amendment, owner order
 * 2026-12-07): translation as a first-class door. He speaks
 * or types the words and the language — "translate hello to
 * spanish", or straight from this window — and the construct
 * carries them across through its brain pipe, the same road
 * its answers travel. Reachable from the bar and the phone
 * like every other operator function (the Part G-3 law). A
 * brain that cannot answer says so plainly in the window;
 * nothing is dressed as a translation that did not happen.
 */
import { useEffect, useState } from "react";
import { FloatingWindow } from "./windows/FloatingWindow";
import { askCloudBrain } from "./cloud/brainPipe.server";

const LANGUAGES = [
  "Spanish",
  "French",
  "Arabic",
  "German",
  "Italian",
  "Portuguese",
  "English",
  "Japanese",
  "Korean",
  "Chinese",
] as const;

export function TranslateWindow({
  seed,
  onClose,
}: {
  seed?: { text: string; language: string | null } | null;
  onClose: () => void;
}) {
  const [text, setText] = useState(seed?.text ?? "");
  const [language, setLanguage] = useState<string>(() => {
    const wanted = seed?.language?.trim().toLowerCase();
    const match = LANGUAGES.find((name) => name.toLowerCase() === wanted);
    return match ?? "Spanish";
  });
  const [result, setResult] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<string | null>(null);

  const run = async (words: string, target: string) => {
    const trimmed = words.trim();
    if (!trimmed || busy) return;
    setBusy(true);
    setNote(null);
    setResult(null);
    try {
      const answer = await askCloudBrain({
        data: {
          message:
            `Translate the following text into ${target}. ` +
            `Answer with the translation only — no quotes, no explanation.\n\n${trimmed}`,
          history: [],
        },
      });
      const out = (answer as { answer?: string } | null)?.answer?.trim();
      if (out) setResult(out);
      else setNote("No brain answered — the translation did not happen. Try again in a moment.");
    } catch {
      setNote("No brain answered — the translation did not happen. Try again in a moment.");
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => {
    if (seed?.text?.trim()) void run(seed.text, language);
    // The seed runs once, when the window is called up with it.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <FloatingWindow
      id="translate"
      title="Translator — Mother Box"
      onClose={onClose}
      initialWidth={520}
      initialHeight={520}
      fitContentHeight
    >
      <div className="translate-window">
        <label className="translate-window__label" htmlFor="translate-input">
          The words
        </label>
        <textarea
          id="translate-input"
          className="translate-window__input"
          rows={3}
          value={text}
          onChange={(event) => setText(event.target.value)}
          placeholder="Words to carry across…"
        />
        <div className="translate-window__row">
          <label className="translate-window__label" htmlFor="translate-language">
            Into
          </label>
          <select
            id="translate-language"
            className="translate-window__select"
            value={language}
            onChange={(event) => setLanguage(event.target.value)}
          >
            {LANGUAGES.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>
          <button
            type="button"
            className="translate-window__go"
            disabled={busy || !text.trim()}
            onClick={() => void run(text, language)}
          >
            {busy ? "Carrying…" : "Translate"}
          </button>
        </div>
        {note && (
          <p className="translate-window__note" role="status">
            {note}
          </p>
        )}
        {result && (
          <div className="translate-window__result" role="status" aria-label={`Translation into ${language}`}>
            <span className="translate-window__result-label">{language}</span>
            <p className="translate-window__result-text">{result}</p>
          </div>
        )}
      </div>
    </FloatingWindow>
  );
}
