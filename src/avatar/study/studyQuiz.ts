/**
 * THE STUDY QUICK TEST (owner order 2026-11-28 ~14:51 CST):
 * "I can do a quick test, get my scores."
 *
 * WHY SELF-CONTAINED (the honest engineering note): the
 * Daily Training bank (learning/questionBank.ts) draws
 * UNTITLED questions across a FIXED subject union, mixed
 * into his daily calibration runs and his training record.
 * Scoping it to the Study's subjects would mean adding
 * subjects to that union — which would also pour Study
 * questions into his daily runs and falsify the separation
 * between the two records. That is surgery on a system he
 * calibrated, so the Study carries its own small bank here.
 *
 * THE SCORE LAW: the score shown is the score earned in
 * that run — counted from his actual answers, nothing
 * else. The per-subject LAST score is kept on the device
 * (localStorage, like the Binary program's progress) and
 * is labeled as a last score, never dressed as mastery.
 */

export interface StudyQuestion {
  id: string;
  subject: string;
  question: string;
  choices: readonly [string, string, string, string];
  /** Index into choices of the ONE correct answer. */
  answerIndex: number;
  /** One plain line on why the answer is the answer. */
  why: string;
}

export const STUDY_QUESTIONS: StudyQuestion[] = [
  // ——— Binary ———
  { id: "bin-1", subject: "binary", question: "What is binary 1010 in decimal?", choices: ["8", "9", "10", "12"], answerIndex: 2, why: "Places 8 and 2 are on: 8 + 2 = 10." },
  { id: "bin-2", subject: "binary", question: "How many bits are in one byte?", choices: ["4", "8", "16", "10"], answerIndex: 1, why: "A byte is eight bits, by definition." },
  { id: "bin-3", subject: "binary", question: "In the binary number 1000, what is the leftmost 1 worth?", choices: ["1", "4", "10", "8"], answerIndex: 3, why: "Places run 8, 4, 2, 1 from the left in a four-bit number." },
  { id: "bin-4", subject: "binary", question: "What is one binary digit called?", choices: ["A byte", "A bit", "A nibble", "A word"], answerIndex: 1, why: "Bit is short for binary digit." },
  { id: "bin-5", subject: "binary", question: "What is binary 1111 in decimal?", choices: ["11", "13", "15", "16"], answerIndex: 2, why: "8 + 4 + 2 + 1 = 15." },

  // ——— Hexadecimal ———
  { id: "hex-1", subject: "hexadecimal", question: "Which hex digit comes right after 9?", choices: ["A", "G", "10", "F"], answerIndex: 0, why: "After 9, hex counts in letters: A is ten." },
  { id: "hex-2", subject: "hexadecimal", question: "What is hex F in decimal?", choices: ["14", "16", "15", "10"], answerIndex: 2, why: "F is the last hex digit — fifteen." },
  { id: "hex-3", subject: "hexadecimal", question: "What is 0x10 in decimal?", choices: ["10", "16", "20", "2"], answerIndex: 1, why: "One sixteen and zero ones: 16." },
  { id: "hex-4", subject: "hexadecimal", question: "One hex digit stands for how many bits?", choices: ["2", "8", "4", "16"], answerIndex: 2, why: "Four bits count 0 to 15 — exactly one hex digit." },
  { id: "hex-5", subject: "hexadecimal", question: "What is binary 1111 1111 in hex?", choices: ["FF", "88", "F8", "FE"], answerIndex: 0, why: "Each group of four 1s is F. Two groups: FF — one full byte." },

  // ——— Computer Codes ———
  { id: "cod-1", subject: "codes", question: "In ASCII, what number stands for capital A?", choices: ["97", "65", "1", "41"], answerIndex: 1, why: "Capital A is 65; lowercase a is 97." },
  { id: "cod-2", subject: "codes", question: "In ASCII, what number is a space?", choices: ["0", "10", "32", "20"], answerIndex: 2, why: "Space is 32 — the first printable character." },
  { id: "cod-3", subject: "codes", question: "In Unicode, every character gets its own…", choices: ["File", "Code point", "Password", "Pixel"], answerIndex: 1, why: "A code point is the character's number in the Unicode table, like U+0041 for A." },
  { id: "cod-4", subject: "codes", question: "How is SOS sent in Morse code?", choices: ["Three dashes only", "Dot dash, dot dash", "Three dots, three dashes, three dots", "One long dash"], answerIndex: 2, why: "... --- ... — picked because it cannot be mistaken." },
  { id: "cod-5", subject: "codes", question: "What is UTF-8?", choices: ["A way to store Unicode characters as bytes", "A kind of image file", "A network cable standard", "A programming language"], answerIndex: 0, why: "UTF-8 stores ASCII in one byte and other characters in two to four." },

  // ——— Python ———
  { id: "py-1", subject: "python", question: "What shows something on the screen in Python?", choices: ["echo()", "show()", "print()", "display()"], answerIndex: 2, why: "print() is Python's way to show a value." },
  { id: "py-2", subject: "python", question: "What symbol starts a comment in Python?", choices: ["//", "#", "/*", "--"], answerIndex: 1, why: "Everything after # on a line is a comment." },
  { id: "py-3", subject: "python", question: "What type is the value 3.5 in Python?", choices: ["int", "str", "bool", "float"], answerIndex: 3, why: "A number with a decimal point is a float." },
  { id: "py-4", subject: "python", question: "Which loop walks through a list one item at a time?", choices: ["A for loop", "An if loop", "A def loop", "A print loop"], answerIndex: 0, why: "for takes each item of the list in turn." },
  { id: "py-5", subject: "python", question: "What does len(\"abc\") give?", choices: ["2", "3", "abc", "An error"], answerIndex: 1, why: "len counts the characters: a, b, c — three." },

  // ——— JavaScript ———
  { id: "js-1", subject: "javascript", question: "Which keyword names a value that cannot be reassigned?", choices: ["let", "var", "const", "static"], answerIndex: 2, why: "const locks the name to its value." },
  { id: "js-2", subject: "javascript", question: "Which operator compares value AND type, with no quiet conversion?", choices: ["=", "==", "!=", "==="], answerIndex: 3, why: "=== is strict equality — it never converts first." },
  { id: "js-3", subject: "javascript", question: "What does .push() do to an array?", choices: ["Removes the first item", "Adds an item to the end", "Sorts the array", "Counts the items"], answerIndex: 1, why: "push adds to the end; length grows by one." },
  { id: "js-4", subject: "javascript", question: "What prints to the console in JavaScript?", choices: ["console.log", "print.screen", "echo.log", "show.console"], answerIndex: 0, why: "console.log is JavaScript's print." },
  { id: "js-5", subject: "javascript", question: "JavaScript in a web page reaches the page's elements through…", choices: ["The compiler", "The DOM", "The registry", "The terminal"], answerIndex: 1, why: "The DOM is the live model of the page that JavaScript can read and change." },

  // ——— C++ ———
  { id: "cpp-1", subject: "cpp", question: "What is every C++ program's starting function called?", choices: ["start", "begin", "main", "run"], answerIndex: 2, why: "Execution begins in main." },
  { id: "cpp-2", subject: "cpp", question: "Which line borrows the library that provides cout and cin?", choices: ["#include <iostream>", "import iostream;", "using cout;", "#borrow <cout>"], answerIndex: 0, why: "<iostream> is the input/output stream library." },
  { id: "cpp-3", subject: "cpp", question: "A pointer variable holds…", choices: ["A very large number", "A memory address", "A copy of a string", "A function"], answerIndex: 1, why: "A pointer holds the address where a value lives." },
  { id: "cpp-4", subject: "cpp", question: "What does i++ do?", choices: ["Doubles i", "Compares i", "Adds one to i", "Prints i twice"], answerIndex: 2, why: "++ adds exactly one." },

  // ——— HTML & CSS ———
  { id: "web-1", subject: "html-css", question: "Which element wraps the whole HTML page?", choices: ["<body>", "<page>", "<html>", "<head>"], answerIndex: 2, why: "<html> is the root; head and body live inside it." },
  { id: "web-2", subject: "html-css", question: "Which CSS selector dresses everything with class=\"card\"?", choices: ["#card", ".card", "card:", "*card"], answerIndex: 1, why: "A dot selects a class." },
  { id: "web-3", subject: "html-css", question: "Which tag makes a link?", choices: ["<link>", "<href>", "<a>", "<url>"], answerIndex: 2, why: "<a> is the anchor tag; href says where it goes." },
  { id: "web-4", subject: "html-css", question: "In the box model, what is the innermost layer?", choices: ["Margin", "Border", "Padding", "The content"], answerIndex: 3, why: "Content, then padding, then border, then margin." },

  // ——— Bash ———
  { id: "sh-1", subject: "bash", question: "What does > do in a command?", choices: ["Compares two numbers", "Writes the output into a file, replacing it", "Runs the command as administrator", "Deletes a file"], answerIndex: 1, why: "> redirects output to a file, replacing what was there. >> appends instead." },
  { id: "sh-2", subject: "bash", question: "What does the pipe | do?", choices: ["Stops a command", "Sends one command's output into the next command", "Comments out the line", "Opens a file"], answerIndex: 1, why: "The pipe chains commands: output of the first becomes input of the second." },
  { id: "sh-3", subject: "bash", question: "If NAME=Zero, what shows the value?", choices: ["echo NAME", "print $NAME", "echo $NAME", "show NAME"], answerIndex: 2, why: "The $ reads the variable's value: echo $NAME shows Zero." },
  { id: "sh-4", subject: "bash", question: "What is the first line of a bash script?", choices: ["#!/bin/bash", "start bash", "<bash>", "run: bash"], answerIndex: 0, why: "#!/bin/bash tells the system which shell runs the file." },
  { id: "sh-5", subject: "bash", question: "Which keys stop a command that is running?", choices: ["Ctrl + Z", "Ctrl + C", "Alt + F4", "Esc"], answerIndex: 1, why: "Ctrl+C interrupts the running command." },

  // ——— SQL ———
  { id: "sql-1", subject: "sql", question: "Which verb reads rows from a table?", choices: ["GET", "FETCH", "SELECT", "READ"], answerIndex: 2, why: "SELECT is the reading verb." },
  { id: "sql-2", subject: "sql", question: "What does WHERE do?", choices: ["Names the table", "Sets the condition a row must meet", "Sorts the answer", "Deletes the table"], answerIndex: 1, why: "WHERE filters rows by a condition." },
  { id: "sql-3", subject: "sql", question: "Which verb adds a new row?", choices: ["ADD ROW", "INSERT INTO", "NEW", "APPEND"], answerIndex: 1, why: "INSERT INTO adds a row, columns and values in the same order." },
  { id: "sql-4", subject: "sql", question: "What happens if UPDATE has no WHERE?", choices: ["Nothing runs", "Only the first row changes", "Every row in the table changes", "The table is deleted"], answerIndex: 2, why: "No WHERE means every row matches. Always write the WHERE first." },
];

