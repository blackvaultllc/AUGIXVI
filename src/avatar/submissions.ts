/**
 * THE SUBMISSIONS RECORD — the work filed with the
 * challenge boards, standing in the deck (owner order,
 * voice call 2026-12-15: a Submissions section beside the
 * Magazine & Books shelf, so he can pull it up and read
 * it in the deck when a board asks him about an entry).
 *
 * The content is the record of 2026-12-15 whole — every
 * entry with its status, its check link, its deadline,
 * and the money table — carried from
 * your_files/submission-links-and-money-2026-12-15.md.
 * TRUTH DISCIPLINE: statuses state what stands, never
 * more; a pool is the whole prize fund of its challenge,
 * the ceiling of the room, not a promise of a single
 * check — the record says so on its own face, and the
 * section keeps the line.
 */

export interface SubmissionLink {
  /** What the link checks, where the record names it. */
  label?: string;
  /** The address as it stands in the record — shown plain, to copy. */
  address: string;
  /** The road the door takes. */
  href: string;
}

export interface SubmissionEntry {
  id: string;
  name: string;
  /** The status line, whole as the record states it. */
  status: string;
  /** The prize line, whole as the record states it. */
  prize: string;
  /** The check instruction where the record gives words, not an address. */
  checkNote?: string;
  /** The check links — each address shown plain on its own line. */
  links: readonly SubmissionLink[];
  /** Deadline, edit-until, and still-open lines, in the record's order. */
  lines: readonly string[];
}

export interface SubmissionGroup {
  id: string;
  title: string;
  entries: readonly SubmissionEntry[];
  /** A note that stands after the group in the record. */
  noteAfter?: string;
}

