/**
 * THE REBUILT INBOX PANEL (owner order 2026-12-07): three
 * sender tabs with bold readable rows, a thread on the tap,
 * and a reply composer that sends in place. The server doors
 * are mocked with the house's own shapes — no fake data is
 * seeded anywhere in the product; these records exist only
 * inside this test to prove the room works.
 */
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { AnubisNotification } from "../avatar/cameras/anubisInbox";

const postReply = vi.fn(async () => ({
  authorized: true,
  ok: true,
  note: "Posted to Violet's announcements (Finance), and recorded in this thread on the core.",
  reply: null,
}));
const markRead = vi.fn(async () => ({ authorized: true, ok: true, note: "Marked read." }));

const entries: AnubisNotification[] = [
  {
    id: "ntf-sys",
    at: 1_700_000_100_000,
    kind: "system",
    title: "Core update applied",
    text: "The core applied its nightly update and restarted clean.",
    sourceEventId: "evt-sys",
    cameraId: "",
    cameraName: "",
    still: "",
    reasoning: "",
    read: true,
  },
  {
    id: "ntf-req",
    at: 1_700_000_200_000,
    kind: "request",
    title: "Violet asks for something to be added",
    text: "Violet Hernandez — from her side of the system: “MESSAGE — the finance page needs a second chart.”",
    sourceEventId: "req-1",
    cameraId: "",
    cameraName: "",
    still: "",
    reasoning: "",
    read: false,
  },
  {
    id: "ntf-richard",
    at: 1_700_000_300_000,
    kind: "system",
    title: "Richard Davis — a message from his shared page",
    text: "Richard Davis: the drone page looks right; one question on the timeline.",
    sourceEventId: "evt-richard",
    cameraId: "",
    cameraName: "",
    still: "",
    reasoning: "",
    read: false,
  },
];

vi.mock("@supabase/supabase-js", () => ({
  createClient: () => ({
    auth: {
      getSession: async () => ({ data: { session: { access_token: "tok" } } }),
    },
  }),
}));
vi.mock("../avatar/operatorAuth.server", () => ({
  getSupabaseClientConfig: async () => ({ url: "http://core", publishableKey: "key" }),
}));
vi.mock("../avatar/sectorWatch.server", () => ({
  getSectorStill: async () => ({ dataUrl: null, note: "none" }),
}));
vi.mock("../avatar/notifications.server", () => ({
  getNotifications: async () => ({
    authorized: true,
    storageAvailable: true,
    entries,
    unread: 2,
  }),
  getPropertyFeed: async () => ({ authorized: true, storageAvailable: true, entries: [] }),
  getInboxRequests: async () => ({
    authorized: true,
    storageAvailable: true,
    requests: [
      {
        id: "req-1",
        at: 1_700_000_200_000,
        from: "violet",
        fromName: "Violet Hernandez",
        text: "MESSAGE — the finance page needs a second chart.",
      },
    ],
  }),
  getNotificationReplies: async () => ({
    authorized: true,
    storageAvailable: true,
    replies: [
      {
        id: "reply-1",
        at: 1_700_000_400_000,
        entryId: "ntf-req",
        toName: "Violet Hernandez",
        text: "I will add the chart this week.",
        attachment: null,
        delivery: "Posted to Violet's announcements (Finance), and recorded in this thread on the core.",
      },
    ],
  }),
  markNotificationRead: (...args: unknown[]) => markRead(...(args as [])),
  markAllNotificationsRead: async () => ({ authorized: true, ok: true, note: "All read." }),
  exportPropertyFeed: async () => ({
    authorized: true,
    ok: false,
    fileName: "",
    content: "",
    note: "none",
  }),
  postNotificationReply: (...args: unknown[]) => postReply(...(args as [])),
  getReplyAttachment: async () => ({
    authorized: true,
    ok: false,
    fileName: "",
    mime: "",
    dataBase64: "",
    note: "none",
  }),
}));

import { NotificationsPanel } from "../avatar/NotificationsWindow";

beforeEach(() => {
  postReply.mockClear();
  markRead.mockClear();
});
afterEach(() => cleanup());

describe("the rebuilt inbox panel", () => {
  it("stands three tabs with counts, and the Deities rows are bold sender rows", async () => {
    render(<NotificationsPanel />);
    const deities = await screen.findByRole("tab", { name: /Deities/ });
    expect(deities.textContent).toContain("Deities · 1");
    expect(screen.getByRole("tab", { name: /Contracts/ }).textContent).toContain("Contracts · 1");
    expect(screen.getByRole("tab", { name: /Agents/ }).textContent).toContain("Agents · 1");
    expect(screen.getByText("Core update applied")).toBeTruthy();
    expect(screen.queryByText("Violet asks for something to be added")).toBeNull();
  });

  it("the Agents tab carries Violet's row, sender first", async () => {
    render(<NotificationsPanel />);
    fireEvent.click(await screen.findByRole("tab", { name: /Agents/ }));
    const row = screen.getByRole("button", { name: /Violet Hernandez/ });
    expect(row.className).toContain("inbox-row--unread");
    expect(row.textContent).toContain("Agent 011 — Finance");
  });

  it("the Contracts tab carries Richard's row", async () => {
    render(<NotificationsPanel />);
    fireEvent.click(await screen.findByRole("tab", { name: /Contracts/ }));
    expect(screen.getByText("Richard Davis — a message from his shared page")).toBeTruthy();
    expect(screen.getByText(/Contract — hover drone project/)).toBeTruthy();
  });

  it("a tap opens the thread — the whole message, his earlier reply, and the composer", async () => {
    render(<NotificationsPanel />);
    fireEvent.click(await screen.findByRole("tab", { name: /Agents/ }));
    fireEvent.click(screen.getByRole("button", { name: /Violet Hernandez/ }));
    expect(await screen.findByText("Your replies")).toBeTruthy();
    expect(screen.getByText("I will add the chart this week.")).toBeTruthy();
    expect(
      screen.getByText(/Posted to Violet's announcements \(Finance\)/),
    ).toBeTruthy();
    expect(screen.getByLabelText("Attach a picture, an audio clip, or a video")).toBeTruthy();
    expect(markRead).toHaveBeenCalled();
  });

  it("the composer sends in place under his authority — entry id, words, no attachment", async () => {
    render(<NotificationsPanel />);
    fireEvent.click(await screen.findByRole("tab", { name: /Agents/ }));
    fireEvent.click(screen.getByRole("button", { name: /Violet Hernandez/ }));
    const box = await screen.findByLabelText(/Reply to Violet Hernandez/);
    fireEvent.change(box, { target: { value: "Consider it done." } });
    fireEvent.click(screen.getByRole("button", { name: "Send reply" }));
    await waitFor(() => expect(postReply).toHaveBeenCalledTimes(1));
    const arg = (postReply.mock.calls[0] as unknown as [{ data: Record<string, unknown> }])[0];
    expect(arg.data["entryId"]).toBe("ntf-req");
    expect(arg.data["text"]).toBe("Consider it done.");
    expect(arg.data["attachment"]).toBeNull();
    // The status line states where the reply went (the older
    // reply's own delivery line says the same words — the
    // status note is the new one).
    const status = await screen.findByText(/Posted to Violet's announcements \(Finance\)/, {
      selector: "p[role='status']",
    });
    expect(status).toBeTruthy();
  });
});
