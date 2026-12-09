/**
 * STOPLIGHT RUNTIME — the grading itself, node-only.
 *
 * Queued from the gate's attempt door (loginGate.server.ts)
 * the moment a non-operator account's sign-in snapshot is
 * recorded, and run OFF the sign-in's road: the attempt is
 * already recorded and the door already answered before any
 * of this starts, and nothing here can reach back and block
 * or delay an entry — the light informs the human, it never
 * gates the person (snapshotStoplight.ts carries the law).
 *
 * The look itself rides the house's existing vision path:
 * askVisionText (the camera-presence road) puts the new
 * picture and the account's reference pictures in front of
 * the local vision model (llava:7b) and takes its judgment
 * in words. No embeddings, no templates, no biometric
 * anything. When the model cannot answer — or its answer
 * cannot be read strictly — the outcome is null and the
 * pure law records UNGRADED with the honest reason. A grade
 * is never faked.
 *
 * THE OWNER'S WEIGHING (owner order 2026-12-09) rides this
 * same machinery through gradeSnapshotOutcome: the owner's
 * own sign-in snapshot, graded against his own pictures under
 * a server-side account key, with the entry handed back so
 * the breach challenge can act on a red grade. The road is
 * different (an authenticated weighing, after his entry —
 * ownerChallengeRuntime.server.ts), the look is the same.
 */
import { askVisionText } from "./cameraPresenceRuntime.server";
import { readGateAttemptPhoto } from "./loginGateStore.server";
import { getStoplightStore } from "./snapshotStoplightStore.server";
import {
  applyStoplightOutcome,
  parseStoplightAnswer,
  stoplightAccountKey,
  stoplightPrompt,
  type StoplightLogEntry,
} from "./snapshotStoplight";

/**
 * Grade one recorded snapshot against its account's
 * reference set, write the security-log entry, and hand the
 * entry back (null when no entry could be written — no store
 * on this surface, or the write failed). Never throws: any
 * failure along the road lands as an UNGRADED entry when the
 * store can take it, and as null when it cannot — the sign-in
 * it rode in on is already concluded either way.
 */
export async function gradeSnapshotOutcome(input: {
  account: string;
  snapshotId: string;
  snapshotBytes: Uint8Array;
}): Promise<StoplightLogEntry | null> {
  try {
    const store = await getStoplightStore();
    if (!store) return null;
    const account = stoplightAccountKey(input.account);
    const current = await store.read();
    const record = current.accounts.find((a) => a.account === account);
    const references = record?.references ?? [];
    let outcome: { grade: "green" | "yellow" | "red"; reason: string } | null = null;
    if (references.length > 0) {
      const images: string[] = [Buffer.from(input.snapshotBytes).toString("base64")];
      let allRead = true;
      for (const ref of references) {
        const bytes = await readGateAttemptPhoto(ref.snapshotId);
        if (!bytes) {
          allRead = false;
          break;
        }
        images.push(Buffer.from(bytes).toString("base64"));
      }
      if (allRead) {
        const answer = await askVisionText(images, stoplightPrompt(references.length));
        outcome = parseStoplightAnswer(answer);
      }
    }
    let entry: StoplightLogEntry | null = null;
    await store.update((file) => {
      const applied = applyStoplightOutcome({
        file,
        account,
        at: Date.now(),
        snapshotId: input.snapshotId,
        outcome,
      });
      entry = applied.entry;
      return applied.file;
    });
    return entry;
  } catch {
    // The light never breaks the door: a failed grading is
    // simply an entry the log does not hold.
    return null;
  }
}

/**
 * Grade one recorded snapshot against its account's
 * reference set and write the security-log entry. Never
 * throws: any failure along the road lands as an UNGRADED
 * entry when the store can take it, and as silence when it
 * cannot — the sign-in it rode in on is already concluded
 * either way.
 */
export async function gradeSnapshotForAccount(input: {
  account: string;
  snapshotId: string;
  snapshotBytes: Uint8Array;
}): Promise<void> {
  await gradeSnapshotOutcome(input);
}
