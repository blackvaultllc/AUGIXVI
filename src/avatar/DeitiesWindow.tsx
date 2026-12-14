/**
 * THE IGBO ORDER — ODINANI (owner order, voice call
 * 2026-12-14): the presented order of this construct is the
 * order of the owner's own strongest line. Chukwu stands at
 * the top by name and symbol only — no face, no figure, as
 * the record holds him. Below him: Ala, the Alusi, Ikenga,
 * the personal chi, the ndichie, and ofo na ogu — and the
 * study ground of the languages he is to learn, Igbo first
 * and the Yoruba path beside it.
 *
 * THE UNSEATING (the same order): the Egyptian order that
 * this window presented until today — the old order, the
 * eight, Amun-Ra, the gods of this house, the beasts — is
 * UNSEATED from presentation. Its data, figures, clips,
 * components, and records stand whole in the construct's
 * keeping (deities.ts, beasts.ts, medallionPortraits.ts and
 * their asset folders), unrendered and unlisted, under his
 * standing never-delete law. Nothing was deleted to make
 * this page. Khadija's side is not touched by the order.
 *
 * The words live in igboOrder.ts, stated from the truth
 * library (igbo-odinani.md, igbo-language.md,
 * yoruba-language.md, yoruba-learning-path.md) with their
 * proven / theory standing kept intact — theory stands at
 * the end, labeled theory.
 *
 * Static record: no server reads, nothing to authorize — the
 * window stands inside the signed-in stage like every window
 * in this house, and it renders for the operator surface.
 */
import { useState } from "react";
import { FloatingWindow } from "./windows/FloatingWindow";
import { DeityFocusView } from "./DeityFocusView";
import { IgboSymbol, hasIgboSymbol } from "./IgboSymbols";
import { AGAMOSS_PROFILE, CAPTAINS_ORDER_MARKER, RECORD_MARKER, type HallProfile } from "./deities";
import {
  ALUSI_FIGURES,
  ALUSI_INTRO,
  CHUKWU_FIGURE,
  IGBO_LANGUAGE_POINTS,
  IGBO_ORDER_FIGURES,
  IGBO_ORDER_INTRO,
  IGBO_ORDER_SHAPE_LINE,
  IGBO_ORDER_STANDING_LINE,
  IGBO_ORDER_THEORY,
  STUDY_GROUND_SOURCES,
  YORUBA_LANGUAGE_POINTS,
  YORUBA_LEARNING_STAGES,
  YORUBA_TIME_LINE,
  type IgboFigure,
} from "./igboOrder";

/**
 * One figure or presence of the order: their picture — or
 * the symbol, for Chukwu — or the note that stands where a
 * picture would be for a presence, with their domain and
 * the record of them. Each figure stands inside its own
 * card, in its own area.
 */
function IgboCard({
  figure,
  onStandBefore,
}: {
  figure: IgboFigure;
  onStandBefore: (figure: IgboFigure) => void;
}) {
  return (
    <article className="window-deities__god window-deities__profile">
      <div className="window-deities__fig">
        {hasIgboSymbol(figure.id) ? (
          /* SYMBOLS, NOT PICTURES (owner order, voice call
             2026-12-14): the Alusi and Ikenga stand by the
             emblems the record gives them — drawn gold lines
             in the medallion frame. Their generated face
             portraits stand in the record (igboOrder.ts
             still binds them; the files stand whole on
             disk), unrendered. Chukwu below keeps his own
             standing: the radiant symbol asset, never a
             face. */
          <IgboSymbol id={figure.id} className="window-deities__portrait" />
        ) : figure.portrait ? (
          <img
            className="window-deities__portrait"
            src={figure.portrait}
            alt={
              figure.symbolOnly
                ? `${figure.name} — symbol only, no face`
                : `${figure.name} — portrait`
            }
            loading="lazy"
          />
        ) : (
          <p className="window-deities__noface">{figure.portraitNote}</p>
        )}
        <div>
          <h4>{figure.name}</h4>
          <p className="window-deities__say">{figure.domain}</p>
        </div>
      </div>
      {figure.symbolOnly && figure.portraitNote ? (
        <p className="window-deities__say">{figure.portraitNote}</p>
      ) : null}
      <p>{figure.line}</p>
      {figure.lesson ? <p>{figure.lesson}</p> : null}
      <p className="window-deities__source">Source: {figure.source}</p>
      <button
        type="button"
        className="window-btn"
        onClick={() => onStandBefore(figure)}
      >
        Stand before {figure.name}
      </button>
    </article>
  );
}