export function questionsForSubject(subjectId: string): StudyQuestion[] {
  return STUDY_QUESTIONS.filter((q) => q.subject === subjectId);
}

/** Count correct picks. picks[i] is the choice index chosen for questions[i]. */
export function scoreRun(questions: readonly StudyQuestion[], picks: readonly number[]): number {
  let correct = 0;
  questions.forEach((q, i) => {
    if (picks[i] === q.answerIndex) correct += 1;
  });
  return correct;
}

/* ——— Last scores, kept on this device ——— */

export interface StudyScore {
  correct: number;
  total: number;
  /** Epoch ms of the run. */
  at: number;
}

export const STUDY_SCORES_KEY = "augi.study.scores.v1";

interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

function defaultStorage(): StorageLike | null {
  try {
    return globalThis.localStorage ?? null;
  } catch {
    return null;
  }
}

export function loadStudyScores(
  storage: StorageLike | null = defaultStorage(),
): Record<string, StudyScore> {
  if (!storage) return {};
  try {
    const raw = storage.getItem(STUDY_SCORES_KEY);
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== "object" || parsed === null) return {};
    const out: Record<string, StudyScore> = {};
    for (const [key, value] of Object.entries(parsed as Record<string, unknown>)) {
      if (typeof value !== "object" || value === null) continue;
      const s = value as Partial<StudyScore>;
      if (typeof s.correct === "number" && typeof s.total === "number" && typeof s.at === "number") {
        out[key] = { correct: s.correct, total: s.total, at: s.at };
      }
    }
    return out;
  } catch {
    return {};
  }
}

export function saveStudyScore(
  subjectId: string,
  score: StudyScore,
  storage: StorageLike | null = defaultStorage(),
): Record<string, StudyScore> {
  const next = { ...loadStudyScores(storage), [subjectId]: score };
  if (storage) {
    try {
      storage.setItem(STUDY_SCORES_KEY, JSON.stringify(next));
    } catch {
      /* A device that refuses storage keeps the run's score on screen only. */
    }
  }
  return next;
}
