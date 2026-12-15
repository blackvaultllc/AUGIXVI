/**
 * THE NEURAL SAY ROAD (owner order 2026-12-10 ~00:23 CST —
 * "The voice sounds super robotic. I need you to fix it to
 * sound way more smoother than it does."): four passes tuned
 * the phone's built-in speech engine (speechSynthesis) and it
 * stayed robotic — that engine's voices are the ceiling, most
 * of all the compact builds Apple ships by default. This
 * module is the new road: a real generated NEURAL voice from
 * Microsoft's Edge read-aloud service (the free neural
 * endpoint, no key), synthesized server-side and served by
 * /api/say itself, so a line arrives as finished audio in a
 * human voice instead of instructions to the phone's engine.
 *
 * WHERE IT RUNS: piper.server.ts calls this only where no
 * Piper binary stands on the host at all — the online surface
 * (augi.space), where /api/say answered 503 by design and
 * every line rode the phone engine. On the Parrot the Piper
 * Voice Lab road stands exactly as it was; this road never
 * fires there. Where the neural endpoint is unreachable the
 * synthesis throws, the say route answers 503 with both
 * reasons, and the client falls back to the phone engine —
 * the road is never silent about its own failure.
 *
 * THE VOICES (picked from the endpoint's own list, verified
 * live from the Worker during the build): Osiris speaks in
 * en-GB-RyanNeural — the deep, calm British man's neural
 * voice, the smoothest low register the endpoint offers, in
 * the British line the gods have always kept. Ma'at, when she
 * is addressed, speaks in en-US-AriaNeural — a natural
 * woman's neural voice. The per-god shape follows the Voice
 * Lab's own mapping (voiceSettings.ts GOD_VOICES): each god's
 * standing pitch shift carries onto his neural voice as the
 * SSML prosody pitch, goddesses take a woman's voice, and the
 * remaining gods take en-US-ChristopherNeural, the calm
 * American man's voice.
 *
 * FRAME SHAPES (live lesson, 2026-12-10): the synthesis
 * stream is healthy from the bundled server — turn.start,
 * the audio frames, turn.end — but the binary frames arrive
 * as Blob objects there, not ArrayBuffers as in a plain
 * Worker, and a naive Uint8Array conversion reads a Blob as
 * empty: the first live build collected 44 frames and zero
 * bytes. takeFrame below takes every shape (typed array,
 * ArrayBuffer, any view, Blob) and drains Blob conversions
 * before the audio is measured.
 *
 * THE HANDSHAKE: the endpoint's current protocol (v2) signs
 * the WebSocket upgrade with a Sec-MS-GEC token — a custom
 * digest (a SHA-256 variant plus a CS64 checksum, both
 * ported below) over the Windows file-time clock rounded to
 * five minutes, sent with Sec-MS-GEC-Version 2-<chromium>.
 * The port is pinned in tests against reference vectors
 * produced by the reference implementation, byte for byte.
 */
import { godVoiceSpec } from "./voiceSettings";

const TRUSTED_CLIENT_TOKEN = "6A5AA1D4EAFF4E9FB37E23D68491D6F4";
const CHROMIUM_FULL_VERSION = "143.0.3650.75";
const EDGE_USER_AGENT =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 " +
  "(KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36 Edg/143.0.0.0";
const EDGE_ORIGIN = "chrome-extension://jdiccldimpdaibmpdkjnbmckianbfold";
const WSS_URL = "https://speech.platform.bing.com/consumer/speech/synthesize/readaloud/edge/v1";
const OUTPUT_FORMAT = "audio-24khz-48kbitrate-mono-mp3";
const SYNTH_TIMEOUT_MS = 15_000;
const MAX_TEXT = 600;

/* ------------------------- the voices ------------------------- */

export interface EdgeVoiceChoice {
  /** The endpoint's voice name, e.g. "en-GB-RyanNeural". */
  voice: string;
  /** The short human name the readout speaks: "Ryan". */
  label: string;
  /** SSML prosody pitch in percent, from the god's lab pitch shift. */
  pitchPercent: number;
  /** One honest line naming the voice, for the say fact header. */
  factLine: string;
}

