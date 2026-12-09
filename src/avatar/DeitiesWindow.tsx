/**
 * THE HALL OF THE DEITIES — the section the Captain can always
 * go to (owner orders 2026-11-26 ~12:43 and ~12:47 CST): all
 * the names of the deities and their history in Augie, in one
 * place, so he can see them and show respect.
 *
 * THE PSYCHOLOGICAL ORDER: the Hall runs ZERO TO FIFTEEN.
 * Zero — the Captain himself — stands at the center, and One —
 * Khadija — stands at number 1 beside him. Around them, in the
 * order it should be: the eight deities (2–9), Amun-Ra in the
 * place of honor (10), then the gods of this house (11–15).
 * The count past fifteen is never shown as a total — the only
 * count on this page is "Zero and the fifteen."
 *
 * ABOVE THE NUMBERING (completed 2026-12-09): Ma'at stands at
 * the top, above the Hall's numbering, with every picture and
 * text the construct holds of her; Heka, the power of the
 * spoken word, stands directly under her, with the two spells
 * and the owner's prayer; Isfet — her opposite — stands as
 * the counterweight, unnumbered and not a god, with no face
 * by design. After the gods of this house stand Hathor, Ptah,
 * Thoth, and Agamoss with exactly what the record holds of
 * each. Every figure carries their picture; the only empty
 * place is Isfet's, and it is empty on purpose.
 *
 * The words live in deities.ts. The two layers are rendered
 * under separate headings and separate markers — the RECORD
 * (the history as it was written in Egypt) and BY THE
 * CAPTAIN'S ORDER (his structure) — so they never blur. At the
 * door, unnumbered, stands the Mummy Guardian: kept, not
 * counted — the app's own record says he is not a god of the
 * pantheon.
 *
 * Static record: no server reads, nothing to authorize — the
 * window stands inside the signed-in stage like every window
 * in this house, and it renders for the operator surface.
 */
import { FloatingWindow } from "./windows/FloatingWindow";
import {
  ABOVE_THE_NUMBERING,
  ALSO_OF_THIS_HOUSE,
  AMUN_RA,
  CAPTAINS_ORDER_MARKER,
  DOOR_GUARDIAN,
  HALL_COUNT_LINE,
  HOUSE_GODS,
  MAAT_GALLERY,
  OGDOAD_HISTORY,
  OGDOAD_INTRO,
  OGDOAD_PAIRS,
  ONE,
  RECORD_MARKER,
  SAND_FORM_LINE,
  IEM_IS_THE_EIGHT_LINE,
  IEM_PURPOSE_LINE,
  ZERO,
  type HallProfile,
} from "./deities";

function layerMarker(layer: "record" | "captains-order"): string {
  return layer === "record" ? RECORD_MARKER : CAPTAINS_ORDER_MARKER;
}