export const SUBMISSION_GROUPS: readonly SubmissionGroup[] = [
  {
    id: "submitted",
    title: "Submitted, live now",
    entries: [
      {
        id: "elkem",
        name: "Elkem aluminium chloride (InnoCentive)",
        status: "SUBMITTED, submission ID 145066, December 15, 2026.",
        prize: "Prize: $10,000 to the winner.",
        checkNote: "Check it: sign in at innocentive.com and open your submissions.",
        links: [],
        lines: ["The proposal can be edited until January 4, 2027."],
      },
      {
        id: "lunar-grounding",
        name: "Lunar Grounding Challenge (NASA Tournament Lab, CrowdPlat)",
        status:
          "SUBMITTED, December 15, 2026, 9:11 PM Eastern. Entry title: Lunar Grounding: The Charge Reservoir and the Docked Discharge.",
        prize: "Prize pool: up to $150,000 (Grand $75,000, second $45,000, third $25,000, special $5,000).",
        links: [
          {
            address: "https://work.crowdplat.com/challenge/lunar-grounding-challenge#submissions",
            href: "https://work.crowdplat.com/challenge/lunar-grounding-challenge#submissions",
          },
        ],
        lines: ["The entry can be edited until January 15, 2027, 11:59 PM Eastern."],
      },
      {
        id: "nasa-d2d",
        name: "NASA Data to Discovery (DrivenData, competition 314)",
        status: "SUBMITTED, two entries, December 15, 2026 (Space Crops and Precision Health).",
        prize: "Prize pool: $380,000.",
        links: [
          {
            address: "https://www.drivendata.org/users/Kingz3r0/",
            href: "https://www.drivendata.org/users/Kingz3r0/",
          },
          {
            label: "Space Crops",
            address: "https://www.drivendata.org/competitions/314/submissions/extra/183/",
            href: "https://www.drivendata.org/competitions/314/submissions/extra/183/",
          },
          {
            label: "Precision Health",
            address: "https://www.drivendata.org/competitions/314/submissions/extra/182/",
            href: "https://www.drivendata.org/competitions/314/submissions/extra/182/",
          },
        ],
        lines: [
          "Final proposals due February 23, 2027. Optional midpoint drafts January 11, 2027.",
        ],
      },
    ],
  },
  {
    id: "joined",
    title: "Joined, entry work under way",
    entries: [
      {
        id: "amd-safety",
        name: "AMD Physical AI Safety (Zindi)",
        status: "JOINED December 15, 2026. Model package built, not yet submitted.",
        prize: "Prize pool: $10,000.",
        links: [
          {
            address: "https://zindi.world/competitions/amd-global-physical-ai-safety-challenge",
            href: "https://zindi.world/competitions/amd-global-physical-ai-safety-challenge",
          },
        ],
        lines: [
          "Phase 1 closes February 14, 2027 per AMD staff. Working date January 31, 2027.",
          "Still open: the AMD AI Developer Program enrollment and the free ROCm Certified Associate, both due before the Phase 1 deadline.",
        ],
      },
      {
        id: "ran-agents",
        name: "AI Agents for RAN (Zindi)",
        status:
          "JOINED December 15, 2026. Giulia API key requested by email, reply expected within about a day.",
        prize: "Prize pool: 30,000 euros.",
        links: [
          {
            address: "https://zindi.world/competitions/ai-agents-for-ran-challenge",
            href: "https://zindi.world/competitions/ai-agents-for-ran-challenge",
          },
        ],
        lines: ["Ends February 5, 2027."],
      },
      {
        id: "telcoretrieve",
        name: "TelcoRetrieve (Zindi)",
        status: "JOINED December 15, 2026. Entry package built, not yet submitted.",
        prize: "Prize pool: 25,000 euros.",
        links: [
          {
            address: "https://zindi.world/competitions/telcoretrieve-challenge-unlocking-telco-knowledge",
            href: "https://zindi.world/competitions/telcoretrieve-challenge-unlocking-telco-knowledge",
          },
        ],
        lines: [
          "Enrolment closes January 6, 2027. Public phase closes January 8, 2027. All submissions close January 13, 2027.",
        ],
      },
      {
        id: "kidney-ai",
        name: "Kidney AI Discovery Challenge (HeroX)",
        status:
          "REGISTERED as a solo individual. First batch of ten slides pulled and standing on the hunt screen.",
        prize: "Prize pool: $100,000 (50,000, 30,000, 20,000).",
        links: [
          {
            address: "https://www.herox.com/KidneyAI",
            href: "https://www.herox.com/KidneyAI",
          },
        ],
        lines: ["Submissions close April 29, 2027."],
      },
    ],
    noteAfter:
      "Zindi account note: the signed in account reads Kingz3r0 and its email verification banner still stands. A correction email naming Kingz3r0 was sent to the RAN key contact on December 15, 2026.",
  },
  {
    id: "built",
    title: "Built, not yet filed",
    entries: [
      {
        id: "nourish",
        name: "NOURISH (NIH)",
        status: "Narrative and finished video stand ready. Registration and filing remain.",
        prize: "Prize: up to ten Phase 1 awards of $20,000. Program total $650,000.",
        links: [
          {
            address: "nourishchallenge.org",
            href: "https://nourishchallenge.org",
          },
        ],
        lines: ["Phase 1 closes January 8, 2027, 8:00 PM Eastern."],
      },
      {
        id: "marine-wargaming",
        name: "Marine Corps Wargaming",
        status:
          "Two entry packages built (Protocol Gate for S1, Narf Narf for S3). Registration and demo videos remain.",
        prize: "Prize pool: $1,999,999.",
        links: [],
        lines: ["Stage 1 closes March 1, 2027, 11:59 PM Eastern."],
      },
    ],
  },
  {
    id: "closed",
    title: "Closed doors, nothing filed",
    entries: [
      {
        id: "xtech-cuas",
        name: "Army xTech C-UAS",
        status: "The window closed November 17, 2026. Your design package stands built and graded, nothing filed.",
        prize: "",
        links: [],
        lines: [],
      },
      {
        id: "cto",
        name: "Connecting Talent to Opportunity",
        status: "Governors only, window closed April 30, 2026. Your design package stands built, nothing filed.",
        prize: "",
        links: [],
        lines: [],
      },
    ],
  },
];

/** THE MONEY, ADDED UP — the record's own table, whole. */
export const SUBMISSION_MONEY_LINES: readonly string[] = [
  "Prize pools where your entry stands submitted tonight: $540,000.",
  "Prize pools across everything you answered and entered today, counting the joined and the built work at their full pools: $3,299,999, plus 55,000 euros on the two Zindi telecom challenges.",
  "Pools are the whole prize fund of each challenge, shared by its winners under each board's own split. They are the ceiling of the room, not a promise of a single check.",
];