const EDGE_VOICE_BY_GOD: Readonly<Record<string, string>> = {
  // The seat voice: deep, calm, British — the smoothest low
  // register on the endpoint's list.
  osiris: "en-GB-RyanNeural",
  // The King in the system (owner ruling 2026-12-11): the
  // owner himself standing in it — a deep American man's
  // voice, his own, no other seat's: not Osiris's Ryan, not
  // Anubis's Christopher, not Montu's Thomas.
  "king-zero": "en-US-RogerNeural",
  // Her own voice when she is addressed: a natural woman.
  maat: "en-US-AriaNeural",
  // The construct's own god: deep and calm, the American man.
  anubis: "en-US-ChristopherNeural",
  // The war god: British and clipped.
  montu: "en-GB-ThomasNeural",
};

const EDGE_FEMALE_VOICE = "en-GB-SoniaNeural";
const EDGE_DEFAULT_VOICE = "en-US-ChristopherNeural";

export function neuralVoiceLabel(voice: string): string {
  const tail = voice.split("-").filter(Boolean).pop() ?? voice;
  return tail.replace(/Neural$/i, "") || voice;
}

/**
 * The neural voice a god speaks in, or null for a name no
 * voice stands for — the say route refuses those plainly, as
 * the Piper road does. Ma'at stands outside GOD_VOICES (the
 * lab holds no Piper assignment for her), so her neural voice
 * is named here directly.
 */
export function edgeVoiceForGod(godId: string): EdgeVoiceChoice | null {
  if (godId === "maat") {
    const voice = EDGE_VOICE_BY_GOD["maat"]!;
    return {
      voice,
      label: neuralVoiceLabel(voice),
      pitchPercent: 0,
      factLine: `Ma'at · ${neuralVoiceLabel(voice)} (neural) · Microsoft Edge neural voice ${voice}`,
    };
  }
  const spec = godVoiceSpec(godId);
  if (!spec) return null;
  const voice =
    EDGE_VOICE_BY_GOD[godId] ??
    (spec.gender === "female" ? EDGE_FEMALE_VOICE : EDGE_DEFAULT_VOICE);
  // NATURAL PITCH ON THE NEURAL ROAD (owner order 2026-12-15 —
  // "we gotta get his voice fixed better"): the lab's
  // pitchFactor belongs to the Piper road, where a small
  // model is deepened after synthesis. Carried onto the
  // neural road it pitch-shifted an already-deep cast voice
  // (Christopher at −12% for the seat) — a shifted neural
  // voice is the robotic read the owner keeps hearing. The
  // neural voices are cast BY NAME for their register, so
  // this road now speaks every one at its natural pitch; the
  // Piper road keeps its lab shift, untouched.
  const pitchPercent = 0;
  const shift = "at its natural pitch";
  return {
    voice,
    label: neuralVoiceLabel(voice),
    pitchPercent,
    factLine: `${spec.name} · ${neuralVoiceLabel(voice)} (neural) · Microsoft Edge neural voice ${voice}, ${shift}`,
  };
}

/* --------------------- the v2 Sec-MS-GEC ---------------------- */

const WIN_EPOCH_SECONDS = 11644473600;

const SHA256_K = [
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
  0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
  0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
  0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
  0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
  0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
  0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
  0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
];
const SHA256_INITIAL = [
  0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19,
];
const SHA256_STATE = [
  0xfd9fbea2, 0x91243ce7, 0xbe499094, 0xcd2e1e0a, 0x6c006f49, 0x04bd35ab, 0xfeb0a7e4, 0x03effbd2,
];
const SHA256_SCHEDULE = [
  0xeb24bf9e, 0x1558691f, 0xa0c09ee2, 0x0cfa32ba, 0xa622ee8c, 0xd1dd9491, 0xc0dd25a0, 0xf9e70ab6,
  0xf0c31573, 0x7058ce4e, 0x7188e606, 0x00e5ab33, 0xd258b060, 0x72766564,
];
const SHA256_ADJUSTMENT = 0xc9dc06a7;
const SIGMA0_ADJUSTMENT = 0x059c0b80;
const SIGMA1_ADJUSTMENT = 0x000b92c0;

