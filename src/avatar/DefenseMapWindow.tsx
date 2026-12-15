/**
 * SECURITY DEFENSE MAP (owner order 2026-12-15) — a defense tool
 * standing under Agamoss's department, inside the operator's
 * deck, never public and never on the landing.
 *
 * The map articulates any area fully: longitude and latitude
 * read out precisely and continuously (center and cursor), and
 * it zooms to the deepest level the tile roads allow — street
 * tiles native to zoom 19, satellite native to 18, the viewer
 * overscaling to 20. Street tiles are OpenStreetMap's own;
 * satellite is Esri World Imagery. No key, no fake tiles: if
 * the tiles stop answering, the page says so and the
 * coordinates still articulate.
 *
 * Around the map stands the travel-guard page, built for when
 * his daughter is out of the country (Morocco the first case):
 * the place he sets for her, the area's emergency numbers, the
 * family and friends in the area, and the area intelligence
 * card — every figure sourced, dated, and graded. The record
 * lives on the core behind the operator gate; this page is
 * reference and location articulation only, and it does NOT
 * track any person live. Her location is what he sets here.
 */
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { useCallback, useEffect, useRef, useState } from "react";
import type * as Leaflet from "leaflet";
import { FloatingWindow } from "./windows/FloatingWindow";
import { getSupabaseClientConfig } from "./operatorAuth.server";
import { getTravelGuard, saveTravelGuard } from "./travelGuard.server";
import {
  DEFENSE_MAP_DEPARTMENT_WORDS,
  DEFENSE_MAP_TRUTH_WORDS,
  INTEL_GRADE_SHORT,
  INTEL_GRADE_WORDS,
  MOROCCO_CITIES,
  formatLat,
  formatLon,
  formatPair,
  parseLatLon,
  type AreaCard,
  type EmergencyEntry,
  type GuardContact,
  type GuardPoint,
  type TravelGuardFile,
} from "./travelGuard";
import "leaflet/dist/leaflet.css";
import "./defense-map.css";

async function loadAuthClient(): Promise<SupabaseClient | null> {
  try {
    const config = await getSupabaseClientConfig();
    if (!config) return null;
    return createClient(config.url, config.publishableKey);
  } catch {
    return null;
  }
}

type PageState =
  | { kind: "loading" }
  | { kind: "denied" }
  | { kind: "unavailable" }
  | { kind: "ready"; file: TravelGuardFile };

type LayerKind = "street" | "satellite";
const NATIVE_MAX: Record<LayerKind, number> = { street: 19, satellite: 18 };

let rowSeq = 0;
function newRowId(prefix: string): string {
  rowSeq += 1;
  return `${prefix}-${Date.now().toString(36)}-${rowSeq}`;
}