/**
 * Agamoss's presented profile — the King's own serpent,
 * kept in presentation by his correction of 2026-12-14:
 * his name, form, and post unchanged, standing as
 * Amadioha's help, the surge carried in his profile.
 */
function AgamossCard({
  profile,
  onStandBefore,
}: {
  profile: HallProfile;
  onStandBefore: (profile: HallProfile) => void;
}) {
  return (
    <article className="window-deities__god window-deities__profile">
      <div className="window-deities__fig">
        {profile.portrait ? (
          <img
            className="window-deities__portrait"
            src={profile.portrait}
            alt={`${profile.name} — portrait`}
            loading="lazy"
          />
        ) : null}
        <div>
          <h4>{profile.name}</h4>
          <p className="window-deities__say">{profile.subtitle}</p>
        </div>
      </div>
      {profile.blocks.map((block, blockIndex) => (
        <div key={`${profile.id}-block-${blockIndex}`}>
          {block.layer ? (
            <p className="window-deities__tag">
              {block.layer === "record" ? RECORD_MARKER : CAPTAINS_ORDER_MARKER}
            </p>
          ) : null}
          {block.heading ? (
            <h5 className="window-deities__subheading">{block.heading}</h5>
          ) : null}
          {block.paragraphs.map((paragraph, paragraphIndex) => (
            <p key={`${profile.id}-block-${blockIndex}-p-${paragraphIndex}`}>{paragraph}</p>
          ))}
          {block.source ? (
            <p className="window-deities__source">Source: {block.source}</p>
          ) : null}
        </div>
      ))}
      <button
        type="button"
        className="window-btn"
        onClick={() => onStandBefore(profile)}
      >
        Stand before {profile.name}
      </button>
    </article>
  );
}