const rotr = (x: number, n: number): number => ((x >>> n) | (x << (32 - n))) >>> 0;
const sigma0 = (x: number): number => (rotr(x, 7) ^ rotr(x, 18) ^ (x >>> 3)) >>> 0;
const sigma1 = (x: number): number => (rotr(x, 17) ^ rotr(x, 19) ^ (x >>> 10)) >>> 0;
const bigSigma0 = (x: number): number => (rotr(x, 2) ^ rotr(x, 13) ^ rotr(x, 22)) >>> 0;
const bigSigma1 = (x: number): number => (rotr(x, 6) ^ rotr(x, 11) ^ rotr(x, 25)) >>> 0;

function expandSchedule(words: number[], firstWord: number): void {
  for (let i = firstWord; i < 64; i++) {
    words.push(
      (sigma1(words[i - 2]!) + words[i - 7]! + sigma0(words[i - 15]!) + words[i - 16]!) >>> 0,
    );
  }
}

function sha256Rounds(state: readonly number[], words: number[], firstRound: number): number[] {
  const constants =
    firstRound === 14
      ? [...SHA256_K.slice(0, 14), SHA256_ADJUSTMENT, ...SHA256_K.slice(15)]
      : SHA256_K;
  let [a, b, c, d, e, f, g, h] = state as number[];
  for (let i = firstRound; i < 64; i++) {
    const t1 = (h! + bigSigma1(e!) + ((e! & f!) ^ (~e! & g!)) + constants[i]! + words[i]!) >>> 0;
    const t2 = (bigSigma0(a!) + ((a! & b!) ^ (a! & c!) ^ (b! & c!))) >>> 0;
    h = g; g = f; f = e; e = (d! + t1) >>> 0;
    d = c; c = b; b = a; a = (t1 + t2) >>> 0;
  }
  return [a!, b!, c!, d!, e!, f!, g!, h!];
}

function sha256Init(data7: Uint8Array): number[] {
  const words: number[] = new Array(14).fill(0);
  words.push(((data7[0]! << 16) | (data7[1]! << 8) | data7[2]!) >>> 0);
  words.push(
    (((data7[3]! << 24) >>> 0) + ((data7[4]! << 16) | (data7[5]! << 8) | data7[6]!)) >>> 0,
  );
  for (let index = 16; index < 30; index++) {
    let value = SHA256_SCHEDULE[index - 16]!;
    if (index - 2 >= 14) {
      value +=
        index === 16
          ? (sigma1(words[index - 2]!) ^ SIGMA1_ADJUSTMENT) >>> 0
          : sigma1(words[index - 2]!);
    }
    if (index - 7 >= 14) value += words[index - 7]!;
    if (index - 15 >= 14) {
      value +=
        index === 29
          ? (sigma0(words[index - 15]!) ^ SIGMA0_ADJUSTMENT) >>> 0
          : sigma0(words[index - 15]!);
    }
    words.push(value >>> 0);
  }
  words.push(
    (sigma1(words[28]!) +
      words[23]! +
      sigma0(words[15]!) +
      words[14]! +
      SHA256_ADJUSTMENT -
      SHA256_K[14]!) >>>
      0,
  );
  expandSchedule(words, 31);
  const working = sha256Rounds(SHA256_STATE, words, 14);
  return SHA256_INITIAL.map((x, i) => (x + working[i]!) >>> 0);
}

function sha256Digest(data: Uint8Array): Uint8Array {
  const length = 57 + data.length;
  const zeroCount = (((55 - length) % 64) + 64) % 64;
  const padded = new Uint8Array(data.length - 7 + 1 + zeroCount + 8);
  padded.set(data.subarray(7), 0);
  padded[data.length - 7] = 0x80;
  const view = new DataView(padded.buffer);
  view.setUint32(padded.length - 4, (length * 8) >>> 0);
  view.setUint32(padded.length - 8, Math.floor((length * 8) / 4294967296));
  let state = sha256Init(data.subarray(0, 7));
  for (let offset = 0; offset < padded.length; offset += 64) {
    const words: number[] = [];
    for (let i = 0; i < 16; i++) words.push(view.getUint32(offset + i * 4));
    expandSchedule(words, 16);
    const working = sha256Rounds(state, words, 0);
    state = state.map((x, i) => (x + working[i]!) >>> 0);
  }
  const out = new Uint8Array(32);
  const outView = new DataView(out.buffer);
  state.forEach((w, i) => outView.setUint32(i * 4, w));
  return out;
}

