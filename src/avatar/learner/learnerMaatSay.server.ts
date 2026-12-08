/**
 * MA'AT'S YOUNG VOICE — the learner-scoped say doorway for the
 * figure at the head of Khadija's home (owner order, voice call
 * 2026-12-08: her figure's voice changes to a girl kid voice she
 * can attune to).
 *
 * This is NOT the Flower's doorway (learnerSay.server.ts): the
 * Flower keeps the installed voice the Captain confirmed for her,
 * untouched. This doorway speaks ONLY Ma'at's seat lines on her
 * daughter's side, in the young voice: the brightest young-reading
 * woman's Piper voice installed on the core (en_US-amy-medium),
 * raised ×1.25 in pitch on the rendered audio. It is a
 * synthesized voice raised to sound young — never a recording of
 * a child, and the fact line on every answer says so.
 *
 * Where that voice's model is not installed on the answering
 * host — the public Worker has no Piper at all — the doorway
 * answers 503 with the reason, and her page falls back to the
 * device's own speech at the young settings in learnerMaatVoice.
 * It never silently substitutes a man's or an adult's voice and
 * calls it hers.
 */
import { piperVoiceModelPath, synthesizeWithPiper } from "../piper.server";
import { raiseWavPitch } from "../wavPitch";
import {
  LEARNER_MAAT_PIPER_MODEL,
  LEARNER_MAAT_PITCH_RAISE,
  LEARNER_MAAT_VOICE_FACT,
} from "./learnerMaatVoice";

export async function handleLearnerMaatSayRequest(request: Request): Promise<Response> {
  let text = "";
  try {
    const body = (await request.json()) as { text?: unknown };
    text = typeof body.text === "string" ? body.text : "";
  } catch {
    return Response.json({ error: "Expected a JSON body with a text field." }, { status: 400 });
  }
  if (!text.trim()) {
    return Response.json({ error: "Nothing to say — the text was empty." }, { status: 400 });
  }
  const result = await synthesizeWithPiper(text, process.env, {
    modelPath: piperVoiceModelPath(LEARNER_MAAT_PIPER_MODEL),
    pitchFactor: 1,
  });
  if (!result.ok) {
    return Response.json({ error: result.reason }, { status: 503 });
  }
  const wav = raiseWavPitch(result.wav, LEARNER_MAAT_PITCH_RAISE);
  return new Response(new Uint8Array(wav), {
    status: 200,
    headers: {
      "Content-Type": "audio/wav",
      "Cache-Control": "no-store",
      "X-Augie-Voice": "learner-maat/amy-medium-raised",
      "X-Augie-Voice-Fact": LEARNER_MAAT_VOICE_FACT,
    },
  });
}
