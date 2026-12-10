import "./maat-animated.css";

/**
 * MA'AT, ANIMATED (owner ruling, voice call 2026-12-09
 * ~20:35 CST — "Not working let's do animated"): after the
 * reply-path fix (b6043a6) he tested her again, found her
 * still not working to his satisfaction, and chose the
 * animated road in his own words. Her realistic clip figure
 * had carried the whole year's trouble — clip seams, the
 * loop jerk, the glance that snapped back, the milestone
 * flash, the gold box baked into a clip — so her seat's
 * motion system is now THIS: one drawn figure of Ma'at,
 * rendered as a vector and animated by pose, the way the
 * Osiris figure's life layer animates — continuous motion
 * driven by her state machine, with no frames to swap, no
 * loop to seam, and nothing baked in that was never drawn.
 *
 * HER IDENTITY IS THE WAVE LOOK'S, kept whole: the woman —
 * dark skin, black hair, the gold feather upright on its
 * gold circlet, the black dress with gold trim, the broad
 * gold collar, and the gold headphones she wears when she
 * types. The drawing is a rendition of her, in the flat
 * measure an animated figure carries; the realistic clips
 * themselves stay in the repo untouched (public/maat-presence)
 * — her seat simply no longer stands on them.
 *
 * ONE FIGURE, POSES, NO SWAPS: the same SVG stands through
 * every state. A state change moves her by CSS transition —
 * her head bows or lifts, the headphones settle onto her
 * ears or lift away, her arms rise into the wave or come
 * forward over the laptop — so nothing ever cuts, blanks,
 * or snaps. The continuous life (her breath, her blink,
 * her typing hands, her speaking mouth, the orb's bob) is
 * keyframe motion scoped to the pose that owns it.
 *
 * THE POSES, off the seat's standing state machine
 * (presenceKindFor + the seat's own laws in MaatPresence):
 * - waking: eyes closed, head bowed — she wakes, then the
 *   pose lifts into the idle and the transition IS the wake.
 * - connecting: lids half-lowered, still — the stage loading.
 * - idle: attentive, facing him — breath, a gentle sway,
 *   her blink. The iris NEVER travels sideways: no glance
 *   exists in this figure, in any pose, by construction.
 * - speaking: her mouth opens and closes while the voice
 *   provider's speaking state stands — and that state now
 *   follows the engine's real start and end (c5c3e07), so
 *   her mouth moves only while she is actually speaking.
 * - waiting: the stenographer — headphones on, hands typing
 *   over the laptop, head tilted toward him, gaze on him:
 *   she types while HE speaks (the stage pass's law).
 * - working: headphones on, gaze lowered to the laptop,
 *   hands typing while she composes; once the seat's settle
 *   timer stands (data-settled), the typing slows to the
 *   calm measure — the play-and-settle law, kept.
 * - making: both hands raised, the golden orb between them.
 * - milestone: a slow bow and a soft smile — weighed, and
 *   it stands. NO flash, NO gold ground, NO box: the pose
 *   arrives and leaves by the same transitions as every
 *   other, and its timer stands in the seat as it always did.
 * - action-wave / action-thumbs-up / action-orb-play: her
 *   judged set, performed by the figure herself — the arm
 *   rises and waves, the thumb comes up, the orb plays
 *   between her hands.
 *
 * She stands in the stage's ONE rain exactly as before:
 * this figure carries no ground of its own — where the SVG
 * does not draw, the rain shows through. Khadija's figure
 * never comes here: her seat keeps her own clips, and this
 * component is rendered for the wave seat only.
 */

export type MaatAnimatedPose =
  | "connecting"
  | "waking"
  | "idle"
  | "speaking"
  | "working"
  | "waiting"
  | "making"
  | "milestone"
  | "action-wave"
  | "action-thumbs-up"
  | "action-orb-play";