const CS64_COEFFICIENTS: ReadonlyArray<readonly [number, number]> = [
  [0xe82e91b1, 0xb32700d0], [0x44de24c6, 0x88dff51d], [0x3beb65bc, 0x29514038],
  [0xc89c5933, 0xb328cbdf], [0x8d1ec211, 0xd405b4d5], [0x314ef5d5, 0x26e55f3c],
  [0xe92491b1, 0x607801c6], [0xf0a5b9d5, 0x82b2c1fb], [0x06064cf3, 0xfa51a3da],
  [0xda79fa60, 0x207cc464], [0xbed20560, 0x3c3c74f3], [0x89f9c9f8, 0xd2d14b61],
  [0x35fa38c6, 0xbb04a2c1], [0xcb49e3c6, 0xc5626167],
];
const CS64_FACTOR = 0x82893933;

const rol16 = (v: number): number => (((v & 0xffffffff) << 16) | ((v & 0xffffffff) >>> 16)) >>> 0;
const mul32 = (a: number, b: number): number => Math.imul(a | 0, b | 0) >>> 0;

function wordsLe4Even(data: Uint8Array): number[] {
  const paddedLen = Math.ceil(data.length / 4) * 4;
  const words: number[] = [];
  for (let i = 0; i < paddedLen; i += 4) {
    let w = 0;
    for (let j = 0; j < 4; j++) {
      const byte = i + j < data.length ? data[i + j]! : 0;
      w += byte * 2 ** (8 * j);
    }
    words.push(w >>> 0);
  }
  if (words.length % 2) words.push(0);
  return words;
}

function cs64Digest(data: Uint8Array, digest: Uint8Array): [number, number] {
  const view = new DataView(digest.buffer, digest.byteOffset, digest.byteLength);
  const keyA = (view.getUint32(0, true) | 1) >>> 0;
  const keyB = (view.getUint32(4, true) | 1) >>> 0;
  const factors = [mul32(keyA, CS64_FACTOR), mul32(keyB, CS64_FACTOR)];
  const terms = CS64_COEFFICIENTS.map(([coef], i) => mul32(coef, factors[i % 2]!));
  const offsets = CS64_COEFFICIENTS.map(([, off]) => off >>> 0);
  const withZero = new Uint8Array(data.length + 1);
  withZero.set(data, 1);
  wordsLe4Even(withZero).forEach((word, index) => {
    let term = mul32(word, index % 2 === 0 ? keyA : keyB);
    let offset = mul32(rol16(word), index % 2 === 0 ? 0xef0569fb : 0xc31713db);
    if (index === 0) {
      term = (term + mul32(0xf2f90b1a, factors[0]!)) >>> 0;
      offset = (offset + 0x0b1a0000) >>> 0;
    }
    terms.push(term >>> 0);
    offsets.push(offset >>> 0);
  });
  let swapAcc = 0;
  let swapLast = 0;
  let state = 0;
  let acc = 0;
  for (let index = 0; index < terms.length; index += 2) {
    const x = terms[index]!;
    const y = terms[index + 1]!;
    let t = rol16((offsets[index]! + x) >>> 0);
    let q = mul32(t, 0x76f50f34);
    swapAcc = (swapAcc + ((mul32(rol16(q), 0xc3efea97) + q) >>> 0)) >>> 0;
    t = rol16((offsets[index + 1]! + y) >>> 0);
    q = mul32(t, 0x1881ce3c);
    swapLast = (mul32(rol16(q), 0x35bd1ec9) + q) >>> 0;
    swapAcc = (swapAcc + swapLast) >>> 0;
    state = (mul32(state, keyA) + x) >>> 0;
    state = mul32(rol16(state), 0xcf98b111);
    state = mul32(rol16(state), 0x87085b9f);
    state = mul32(rol16(state), 0x12ceb96d);
    state = mul32(rol16(state), 0x257e1d83);
    acc = (acc + state) >>> 0;
    t = (mul32(state, keyB) + y) >>> 0;
    t = mul32(rol16(t), 0xa27416f5);
    t = mul32(rol16(t), 0xd38396ff);
    state = mul32(rol16(mul32(rol16(t), 0x7c932b89)), 0xbfa49f69);
    acc = (acc + state) >>> 0;
  }
  return [(swapLast ^ state) >>> 0, (swapAcc ^ acc) >>> 0];
}