export function DefenseMapWindow({ onClose }: { onClose: () => void }) {
  const [state, setState] = useState<PageState>({ kind: "loading" });
  const [file, setFile] = useState<TravelGuardFile | null>(null);
  const [dirty, setDirty] = useState(false);
  const [saveNote, setSaveNote] = useState("");
  const tokenRef = useRef<string | null>(null);

  const [center, setCenter] = useState<GuardPoint>({ lat: 33.5731, lon: -7.5898 });
  const [cursor, setCursor] = useState<GuardPoint | null>(null);
  const [zoom, setZoom] = useState(11);
  const [layer, setLayer] = useState<LayerKind>("street");
  const [pin, setPin] = useState<GuardPoint | null>(null);
  const [tileTrouble, setTileTrouble] = useState(false);
  const [searchText, setSearchText] = useState("");
  const [searchNote, setSearchNote] = useState("");
  const [locLabel, setLocLabel] = useState("");
  const [locNote, setLocNote] = useState("");

  const mapHostRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<Leaflet.Map | null>(null);
  const layersRef = useRef<Record<LayerKind, Leaflet.TileLayer> | null>(null);
  const pinRef = useRef<Leaflet.CircleMarker | null>(null);
  const leafletRef = useRef<typeof Leaflet | null>(null);
  const tileErrorsRef = useRef(0);

  const load = useCallback(async () => {
    try {
      const client = await loadAuthClient();
      const accessToken = client
        ? (await client.auth.getSession()).data.session?.access_token
        : undefined;
      if (!accessToken) {
        setState({ kind: "denied" });
        return;
      }
      tokenRef.current = accessToken;
      const view = await getTravelGuard({ data: { accessToken } });
      if (!view.authorized) setState({ kind: "denied" });
      else if (!view.available || !view.file) setState({ kind: "unavailable" });
      else {
        setFile(view.file);
        setDirty(false);
        if (view.file.location) {
          setCenter({ lat: view.file.location.lat, lon: view.file.location.lon });
          setLocLabel(view.file.location.label);
          setLocNote(view.file.location.note);
        } else if (view.file.cards[0]) {
          setCenter(view.file.cards[0].center);
          setZoom(view.file.cards[0].zoom);
        }
        setState({ kind: "ready", file: view.file });
      }
    } catch {
      setState({ kind: "unavailable" });
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const drawPin = useCallback((point: GuardPoint | null) => {
    const map = mapRef.current;
    const L = leafletRef.current;
    if (!map || !L) return;
    if (pinRef.current) {
      pinRef.current.remove();
      pinRef.current = null;
    }
    if (point) {
      pinRef.current = L.circleMarker([point.lat, point.lon], {
        radius: 9,
        color: "#ffd74d",
        weight: 2,
        fillColor: "#c62828",
        fillOpacity: 0.9,
      })
        .addTo(map)
        .bindPopup(`Pinned point<br>${formatPair(point)}`);
    }
  }, []);

  const flyTo = useCallback(
    (point: GuardPoint, z?: number) => {
      const map = mapRef.current;
      if (!map) return;
      map.flyTo([point.lat, point.lon], z ?? Math.max(map.getZoom(), 14), { duration: 0.8 });
      setPin(point);
      drawPin(point);
    },
    [drawPin],
  );

  /* The map stands up once, when the record is ready. */
  useEffect(() => {
    if (state.kind !== "ready" || mapRef.current || !mapHostRef.current) return;
    let cancelled = false;
    void (async () => {
      const L = await import("leaflet");
      if (cancelled || !mapHostRef.current || mapRef.current) return;
      leafletRef.current = L;
      const start: GuardPoint = state.file.location
        ? { lat: state.file.location.lat, lon: state.file.location.lon }
        : (state.file.cards[0]?.center ?? { lat: 33.5731, lon: -7.5898 });
      const startZoom = state.file.location ? 13 : (state.file.cards[0]?.zoom ?? 6);
      const map = L.map(mapHostRef.current, {
        center: [start.lat, start.lon],
        zoom: startZoom,
        maxZoom: 20,
        minZoom: 2,
        worldCopyJump: true,
      });
      const street = L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "© OpenStreetMap contributors",
        maxNativeZoom: 19,
        maxZoom: 20,
      });
      const satellite = L.tileLayer(
        "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
        {
          attribution: "Imagery © Esri, Maxar, Earthstar Geographics",
          maxNativeZoom: 18,
          maxZoom: 20,
        },
      );
      for (const tileLayer of [street, satellite]) {
        tileLayer.on("tileerror", () => {
          tileErrorsRef.current += 1;
          if (tileErrorsRef.current >= 4) setTileTrouble(true);
        });
        tileLayer.on("tileload", () => {
          if (tileErrorsRef.current > 0) {
            tileErrorsRef.current = 0;
            setTileTrouble(false);
          }
        });
      }
      street.addTo(map);
      layersRef.current = { street, satellite };
      map.on("move", () => {
        const c = map.getCenter();
        setCenter({ lat: c.lat, lon: c.lng });
        setZoom(map.getZoom());
      });
      map.on("mousemove", (e: Leaflet.LeafletMouseEvent) => {
        setCursor({ lat: e.latlng.lat, lon: e.latlng.lng });
      });
      map.on("mouseout", () => setCursor(null));
      map.on("click", (e: Leaflet.LeafletMouseEvent) => {
        const point = { lat: e.latlng.lat, lon: e.latlng.lng };
        setPin(point);
        drawPin(point);
      });
      mapRef.current = map;
      if (state.file.location) {
        const point = { lat: state.file.location.lat, lon: state.file.location.lon };
        setPin(point);
        drawPin(point);
      }
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.kind]);

  useEffect(() => {
    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, []);

  const switchLayer = useCallback(
    (kind: LayerKind) => {
      const map = mapRef.current;
      const layers = layersRef.current;
      if (!map || !layers) return;
      if (kind === layer) return;
      map.removeLayer(layers[layer]);
      layers[kind].addTo(map);
      setLayer(kind);
    },
    [layer],
  );

  const openSearch = useCallback(async () => {
    const text = searchText.trim();
    if (!text) return;
    const parsed = parseLatLon(text);
    if (parsed) {
      setSearchNote(`Coordinates — ${formatPair(parsed)}`);
      flyTo(parsed, 16);
      return;
    }
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&q=${encodeURIComponent(text)}`,
        { headers: { Accept: "application/json" } },
      );
      if (!res.ok) throw new Error("nominatim");
      const rows = (await res.json()) as Array<{ lat: string; lon: string; display_name: string }>;
      const hit = rows[0];
      if (!hit) {
        setSearchNote("That name did not resolve on the map road — type the coordinates and the map opens on them.");
        return;
      }
      const point = { lat: Number.parseFloat(hit.lat), lon: Number.parseFloat(hit.lon) };
      setSearchNote(hit.display_name);
      flyTo(point, 14);
    } catch {
      setSearchNote("The place-name road did not answer — type the coordinates and the map opens on them.");
    }
  }, [searchText, flyTo]);

  const mutate = useCallback((next: TravelGuardFile) => {
    setFile(next);
    setDirty(true);
    setSaveNote("");
  }, []);

  const save = useCallback(async () => {
    if (!file || !tokenRef.current) return;
    setSaveNote("Saving to the core record…");
    try {
      const view = await saveTravelGuard({ data: { accessToken: tokenRef.current, file } });
      if (view.authorized && view.available && view.file) {
        setFile(view.file);
        setDirty(false);
        setSaveNote(`Saved to the core record · ${new Date(view.file.updatedAtMs).toLocaleTimeString()}`);
      } else {
        setSaveNote("The core record did not answer — the changes stand on this page only.");
      }
    } catch {
      setSaveNote("The core record did not answer — the changes stand on this page only.");
    }
  }, [file]);

  const setHerLocation = useCallback(() => {
    if (!file || !pin) return;
    mutate({
      ...file,
      location: {
        lat: pin.lat,
        lon: pin.lon,
        label: locLabel.trim() || "Her place",
        note: locNote.trim(),
        setAtMs: Date.now(),
      },
    });
  }, [file, pin, locLabel, locNote, mutate]);

  return (
    <FloatingWindow
      id="defense-map"
      title="Security Defense Map"
      onClose={onClose}
      initialWidth={1180}
      initialHeight={820}
    >
      <div className="dmap">
        <div className="dmap-truth">
          <strong>SECURITY DEFENSE MAP</strong> — {DEFENSE_MAP_TRUTH_WORDS}{" "}
          <span className="dmap-dept">{DEFENSE_MAP_DEPARTMENT_WORDS}</span>
        </div>

        {state.kind === "loading" && <p className="dmap-note">Opening the record…</p>}
        {state.kind === "denied" && (
          <p className="dmap-note">The operator session did not verify — this page opens for the operator only.</p>
        )}
        {state.kind === "unavailable" && (
          <p className="dmap-note">
            UNAVAILABLE — the travel-guard record does not answer from this surface: no core store here and the
            bridge did not answer. Nothing is shown rather than anything invented.
          </p>
        )}

        {state.kind === "ready" && file && (
          <>
            <section className="dmap-map-panel">
              <div className="dmap-search">
                <input
                  type="text"
                  value={searchText}
                  onChange={(e) => setSearchText(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") void openSearch();
                  }}
                  placeholder="A place name, or coordinates — 33.5731, -7.5898"
                  aria-label="Place name or coordinates"
                />
                <button type="button" onClick={() => void openSearch()}>
                  Open on the map
                </button>
                <button
                  type="button"
                  className={layer === "street" ? "dmap-btn--on" : ""}
                  onClick={() => switchLayer("street")}
                >
                  Street
                </button>
                <button
                  type="button"
                  className={layer === "satellite" ? "dmap-btn--on" : ""}
                  onClick={() => switchLayer("satellite")}
                >
                  Satellite
                </button>
              </div>
              <div className="dmap-chips">
                {MOROCCO_CITIES.map((city) => (
                  <button
                    key={city.name}
                    type="button"
                    onClick={() => flyTo({ lat: city.lat, lon: city.lon }, 12)}
                  >
                    {city.name}
                  </button>
                ))}
              </div>
              <div className="dmap-map-wrap">
                <div className="dmap-map" ref={mapHostRef} />
              </div>
              <div className="dmap-readout">
                <span>
                  CENTER <b>{formatLat(center.lat)}</b> · <b>{formatLon(center.lon)}</b>
                </span>
                <span>
                  CURSOR{" "}
                  <b>{cursor ? `${formatLat(cursor.lat)} · ${formatLon(cursor.lon)}` : "— off the map —"}</b>
                </span>
                <span>
                  ZOOM <b>{zoom}</b> · {layer === "street" ? "STREET" : "SATELLITE"} native to {NATIVE_MAX[layer]}
                </span>
              </div>
              {pin && (
                <div className="dmap-pin-line">
                  <span className="dmap-pin-coords">PIN {formatPair(pin)}</span>
                  <span className="dmap-dim">
                    {formatLat(pin.lat)} · {formatLon(pin.lon)}
                  </span>
                  <button type="button" onClick={setHerLocation}>
                    Set as her location
                  </button>
                </div>
              )}
              {searchNote && <p className="dmap-note">{searchNote}</p>}
              {tileTrouble && (
                <p className="dmap-warn">
                  Map tiles are not answering from this surface — the coordinates still articulate; it is the
                  picture road that failed, and the page says so rather than faking a map.
                </p>
              )}
            </section>

            <div className="dmap-grid">
              <section className="dmap-panel">
                <h3>HER LOCATION — SET BY HAND</h3>
                {file.location ? (
                  <>
                    <div className="dmap-loc-coords">
                      {formatLat(file.location.lat)} · {formatLon(file.location.lon)}
                    </div>
                    <p className="dmap-note">
                      {file.location.label} · {formatPair(file.location)}
                      <br />
                      Set {new Date(file.location.setAtMs).toLocaleString()}
                      {file.location.note ? (
                        <>
                          <br />
                          {file.location.note}
                        </>
                      ) : null}
                    </p>
                  </>
                ) : (
                  <p className="dmap-note">
                    NOT SET — no place stands for her yet. Click the map where she is staying, then set it here.
                  </p>
                )}
                <div className="dmap-row">
                  <input
                    type="text"
                    value={locLabel}
                    onChange={(e) => setLocLabel(e.target.value)}
                    placeholder="Name of the place — her hotel, the family house"
                    aria-label="Location label"
                  />
                </div>
                <div className="dmap-row">
                  <input
                    type="text"
                    value={locNote}
                    onChange={(e) => setLocNote(e.target.value)}
                    placeholder="Note — dates, who she is with"
                    aria-label="Location note"
                  />
                </div>
                <div className="dmap-row">
                  <button type="button" onClick={setHerLocation} disabled={!pin}>
                    Set from the map pin
                  </button>
                  {file.location && (
                    <>
                      <button
                        type="button"
                        onClick={() =>
                          file.location &&
                          flyTo({ lat: file.location.lat, lon: file.location.lon }, 15)
                        }
                      >
                        Go to her location
                      </button>
                      <button
                        type="button"
                        className="dmap-btn--danger"
                        onClick={() => mutate({ ...file, location: null })}
                      >
                        Clear
                      </button>
                    </>
                  )}
                </div>
              </section>

              <section className="dmap-panel">
                <h3>EMERGENCY NUMBERS — MOROCCO</h3>
                {file.emergency.map((entry) => (
                  <div key={entry.id}>
                    <div className="dmap-row">
                      <input
                        type="text"
                        value={entry.label}
                        aria-label="Number label"
                        onChange={(e) =>
                          mutate({
                            ...file,
                            emergency: file.emergency.map((x) =>
                              x.id === entry.id ? { ...x, label: e.target.value } : x,
                            ),
                          })
                        }
                      />
                      <input
                        type="text"
                        className="dmap-num"
                        value={entry.number}
                        aria-label="Number"
                        onChange={(e) =>
                          mutate({
                            ...file,
                            emergency: file.emergency.map((x) =>
                              x.id === entry.id ? { ...x, number: e.target.value } : x,
                            ),
                          })
                        }
                      />
                      <button
                        type="button"
                        className="dmap-btn--danger"
                        onClick={() =>
                          mutate({ ...file, emergency: file.emergency.filter((x) => x.id !== entry.id) })
                        }
                      >
                        Remove
                      </button>
                    </div>
                    <div className="dmap-row">
                      <input
                        type="text"
                        value={entry.note}
                        placeholder="Note"
                        aria-label="Number note"
                        onChange={(e) =>
                          mutate({
                            ...file,
                            emergency: file.emergency.map((x) =>
                              x.id === entry.id ? { ...x, note: e.target.value } : x,
                            ),
                          })
                        }
                      />
                      {entry.source && <span className="dmap-src">Source: {entry.source}</span>}
                    </div>
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() =>
                    mutate({
                      ...file,
                      emergency: [
                        ...file.emergency,
                        { id: newRowId("em"), label: "", number: "", note: "", source: null },
                      ],
                    })
                  }
                >
                  Add a number
                </button>
              </section>

              <section className="dmap-panel">
                <h3>FAMILY &amp; FRIENDS IN THE AREA</h3>
                {file.contacts.length === 0 && (
                  <p className="dmap-note">
                    No family or friends stand in this record yet — it starts empty and only he fills it. Add the
                    first one: name, address, phone.
                  </p>
                )}
                {file.contacts.map((contact) => (
                  <div key={contact.id}>
                    <div className="dmap-row">
                      <input
                        type="text"
                        value={contact.name}
                        placeholder="Name"
                        aria-label="Contact name"
                        onChange={(e) =>
                          mutate({
                            ...file,
                            contacts: file.contacts.map((x) =>
                              x.id === contact.id ? { ...x, name: e.target.value } : x,
                            ),
                          })
                        }
                      />
                      <input
                        type="text"
                        value={contact.relation}
                        placeholder="Relation"
                        aria-label="Contact relation"
                        onChange={(e) =>
                          mutate({
                            ...file,
                            contacts: file.contacts.map((x) =>
                              x.id === contact.id ? { ...x, relation: e.target.value } : x,
                            ),
                          })
                        }
                      />
                      <button
                        type="button"
                        className="dmap-btn--danger"
                        onClick={() =>
                          mutate({ ...file, contacts: file.contacts.filter((x) => x.id !== contact.id) })
                        }
                      >
                        Remove
                      </button>
                    </div>
                    <div className="dmap-row">
                      <input
                        type="text"
                        value={contact.address}
                        placeholder="Address"
                        aria-label="Contact address"
                        onChange={(e) =>
                          mutate({
                            ...file,
                            contacts: file.contacts.map((x) =>
                              x.id === contact.id ? { ...x, address: e.target.value } : x,
                            ),
                          })
                        }
                      />
                      <input
                        type="text"
                        className="dmap-num"
                        value={contact.phone}
                        placeholder="Phone"
                        aria-label="Contact phone"
                        onChange={(e) =>
                          mutate({
                            ...file,
                            contacts: file.contacts.map((x) =>
                              x.id === contact.id ? { ...x, phone: e.target.value } : x,
                            ),
                          })
                        }
                      />
                    </div>
                    <div className="dmap-row">
                      <input
                        type="text"
                        value={contact.note}
                        placeholder="Note"
                        aria-label="Contact note"
                        onChange={(e) =>
                          mutate({
                            ...file,
                            contacts: file.contacts.map((x) =>
                              x.id === contact.id ? { ...x, note: e.target.value } : x,
                            ),
                          })
                        }
                      />
                      {contact.address.trim() && (
                        <button
                          type="button"
                          onClick={() => {
                            setSearchText(contact.address);
                            setSearchNote(`Finding ${contact.name} — ${contact.address}`);
                            void (async () => {
                              try {
                                const res = await fetch(
                                  `https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&q=${encodeURIComponent(contact.address)}`,
                                  { headers: { Accept: "application/json" } },
                                );
                                const rows = (await res.json()) as Array<{ lat: string; lon: string }>;
                                const hit = rows[0];
                                if (hit) {
                                  flyTo(
                                    { lat: Number.parseFloat(hit.lat), lon: Number.parseFloat(hit.lon) },
                                    15,
                                  );
                                } else {
                                  setSearchNote("That address did not resolve on the map road.");
                                }
                              } catch {
                                setSearchNote("The place-name road did not answer for that address.");
                              }
                            })();
                          }}
                        >
                          Show on the map
                        </button>
                      )}
                    </div>
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() =>
                    mutate({
                      ...file,
                      contacts: [
                        ...file.contacts,
                        { id: newRowId("ct"), name: "", relation: "", address: "", phone: "", note: "" },
                      ],
                    })
                  }
                >
                  Add family or friend
                </button>
              </section>

              {file.cards.map((card) => (
                <AreaIntel key={card.code || card.country} card={card} />
              ))}
            </div>

            <div className="dmap-savebar">
              <button type="button" onClick={() => void save()} disabled={!dirty}>
                Save to the core record
              </button>
              <span className="dmap-note">
                {saveNote ||
                  (dirty
                    ? "Unsaved changes stand on this page only until saved."
                    : "The record stands as saved on the core.")}
              </span>
            </div>
          </>
        )}
      </div>
    </FloatingWindow>
  );
}

function AreaIntel({ card }: { card: AreaCard }) {
  return (
    <section className="dmap-panel dmap-panel--wide">
      <h3>AREA INTELLIGENCE — {card.country.toUpperCase()}</h3>
      <p className="dmap-note">
        Card built {card.builtDate} from the public sources named under each figure. A figure that ages is
        re-checked against its source; a source that stops answering stands UNAVAILABLE, never filled in.
      </p>
      <div className="dmap-intel">
        {card.entries.map((entry) => (
          <article key={entry.id} className="dmap-intel-entry">
            <div className="dmap-intel-head">
              <span className="dmap-intel-label">{entry.label}</span>
              <span className={`dmap-chip dmap-chip--${entry.grade}`}>{INTEL_GRADE_SHORT[entry.grade]}</span>
            </div>
            <div className={`dmap-intel-grade dmap-grade--${entry.grade}`}>{INTEL_GRADE_WORDS[entry.grade]}</div>
            <div className="dmap-intel-value">
              {entry.value ?? "UNAVAILABLE — no figure stands on the record for this."}
            </div>
            {entry.detail && <p className="dmap-intel-detail">{entry.detail}</p>}
            <p className="dmap-intel-source">
              Source:{" "}
              {entry.sourceUrl ? (
                <a href={entry.sourceUrl} target="_blank" rel="noreferrer">
                  {entry.source}
                </a>
              ) : (
                entry.source
              )}{" "}
              · {entry.sourceDate}
            </p>
          </article>
        ))}
      </div>
    </section>
  );
}
