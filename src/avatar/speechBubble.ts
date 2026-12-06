/**
 * THE SPEECH-BUBBLE SWITCH (owner desk photos 2026-11-23 ~07:11
 * EST): when the AI talks, the reply ALSO raises the cream anime
 * bubble beside the speaking god's head (the Bellwood standard —
 * GodReportPopUp, driven by AvatarStage's response model). His
 * words: "when the AI talks in the middle it's not only supposed
 * to talk but it's supposed to pop up the chat box like an anime…
 * If I want to turn that box off I can, and just have it talk and
 * look at the chat to see what it's saying."
 *
 * So the bubble is a switch, persisted, default ON: OFF means
 * voice + the chat thread only, no bubble. The switch lives in
 * Anubis's medallion menu beside the perspective buttons (the
 * stage's one obvious spot for how replies present). God REPORTS
 * (proactive notifications through notify()) are not replies and
 * are not governed by this switch.
 */

export const SPEECH_BUBBLE_KEY = "augi.avatar.speech-bubble.v1";

/** The saved switch, defaulting ON (the bubble is the standard). */
export function loadSpeechBubble(): boolean {
  try {
    return localStorage.getItem(SPEECH_BUBBLE_KEY) !== "off";
  } catch {
    return true;
  }
}

export function saveSpeechBubble(on: boolean) {
  try {
    localStorage.setItem(SPEECH_BUBBLE_KEY, on ? "on" : "off");
  } catch {
    // Storage unavailable — the switch still holds for the session.
  }
}

/**
 * THE WORD BOX LAW (owner order 2026-12-06): the bubble beside
 * the speaking god — the cream word box carrying the quote of
 * the day and the spoken status lines — is OFF the stage by
 * default. The operator brings it back himself from the chat
 * box with "/wordbox on" and hides it again with "/wordbox
 * off"; the choice is persisted here, with his other stage
 * settings, operator side only. This supersedes the ungated
 * return of 2026-11-26 for the STAGE RENDER only: the speaking
 * state rule (godPresence.ts, speechBubbleFor) and the bubble
 * component itself stand untouched, and a fresh key starts the
 * new law clean — no stale "on" from the old switch era can
 * raise the box unasked.
 */
export const WORD_BOX_KEY = "augi.avatar.word-box.v1";

/** The saved word-box choice, defaulting OFF (the 2026-12-06 law). */
export function loadWordBox(): boolean {
  try {
    return localStorage.getItem(WORD_BOX_KEY) === "on";
  } catch {
    return false;
  }
}

export function saveWordBox(on: boolean) {
  try {
    localStorage.setItem(WORD_BOX_KEY, on ? "on" : "off");
  } catch {
    // Storage unavailable — the choice still holds for the session.
  }
}