function hexUpper(bytes: Uint8Array): string {
  return [...bytes].map((b) => b.toString(16).padStart(2, "0")).join("").toUpperCase();
}

/**
 * The v2 Sec-MS-GEC token for a Unix timestamp (seconds): the
 * clock in Windows file time, rounded down to five minutes,
 * digested with the token by the endpoint's custom hash.
 * Exported for the reference-vector tests.
 */
export function generateSecMsGec(unixTimestampSeconds: number): string {
  let ticks = unixTimestampSeconds + WIN_EPOCH_SECONDS;
  ticks -= ticks % 300;
  ticks *= 1e9 / 100;
  const strToHash = new TextEncoder().encode(`${ticks.toFixed(0)}${TRUSTED_CLIENT_TOKEN}`);
  const digest = sha256Digest(strToHash);
  const [w0, w1] = cs64Digest(strToHash, digest);
  const cs64Bytes = new Uint8Array(8);
  const view = new DataView(cs64Bytes.buffer);
  view.setUint32(0, w0, true);
  view.setUint32(4, w1, true);
  return `${hexUpper(cs64Bytes)}-${hexUpper(digest)}`;
}

/* ----------------------- the synthesis ------------------------ */

function escapeXml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export function buildEdgeSsml(text: string, choice: EdgeVoiceChoice): string {
  const pitch = choice.pitchPercent;
  const pitchAttr = `${pitch >= 0 ? "+" : ""}${pitch}%`;
  return (
    `<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xml:lang="en-US">` +
    `<voice name="${choice.voice}">` +
    `<prosody pitch="${pitchAttr}" rate="+0%" volume="+0%">` +
    `${escapeXml(text)}</prosody></voice></speak>`
  );
}

/** The slice of the Workers WebSocket surface this road uses. */
interface UpgradeWebSocket {
  accept(): void;
  send(data: string): void;
  close(): void;
  addEventListener(
    type: string,
    listener: (event: { data: unknown }) => void,
  ): void;
}

/**
 * Synthesize one line in the chosen neural voice. Resolves
 * with the MP3 bytes; throws with the reason when the road
 * cannot speak — an upgrade refused, a stream that ends with
 * no audio, a deadline passed — so the caller can answer
 * honestly and the client can fall back to the phone engine.
 */
