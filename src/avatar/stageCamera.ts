/**
 * HER EYES ON HIS STAGE (owner order 2026-12-08: "make sure
 * when she looks at the camera she can see me").
 *
 * A camera session for the operator's own stage — HIS device
 * camera, on HIS stage only, opened by HIS tap on the camera
 * key beside her bar and closed by the same tap, instantly.
 * It is not the room camera (Osiris's C920) and not the Pulse
 * sensors: it is the phone in his hand, turned to face him,
 * so she can look at him while they talk.
 *
 * The law of the session:
 *  - OFF by default. Nothing opens until he taps.
 *  - While it stands open the stage shows the on-air mark and
 *    a small preview of exactly what she sees — no hidden eye.
 *  - Frames are captured only when he asks her what she sees
 *    (one frame, at that moment) and sent to the construct's
 *    vision path for a description. NOTHING is recorded,
 *    stored, or archived by this session — a captured frame
 *    lives only long enough to be described. (The standing
 *    sign-in snapshot rules are a different road and are not
 *    touched by this one.)
 *  - Closing stops every track at once; the element is
 *    emptied, so the camera light dies with the tap.
 *
 * The session is written against injectable deps so the law
 * is unit-testable without a real camera (the avatar rules
 * pattern).
 */

export interface StageCameraDeps {
  getUserMedia: (constraints: { video: { width: number; height: number }; audio: false }) => Promise<MediaStream>;
  createVideoElement: () => HTMLVideoElement;
  captureFrame: (video: HTMLVideoElement) => string | null;
}

/** One frame off a live video element, as a JPEG base64 body
 *  (no data: prefix — the vision road takes the raw body).
 *  Downscaled to at most 640px wide, the vision path's own
 *  measure (vision.ts). Null when the element holds no frame. */
export function captureVideoFrameJpeg(video: HTMLVideoElement): string | null {
  if (!video.videoWidth || !video.videoHeight) return null;
  const canvas = document.createElement("canvas");
  const scale = Math.min(1, 640 / video.videoWidth);
  canvas.width = Math.round(video.videoWidth * scale);
  canvas.height = Math.round(video.videoHeight * scale);
  const context = canvas.getContext("2d");
  if (!context) return null;
  context.drawImage(video, 0, 0, canvas.width, canvas.height);
  const data = canvas.toDataURL("image/jpeg", 0.72);
  canvas.width = 0;
  canvas.height = 0;
  const body = data.split(",")[1];
  return body ? body : null;
}

function browserDeps(): StageCameraDeps {
  return {
    getUserMedia: (constraints) => navigator.mediaDevices.getUserMedia(constraints),
    createVideoElement: () => {
      const video = document.createElement("video");
      video.muted = true;
      video.playsInline = true;
      video.autoplay = true;
      return video;
    },
    captureFrame: captureVideoFrameJpeg,
  };
}

export class StageCameraSession {
  private readonly deps: StageCameraDeps;
  private stream: MediaStream | null = null;
  private video: HTMLVideoElement | null = null;
  private preview: HTMLVideoElement | null = null;
  private starting: Promise<boolean> | null = null;
  on = false;

  constructor(deps?: StageCameraDeps) {
    this.deps = deps ?? browserDeps();
  }

  /** The capture element while the camera stands open. */
  get videoElement(): HTMLVideoElement | null {
    return this.video;
  }

  /**
   * Seat a preview element (the small live picture by her
   * bar): it drinks from the same stream, so what he sees in
   * the preview is exactly what she sees — no hidden eye.
   * Passing null unseats it. Safe to call before start(): the
   * stream is mirrored the moment it opens.
   */
  attachPreview(el: HTMLVideoElement | null): void {
    if (this.preview && this.preview !== el) this.preview.srcObject = null;
    this.preview = el;
    if (this.preview && this.stream) {
      this.preview.srcObject = this.stream;
      void this.preview.play().catch(() => undefined);
    }
  }

  /**
   * Open the camera. Resolves true when she can see; false
   * when the device refused or carries no camera (the caller
   * speaks the plain reason). A second call while open (or
   * opening) is a no-op that agrees with the standing state.
   */
  async start(): Promise<boolean> {
    if (this.on) return true;
    if (this.starting) return this.starting;
    this.starting = (async () => {
      try {
        const stream = await this.deps.getUserMedia({
          video: { width: 640, height: 480 },
          audio: false,
        });
        const video = this.deps.createVideoElement();
        video.srcObject = stream;
        await video.play().catch(() => undefined);
        this.stream = stream;
        this.video = video;
        this.on = true;
        if (this.preview) {
          this.preview.srcObject = stream;
          void this.preview.play().catch(() => undefined);
        }
        return true;
      } catch {
        this.stream = null;
        this.video = null;
        this.on = false;
        return false;
      } finally {
        this.starting = null;
      }
    })();
    return this.starting;
  }

  /** Close the camera: every track stops NOW, the elements
   *  are emptied and dropped. His tap is the whole of it. */
  stop(): void {
    if (this.stream) {
      for (const track of this.stream.getTracks()) track.stop();
    }
    if (this.video) {
      this.video.srcObject = null;
    }
    if (this.preview) {
      this.preview.srcObject = null;
    }
    this.stream = null;
    this.video = null;
    this.on = false;
  }

  /** One frame, right now — the picture she answers from when
   *  he asks what she sees. Null when her eyes are shut or the
   *  element holds no frame yet. */
  capture(): string | null {
    if (!this.on || !this.video) return null;
    return this.deps.captureFrame(this.video);
  }
}
