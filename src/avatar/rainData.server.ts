/**
 * REAL DATA IN THE RAIN — the server door (owner order
 * 2026-12-08). The inside rain asks ONE question — "what of
 * MINE stands on the record?" — and this door is the only
 * road the answer travels. The model (how records become
 * rain tokens) is rainData.ts; this file only gathers, and
 * it gathers PER DOOR:
 *
 *   · THE OPERATOR'S DOOR (his Supabase session, re-verified
 *     against the operator registry on every call, the same
 *     check as the inbox): HIS records — his inbox entries,
 *     the announcements he posted, the core events log.
 *   · VIOLET'S DOOR (her own side session token, checked
 *     against her store): HER records — the announcements
 *     that stand for her, her finance records. Never his
 *     inbox, never the core events.
 *
 * No door ever returns another account's records, and an
 * unverified caller gets an honest signed-out answer and
 * no tokens at all — their rain stands as the standing rain.
 * What crosses the wire is token TEXT only (a record's own
 * words, sanitized to the rain's alphabet server-side) —
 * never an id, never a session secret, never a full record.
 *
 * Where a store lives on the core machine and this surface
 * has none (the hosted Worker), the door answers signed-in
 * with no tokens — the same honest shape as the inbox's own
 * unavailable state. The rain there stands whole until the
 * surface stands on the core.
 */
import { createServerFn } from "@tanstack/react-start";
import { verifySupabaseOperatorSession } from "./operatorAuth.server";
import { getNotificationsStore } from "./notificationsStore.server";
import { reconcileNotifications } from "./notificationsRuntime.server";
import { getAnnouncementsStore } from "./announcementsStore.server";
import { announcementsForReader } from "./announcements";
import { readAugieEvents } from "./eventsLog.server";
import { getVioletStore, violetSessionValid } from "./violet/violetStore.server";
import { rainTokensFromTexts } from "./rainData";

export interface RainDataView {
  signedIn: boolean;
  /** The caller's OWN records as rain tokens — most recent first, capped. */
  tokens: string[];
}

const SIGNED_OUT: RainDataView = { signedIn: false, tokens: [] };

export type RainDataInput = { accessToken?: string; sideToken?: string };

function cleanAccessToken(v: unknown): string {
  return typeof v === "string" && v.length > 0 && v.length <= 16_384 ? v : "";
}

function cleanSideToken(v: unknown): string {
  return typeof v === "string" && v.length > 0 && v.length <= 128 ? v : "";
}

/** The operator's own record texts, most recent first. Real records only. */
async function operatorRecordTexts(): Promise<string[]> {
  const texts: string[] = [];
  // His inbox — reconciled first, like the inbox's own reads,
  // so the rain is never staler than his last look.
  await reconcileNotifications().catch(() => undefined);
  const inboxStore = await getNotificationsStore().catch(() => null);
  if (inboxStore) {
    const file = await inboxStore.read().catch(() => null);
    if (file) {
      const entries = [...file.entries].sort((a, b) => b.at - a.at);
      for (const entry of entries) texts.push(entry.title);
    }
  }
  // The announcements he posted — his own words on the record.
  const announcementsStore = await getAnnouncementsStore().catch(() => null);
  if (announcementsStore) {
    const file = await announcementsStore.read().catch(() => null);
    if (file) {
      const posted = [...file.announcements].sort((a, b) => b.at - a.at);
      for (const announcement of posted) texts.push(announcement.text);
    }
  }
  // The core events log — the construct's own activity on his account.
  const events = await readAugieEvents(60).catch(() => []);
  for (const event of [...events].reverse()) texts.push(event.summary);
  return texts;
}

/** Violet's own record texts, most recent first. Hers only — by construction. */
async function violetRecordTexts(): Promise<string[]> {
  const texts: string[] = [];
  const announcementsStore = await getAnnouncementsStore().catch(() => null);
  if (announcementsStore) {
    const file = await announcementsStore.read().catch(() => null);
    if (file) {
      for (const announcement of announcementsForReader(file, "violet")) {
        texts.push(announcement.text);
      }
    }
  }
  const violetStore = await getVioletStore().catch(() => null);
  if (violetStore) {
    const file = await violetStore.read().catch(() => null);
    if (file) {
      const records = [...file.financeRecords].sort((a, b) => (a.date < b.date ? 1 : -1));
      for (const record of records) texts.push(`${record.label} ${record.status}`);
      for (const mail of [...file.outbox].reverse()) texts.push(mail.subject);
    }
  }
  return texts;
}

export const getRainData = createServerFn({ method: "POST" })
  .validator((input: unknown): RainDataInput => {
    if (typeof input !== "object" || input === null) {
      throw new Error("Invalid rain data request.");
    }
    const record = input as Record<string, unknown>;
    const accessToken = cleanAccessToken(record["accessToken"]);
    const sideToken = cleanSideToken(record["sideToken"]);
    if (!accessToken && !sideToken) throw new Error("Invalid rain data request.");
    return {
      ...(accessToken ? { accessToken } : {}),
      ...(sideToken ? { sideToken } : {}),
    };
  })
  .handler(async ({ data }): Promise<RainDataView> => {
    try {
      if (data.accessToken) {
        const verification = await verifySupabaseOperatorSession({
          data: { accessToken: data.accessToken },
        });
        if (!verification.authorized) return SIGNED_OUT;
        return { signedIn: true, tokens: rainTokensFromTexts(await operatorRecordTexts()) };
      }
      if (data.sideToken) {
        if (!(await violetSessionValid(data.sideToken))) return SIGNED_OUT;
        return { signedIn: true, tokens: rainTokensFromTexts(await violetRecordTexts()) };
      }
      return SIGNED_OUT;
    } catch {
      // A door that cannot answer leaves the standing rain standing.
      return SIGNED_OUT;
    }
  });
