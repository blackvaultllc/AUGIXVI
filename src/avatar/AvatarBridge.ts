export type AvatarState = "IDLE" | "LISTENING" | "THINKING" | "SPEAKING" | "GLITCH";
export type Gesture = { type: "wave" | "snap"; data?: unknown };
type Fn<T = void> = (v: T) => void;

/** Single adapter between any AI (STT/TTS/LLM) and the avatar renderer. */
export class AvatarBridge {
  state: AvatarState = "IDLE";
  speechLevel = 0;
  private stateCbs = new Set<Fn<AvatarState>>();
  private summonCbs = new Set<Fn>();
  private gestureCbs = new Set<Fn<Gesture>>();
  private speechStartCbs = new Set<Fn>();
  private speechEndCbs = new Set<Fn>();
  presenting: string | null = null;
  private presentCbs = new Set<Fn<string | null>>();
  /** Hands pull an item (e.g. a file) out of nowhere into view. Pass null to put it away. */
  present(label: string | null = "file") {
    this.presenting = label;
    this.presentCbs.forEach((c) => c(label));
  }
  onPresent(cb: Fn<string | null>) {
    this.presentCbs.add(cb);
    return () => this.presentCbs.delete(cb);
  }
  private analyser: AnalyserNode | null = null;
  private buf: Float32Array<ArrayBuffer> | null = null;
  /**
   * SOUND WAITING (owner order 2026-12-09): a line is HELD in
   * the voice provider's gesture gate — spoken words are
   * queued until his first interaction releases them, because
   * a real browser drops page-initiated sound before it. The
   * provider reports the hold here; the stage reads it for
   * the top-left cluster's SOUND WAITING mark. True only
   * while a line actually stands held — never a decoration.
   */
  soundWaiting = false;
  private soundWaitingCbs = new Set<Fn<boolean>>();
  setSoundWaiting(waiting: boolean) {
    if (waiting === this.soundWaiting) return;
    this.soundWaiting = waiting;
    this.soundWaitingCbs.forEach((c) => c(waiting));
  }
  onSoundWaitingChange(cb: Fn<boolean>) {
    this.soundWaitingCbs.add(cb);
    return () => this.soundWaitingCbs.delete(cb);
  }

  /**
   * THE SPEECH SYNC (owner verdict 2026-12-11 ~06:59 CST —
   * the talking face "opens great, just needs to sync more
   * when he is talking"): while a say-road line sounds, the
   * voice provider publishes the line's own decoded envelope
   * (computeSpeechEnvelope in voice.ts — RMS per 20ms bucket,
   * the bridge's ×4 units) and a clock that reads the audio
   * element's own currentTime. The seat's speaking clip reads
   * the sync here and paces its baked mouth motion by it —
   * holding a closed-mouth frame through the line's silent
   * gaps, quickening with the speech's energy, never drifting
   * off the element's clock. The sync is owned by the line
   * that published it: clearSpeechSync clears only the
   * caller's own envelope, so a second provider's line (the
   * conversation listener's soft acknowledgments) can never
   * tear down the seat line's sync from under it.
   */
  private speechSync: {
    envelope: Float32Array;
    clock: () => number;
  } | null = null;
  setSpeechSync(envelope: Float32Array, clock: () => number) {
    this.speechSync = { envelope, clock };
  }
  clearSpeechSync(envelope?: Float32Array) {
    if (!envelope || this.speechSync?.envelope === envelope) {
      this.speechSync = null;
    }
  }
  getSpeechSync(): { envelope: Float32Array; clock: () => number } | null {
    return this.speechSync;
  }

  setState(s: AvatarState) {
    if (s === this.state) return;
    this.state = s;
    this.stateCbs.forEach((c) => c(s));
  }
  setSpeechLevel(v: number) {
    this.speechLevel = Math.max(0, Math.min(1, v));
  }
  /** Connect real TTS output; RMS drives speech level automatically each frame. */
  connectAudioSource(node: AudioNode) {
    this.disconnectAudioSource();
    this.analyser = node.context.createAnalyser();
    this.analyser.fftSize = 1024;
    node.connect(this.analyser);
    this.analyser.connect(node.context.destination);
    this.buf = new Float32Array(this.analyser.fftSize);
  }
  disconnectAudioSource() {
    this.analyser?.disconnect();
    this.analyser = null;
    this.buf = null;
    this.setSpeechLevel(0);
  }
  /** Called by renderer per frame. */
  sampleAudio() {
    if (!this.analyser || !this.buf) return;
    this.analyser.getFloatTimeDomainData(this.buf);
    let s = 0;
    for (const x of this.buf) s += x * x;
    this.setSpeechLevel(Math.sqrt(s / this.buf.length) * 4);
  }
  onStateChange(cb: Fn<AvatarState>) {
    this.stateCbs.add(cb);
    return () => this.stateCbs.delete(cb);
  }
  onSummon(cb: Fn) {
    this.summonCbs.add(cb);
    return () => this.summonCbs.delete(cb);
  }
  onGesture(cb: Fn<Gesture>) {
    this.gestureCbs.add(cb);
    return () => this.gestureCbs.delete(cb);
  }
  onUserSpeechStart(cb: Fn) {
    this.speechStartCbs.add(cb);
    return () => this.speechStartCbs.delete(cb);
  }
  onUserSpeechEnd(cb: Fn) {
    this.speechEndCbs.add(cb);
    return () => this.speechEndCbs.delete(cb);
  }
  emitSummon() {
    this.summonCbs.forEach((c) => c());
  }
  emitGesture(g: Gesture) {
    this.gestureCbs.forEach((c) => c(g));
  }
  emitUserSpeechStart() {
    this.speechStartCbs.forEach((c) => c());
  }
  emitUserSpeechEnd() {
    this.speechEndCbs.forEach((c) => c());
  }
}