export async function synthesizeEdgeSpeech(
  text: string,
  choice: EdgeVoiceChoice,
): Promise<Uint8Array> {
  const clean = text.replace(/\s+/g, " ").trim().slice(0, MAX_TEXT);
  if (!clean) throw new Error("Nothing to say — the text was empty.");
  const gec = generateSecMsGec(Math.floor(Date.now() / 1000));
  const connId = crypto.randomUUID().replace(/-/g, "");
  const muid = crypto.randomUUID().replace(/-/g, "").toUpperCase();
  const url =
    `${WSS_URL}?TrustedClientToken=${TRUSTED_CLIENT_TOKEN}` +
    `&Sec-MS-GEC=${gec}` +
    `&Sec-MS-GEC-Version=2-${CHROMIUM_FULL_VERSION}` +
    `&ConnectionId=${connId}`;
  const headers = {
    "User-Agent": EDGE_USER_AGENT,
    Origin: EDGE_ORIGIN,
    Pragma: "no-cache",
    "Cache-Control": "no-cache",
    Cookie: `muid=${muid};`,
  };
  const requestId = crypto.randomUUID().replace(/-/g, "");
  const timestamp = new Date().toISOString();
  const config =
    `X-Timestamp:${timestamp}\r\nContent-Type:application/json; charset=utf-8\r\nPath:speech.config\r\n\r\n` +
    JSON.stringify({
      context: {
        synthesis: {
          audio: {
            metadataoptions: {
              sentenceBoundaryEnabled: false,
              wordBoundaryEnabled: false,
            },
            outputFormat: OUTPUT_FORMAT,
          },
        },
      },
    });
  const ssml =
    `X-RequestId:${requestId}\r\nContent-Type:application/ssml+xml\r\nX-Timestamp:${timestamp}\r\nPath:ssml\r\n\r\n` +
    buildEdgeSsml(clean, choice);

  // TWO TRANSPORTS, ONE PROTOCOL (owner order 2026-12-15 —
  // the seat voice fix): on the Workers runtime the upgrade
  // rides fetch and the socket arrives as response.webSocket,
  // as this road was built. On the Parrot's node-server build
  // fetch cannot upgrade — there is no response.webSocket and
  // this road threw "refused" for every line, which is why
  // the core's seat never spoke neural at all and Piper
  // ruled by default. There the same frames ride a real
  // WebSocket client (the `ws` package) with the same
  // headers. The protocol above the socket is identical.
  let response: Response | null = null;
  try {
    response = await fetch(url, {
      headers: { Upgrade: "websocket", ...headers },
    });
  } catch {
    response = null;
  }
  const ws = (
    response as unknown as { webSocket?: UpgradeWebSocket } | null
  )?.webSocket;
  if (!ws) {
    return synthesizeEdgeSpeechViaNode(url, headers, config, ssml);
  }
  ws.accept();

  const chunks: Uint8Array[] = [];
  // Frame bodies arrive in whatever shape the server's
  // WebSocket hands them over — ArrayBuffer in the plain
  // Worker, a Blob in the bundled server runtime (proven live
  // 2026-12-10: 44 binary frames arrived as Blobs and a naive
  // Uint8Array conversion read every one as empty). Blob
  // conversions are collected and drained before the audio
  // is measured, so a late-finishing frame is never lost.
  const pendingFrames: Promise<void>[] = [];
  const takeFrame = (data: unknown): void => {
    if (data instanceof Uint8Array) {
      keepFrame(data);
    } else if (data instanceof ArrayBuffer) {
      keepFrame(new Uint8Array(data));
    } else if (ArrayBuffer.isView(data)) {
      keepFrame(
        new Uint8Array(data.buffer, data.byteOffset, data.byteLength),
      );
    } else if (typeof Blob !== "undefined" && data instanceof Blob) {
      pendingFrames.push(
        data
          .arrayBuffer()
          .then((buffer) => keepFrame(new Uint8Array(buffer)))
          .catch(() => undefined),
      );
    }
  };
  const keepFrame = (bytes: Uint8Array): void => {
    if (bytes.length < 2) return;
    const headerLength = (bytes[0]! << 8) | bytes[1]!;
    const header = new TextDecoder().decode(
      bytes.subarray(2, 2 + headerLength),
    );
    if (header.includes("Path:audio")) {
      chunks.push(bytes.subarray(2 + headerLength));
    }
  };
  await new Promise<void>((resolve, reject) => {
    const timer = setTimeout(() => {
      try {
        ws.close();
      } catch {
        /* already gone */
      }
      reject(
        new Error(
          `The neural voice endpoint did not finish the line within ${SYNTH_TIMEOUT_MS / 1000} seconds — no voice was produced.`,
        ),
      );
    }, SYNTH_TIMEOUT_MS);
    const settle = (fn: () => void) => {
      clearTimeout(timer);
      fn();
    };
    ws.addEventListener("message", (event) => {
      const data = event.data;
      if (typeof data === "string") {
        if (data.includes("Path:turn.end")) settle(resolve);
        return;
      }
      // Binary frame: a 2-byte big-endian header length, the
      // header lines, then the audio bytes themselves.
      takeFrame(data);
    });
    ws.addEventListener("close", () => settle(resolve));
    ws.addEventListener("error", () =>
      settle(() =>
        reject(new Error("The neural voice connection failed mid-line.")),
      ),
    );
    ws.send(config);
    ws.send(ssml);
  });
  try {
    ws.close();
  } catch {
    /* the stream is done either way */
  }
  await Promise.all(pendingFrames);
  const total = chunks.reduce((n, c) => n + c.length, 0);
  if (total === 0) {
    throw new Error("The neural voice endpoint answered with no audio.");
  }
  const mp3 = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    mp3.set(chunk, offset);
    offset += chunk.length;
  }
  return mp3;
}

