/**
 * THE PUBLICATIONS — his magazine and books, on the record
 * (owner order, voice call 2026-12-15: "Save that magazine.
 * Add it to my construct so I can check on my magazine and
 * books. Make sure you make a section for that.").
 *
 * TRUTH DISCIPLINE: every entry names a file that stands in
 * public/publications/ and states only what the file itself
 * holds — its title, its date, its page count as the file
 * measures. Nothing is listed that does not stand on disk;
 * a new issue or book takes its place here when it is made,
 * not before.
 */

export interface Publication {
  id: string;
  /** The name on the cover. */
  title: string;
  /** The issue or book line, as it stands. */
  issue: string;
  /** The date the issue was made, as it stands. */
  date: string;
  /** The page count, measured from the file itself. */
  pages: number;
  /** The file the door opens, under public/. */
  file: string;
  /** What the issue holds, in plain words. */
  blurb: string;
}

export const PUBLICATIONS: readonly Publication[] = [
  {
    id: "k-talk-magazine-issue-01",
    title: "K Talk Magazine",
    issue: "Issue 01 — Khadija Talk",
    date: "December 15, 2026",
    pages: 10,
    file: "/publications/k-talk-magazine-issue-01.pdf",
    blurb:
      "Inventions that help kids and disabled people, some of his own inventions standing as IEM designs in development, the DIJA'S Academy page, and the Legend of Charlie. The back cover carries the house address: iemtechnology.xyz.",
  },
];
