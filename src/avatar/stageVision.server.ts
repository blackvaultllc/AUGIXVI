/**
 * HER EYES — THE SERVER DOOR (owner order 2026-12-08: "make
 * sure when she looks at the camera she can see me").
 *
 * One frame from the operator's stage camera (stageCamera.ts)
 * comes through this door and is put in front of the house's
 * one vision path — askVisionText, the camera-presence road,
 * which stands the frame before the local vision model
 * (llava:7b, visionModel.ts) on the home core. The description
 * that comes back is all that returns: the frame itself is
 * never written, stored, or archived anywhere on this road —
 * it lives in this call and dies with it.
 *
 * OPERATOR-ONLY, like every door that touches a camera in
 * this house: the operator session is re-verified on every
 * call, and a frame from anyone else is refused unseen.
 *
 * THE HONEST LIMIT, stated on the result: the vision model
 * lives on the home core. On a surface whose server cannot
 * reach it (the hosted Worker, until the bridge home stands),
 * the door answers `available: false` and her line on the
 * stage says exactly that — her eyes are open, the model is
 * out of reach from here — never a description invented to
 * fill the silence.
 */
import { createServerFn } from "@tanstack/react-start";
import { verifySupabaseOperatorSession } from "./operatorAuth.server";
import { askVisionText } from "./cameraPresenceRuntime.server";

/** The prompt her eyes answer under — the house's vision law
 *  (vision.ts): only the visible scene, people as people,
 *  never a name or an identification. */
export const STAGE_VISION_PROMPT =
  "Describe only the visible scene in one or two brief sentences. Refer to people only as people; never name or identify anyone, infer private traits, or guess beyond visible evidence. If something is unclear, say so plainly. Do not add greetings.";

/** A 640px JPEG frame rides at well under this; the bound
 *  keeps the door from ever becoming a file upload. */
const MAX_FRAME_BASE64 = 400_000;

export interface StageFrameView {
  authorized: boolean;
  /** The vision path answered from where this server stands. */
  available: boolean;
  /** Her description of the frame, or null when none stands. */
  description: string | null;
}

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null;
}

function cleanAccessToken(v: unknown): string {
  return typeof v === "string" && v.length > 0 && v.length <= 16_384 ? v : "";
}

function cleanFrame(v: unknown): string {
  if (typeof v !== "string") return "";
  if (v.length === 0 || v.length > MAX_FRAME_BASE64) return "";
  // Base64 bodies only — a data: prefix or any other dressing
  // is refused, so what reaches the model is one JPEG frame.
  if (!/^[A-Za-z0-9+/=]+$/.test(v)) return "";
  return v;
}

export const describeStageFrame = createServerFn({ method: "POST" })
  .validator((input: unknown): { accessToken: string; image: string } => {
    if (!isRecord(input)) throw new Error("Invalid stage frame request.");
    const accessToken = cleanAccessToken(input["accessToken"]);
    const image = cleanFrame(input["image"]);
    if (!accessToken || !image) throw new Error("Invalid stage frame request.");
    return { accessToken, image };
  })
  .handler(async ({ data }): Promise<StageFrameView> => {
    const verification = await verifySupabaseOperatorSession({ data: { accessToken: data.accessToken } });
    if (!verification.authorized) {
      return { authorized: false, available: false, description: null };
    }
    const answer = await askVisionText([data.image], STAGE_VISION_PROMPT);
    if (!answer) {
      return { authorized: true, available: false, description: null };
    }
    const sentences = answer.match(/[^.!?]+[.!?]+|[^.!?]+$/g) ?? [answer];
    const description = sentences.slice(0, 2).join("").trim().slice(0, 500);
    return { authorized: true, available: true, description: description || null };
  });
