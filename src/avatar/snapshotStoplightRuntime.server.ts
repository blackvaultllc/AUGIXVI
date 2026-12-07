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
 */
import { askVisionText } from "./cameraPresenceRuntime.server";
import { readGateAttemptPhoto } from "./loginGateStore.server";
import { getStoplightStore } from "./snapshotStoplightStore.server";
import {
  applyStoplightOutcome,
  parseStoplightAnswer,
  stoplightAccountKey,
  stoplightPrompt,
} from "./snapshotStoplight";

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
  try {
    const store = await getStoplightStore();
    if (!store) return;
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
    await store.update(
      (file) =>
        applyStoplightOutcome({
          file,
          account,
          at: Date.now(),
          snapshotId: input.snapshotId,
          outcome,
        }).file,
    );
  } catch {
    // The light never breaks the door: a failed grading is
    // simply an entry the log does not hold.
  }
}
