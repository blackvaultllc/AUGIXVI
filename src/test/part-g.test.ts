import { describe, expect, it } from "vitest";
import { rankSearchRecords, buildUnifiedResult, type SearchRecord } from "@/avatar/unifiedSearch";
import { buildPeopleBoard, BOARD_PEOPLE } from "@/avatar/peopleBoard";
import { composeStartupLine } from "@/avatar/startupLine";
import { parseActionCommand } from "@/avatar/actionCommands";
import type { AnubisNotification } from "@/avatar/cameras/anubisInbox";
import type { SectionRequest } from "@/avatar/sectionRequests";

/**
 * PART G (owner orders 2026-12-07): the Batcomputer pull,
 * the People Board, the startup line, and the Mother Box
 * translation door in the command parser.
 */

const RECORDS: SearchRecord[] = [
  { room: "Core memory", title: "The Parrot runs Ollama locally", text: "Ollama answers on loopback only.", at: "2026-12-06T00:00:00Z" },
  { room: "Case Room", title: "Custody timeline", text: "The Ollama note is not here; a court date is.", at: "2026-12-05T00:00:00Z" },
  { room: "Notifications", title: "Violet asks about the invoice", text: "Invoice 018 is open.", at: "2026-12-07T00:00:00Z" },
];

describe("G-1 unified search", () => {
  it("ranks by matched terms, names every hit's room, and states unavailable rooms", () => {
    const hits = rankSearchRecords(RECORDS, "ollama");
    expect(hits.map((h) => h.room)).toEqual(["Core memory", "Case Room"]);
    const result = buildUnifiedResult(RECORDS, "invoice", ["Notifications"], ["Case Room"]);
    expect(result.hits[0]?.room).toBe("Notifications");
    expect(result.unavailableRooms).toEqual(["Case Room"]);
  });

  it("an empty or symbol-only query pulls nothing", () => {
    expect(rankSearchRecords(RECORDS, "!!")).toEqual([]);
  });
});

describe("G-2 people board", () => {
  const entry = (over: Partial<AnubisNotification>): AnubisNotification => ({
    id: "e1",
    at: Date.parse("2026-12-07T10:00:00Z"),
    kind: "request",
    title: "Violet asks for something to be added",
    text: "Please add the invoice.",
    sourceEventId: "r1",
    cameraId: "",
    cameraName: "",
    still: "",
    reasoning: "",
    read: false,
    ...over,
  });
  const request: SectionRequest = {
    id: "r1",
    at: Date.parse("2026-12-07T10:00:00Z"),
    from: "violet" as SectionRequest["from"],
    fromName: "Violet",
    text: "Please add the invoice.",
  };

  it("boards only his people, with status and last contact from the records", () => {
    const board = buildPeopleBoard({ entries: [entry({})], requests: [request], replies: [] });
    expect(new Set(board.map((p) => p.name))).toEqual(new Set(BOARD_PEOPLE.map((p) => p.name)));
    expect(board[0]?.name).toBe("Violet Hernandez");
    const violet = board.find((p) => p.name === "Violet Hernandez")!;
    expect(violet.unread).toBe(1);
    expect(violet.total).toBe(1);
    expect(violet.status).toContain("1 unread");
    expect(violet.lastContactAt).toBe("2026-12-07T10:00:00.000Z");
    const richard = board.find((p) => p.name === "Richard Davis")!;
    expect(richard.status).toBe("No contact on record");
  });

  it("a stranger's entry never reaches the board", () => {
    const board = buildPeopleBoard({
      entries: [entry({ id: "e9", title: "A stranger writes", sourceEventId: "rx" })],
      requests: [],
      replies: [],
    });
    expect(board.every((p) => p.total === 0)).toBe(true);
  });
});

describe("G-4 startup line", () => {
  it("is one fresh line: counts by category, brain, and no replayed conversation", () => {
    const line = composeStartupLine({
      unreadDeities: 0,
      unreadContracts: 1,
      unreadAgents: 2,
      brainOnDuty: "OpenRouter",
      sectorStatus: null,
    });
    expect(line).toContain("2 from your agents");
    expect(line).toContain("1 from contracts");
    expect(line).toContain("OpenRouter is on duty");
    expect(line.split(".").length).toBeLessThanOrEqual(3);
  });

  it("says so in a few words when nothing changed", () => {
    const line = composeStartupLine({
      unreadDeities: 0,
      unreadContracts: 0,
      unreadAgents: 0,
      brainOnDuty: "Ollama at home",
      sectorStatus: null,
    });
    expect(line).toContain("Nothing new since you were last here");
  });
});

describe("Mother Box translation + construct search in the command parser", () => {
  it("parses translate commands with and without a named language", () => {
    expect(parseActionCommand("translate good morning to spanish")).toEqual({
      kind: "translate",
      text: "good morning",
      language: "spanish",
    });
    expect(parseActionCommand("how do you say thank you in french")).toEqual({
      kind: "translate",
      text: "thank you",
      language: "french",
    });
  });

  it("parses the Batcomputer pull without stealing YouTube's road", () => {
    expect(parseActionCommand("search for the custody timeline")).toEqual({
      kind: "search-construct",
      query: "the custody timeline",
    });
    expect(parseActionCommand("search youtube for thriller")).toEqual({
      kind: "search-youtube",
      query: "thriller",
    });
  });
});