export function MaatAnimatedFigure({
  pose,
  settled = false,
}: {
  pose: MaatAnimatedPose;
  /** The working pose's settled measure: the gesture has
   *  played and the calm typing carries her (the seat's
   *  play-and-settle law, MAAT_WORKING_INTRO_MS). */
  settled?: boolean;
}) {
  return (
    <svg
      className="maat-animated-figure"
      data-figure="maat-animated"
      data-pose={pose}
      data-settled={settled || undefined}
      viewBox="0 0 360 360"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id="maf-skin" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#8a5a3c" />
          <stop offset="100%" stopColor="#6b4230" />
        </linearGradient>
        <linearGradient id="maf-gold" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#f6d67c" />
          <stop offset="55%" stopColor="#d4af37" />
          <stop offset="100%" stopColor="#a67c1f" />
        </linearGradient>
        <linearGradient id="maf-dress" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1b1b24" />
          <stop offset="100%" stopColor="#06060a" />
        </linearGradient>
        <linearGradient id="maf-hair" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1a140f" />
          <stop offset="100%" stopColor="#050505" />
        </linearGradient>
        <radialGradient id="maf-orb" cx="0.38" cy="0.34" r="0.85">
          <stop offset="0%" stopColor="#fff3c4" />
          <stop offset="45%" stopColor="#f0cd62" />
          <stop offset="100%" stopColor="#b8860b" />
        </radialGradient>
        <radialGradient id="maf-orb-halo" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0%" stopColor="#ffd94d" stopOpacity="0.5" />
          <stop offset="100%" stopColor="#ffd94d" stopOpacity="0" />
        </radialGradient>
      </defs>

      <g className="maf-life">
        {/* Her hair, behind everything — the black mass that
            frames her face and falls to her shoulders. */}
        <path
          className="maf-hair-back"
          d="M104,88 C100,178 96,252 88,322 L272,322 C264,252 260,178 256,88 C242,38 118,38 104,88 Z"
          fill="url(#maf-hair)"
        />
        {/* Her neck. */}
        <path d="M163,192 L197,192 L199,246 C191,255 169,255 161,246 Z" fill="#5d3626" />
        {/* Her dress — black, gold-trimmed. */}
        <path
          d="M180,236 C118,236 82,262 72,360 L288,360 C278,262 242,236 180,236 Z"
          fill="url(#maf-dress)"
        />
        <path d="M84,286 C120,268 240,268 276,286" stroke="#d4af37" strokeWidth="2.5" fill="none" opacity="0.65" />
        <path d="M96,322 C132,306 228,306 264,322" stroke="#d4af37" strokeWidth="2" fill="none" opacity="0.4" />

        {/* Her head — the pose group carries the state's
            bow/tilt by transition; the sway group carries
            the continuous life inside it. */}
        <g className="maf-head-pose">
          <g className="maf-head-sway">
            <ellipse cx="180" cy="140" rx="57" ry="70" fill="url(#maf-skin)" />
            {/* Her hair's front fall and side locks. */}
            <path
              d="M122,134 C116,60 148,42 180,42 C212,42 244,60 238,134 C231,94 214,76 180,76 C146,76 129,94 122,134 Z"
              fill="url(#maf-hair)"
            />
            <path d="M116,120 L132,120 L130,252 C124,258 117,254 115,246 Z" fill="url(#maf-hair)" />
            <path d="M244,120 L228,120 L230,252 C236,258 243,254 245,246 Z" fill="url(#maf-hair)" />
            {/* The gold circlet and her feather, upright. */}
            <g className="maf-feather-group">
              <circle className="maf-feather-halo" cx="180" cy="46" r="30" fill="url(#maf-orb-halo)" />
              <g className="maf-feather">
                <path
                  d="M180,90 C167,60 169,24 180,6 C191,24 193,60 180,90 Z"
                  fill="url(#maf-gold)"
                />
                <path d="M180,84 L180,16" stroke="#8a6414" strokeWidth="2" />
                <path d="M180,34 L188,26 M180,34 L172,26 M180,52 L189,44 M180,52 L171,44 M180,68 L188,61 M180,68 L172,61" stroke="#8a6414" strokeWidth="1.3" opacity="0.8" />
              </g>
              <path d="M125,102 C150,87 210,87 235,102 L232,115 C208,101 152,101 128,115 Z" fill="url(#maf-gold)" />
              <circle cx="180" cy="97" r="7" fill="url(#maf-gold)" stroke="#8a6414" strokeWidth="1" />
            </g>
            {/* Her brows. */}
            <path d="M137,124 Q156,115 173,123" stroke="#2a1a12" strokeWidth="3.4" fill="none" strokeLinecap="round" />
            <path d="M187,123 Q204,115 223,124" stroke="#2a1a12" strokeWidth="3.4" fill="none" strokeLinecap="round" />
            {/* Her eyes — the iris group shifts only DOWN
                (to the laptop, to the orb), never sideways:
                no glance exists in this figure. */}
            <g className="maf-eyes">
              <path d="M139,141 Q156,130 173,141 Q156,150 139,141 Z" fill="#f7f2e7" />
              <path d="M187,141 Q204,130 221,141 Q204,150 187,141 Z" fill="#f7f2e7" />
              <g className="maf-iris">
                <circle cx="156" cy="140" r="6.4" fill="#2b1a10" />
                <circle cx="204" cy="140" r="6.4" fill="#2b1a10" />
                <circle cx="156" cy="140" r="2.9" fill="#0a0605" />
                <circle cx="204" cy="140" r="2.9" fill="#0a0605" />
                <circle cx="158.2" cy="137.8" r="1.4" fill="#ffffff" />
                <circle cx="206.2" cy="137.8" r="1.4" fill="#ffffff" />
              </g>
              <path d="M139,139 Q156,129 173,139" stroke="#d4af37" strokeWidth="1.6" fill="none" opacity="0.85" />
              <path d="M187,139 Q204,129 221,139" stroke="#d4af37" strokeWidth="1.6" fill="none" opacity="0.85" />
              {/* Her lids — the blink rides them; the waking
                  and connecting poses hold them lowered. */}
              <path className="maf-lid" d="M137,142 Q156,128 175,142 Q156,153 137,142 Z" fill="#7a4a34" />
              <path className="maf-lid" d="M185,142 Q204,128 223,142 Q204,153 185,142 Z" fill="#7a4a34" />
            </g>
            {/* Her nose — a shade, not a carving. */}
            <path d="M180,148 C176,160 174,167 172,173 C176,178 184,178 188,173" stroke="#4e2c1e" strokeWidth="2.4" fill="none" opacity="0.55" strokeLinecap="round" />
            {/* Her mouth — three measures, cross-faded by
                pose: the resting line, the smile, and the
                open mouth of her speaking. */}
            <path
              className="maf-mouth maf-mouth--rest"
              d="M160,192 Q180,184 200,192 Q180,203 160,192 Z"
              fill="#84403a"
            />
            <path
              className="maf-mouth maf-mouth--smile"
              d="M157,190 Q180,208 203,190 Q180,199 157,190 Z"
              fill="#84403a"
            />
            <ellipse className="maf-mouth maf-mouth--open" cx="180" cy="195" rx="10.5" ry="9.5" fill="#4a2019" />
            {/* Her earrings — gold drops at her ears. */}
            <circle cx="121" cy="168" r="3.4" fill="url(#maf-gold)" />
            <circle cx="239" cy="168" r="3.4" fill="url(#maf-gold)" />
          </g>
        </g>

        {/* Her gold headphones — they settle onto her ears
            when she types and lift away when she rests. */}
        <g className="maf-phones" data-part="headphones">
          <path d="M116,132 C116,52 244,52 244,132" stroke="url(#maf-gold)" strokeWidth="9" fill="none" strokeLinecap="round" />
          <rect x="102" y="122" width="27" height="54" rx="11" fill="url(#maf-gold)" />
          <rect x="231" y="122" width="27" height="54" rx="11" fill="url(#maf-gold)" />
          <rect x="108" y="130" width="15" height="38" rx="7" fill="#101018" opacity="0.55" />
          <rect x="237" y="130" width="15" height="38" rx="7" fill="#101018" opacity="0.55" />
        </g>

        {/* Her broad gold collar — over the dress, under
            the chin: three bands and their segments. */}
        <g className="maf-collar">
          <path d="M110,238 C140,266 220,266 250,238 L241,259 C213,281 147,281 119,259 Z" fill="url(#maf-gold)" />
          <path d="M120,261 C148,283 212,283 240,261 L232,279 C206,297 154,297 128,279 Z" fill="#b8860b" />
          <path d="M129,281 C155,299 205,299 231,281 L224,295 C200,309 160,309 136,295 Z" fill="url(#maf-gold)" />
          <path d="M146,252 L143,268 M180,258 L180,275 M214,252 L217,268 M163,272 L161,286 M197,272 L199,286" stroke="#7a5a10" strokeWidth="1.6" opacity="0.7" />
        </g>

        {/* Her arms — drawn over her collar and dress, as
            arms stand in front of the body: each a pose
            group (the transition) over a motion group (the
            pose's own keyframes). The pivots stand at her
            shoulders. */}
        <g className="maf-arm maf-arm--l">
          <g className="maf-arm-motion">
            <path
              d="M128,252 C108,250 96,262 94,288 L98,324 C110,329 121,325 125,314 L130,280 C132,265 131,254 128,252 Z"
              fill="url(#maf-dress)"
              stroke="#d4af37"
              strokeWidth="1.1"
              strokeOpacity="0.4"
            />
            <path d="M99,306 L126,302 L127,316 L100,320 Z" fill="url(#maf-gold)" />
            <path d="M102,318 C112,324 122,322 126,314 L128,338 C118,346 106,342 101,334 Z" fill="url(#maf-skin)" />
            <ellipse className="maf-hand maf-hand--l" cx="114" cy="342" rx="11" ry="8" fill="url(#maf-skin)" />
          </g>
        </g>
        <g className="maf-arm maf-arm--r">
          <g className="maf-arm-motion">
            <path
              d="M232,252 C252,250 264,262 266,288 L262,324 C250,329 239,325 235,314 L230,280 C228,265 229,254 232,252 Z"
              fill="url(#maf-dress)"
              stroke="#d4af37"
              strokeWidth="1.1"
              strokeOpacity="0.4"
            />
            <path d="M261,306 L234,302 L233,316 L260,320 Z" fill="url(#maf-gold)" />
            <path d="M258,318 C248,324 238,322 234,314 L232,338 C242,346 254,342 259,334 Z" fill="url(#maf-skin)" />
            <g className="maf-hand-wave">
              <ellipse className="maf-hand maf-hand--r" cx="246" cy="342" rx="11" ry="8" fill="url(#maf-skin)" />
              {/* Her thumb — stands only in the thumbs-up. */}
              <path
                className="maf-thumb"
                d="M252,338 C258,330 259,320 255,314 C251,320 250,330 252,338 Z"
                fill="url(#maf-skin)"
              />
            </g>
          </g>
        </g>

        {/* The gold laptop — stands only while she types. */}
        <g className="maf-laptop" data-part="laptop">
          <path d="M116,316 L244,316 L256,348 L104,348 Z" fill="#101018" stroke="#d4af37" strokeWidth="1.6" />
          <path d="M116,316 L244,316" stroke="#f6d67c" strokeWidth="2.4" />
          <path d="M128,330 L232,330" stroke="#d4af37" strokeWidth="1" opacity="0.35" />
        </g>

        {/* Her head — the pose group carries the state's
        {/* The golden orb — held before her chest between
            her raised hands in the making and the orb play,
            drawn last so it stands in front of her, as a
            held thing does. Light, never a ground: a halo of
            light and the orb itself. */}
        <g className="maf-orb" data-part="orb">
          <circle cx="180" cy="252" r="34" fill="url(#maf-orb-halo)" />
          <circle cx="180" cy="252" r="15" fill="url(#maf-orb)" />
          <circle cx="174.5" cy="245.5" r="4.2" fill="#fff8dc" opacity="0.85" />
        </g>
      </g>
    </svg>
  );
}
