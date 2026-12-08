/**
 * Server half of /api/transcribe.
 *
 * The browser records the operator's voice and POSTs the clip to the
 * app's own origin. This forwarder hands the bytes to Augie's local
 * speech-to-text service — faster-whisper running on this same machine
 * (systemd unit augie-stt.service, 127.0.0.1:8765) — and returns the
 * words as JSON. The browser never talks to the STT service directly,
 * and nothing leaves the machine: the ear works with the internet down.
 *
 * Every failure is an honest, plain-words error with a distinct status:
 * 400 no audio · 413 too large · 503 the STT service is not running ·
 * 502 the STT service answered with an error. Failures also carry a
 * machine-readable `code`, because one of them is not a failure of
 * this machine at all:
 *
 * THE ABSENT SERVICE (owner voice defect, 2026-12-08 — he spoke to
 * Osiris on his phone and nothing answered): on the public Worker
 * there IS no local speech service and there never can be — the
 * faster-whisper service lives on the home core. The old code still
 * fetched 127.0.0.1:8765 from inside Cloudflare, hit whatever answers
 * on Cloudflare's own loopback, and reported a misleading 502 ("the
 * local speech service returned an error") for every phrase he
 * spoke. Now: with no explicit AUGIE_STT_URL configured AND the
 * request running in a Cloudflare runtime, the route answers 503
 * with code "stt-absent" and words that say what is true — the home
 * speech service does not live on this surface. The client ear reads
 * the code and hands him to this device's own ears instead of
 * repeating a failure that can never succeed here. On the home core
 * (Node runtime) nothing changes: the real local service is called,
 * and its failures keep their own codes ("stt-down" when it cannot
 * be reached, "stt-error" when it answers badly).
 */

export const STT_SERVICE_URL_DEFAULT = "http://127.0.0.1:8765/transcribe";
const MAX_AUDIO_BYTES = 25 * 1024 * 1024;
const STT_TIMEOUT_MS = 120_000;

type FetchFn = (input: string, init: RequestInit) => Promise<Response>;

function defaultEnv(): Record<string, string | undefined> {
  const proc = (
    globalThis as { process?: { env?: Record<string, string | undefined> } }
  ).process;
  return proc?.env ?? {};
}

/** Where the local STT service listens; AUGIE_STT_URL overrides for dev. */
export function sttServiceUrl(
  env: Record<string, string | undefined> = defaultEnv(),
): string {
  return env["AUGIE_STT_URL"]?.trim() || STT_SERVICE_URL_DEFAULT;
}

/**
 * Is this request being served by a Cloudflare runtime (the public
 * Worker)? Detected the same way the core bridge detects it — the
 * TanStack server request carries the runtime on it. Any doubt
 * answers false: the home core's road is the default, and only a
 * positively-identified Worker takes the absent branch.
 */
export function requestRunsOnCloudflare(request: Request): boolean {
  try {
    const runtime = (
      request as Request & { runtime?: { cloudflare?: unknown } }
    ).runtime;
    return Boolean(runtime?.cloudflare);
  } catch {
    return false;
  }
}

export interface TranscribeRuntime {
  /** True when the request runs in a Cloudflare Worker. */
  cloudflare: boolean;
}

export async function forwardTranscription(
  request: Request,
  fetchFn: FetchFn = fetch,
  runtime?: TranscribeRuntime,
): Promise<Response> {
  const audio = await request.arrayBuffer();
  if (audio.byteLength === 0) {
    return Response.json({ error: "No audio was received." }, { status: 400 });
  }
  if (audio.byteLength > MAX_AUDIO_BYTES) {
    return Response.json(
      { error: "That recording is too large to transcribe." },
      { status: 413 },
    );
  }

  const env = defaultEnv();
  const explicitlyConfigured = Boolean(env["AUGIE_STT_URL"]?.trim());
  const onCloudflare = runtime?.cloudflare ?? requestRunsOnCloudflare(request);
  if (!explicitlyConfigured && onCloudflare) {
    // No local service exists on this surface and no override points
    // anywhere else — say so in words, with the code the ear reads.
    // Fetching this host's loopback would only manufacture a lie.
    return Response.json(
      {
        error:
          "The home speech service does not live on this surface — it runs on the home core, and this copy of Augie cannot reach it from here.",
        code: "stt-absent",
      },
      { status: 503 },
    );
  }

  let sttResponse: Response;
  try {
    sttResponse = await fetchFn(sttServiceUrl(env), {
      method: "POST",
      headers: {
        "Content-Type": request.headers.get("content-type") ?? "audio/webm",
      },
      body: audio,
      signal: AbortSignal.timeout(STT_TIMEOUT_MS),
    });
  } catch {
    return Response.json(
      {
        error:
          "Local speech service is not running. Start the augie-stt service on this machine, then click the mic again.",
        code: "stt-down",
      },
      { status: 503 },
    );
  }

  let payload: { text?: string; error?: string } = {};
  try {
    payload = (await sttResponse.json()) as { text?: string; error?: string };
  } catch {
    /* an unreadable body falls through to the status-based message */
  }
  if (!sttResponse.ok) {
    return Response.json(
      { error: payload.error || "The local speech service returned an error.", code: "stt-error" },
      { status: 502 },
    );
  }
  return Response.json({ text: (payload.text ?? "").trim() });
}