/** The slice of the `ws` client this road uses. */
interface NodeWebSocket {
  send(data: string): void;
  close(): void;
  terminate(): void;
  on(event: "open", listener: () => void): void;
  on(event: "message", listener: (data: unknown, isBinary: boolean) => void): void;
  on(event: "close", listener: () => void): void;
  on(event: "error", listener: (err: Error) => void): void;
}
type NodeWebSocketCtor = new (
  url: string,
  options: { headers: Record<string, string> },
) => NodeWebSocket;

/**
 * The Node transport for the same protocol: a real WebSocket
 * client where fetch cannot upgrade (the Parrot's node-server
 * build). Same config and SSML frames, same binary frame
 * shape (2-byte header length, header lines, audio bytes),
 * same turn.end ending. Throws with the reason when the road
 * cannot speak, exactly as the Workers transport does.
 */
async function synthesizeEdgeSpeechViaNode(
  url: string,
  headers: Record<string, string>,
  config: string,
  ssml: string,
): Promise<Uint8Array> {
  const mod = (await import("ws")) as unknown as {
    default?: NodeWebSocketCtor;
    WebSocket?: NodeWebSocketCtor;
  };
  const WS = mod.default ?? mod.WebSocket;
  if (!WS) {
    throw new Error(
      "The neural voice road has no WebSocket client on this host — no voice was produced.",
    );
  }
  const socket = new WS(url, { headers });
  const chunks: Uint8Array[] = [];
  const keepFrame = (bytes: Uint8Array): void => {
    if (bytes.length < 2) return;
    const headerLength = (bytes[0]! << 8) | bytes[1]!;
    const header = new TextDecoder().decode(bytes.subarray(2, 2 + headerLength));
    if (header.includes("Path:audio")) {
      chunks.push(bytes.subarray(2 + headerLength));
    }
  };
  await new Promise<void>((resolve, reject) => {
    const timer = setTimeout(() => {
      try {
        socket.terminate();
      } catch {
        /* already gone */
      }
      reject(
        new Error(
          `The neural voice endpoint did not finish the line within ${SYNTH_TIMEOUT_MS / 1000} seconds — no voice was produced.`,
        ),
      );
    }, SYNTH_TIMEOUT_MS);
    const settle = (fn: () => void) => {
      clearTimeout(timer);
      fn();
    };
    socket.on("open", () => {
      socket.send(config);
      socket.send(ssml);
    });
    socket.on("message", (data, isBinary) => {
      if (!isBinary) {
        const text = typeof data === "string" ? data : new TextDecoder().decode(data as Uint8Array);
        if (text.includes("Path:turn.end")) settle(resolve);
        return;
      }
      if (data instanceof Uint8Array) keepFrame(data);
      else if (data instanceof ArrayBuffer) keepFrame(new Uint8Array(data));
      else if (ArrayBuffer.isView(data)) {
        keepFrame(new Uint8Array(data.buffer, data.byteOffset, data.byteLength));
      }
    });
    socket.on("close", () => settle(resolve));
    socket.on("error", (err) =>
      settle(() =>
        reject(
          new Error(
            `The neural voice connection failed (${err.message}) — no voice was produced.`,
          ),
        ),
      ),
    );
  });
  try {
    socket.close();
  } catch {
    /* the stream is done either way */
  }
  const total = chunks.reduce((n, c) => n + c.length, 0);
  if (total === 0) {
    throw new Error("The neural voice endpoint answered with no audio.");
  }
  const mp3 = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    mp3.set(chunk, offset);
    offset += chunk.length;
  }
  return mp3;
}