export function DeitiesWindow({ onClose }: { onClose: () => void }) {
  // THE FOCUS (owner order, voice call 2026-12-14): a
  // symbol clicked in the Hall opens at the centre of the
  // screen like on the deck — its own Matrix behind it,
  // the record of what it can do standing as information.
  // The Hall window carries no system openers, so no
  // working controls stand here; the view says where they
  // stand (the deck's roster), and nothing fakes an effect.
  const [focusFigure, setFocusFigure] = useState<IgboFigure | null>(null);
  const [focusProfile, setFocusProfile] = useState<HallProfile | null>(null);
  const alusiIds = new Set(ALUSI_FIGURES.map((figure) => figure.id));
  const rest = IGBO_ORDER_FIGURES.filter(
    (figure) => figure.id !== CHUKWU_FIGURE.id && !alusiIds.has(figure.id),
  );
  return (
    <FloatingWindow fitContentHeight
      id="deities-hall"
      title="The Igbo Order — Odinani, the Order of His Own Line"
      onClose={onClose}
      initialWidth={640}
      initialHeight={600}
    >
      <div className="window-deities">
        <p className="window-deities__intro">{IGBO_ORDER_INTRO}</p>
        <p>{IGBO_ORDER_SHAPE_LINE}</p>
        <p>{IGBO_ORDER_STANDING_LINE}</p>

        <section className="window-deities__section">
          <p className="window-deities__tag">{RECORD_MARKER}</p>
          <h3 className="window-deities__heading">
            Chukwu — the Highest Power of His Line
          </h3>
          <div className="window-deities__gods">
            <IgboCard figure={CHUKWU_FIGURE} onStandBefore={setFocusFigure} />
          </div>
        </section>

        <section className="window-deities__section">
          <p className="window-deities__tag">{RECORD_MARKER}</p>
          <h3 className="window-deities__heading">The Alusi — the Administration of Powers</h3>
          <p>{ALUSI_INTRO}</p>
          <div className="window-deities__gods">
            {ALUSI_FIGURES.map((figure) => (
              <IgboCard key={figure.id} figure={figure} onStandBefore={setFocusFigure} />
            ))}
          </div>
        </section>

        <section className="window-deities__section">
          <p className="window-deities__tag">{RECORD_MARKER}</p>
          <h3 className="window-deities__heading">
            Ala, Ikenga, the Chi, the Ancestors, and Ofo na Ogu
          </h3>
          <div className="window-deities__gods">
            {rest.map((figure) => (
              <IgboCard key={figure.id} figure={figure} onStandBefore={setFocusFigure} />
            ))}
          </div>
        </section>

        <section className="window-deities__section">
          <p className="window-deities__tag">{CAPTAINS_ORDER_MARKER}</p>
          <h3 className="window-deities__heading">
            Agamoss — the King's Own Serpent, Amadioha's Help
          </h3>
          <div className="window-deities__gods">
            <AgamossCard profile={AGAMOSS_PROFILE} onStandBefore={setFocusProfile} />
          </div>
        </section>

        <section className="window-deities__section">
          <p className="window-deities__tag">{RECORD_MARKER}</p>
          <h3 className="window-deities__heading">Theory — Held as Theory, Not Proven</h3>
          {IGBO_ORDER_THEORY.map((entry) => (
            <div key={entry.heading}>
              <h5 className="window-deities__subheading">{entry.heading}</h5>
              <p>{entry.line}</p>
            </div>
          ))}
        </section>

        <section className="window-deities__section">
          <p className="window-deities__tag">{RECORD_MARKER}</p>
          <h3 className="window-deities__heading">
            The Study Ground — the Languages He Is to Learn
          </h3>
          <h5 className="window-deities__subheading">Igbo — Ásụ̀sụ̀ Ìgbò</h5>
          {IGBO_LANGUAGE_POINTS.map((point) => (
            <p key={point.slice(0, 32)}>{point}</p>
          ))}
          <h5 className="window-deities__subheading">Yoruba — Èdè Yorùbá</h5>
          {YORUBA_LANGUAGE_POINTS.map((point) => (
            <p key={point.slice(0, 32)}>{point}</p>
          ))}
          <h5 className="window-deities__subheading">The Yoruba Learning Path</h5>
          {YORUBA_LEARNING_STAGES.map((stage) => (
            <div key={stage.stage}>
              <p>
                <strong>{stage.stage}</strong> — {stage.line}
              </p>
              <p className="window-deities__say">Milestone: {stage.milestone}</p>
            </div>
          ))}
          <p>{YORUBA_TIME_LINE}</p>
          <p className="window-deities__source">Source: {STUDY_GROUND_SOURCES}</p>
        </section>
      </div>
      {focusFigure && (
        <DeityFocusView
          name={focusFigure.name}
          job={focusFigure.domain}
          detail={focusFigure.line}
          symbolId={focusFigure.id}
          infoLines={[
            ...(focusFigure.id === "chukwu"
              ? ["No controls stand under the Source — he is named, not operated."]
              : []),
            ...(focusFigure.lesson ? [focusFigure.lesson] : []),
            `Source: ${focusFigure.source}`,
            "Working controls for the order stand on the deck, in the roster — a symbol opened there carries its real controls with it. Here in the Hall, what it can do stands as information, and nothing fakes an effect.",
          ]}
          onClose={() => setFocusFigure(null)}
          closeLabel="Return to the Hall"
        />
      )}
      {focusProfile && (
        <DeityFocusView
          name={focusProfile.name}
          job={focusProfile.subtitle}
          detail={focusProfile.blocks.flatMap((block) => block.paragraphs).join(" ")}
          emblemSrc={focusProfile.portrait}
          infoLines={[
            "Working controls for the order stand on the deck, in the roster — a symbol opened there carries its real controls with it. Here in the Hall, what it can do stands as information, and nothing fakes an effect.",
          ]}
          onClose={() => setFocusProfile(null)}
          closeLabel="Return to the Hall"
        />
      )}
    </FloatingWindow>
  );
}
