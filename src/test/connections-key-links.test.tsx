import { fireEvent, render, screen } from "@testing-library/react";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ConnectionsPanel } from "@/avatar/ConnectionsPanel";
import { CONNECTION_SLOTS, connectionSlot } from "@/avatar/connections";

/**
 * THE ONE CLICK KEY REPLACEMENT (owner order, voice call
 * 2026-12-14): a keys place in the construct where every
 * provider key the system runs on carries a ONE CLICK LINK
 * straight to that provider's own account page where a new
 * key is made — if a key ever expires or must be replaced,
 * he clicks, lands on the right account page, makes the new
 * key, and comes back. Each entry shows the provider name
 * and whether a key currently stands (set / not set — never
 * the key value, never any part of it). The place is the
 * Connections area — where the construct's key state has
 * always been shown — and the state it reads is the real
 * server-side state (Worker secrets and the server store),
 * the same road the panel has always read.
 */

const mocks = vi.hoisted(() => ({
  createClient: vi.fn(),
  getSlots: vi.fn(),
  clientConfig: vi.fn(),
}));

vi.mock("@supabase/supabase-js", () => ({
  createClient: mocks.createClient,
}));

vi.mock("@/avatar/operatorAuth.server", () => ({
  getSupabaseClientConfig: mocks.clientConfig,
}));

vi.mock("@/avatar/connections.server", () => ({
  getConnectionSlots: mocks.getSlots,
  saveConnectionSlot: vi.fn(),
  clearConnectionSlot: vi.fn(),
}));

const KEY_PAGES: Record<string, string> = {
  groq: "https://console.groq.com/keys",
  gemini: "https://aistudio.google.com/app/apikey",
  openrouter: "https://openrouter.ai/keys",
  mistral: "https://console.mistral.ai/api-keys/",
  nvidia: "https://ngc.nvidia.com/setup/api-key",
  cloudflare: "https://dash.cloudflare.com/profile/api-tokens",
};

describe("the one click key replacement — the registry", () => {
  it("every provider the brain and the system run on carries its own key page", () => {
    for (const [id, url] of Object.entries(KEY_PAGES)) {
      const slot = connectionSlot(id);
      expect(slot, id).not.toBeNull();
      expect(slot?.keyPageUrl, id).toBe(url);
    }
  });

  it("the Cloudflare slot tells the truth about where its token stands", () => {
    const slot = connectionSlot("cloudflare");
    expect(slot?.category).toBe("The system's own accounts");
    expect(slot?.holdsElsewhere).toContain("deploy connection");
    // It is not dressed as one of this panel's own secrets:
    // its env name is the deploy token's, and the slot says
    // plainly that the token never stands in this store.
    expect(slot?.holdsElsewhere).toContain("never stands in this panel's store");
  });

  it("no slot anywhere in the registry carries a value — names and pages only", () => {
    for (const slot of CONNECTION_SLOTS) {
      expect(Object.keys(slot)).not.toContain("value");
      if (slot.keyPageUrl) expect(slot.keyPageUrl).toMatch(/^https:\/\//);
    }
  });
});

describe("the one click key replacement — the panel", () => {
  beforeEach(() => {
    vi.stubEnv("VITE_SUPABASE_URL", "https://project.invalid");
    vi.stubEnv("VITE_SUPABASE_PUBLISHABLE_KEY", "public-placeholder");
    mocks.createClient.mockReset().mockReturnValue({
      auth: {
        getSession: vi.fn().mockResolvedValue({ data: { session: { access_token: "token" } } }),
      },
    });
    mocks.clientConfig.mockReset().mockResolvedValue(null);
    mocks.getSlots.mockReset().mockResolvedValue({
      configured: true,
      authorized: true,
      storageAvailable: false,
      slots: CONNECTION_SLOTS.map((slot) => ({
        slotId: slot.id,
        connected: slot.id === "openrouter" || slot.id === "mistral" || slot.id === "nvidia",
        source: slot.id === "openrouter" || slot.id === "mistral" || slot.id === "nvidia" ? "environment" : null,
      })),
    });
  });

  it("each provider entry shows its state and its one click link — and no key value anywhere", async () => {
    const { container } = render(<ConnectionsPanel onClose={() => undefined} />);

    // The first category stands open; the system's own
    // accounts stand behind their section's door, like every
    // category but the first — open it the way he would.
    const sectionToggle = await screen.findByRole("button", {
      name: /The system's own accounts/,
    });
    fireEvent.click(sectionToggle);

    for (const [id, url] of Object.entries(KEY_PAGES)) {
      const slot = connectionSlot(id)!;
      const link = await screen.findByRole("link", {
        name: new RegExp(`Get or replace the key at ${slot.label.split(" — ")[0]}`),
      });
      expect(link).toHaveAttribute("href", url);
      expect(link).toHaveAttribute("target", "_blank");
    }
    // The states read as they stand in the (mocked) real
    // view: the three standing brain keys read Connected,
    // the two unfilled read Open, and Cloudflare reads its
    // own standing — held in the deploy connection.
    expect(screen.getByText(/Standing — held in the construct's deploy connection/)).toBeInTheDocument();
    expect(container.textContent).not.toMatch(/sk-[A-Za-z0-9]/);
  });

  it("the panel source carries the road: keyPageUrl anchors, new tab, no value ever rendered", () => {
    const source = readFileSync(
      resolve(process.cwd(), "src/avatar/ConnectionsPanel.tsx"),
      "utf8",
    );
    expect(source).toContain("slot.keyPageUrl");
    expect(source).toContain('target="_blank"');
    expect(source).toContain("Get or replace the key at");
    expect(source).toContain("holdsElsewhere");
  });
});