/** One full profile: picture, name, and every text on record, layers labeled. */
function ProfileCard({ profile }: { profile: HallProfile }) {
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
        ) : (
          <p className="window-deities__noface">{profile.portraitNote}</p>
        )}
        <div>
          <h4>{profile.name}</h4>
          <p className="window-deities__say">{profile.subtitle}</p>
        </div>
      </div>
      {profile.blocks.map((block, blockIndex) => (
        <div key={`${profile.id}-block-${blockIndex}`}>
          {block.layer ? (
            <p className="window-deities__tag">{layerMarker(block.layer)}</p>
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
      {profile.id === "maat" ? (
        <div>
          <h5 className="window-deities__subheading">
            Her pictures — every state held in the construct
          </h5>
          <div className="window-deities__gallery">
            {MAAT_GALLERY.map((picture) => (
              <figure key={picture.src}>
                <img src={picture.src} alt={picture.caption} loading="lazy" />
                <figcaption>{picture.caption}</figcaption>
              </figure>
            ))}
          </div>
        </div>
      ) : null}
      {profile.awaitNote ? <p className="window-deities__await">{profile.awaitNote}</p> : null}
    </article>
  );
}

export function DeitiesWindow({ onClose }: { onClose: () => void }) {
  return (
    <FloatingWindow fitContentHeight
      id="deities-hall"
      title="The Eight and the Gods — the Hall of the Deities"
      onClose={onClose}
      initialWidth={640}
      initialHeight={600}
    >
      <div className="window-deities">
        <p className="window-deities__intro">
          The names and the history, kept in one place so you can always come here and show
          respect. {HALL_COUNT_LINE} The order runs the way it should: from the eight deities
          down to the gods of this house. The parts headed “From the record” are the history as
          it was written down in Egypt. The parts headed “By the Captain's order” are your own
          structure, marked as yours.
        </p>
        <p>
          Ma'at stands at the top, above the Hall's numbering. Heka, the power of the spoken
          word, stands directly under her. Isfet — her opposite — stands as the counterweight,
          unnumbered and not a god. Then the Hall in its recorded order.
        </p>

        <section className="window-deities__section">
          <h3 className="window-deities__heading">
            Above the Numbering — Ma'at, Heka, and the Counterweight
          </h3>
          <div className="window-deities__gods">
            {ABOVE_THE_NUMBERING.map((profile) => (
              <ProfileCard key={profile.id} profile={profile} />
            ))}
          </div>
        </section>

        <section className="window-deities__section window-deities__center">
          <p className="window-deities__tag">{CAPTAINS_ORDER_MARKER}</p>
          <h3 className="window-deities__heading">The Center — Zero, and One beside him</h3>
          <article className="window-deities__god window-deities__zero">
            <div className="window-deities__fig">
              <img
                className="window-deities__portrait"
                src={ZERO.portrait}
                alt={`${ZERO.name} — portrait`}
                loading="lazy"
              />
              <h4>
                {ZERO.number} · {ZERO.name}
              </h4>
            </div>
            <p>{ZERO.line}</p>
          </article>
          <article className="window-deities__god">
            <div className="window-deities__fig">
              <img
                className="window-deities__portrait"
                src={ONE.portrait}
                alt={`${ONE.name} — portrait`}
                loading="lazy"
              />
              <h4>
                {ONE.number} · {ONE.name}
              </h4>
            </div>
            <p>{ONE.line}</p>
          </article>
        </section>

        <section className="window-deities__section window-deities__sand">
          <p className="window-deities__tag">{RECORD_MARKER}</p>
          <h3 className="window-deities__heading">The Eight — the Ogdoad of Hermopolis</h3>
          <p>{OGDOAD_INTRO}</p>
          <div className="window-deities__pairs">
            {OGDOAD_PAIRS.map((pair) => (
              <article key={pair.male.name} className="window-deities__pair">
                <div className="window-deities__pairfigs">
                  <figure>
                    <img
                      className="window-deities__portrait window-deities__portrait--small"
                      src={pair.male.portrait}
                      alt={`${pair.male.name} — portrait`}
                      loading="lazy"
                    />
                    <figcaption>
                      {pair.male.number} · {pair.male.name}
                    </figcaption>
                  </figure>
                  <figure>
                    <img
                      className="window-deities__portrait window-deities__portrait--small"
                      src={pair.female.portrait}
                      alt={`${pair.female.name} — portrait`}
                      loading="lazy"
                    />
                    <figcaption>
                      {pair.female.number} · {pair.female.name}
                    </figcaption>
                  </figure>
                </div>
                <p className="window-deities__say">
                  say: {pair.male.pronunciation} · {pair.female.pronunciation}
                </p>
                <p className="window-deities__domain">{pair.domain}</p>
                <p>{pair.line}</p>
                <p className="window-deities__history">{pair.historyLine}</p>
              </article>
            ))}
          </div>
          {OGDOAD_HISTORY.map((paragraph) => (
            <p key={paragraph.slice(0, 24)}>{paragraph}</p>
          ))}
        </section>

        <section className="window-deities__section window-deities__amunra window-deities__sand">
          <p className="window-deities__tag">{RECORD_MARKER}</p>
          <div className="window-deities__fig">
            <img
              className="window-deities__portrait"
              src={AMUN_RA.portrait}
              alt={`${AMUN_RA.name} — portrait`}
              loading="lazy"
            />
            <h3 className="window-deities__heading">
              {AMUN_RA.number} · {AMUN_RA.name}
            </h3>
          </div>
          <p className="window-deities__say">say: {AMUN_RA.pronunciation}</p>
          <p>{AMUN_RA.honor}</p>
          <p>{AMUN_RA.line}</p>
          <p className="window-deities__history">{AMUN_RA.history}</p>
        </section>

        <section className="window-deities__section">
          <p className="window-deities__tag">{CAPTAINS_ORDER_MARKER}</p>
          <h3 className="window-deities__heading">The Gods of This House</h3>
          <p>{IEM_IS_THE_EIGHT_LINE}</p>
          <p>{IEM_PURPOSE_LINE}</p>
          <p>{SAND_FORM_LINE}</p>
          <div className="window-deities__gods">
            {HOUSE_GODS.map((god) => (
              <article key={god.id} className="window-deities__god">
                <div className="window-deities__fig">
                  <img
                    className="window-deities__portrait"
                    src={god.portrait}
                    alt={`${god.name} — portrait`}
                    loading="lazy"
                  />
                  <h4>
                    {god.number} · {god.name}
                  </h4>
                </div>
                <p>{god.roleLine}</p>
                <p className="window-deities__history">{god.historyLine}</p>
                {god.doctrineLine ? (
                  <p className="window-deities__doctrine">{god.doctrineLine}</p>
                ) : null}
              </article>
            ))}
          </div>
          <article className="window-deities__god window-deities__door">
            <div className="window-deities__fig">
              <img
                className="window-deities__portrait"
                src={DOOR_GUARDIAN.portrait}
                alt={`${DOOR_GUARDIAN.name} — portrait`}
                loading="lazy"
              />
              <h4>{DOOR_GUARDIAN.name} — at the door, unnumbered</h4>
            </div>
            <p>{DOOR_GUARDIAN.roleLine}</p>
          </article>
        </section>

        <section className="window-deities__section">
          <p className="window-deities__tag">{CAPTAINS_ORDER_MARKER}</p>
          <h3 className="window-deities__heading">
            Also of This House — Hathor, Ptah, Thoth, and Agamoss
          </h3>
          <div className="window-deities__gods">
            {ALSO_OF_THIS_HOUSE.map((profile) => (
              <ProfileCard key={profile.id} profile={profile} />
            ))}
          </div>
        </section>
      </div>
    </FloatingWindow>
  );
}
