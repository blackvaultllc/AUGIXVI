import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { useCallback, useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import {
  getOperatorBootstrapStatus,
  getSupabaseClientConfig,
  verifySupabaseOperatorSession,
} from "./operatorAuth.server";
import { AvatarStage } from "./AvatarStage";
import { LOGIN_DISCLAIMER } from "./loginDisclaimer";
import { GateSnapshot } from "./GateSnapshot";
import { OwnerBreachChallenge } from "./OwnerBreachChallenge";
import { getOwnerChallenge, postOwnerWeighing } from "./ownerChallenge.server";
import { SandboxRain } from "./SandboxRain";
import { MummyGuardianDeterrent } from "./MummyGuardian";
import { LearnerHeartDoor } from "./learner/LearnerHeartDoor";
import type { GateAttemptResult } from "./loginGate";
import { postGateAttemptRecord } from "./loginGateClient";
import { godKeyDoorPath, resolveGodKey, type GodKeyMatch } from "./loginDoor";
import {
  clearDoorStrikesForSession,
  getDoorStatus,
  recordGateNameAttempt,
} from "./doorSecurity.server";
import { gateLineForStanding, type GateLine } from "./gateWatch";
import { AugiePresence } from "./AugiePresence";
import { IgboSymbol } from "./IgboSymbols";
import { KING_EMBLEM_SRC, MONTU_BINDING } from "./medallionPortraits";
import {
  browserStorage,
  clearSavedLogin,
  currentDeviceInfo,
  readSavedLogin,
  writeSavedLogin,
  type SavedLogin,
} from "./savedLogin";
import { confirmThisDevice, fetchDeviceStatus } from "./trustedDevice";

type GateState =
  "checking" | "unconfigured" | "signed-out" | "verifying" | "mfa" | "transitioning" | "authorized";
const AUTH_CLIENT_SLOT = "__augixviOperatorAuthClient";

/**
 * The owner's seat — seat 0, the Captain's own (loginDoor.ts:
 * the seats are the record; departmentHeads.ts seat 0 is the
 * owner of the company). The owner override (owner order
 * 2026-12-06 ~16:05 CST) hangs on this seat and nothing else:
 * a door pass for seat 0 — his god's name at the front door,
 * or his saved login on his own device — is the only pass
 * whose snapshot step is waived.
 */
const OWNER_SEAT = 0;

/**
 * THE WORDS OF THE BOND (owner order, voice call 2026-12-14):
 * before the username and password fields, on HIS account and
 * on EVERY agent account, the person signs in by first typing
 * the words of the bond — "Onye kwe, chi ya ekwe", the chi
 * proverb of his people's record (igboOrder.ts, from
 * truth-library-peoples/igbo-odinani.md): "When a person says
 * yes, his chi says yes." The bond is the FIRST step on the
 * sign-in card, ahead of the snapshot and the credential
 * fields. The speaking is forgiving of case, spacing, and the
 * comma — the words are the key, not the typing. A wrong
 * speaking is written into the gate record like every refused
 * attempt (bond-words-refused), and the door never locks on
 * it: the words may be spoken again. Khadija's own door is a
 * separate entry and does not stand on this card — it is
 * untouched by this order.
 */
const BOND_WORDS = "Onye kwe, chi ya ekwe";
function bondWordsMatch(typed: string): boolean {
  const normalize = (value: string) =>
    value
      .toLowerCase()
      .replace(/[^a-z\s]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  return normalize(typed) === normalize(BOND_WORDS);
}
type AuthWindow = Window & { [AUTH_CLIENT_SLOT]?: SupabaseClient | null };
type MfaEnrollment = { qrCode: string; secret: string };

// Credentials come from the build-time import.meta.env values baked by Vite
// when present, and otherwise from the Worker's runtime env via a server
// function (dashboard variables are not baked into the deployed bundle).
function createAuthClientSync(): SupabaseClient | null | undefined {
  if (typeof window === "undefined") return null;
  const authWindow = window as AuthWindow;
  if (AUTH_CLIENT_SLOT in authWindow) return authWindow[AUTH_CLIENT_SLOT] ?? null;

  const url = import.meta.env["VITE_SUPABASE_URL"]?.trim();
  const publishableKey = import.meta.env["VITE_SUPABASE_PUBLISHABLE_KEY"]?.trim();
  if (!url || !publishableKey) return undefined; // try the server runtime env

  const client = createClient(url, publishableKey, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: false,
    },
  });
  authWindow[AUTH_CLIENT_SLOT] = client;
  return client;
}

async function loadAuthClientFromServer(): Promise<SupabaseClient | null> {
  const authWindow = window as AuthWindow;
  let config: { url: string; publishableKey: string } | null = null;
  try {
    config = (await getSupabaseClientConfig()) ?? null;
  } catch {
    config = null;
  }
  const url = config?.url?.trim();
  const publishableKey = config?.publishableKey?.trim();
  if (!url || !publishableKey) {
    authWindow[AUTH_CLIENT_SLOT] = null;
    return null;
  }
  const client = createClient(url, publishableKey, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: false,
    },
  });
  authWindow[AUTH_CLIENT_SLOT] = client;
  return client;
}

/**
 * THE DOOR FRAME (owner order 2026-11-27 ~23:18 CST): every
 * surface before authorization stands on the Matrix rain —
 * the landing is the rain itself, and the secure screen the
 * god-name key opens stands over the same rain. Montu's
 * medallion front has retired by this order; the verification
 * machinery behind the door is unchanged.
 *
 * THE LOGIN'S RAIN IS THE SANDBOX MATRIX (owner order
 * 2026-12-07 13:17 CST, superseding the 3D wall on this
 * surface): the rain from his Matrix Rain Sandbox — gold and
 * red streams, his code spelling down them — is the login
 * background, landing and secure screen alike, full cover
 * across the whole width, behind the name box and the
 * sign-in card, whose own solid grounds keep them readable.
 * The front rain still carries his code, as it always has —
 * now spelled in the streams themselves, the sandbox's way,
 * and the rain's root keeps the data-weave marker the
 * landing has always worn.
 */
function DoorFrame({ weave = false, children }: { weave?: boolean; children?: ReactNode }) {
  return (
    <main className="login-door">
      <SandboxRain surface="outside" variant="page" weave={weave} />
      <div className="login-door__overlay">{children}</div>
      {/* Khadija's heart door lives on the app footer (her order/his
          order 2026-11-21): reachable with no sign-in, leads only to
          her education side, and grants nothing operator-side. The
          heart is a glyph, not words — it stands on the landing
          without breaking the landing's law. */}
      <LearnerHeartDoor />
    </main>
  );
}

/**
 * THE GATE WATCH AT THE LANDING (owner order 2026-12-08):
 * Osiris stands at the gate over the rain — his own living
 * figure, the construct's AugiePresence itself (his idle and
 * speaking clips, the same presence that stands in his panel
 * inside): while his line stands he wears the speaking face;
 * while Montu's line stands he rests at idle and the law
 * speaks. His speech bubble stands under his face with the
 * line: his greeting, his correction, or Montu's word when
 * the count earns it. Montu himself steps in beside the
 * bubble when he speaks — his own face (the portrait bound
 * to his name in medallionPortraits.ts), small at the flank,
 * the law standing next to the keeper. No new faces, no new
 * designs: the construct's own two, at the door.
 */
function GateWatchFigure({ line }: { line: GateLine }) {
  const montuSpeaking = line.speaker === "montu";
  return (
    <div className="login-door__gatewatch">
      <div className="login-door__osiris" data-testid="gate-osiris">
        <AugiePresence
          ready
          avatarState={montuSpeaking ? "IDLE" : "SPEAKING"}
          voiceListening={false}
          acting={false}
          captioned={false}
        />
      </div>
      <div
        className={`login-door__speech login-door__speech--${line.speaker}`}
        role="status"
        aria-label={`${montuSpeaking ? "Montu" : "Osiris"} is saying: ${line.text}`}
        data-testid="gate-speech"
      >
        {montuSpeaking && (
          <img
            className="login-door__montu-face"
            src={MONTU_BINDING.portrait}
            alt=""
            data-testid="gate-montu"
          />
        )}
        <div className="login-door__speech-words">
          <span className="login-door__speech-name">{montuSpeaking ? "Montu" : "Osiris"}</span>
          <p className="login-door__speech-text">{line.text}</p>
        </div>
        <span className="login-door__speech-tail" aria-hidden="true" />
      </div>
    </div>
  );
}

export function OperatorGate() {
  const [initialClient] = useState(createAuthClientSync);
  const [client, setClient] = useState<SupabaseClient | null>(initialClient ?? null);
  // "Settled" means the client question is fully answered: either the
  // build-time env produced a client synchronously, or the server runtime
  // config lookup has finished (with a client or with none). The gate may
  // only declare itself unconfigured once settled — while the server lookup
  // is still in flight the client is merely unknown, not absent. (Online
  // builds carry no build-time env, so without this distinction the gate
  // latched "unconfigured" before the server config ever arrived.)
  const [clientSettled, setClientSettled] = useState(initialClient !== undefined);
  useEffect(() => {
    if (initialClient !== undefined) return; // resolved synchronously
    let cancelled = false;
    void loadAuthClientFromServer().then((resolved) => {
      if (!cancelled) {
        setClient(resolved);
        setClientSettled(true);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [initialClient]);
  const [state, setState] = useState<GateState>("checking");
  const [operatorClaimed, setOperatorClaimed] = useState<boolean | null>(null);
  const [registrationMode, setRegistrationMode] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [mfaFactorId, setMfaFactorId] = useState("");
  const [mfaEnrollment, setMfaEnrollment] = useState<MfaEnrollment | null>(null);
  const [message, setMessage] = useState("");
  // A DENIED attempt at this gate (failed sign-in, an account the
  // registry refuses, a rejected verification code) raises the
  // mummy guardian deterrent on the denial surface (owner order
  // 2026-11-22). Display only — the sign-in flow itself is unchanged.
  const [denied, setDenied] = useState(false);
  const [signOutError, setSignOutError] = useState("");
  const [operatorName, setOperatorName] = useState<string | null>(null);
  const [operatorFullName, setOperatorFullName] = useState<string | null>(null);
  const [deviceStatus, setDeviceStatus] = useState<{ trusted: boolean; ip: string } | null>(null);
  const [busy, setBusy] = useState(false);
  // THE GATE SNAPSHOT (owner orders 2026-12-06: final spec
  // ~15:20 CST, required step ~16:04 CST, owner override
  // ~16:05 CST): the snapshot is a required step at this door
  // for every account but the owner's — the fields stand only
  // after the snapshot is submitted (snapshotSubmitted). For
  // the owner's own door pass (seat 0), the step is waived:
  // the fields stand from the start, the snapshot is taken
  // and saved as usual when the camera gives one, and an
  // entry made with no snapshot is written in the gate log
  // as an owner entry (see recordGateConclusion). Montu's
  // judgment check stays gone for everyone — the snapshot
  // judges nothing, for him or for anyone.
  const [snapshotSubmitted, setSnapshotSubmitted] = useState(false);
  // THE BOND (owner order, voice call 2026-12-14): the words
  // are spoken per sign-in, ahead of everything else on the
  // card. bondGiven opens the rest of the card; bondWrong
  // stands after a wrong speaking, with the field cleared
  // for another try — the door never locks.
  const [bondGiven, setBondGiven] = useState(false);
  const [bondInput, setBondInput] = useState("");
  const [bondWrong, setBondWrong] = useState(false);
  // THE VERIFICATION LANDING (owner order 2026-11-27): the legal
  // text stands cascaded behind ONE button, and the register
  // question carries its turn-away answer — neither is printed on
  // the landing surface.
  const [disclaimerOpen, setDisclaimerOpen] = useState(false);
  const [registerNotice, setRegisterNotice] = useState(false);
  // THE FRONT DOOR (owner order 2026-11-27 ~23:18 CST; the
  // gate watch, 2026-12-08): the landing is the Matrix rain
  // with Osiris standing at the gate on it; a click opens a
  // plain box; the name of the visitor's god is the key.
  // doorMatch is the passed door — null, the gate watch
  // stands. A saved login on this device passes the door on
  // return (see below).
  const [doorMatch, setDoorMatch] = useState<GodKeyMatch | null>(null);
  const [boxOpen, setBoxOpen] = useState(false);
  const [godNameInput, setGodNameInput] = useState("");
  const [savedLogin, setSavedLogin] = useState<SavedLogin | null>(null);
  // THE GATE WATCH (owner order 2026-12-08, superseding the
  // cube law of 2026-11-28): wrong names at this door are
  // still counted per address on the server (doorStrikes.ts),
  // but the count now drives Montu's ladder of SPOKEN lines
  // (gateWatch.ts) instead of a lockout — Osiris corrects,
  // Montu warns at three, the security-team notice stands at
  // five, and the door itself never closes to anyone. The
  // landing asks the server for this address's count on
  // arrival so a warned address meets Montu's standing line,
  // not a fresh greeting. gateJustWrong marks the moment
  // right after a wrong entry, while the count is still
  // below the warning — Osiris's correction stands there.
  const [gateStrikes, setGateStrikes] = useState(0);
  const [gateJustWrong, setGateJustWrong] = useState(false);

  useEffect(() => {
    let cancelled = false;
    getDoorStatus()
      .then((status) => {
        if (cancelled || !status.available) return;
        setGateStrikes(status.strikes);
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, []);

  // A saved login on this device passes the name door on
  // return — straight in, unless they signed out (signing out
  // clears the record; see signOut and the SIGNED_OUT branch).
  // The record passes the NAME door only: the session and the
  // credentials still decide the entry, as they always have.
  useEffect(() => {
    const storage = browserStorage();
    if (!storage) return;
    const saved = readSavedLogin(storage);
    if (!saved) return;
    setSavedLogin(saved);
    const match = resolveGodKey(saved.godName);
    if (match && match.door === "operator" && match.seat === saved.seat) {
      savedDoorPassRef.current = true;
      setDoorMatch(match);
    }
  }, []);

  // The box's answer. A right name for another door crosses to
  // that door (a full-page crossing, like the heart door — no
  // operator state rides along). EVERY attempt, right or
  // wrong, is written into the gate record on the server
  // (recordGateNameAttempt — the server judges the name
  // itself, so the record never rests on the browser's say).
  // A wrong name is answered ALOUD now (the gate watch,
  // gateWatch.ts — superseding the silence of the old law):
  // the box stays open, the standing line becomes Osiris's
  // correction — or Montu's warning or notice, when the
  // server's count has earned them — and the visitor may try
  // again. The door never locks, at any count.
  const submitGodName = useCallback(
    (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      const typed = godNameInput;
      if (!typed.trim()) return;
      const match = resolveGodKey(typed);
      setGodNameInput("");
      if (!match) {
        setGateJustWrong(true);
        // The line answers at once from the local count; the
        // server's count — the record's own — replaces it
        // when the answer lands.
        setGateStrikes((current) => current + 1);
        void recordGateNameAttempt({ data: { nameTried: typed } })
          .then((result) => {
            if (result.available) setGateStrikes(result.strikes);
          })
          .catch(() => undefined);
        return;
      }
      void recordGateNameAttempt({ data: { nameTried: typed } }).catch(() => undefined);
      if (match.door === "operator") {
        setDoorMatch(match);
        setBoxOpen(false);
        return;
      }
      const path = godKeyDoorPath(match.door);
      if (path) window.location.assign(path);
    },
    [godNameInput],
  );

  const saveLoginOnThisDevice = useCallback(() => {
    if (!doorMatch) return;
    const storage = browserStorage();
    if (!storage) return;
    const record: SavedLogin = {
      seat: doorMatch.seat,
      godName: doorMatch.godName,
      personName: doorMatch.personName,
      savedAt: new Date().toISOString(),
      device: currentDeviceInfo(),
    };
    writeSavedLogin(storage, record);
    setSavedLogin(record);
  }, [doorMatch]);

  const forgetThisDevice = useCallback(() => {
    const storage = browserStorage();
    if (storage) clearSavedLogin(storage);
    setSavedLogin(null);
  }, []);

  const gatePhotoRef = useRef<Blob | null>(null);
  const gateArmedRef = useRef(false);
  const gateRecordedRef = useRef(false);
  // The email as typed at this door, mirrored into a ref so
  // the conclusion record (a stable callback) can carry the
  // account for the stoplight on non-owner flows.
  const emailRef = useRef("");
  useEffect(() => {
    emailRef.current = email;
  }, [email]);
  // The door pass, mirrored into a ref so the conclusion
  // record (a stable callback) can tell whose door the flow
  // came through.
  const doorMatchRef = useRef<GodKeyMatch | null>(null);
  useEffect(() => {
    doorMatchRef.current = doorMatch;
  }, [doorMatch]);

  // The bond is spoken per sign-in: when the door pass falls
  // (a sign-out, a door shut by a refused attempt), the words
  // must be spoken again at the next standing of the card.
  useEffect(() => {
    if (!doorMatch) {
      setBondGiven(false);
      setBondInput("");
      setBondWrong(false);
    }
  }, [doorMatch]);

  const submitBond = useCallback(
    (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      if (!bondInput.trim()) return;
      if (bondWordsMatch(bondInput)) {
        setBondGiven(true);
        setBondWrong(false);
        setBondInput("");
        return;
      }
      setBondWrong(true);
      setBondInput("");
      // Written into the gate record like every refused
      // attempt — nothing at his door goes unrecorded. The
      // record never blocks the door: it is fire-and-forget,
      // as every gate record is.
      void postGateAttemptRecord({
        door: "operator",
        result: "bond-words-refused",
        namedAs: null,
        note: "The words of the bond were spoken wrong at the sign-in card. The snapshot and the credential fields never stood; the door did not lock, and the words may be spoken again.",
        photo: null,
      });
    },
    [bondInput],
  );

  // Owner mode: the snapshot panel has settled — picture taken
  // or plainly impossible on this device. Either way the
  // attempt's conclusion will be recorded when the sign-in
  // concludes; the picture never stood in front of his fields.
  const handleSnapshotSettled = useCallback(() => {
    gateArmedRef.current = true;
  }, []);

  // Required mode: the snapshot was taken and submitted. The
  // conclusion record is armed, and the credential fields open.
  const handleSnapshotSubmitted = useCallback(() => {
    gateArmedRef.current = true;
    setSnapshotSubmitted(true);
  }, []);

  // The attempt's concluding record — success or failure — written
  // once per sign-in flow, with the gate snapshot attached when
  // the camera gave one. Only a flow that stood on the sign-in
  // card records one (the snapshot panel arms it); a returning
  // session (no fresh attempt) records nothing.
  //
  // THE OWNER ENTRY (owner order 2026-12-06 ~16:05 CST): when
  // the flow came through the owner's own door (seat 0) and no
  // snapshot rides the record — the camera could not give one,
  // or he simply walked his waived road — the entry is written
  // as an owner entry, so the log shows plainly that the owner
  // came in under the override. His standing rule holds:
  // nothing gets in without his knowledge, and this record is
  // that knowledge. When his camera did give a snapshot, the
  // entry is the ordinary one with the picture attached — the
  // snapshot was taken and saved as usual, and no waiver was
  // needed.
  const recordGateConclusion = useCallback((result: GateAttemptResult) => {
    if (!gateArmedRef.current || gateRecordedRef.current) return null;
    gateRecordedRef.current = true;
    const ownerWaived =
      result === "credentials-fallback" &&
      doorMatchRef.current?.seat === OWNER_SEAT &&
      !gatePhotoRef.current;
    return postGateAttemptRecord({
      door: "operator",
      result: ownerWaived ? "owner-entry" : result,
      namedAs: null,
      note: ownerWaived
        ? "Owner entry under the owner override: the snapshot step is waived for the owner, so his credentials carried the entry with no snapshot submitted. This record is the log of that entry."
        : result === "credentials-fallback"
          ? gatePhotoRef.current
            ? "Credentials carried the entry. The gate snapshot was saved with this attempt in the security log."
            : "Credentials carried the entry. No camera picture could be taken on this device."
          : "The sign-in was refused after the credentials were presented.",
      photo: gatePhotoRef.current,
      // THE STOPLIGHT (owner order 2026-12-07): a non-owner
      // flow's snapshot is graded against that account's own
      // reference pictures, so the record carries the account
      // (the email as typed at this door). The owner's own
      // seat never carries one — his override stands exactly
      // as it is, and his entry never waits on any grading.
      account:
        result === "credentials-fallback" &&
        doorMatchRef.current?.seat !== OWNER_SEAT &&
        emailRef.current.trim()
          ? emailRef.current.trim()
          : null,
    });
  }, []);
  // THE OWNER BREACH CHALLENGE (owner design, voice call
  // 2026-12-09 ~13:10 CST): after his entry has concluded, the
  // snapshot his door saved is weighed against his own pictures
  // (ownerChallenge.server.ts — under his verified session
  // only). A red grade raises the challenge state here, and
  // Ma'at speaks it over his stage (OwnerBreachChallenge). The
  // weighing never stands on his road in: it runs off the
  // concluded entry, and its failure changes nothing he sees.
  const [breachChallenge, setBreachChallenge] = useState<{
    id: string;
    question: string;
    resurfaced: boolean;
    token: string;
  } | null>(null);
  const challengeCheckedTokenRef = useRef("");

  const runOwnerWeighing = useCallback(
    async (accessToken: string, snapshotId: string | null) => {
      try {
        const view = await postOwnerWeighing({ data: { accessToken, snapshotId } });
        if (view.authorized && view.challengeId && view.question) {
          setBreachChallenge({
            id: view.challengeId,
            question: view.question,
            resurfaced: false,
            token: accessToken,
          });
        }
      } catch {
        /* the weighing never breaks the door */
      }
    },
    [],
  );

  const activeAccessTokenRef = useRef("");
  const verifiedTokenRef = useRef("");
  const verifyingTokenRef = useRef("");
  const transitionTimeoutRef = useRef<number | null>(null);
  // THE HALF-SESSION LAW (owner report 2026-12-04 — the sign-in
  // loop): a session that has passed the password but not the
  // code is a HALF-session. Two rules keep it from looping:
  // (1) A cold load (INITIAL_SESSION) that resurrects an
  // MFA-pending half-session does NOT walk back onto the code
  // screen — that stored state is stale by definition (the
  // laptop's 2026-12-01 loop was this same class), so it is
  // signed out and the door stands. A fresh password flow in
  // this tab, a live sign-in event, or the saved-login door
  // pass are the only roads onto the code screen.
  // (2) A rejected code ENDS the half-session — it is signed
  // out, not left in the browser store to resurrect — and the
  // failure is written in the gate record like every other
  // concluded failure. The door shuts, and nothing stale is
  // left behind it.
  // freshFlow: a password sign-in or account setup ran in this
  // tab. authArrival: how the token being verified arrived —
  // "initial" for a cold-load resurrection, "live" for an
  // in-tab sign-in or a verified challenge. savedDoorPass: the
  // saved login on this device passed the name door.
  // internalSignOut: a sign-out WE perform to end a
  // half-session — it must not forget the saved login the way
  // the Captain's own sign-out does.
  const freshFlowRef = useRef(false);
  const authArrivalRef = useRef<"initial" | "live">("initial");
  const savedDoorPassRef = useRef(false);
  const internalSignOutRef = useRef(false);

  // Part 8: ask (once) whether this device + IP is already confirmed,
  // so the sign-in card can say so honestly. Grants nothing by itself.
  useEffect(() => {
    let cancelled = false;
    void fetchDeviceStatus().then((status) => {
      if (!cancelled) setDeviceStatus(status);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const refreshBootstrapStatus = useCallback(async () => {
    try {
      const result = await getOperatorBootstrapStatus();
      if (!result.configured) {
        setOperatorClaimed(null);
        setState("unconfigured");
        return false;
      }
      setOperatorClaimed(result.claimed);
      return true;
    } catch {
      setOperatorClaimed(null);
      setState("unconfigured");
      setMessage("Operator sign-in is unavailable. Please try again later.");
      return false;
    }
  }, []);

  const beginMfa = useCallback(
    async (accessToken: string) => {
      if (
        !client ||
        activeAccessTokenRef.current !== accessToken ||
        verifyingTokenRef.current === accessToken
      ) {
        return;
      }
      verifyingTokenRef.current = accessToken;
      try {
        const { data, error } = await client.auth.mfa.listFactors();
        if (error) throw error;

        // THE FACTOR LAW (owner lockout, 2026-12-05): challenge
        // the NEWEST verified enrollment, never the first on the
        // list. listFactors answers in creation order, so
        // totp[0] is the OLDEST factor on the account — and an
        // account that has enrolled more than once (the gate's
        // own enrollment screen offers a fresh QR whenever no
        // verified factor is found, and every rebuild round
        // could start another) holds its keeper's CURRENT
        // authenticator secret on the newest factor, not the
        // oldest. Challenging the oldest rejects every true
        // code the keeper types, and the half-session law then
        // ends the session and resets the door to the rain —
        // the exact lockout he reported: password accepted, code
        // asked, true code refused, front page. With one factor
        // this changes nothing; with several it is the whole
        // difference.
        const verifiedFactor = [...data.totp].sort((a, b) =>
          b.created_at.localeCompare(a.created_at),
        )[0];
        if (verifiedFactor) {
          setMfaFactorId(verifiedFactor.id);
          setMfaEnrollment(null);
          setCode("");
          setState("mfa");
          return;
        }

        const pendingFactor = data.all.find(
          (factor) => factor.factor_type === "totp" && factor.status === "unverified",
        );
        if (pendingFactor) {
          const { error: unenrollError } = await client.auth.mfa.unenroll({
            factorId: pendingFactor.id,
          });
          if (unenrollError) throw unenrollError;
        }

        const { data: enrollment, error: enrollError } = await client.auth.mfa.enroll({
          factorType: "totp",
          friendlyName: "Operator device",
        });
        if (enrollError) throw enrollError;
        setMfaFactorId(enrollment.id);
        setMfaEnrollment({
          qrCode: enrollment.totp.qr_code,
          secret: enrollment.totp.secret,
        });
        setCode("");
        setState("mfa");
      } catch {
        setState("signed-out");
        setMessage("Multi-factor setup is unavailable. Please sign in and try again.");
      } finally {
        if (verifyingTokenRef.current === accessToken) verifyingTokenRef.current = "";
      }
    },
    [client],
  );

  const verifySession = useCallback(
    async (accessToken: string) => {
      if (
        !client ||
        activeAccessTokenRef.current !== accessToken ||
        verifiedTokenRef.current === accessToken ||
        verifyingTokenRef.current === accessToken
      ) {
        return;
      }
      verifyingTokenRef.current = accessToken;
      setState("verifying");
      setMessage("");
      try {
        const result = await verifySupabaseOperatorSession({ data: { accessToken } });
        if (activeAccessTokenRef.current !== accessToken) return;
        if (!result.configured) {
          await client.auth.signOut();
          setState("unconfigured");
          setOperatorClaimed(null);
          return;
        }
        if (result.requiresMfa) {
          verifyingTokenRef.current = "";
          // THE HALF-SESSION LAW, rule 1 (see the refs above): a
          // cold-load resurrection of an MFA-pending session is
          // stale state, not a flow in progress — sign it out
          // and let the door stand. Only a fresh password flow
          // in this tab, a live sign-in, or the saved-login door
          // pass may walk onto the code screen.
          const staleHalfSession =
            authArrivalRef.current === "initial" &&
            !freshFlowRef.current &&
            !savedDoorPassRef.current;
          if (staleHalfSession) {
            internalSignOutRef.current = true;
            await client.auth.signOut();
            if (activeAccessTokenRef.current === accessToken) {
              activeAccessTokenRef.current = "";
            }
            setState("signed-out");
            return;
          }
          await beginMfa(accessToken);
          return;
        }
        if (!result.authorized) {
          recordGateConclusion("sign-in-failed");
          await client.auth.signOut();
          setOperatorName(null);
          setOperatorFullName(null);
          setOperatorClaimed(true);
          setState("signed-out");
          setDenied(true);
          setMessage("This account is not authorized for operator access.");
          return;
        }
        const conclusion = recordGateConclusion("credentials-fallback");
        // THE WEIGHING (owner breach challenge, 2026-12-09):
        // his entry has concluded — the record above is
        // written and his door has answered. Only now, and
        // only on his own seat, is the snapshot his door saved
        // carried to the weighing under his verified session.
        // A photo the post could not name is not weighed on a
        // guess; no photo at all is weighed as an absence,
        // which the record states plainly.
        if (conclusion && doorMatchRef.current?.seat === OWNER_SEAT) {
          void conclusion
            .then((posted) => {
              if (posted?.photoFile) {
                return runOwnerWeighing(accessToken, posted.photoFile);
              }
              if (!gatePhotoRef.current) {
                return runOwnerWeighing(accessToken, null);
              }
              return undefined;
            })
            .catch(() => undefined);
        }
        setOperatorName(result.operatorName ?? null);
        setOperatorFullName(result.operatorFullName ?? null);
        setOperatorClaimed(true);
        // Part 8: a FULLY verified sign-in (password + registry —
        // the authenticator is optional, owner order 2026-12-06)
        // confirms this device + IP for next time. Best-effort — the
        // confirmation layer never blocks entry.
        void confirmThisDevice(accessToken);
        // The same full verification clears this address's door
        // strikes (doorStrikes.ts): the cube guards the door
        // against strangers, never against its verified keeper.
        // Best-effort, like the device confirmation above.
        void clearDoorStrikesForSession({ data: { accessToken } }).catch(() => undefined);
        setGateStrikes(0);
        setGateJustWrong(false);
        verifiedTokenRef.current = accessToken;
        setState("transitioning");
        transitionTimeoutRef.current = window.setTimeout(() => {
          if (activeAccessTokenRef.current === accessToken) setState("authorized");
        }, 900);
      } catch {
        if (activeAccessTokenRef.current === accessToken) {
          setState("signed-out");
          setMessage("Unable to verify the operator session. Please try again.");
        }
      } finally {
        if (verifyingTokenRef.current === accessToken) verifyingTokenRef.current = "";
      }
    },
    [beginMfa, client, recordGateConclusion, runOwnerWeighing],
  );

  useEffect(() => {
    if (!client) {
      // No client yet: only a settled lookup means sign-in is genuinely
      // unconfigured. While the server config is still loading, stay on the
      // "checking" state instead of latching the unconfigured screen.
      if (clientSettled) setState("unconfigured");
      return;
    }
    let active = true;
    void refreshBootstrapStatus();
    const {
      data: { subscription },
    } = client.auth.onAuthStateChange((event, session) => {
      if (!active) return;
      if (event === "SIGNED_OUT" || !session) {
        activeAccessTokenRef.current = "";
        verifiedTokenRef.current = "";
        verifyingTokenRef.current = "";
        freshFlowRef.current = false;
        authArrivalRef.current = "initial";
        // A real sign-out ends the saved login on this device —
        // "unless they sign out" (owner order 2026-11-27). A
        // mere empty session at load is not a sign-out and
        // clears nothing. Neither is OUR sign-out of a stale
        // half-session (the half-session law): the device record
        // is the Captain's standing pass, not the half-session's
        // to forfeit.
        if (event === "SIGNED_OUT") {
          const internal = internalSignOutRef.current;
          internalSignOutRef.current = false;
          if (!internal) {
            const storage = browserStorage();
            if (storage) clearSavedLogin(storage);
            setSavedLogin(null);
            savedDoorPassRef.current = false;
          }
          setDoorMatch(null);
        }
        gatePhotoRef.current = null;
        gateArmedRef.current = false;
        gateRecordedRef.current = false;
        setBreachChallenge(null);
        challengeCheckedTokenRef.current = "";
        if (transitionTimeoutRef.current !== null) {
          window.clearTimeout(transitionTimeoutRef.current);
          transitionTimeoutRef.current = null;
        }
        setOperatorName(null);
        setOperatorFullName(null);
        setMfaFactorId("");
        setMfaEnrollment(null);
        setState((current) => (current === "unconfigured" ? current : "signed-out"));
        return;
      }
      activeAccessTokenRef.current = session.access_token;
      // How this token arrived (the half-session law): a cold
      // load's INITIAL_SESSION is a resurrection; a sign-in or a
      // verified challenge in this tab is live. A token refresh
      // never promotes a resurrection into a live arrival.
      if (event === "SIGNED_IN" || event === "MFA_CHALLENGE_VERIFIED") {
        authArrivalRef.current = "live";
      } else if (event === "INITIAL_SESSION") {
        authArrivalRef.current = "initial";
      }
      if (
        event === "INITIAL_SESSION" ||
        event === "SIGNED_IN" ||
        event === "TOKEN_REFRESHED" ||
        event === "MFA_CHALLENGE_VERIFIED"
      ) {
        window.setTimeout(() => {
          if (active && activeAccessTokenRef.current === session.access_token) {
            void verifySession(session.access_token);
          }
        }, 0);
      }
    });

    return () => {
      active = false;
      subscription.unsubscribe();
      if (transitionTimeoutRef.current !== null) {
        window.clearTimeout(transitionTimeoutRef.current);
      }
    };
  }, [client, clientSettled, refreshBootstrapStatus, verifySession]);

  // A STANDING CHALLENGE RESURFACES (owner breach challenge,
  // 2026-12-09): when his stage opens and a challenge from an
  // earlier sign-in still stands unanswered, it is asked again
  // here — the spoken alert at his next true sign-in. Checked
  // once per verified token; a challenge this session's own
  // weighing raises is never overwritten by its resurfaced twin.
  useEffect(() => {
    if (state !== "authorized") return;
    const token = activeAccessTokenRef.current;
    if (!token || challengeCheckedTokenRef.current === token) return;
    challengeCheckedTokenRef.current = token;
    void getOwnerChallenge({ data: { accessToken: token } })
      .then((view) => {
        if (view.authorized && view.challengeId && view.question) {
          const challengeId = view.challengeId;
          const question = view.question;
          setBreachChallenge((current) =>
            current
              ? current
              : { id: challengeId, question, resurfaced: true, token },
          );
        }
      })
      .catch(() => undefined);
  }, [state]);

  // NO BUTTONS FOR THE UNVERIFIED (owner order 2026-11-28
  // ~00:50 CST): a session that got past the name but cannot
  // complete the verification does not keep a screen of
  // sign-in buttons to poke at. A concluded failure shuts the
  // door: the rain stands, nothing is presented, and the way
  // back in is the door itself — the god-name, which is never
  // a strike when it is right. The owner is never locked out:
  // his name opens the door again, as it always has.
  const returnToRain = useCallback(() => {
    gatePhotoRef.current = null;
    gateArmedRef.current = false;
    gateRecordedRef.current = false;
    setDenied(false);
    setMessage("");
    setEmail("");
    setPassword("");
    setCode("");
    setDoorMatch(null);
    setBoxOpen(false);
    setGateJustWrong(false);
  }, []);

  async function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!client || busy) return;
    setBusy(true);
    setMessage("");
    setDenied(false);
    setSignOutError("");
    try {
      const { data, error } = await client.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      setPassword("");
      if (error || !data.session) {
        recordGateConclusion("sign-in-failed");
        // A failed sign-in is a concluded verification failure:
        // the door shuts and the rain stands (see returnToRain).
        returnToRain();
        return;
      }
      activeAccessTokenRef.current = data.session.access_token;
      freshFlowRef.current = true;
      await verifySession(data.session.access_token);
    } catch {
      setMessage("Sign-in is unavailable. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  async function createOperatorAccount(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!client || busy || operatorClaimed !== false) return;
    setBusy(true);
    setMessage("");
    try {
      const bootstrapStatus = await getOperatorBootstrapStatus();
      if (!bootstrapStatus.configured) {
        setOperatorClaimed(null);
        setState("unconfigured");
        return;
      }
      if (bootstrapStatus.claimed) {
        setOperatorClaimed(true);
        setRegistrationMode(false);
        setMessage("The operator account is already set up. Sign in to continue.");
        return;
      }
      const { data, error } = await client.auth.signUp({
        email: email.trim(),
        password,
      });
      setPassword("");
      if (error) {
        setMessage("Operator account setup failed. Check the details and try again.");
        return;
      }
      if (!data.session) {
        setRegistrationMode(false);
        setMessage("Check the confirmation email, then sign in to finish setup.");
        return;
      }
      activeAccessTokenRef.current = data.session.access_token;
      freshFlowRef.current = true;
      await verifySession(data.session.access_token);
    } catch {
      setMessage("Operator account setup is unavailable. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  async function verifyMfa(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!client || busy || !mfaFactorId) return;
    setBusy(true);
    setMessage("");
    setDenied(false);
    try {
      const { data, error } = await client.auth.mfa.challengeAndVerify({
        factorId: mfaFactorId,
        code,
      });
      if (error || !data.access_token) {
        // A rejected code is a concluded verification failure:
        // the door shuts and the rain stands (see returnToRain).
        // THE HALF-SESSION LAW, rule 2: the half-session is
        // ENDED, not left in the browser store — left in place
        // it resurrected on the next load straight onto the
        // code screen, and the failure became a loop with no
        // trace (owner report 2026-12-04). The conclusion is
        // recorded like every other concluded failure, the
        // half-session is signed out (our sign-out, so the
        // saved login on this device stands), and the next
        // sign-in runs the full gate again from the password.
        recordGateConclusion("sign-in-failed");
        internalSignOutRef.current = true;
        await client.auth.signOut();
        returnToRain();
        setState("signed-out");
        return;
      }
      setCode("");
      activeAccessTokenRef.current = data.access_token;
      await verifySession(data.access_token);
    } catch {
      setMessage("Multi-factor verification failed. Check the code and try again.");
    } finally {
      setBusy(false);
    }
  }

  async function signOut() {
    if (!client) return;
    setSignOutError("");
    try {
      const { error } = await client.auth.signOut();
      if (error) throw error;
      activeAccessTokenRef.current = "";
      verifiedTokenRef.current = "";
      verifyingTokenRef.current = "";
      setBreachChallenge(null);
      challengeCheckedTokenRef.current = "";
      setOperatorName(null);
      setOperatorFullName(null);
      // Signing out ends the saved login on this device and
      // shuts the name door behind him — the next visit starts
      // at the rain, like any other.
      forgetThisDevice();
      setDoorMatch(null);
      setState("signed-out");
    } catch {
      setSignOutError("Sign-out failed. The current session is still active.");
    }
  }

  if (state === "authorized") {
    return (
      <>
        <AvatarStage
          onSignOut={signOut}
          operatorFullName={operatorFullName}
          operatorName={operatorName}
          signOutError={signOutError}
        />
        {breachChallenge && (
          <OwnerBreachChallenge
            accessToken={breachChallenge.token}
            challengeId={breachChallenge.id}
            question={breachChallenge.question}
            resurfaced={breachChallenge.resurfaced}
            onStoodDown={() => setBreachChallenge(null)}
          />
        )}
      </>
    );
  }

  if (state === "transitioning") {
    return <main className="operator-auth-transition" aria-label="Opening operator interface" />;
  }

  // THE LANDING (owner order 2026-11-27 ~23:18 CST; the gate
  // watch, owner order 2026-12-08): until the god-name key
  // passes, the screen is the Matrix rain — the sandbox rain
  // (owner order 2026-12-07: gold and red streams, his code
  // in the streams) — and OSIRIS STANDS AT THE GATE on it,
  // speaking the gate's lines from his bubble (GateWatchFigure
  // above; gateWatch.ts carries the words). The 2026-11-27
  // law of the bare, silent rain is superseded by his word:
  // the keeper is present and he speaks — his greeting tells
  // the visitor to enter their deity's name, his correction
  // answers a wrong name plainly, and Montu's warning and
  // notice stand when the count earns them. No company
  // information stands here beyond the keeper himself. A
  // session still resolving behind the door changes nothing
  // the visitor sees; a session that verifies never sees the
  // box at all. An MFA challenge already in flight means a
  // live session is mid-verification — that stands inside the
  // door, not at the rain.
  if (!doorMatch && state !== "mfa") {
    const gateLine = gateLineForStanding(gateStrikes, gateJustWrong);
    return (
      <DoorFrame weave>
        <div
          className="login-door__hit"
          data-testid="login-wall"
          role="button"
          tabIndex={0}
          aria-label="At the door"
          onClick={() => setBoxOpen(true)}
          onKeyDown={(event) => {
            if (event.target !== event.currentTarget) return;
            if (event.key === "Enter" || event.key === " ") {
              event.preventDefault();
              setBoxOpen(true);
            }
          }}
        >
          <div className="login-door__gate">
            {/* THE KING'S EMBLEM AT HIS GATE (owner order,
                voice call 2026-12-14): the emblem he ruled
                perfect stands at the landing gate too, above
                the watcher — his mark on his own door: the
                gold sun, the black wings tipped in gold over
                deep red, the cube beneath, in the gold ring.
                A symbol, not a face, under his standing
                order. It changes nothing of the gate's law. */}
            <img
              className="login-door__king-emblem king-emblem-animated"
              src={KING_EMBLEM_SRC}
              alt=""
              data-testid="gate-king-emblem"
            />
            {/* THE GATE WATCHER (owner order, voice call
                2026-12-14): Amadioha watches this gate —
                "put the thunder one that watches the gate
                as well, so people trying to get in... get
                his depiction as best as possible." By his
                people's way the depiction is his SYMBOL:
                the white ram and the thunderbolt, in red,
                drawn in gold lines in the medallion frame
                above the keeper — no face, no figure. His
                name and his domain stand under it, from
                the record (igboOrder.ts). The gate's own
                law is untouched by his standing here: the
                entry name, the passcode, the snapshot,
                and the owner override stand exactly as
                they were. */}
            <div className="login-door__watcher" data-testid="gate-amadioha">
              <IgboSymbol id="amadioha" className="login-door__watcher-symbol" />
              <span className="login-door__watcher-name">AMADIOHA</span>
              <span className="login-door__watcher-line">
                Thunder and lightning — the swift judge
              </span>
            </div>
            <GateWatchFigure line={gateLine} />
            {boxOpen && (
              <form
                className="login-door__box"
                onSubmit={submitGodName}
                onClick={(event) => event.stopPropagation()}
              >
                {/* A PLAIN BOX — no label text, no placeholder, no
                    hint. The accessible name is for screen readers
                    only; Osiris's bubble above it carries the
                    door's spoken instruction. */}
                <input
                  aria-label="The name of your god"
                  autoComplete="off"
                  autoCorrect="off"
                  autoCapitalize="off"
                  spellCheck={false}
                  autoFocus
                  value={godNameInput}
                  onChange={(event) => setGodNameInput(event.target.value)}
                />
              </form>
            )}
          </div>
        </div>
      </DoorFrame>
    );
  }

  if (state === "checking" || state === "verifying") {
    return (
      <DoorFrame>
        <section className="operator-auth__card" aria-live="polite">
          <p>
            {state === "checking" ? "Checking operator session…" : "Verifying operator access…"}
          </p>
        </section>
      </DoorFrame>
    );
  }

  if (state === "unconfigured") {
    return (
      <DoorFrame>
        <section className="operator-auth__card" aria-labelledby="operator-auth-title">
          <h1 id="operator-auth-title">Sign-in not configured</h1>
          <p>
            Operator sign-in is unavailable until Supabase Auth and the operator registry are
            configured.
          </p>
          {message && (
            <p className="operator-auth__error" role="alert">
              {message}
            </p>
          )}
        </section>
      </DoorFrame>
    );
  }

  if (state === "mfa") {
    return (
      <DoorFrame>
        <section className="operator-auth__card" aria-labelledby="operator-auth-title">
          <h1 id="operator-auth-title">Two-step verification</h1>
          {mfaEnrollment ? (
            <div className="operator-auth__enrollment">
              <p>Scan this code with an authenticator app, or enter the setup key manually.</p>
              <img src={mfaEnrollment.qrCode} alt="Authenticator setup QR code" />
              <code>{mfaEnrollment.secret}</code>
            </div>
          ) : (
            <p>Enter the current code from your authenticator app.</p>
          )}
          {deviceStatus?.trusted && (
            <p className="operator-auth__device">
              This device is confirmed — your code is the last step.
            </p>
          )}
          <form className="operator-auth__form" onSubmit={(event) => void verifyMfa(event)}>
            <label>
              Verification code
              <input
                autoComplete="one-time-code"
                inputMode="numeric"
                maxLength={8}
                pattern="[0-9]{6,8}"
                value={code}
                onChange={(event) => setCode(event.target.value.replace(/\D/g, "").slice(0, 8))}
                required
              />
            </label>
            {denied && <MummyGuardianDeterrent />}
            {message && (
              <p className="operator-auth__error" role="alert">
                {message}
              </p>
            )}
            <button type="submit" disabled={busy || code.length < 6}>
              {busy ? "Verifying…" : "Verify"}
            </button>
          </form>
        </section>
      </DoorFrame>
    );
  }

  // THE DOOR, WHOLE (owner orders 2026-12-06: final spec
  // ~15:20 CST, required step ~16:04 CST, owner override
  // ~16:05 CST): on the secure screen behind the god-name
  // door, the gate snapshot stands first, with the legal
  // disclosure on it. For every account but the owner's, the
  // credential fields stand only after the snapshot is
  // submitted — no snapshot, no entry — and Montu's judgment
  // check (badge scan, ID upload, voice verdict) stays gone:
  // the snapshot judges nothing. For the owner's own door
  // pass (seat 0), the step is waived and the fields stand
  // from the start; the authenticator is optional only, never
  // required at this door (the server keeps the same law:
  // operatorAuth.server.ts). Registration (the one-time
  // first-account setup) keeps its own form, as before — the
  // owner is never locked out.
  const ownerDoor = doorMatch?.seat === OWNER_SEAT;
  const fieldsOpen = registrationMode || ownerDoor || snapshotSubmitted;

  return (
    <DoorFrame>
      <section className="operator-auth__card" aria-labelledby="operator-auth-title">
        <h1 id="operator-auth-title">
          {registrationMode ? "Set up operator account" : "Operator sign-in"}
        </h1>
        <p>
          {registrationMode
            ? "Create the first operator account for this installation."
            : "Sign in to continue."}
        </p>
        {!registrationMode && !bondGiven ? (
          <form className="operator-auth__form" onSubmit={submitBond}>
            {/* THE WORDS OF THE BOND (owner order, voice call
                2026-12-14): the first step on this card — ahead
                of the snapshot and ahead of the credential
                fields — on his account and on every agent
                account. The words themselves are not printed
                here: his people know them. */}
            <p>First, the words of the bond — type them, and the sign-in stands.</p>
            <label>
              The words of the bond
              <input
                autoComplete="off"
                autoCorrect="off"
                autoCapitalize="off"
                spellCheck={false}
                autoFocus
                value={bondInput}
                onChange={(event) => setBondInput(event.target.value)}
                required
              />
            </label>
            {bondWrong && (
              <p className="operator-auth__error" role="alert">
                Those are not the words of the bond. The door does not lock — speak
                them again.
              </p>
            )}
            <button type="submit">Speak the bond</button>
          </form>
        ) : (
          <>
        {!registrationMode && (
          <GateSnapshot
            mode={ownerDoor ? "owner" : "required"}
            onSnapshot={(photo) => {
              gatePhotoRef.current = photo;
            }}
            onSubmitted={handleSnapshotSubmitted}
            onSettled={handleSnapshotSettled}
          />
        )}
        {fieldsOpen && (
          <form
            className="operator-auth__form"
            onSubmit={(event) =>
              void (registrationMode ? createOperatorAccount(event) : signIn(event))
            }
          >
            <label>
              Email
              <input
                autoComplete="username"
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
              />
            </label>
            <label>
              Password
              <input
                autoComplete={registrationMode ? "new-password" : "current-password"}
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                minLength={8}
                required
              />
            </label>
            {denied && !registrationMode && <MummyGuardianDeterrent />}
            {message && (
              <p className="operator-auth__error" role="alert">
                {message}
              </p>
            )}
            <button type="submit" disabled={busy}>
              {busy
                ? registrationMode
                  ? "Setting up…"
                  : "Signing in…"
                : registrationMode
                  ? "Create operator account"
                  : "Sign in"}
            </button>
          </form>
        )}
          </>
        )}
        {operatorClaimed === false && (
          <button
            className="operator-auth__mode"
            type="button"
            onClick={() => {
              setRegistrationMode((current) => !current);
              setMessage("");
            }}
          >
            {registrationMode ? "Back to sign in" : "Set up first operator account"}
          </button>
        )}
        {/* THE REGISTER TURN-AWAY (owner order 2026-11-27): a
            stranger who comes looking to register meets this
            answer and turns around. */}
        {!registrationMode && (
          <div className="operator-auth__register">
            <button
              className="operator-auth__mode"
              type="button"
              aria-expanded={registerNotice}
              onClick={() => setRegisterNotice((current) => !current)}
            >
              Do you need to register?
            </button>
            {registerNotice && (
              <p className="operator-auth__device" role="status">
                Registrations are down until further notice.
              </p>
            )}
          </div>
        )}
        {/* THE LOGIN DISCLAIMER, CASCADED (Captain's order
            2026-11-26 for the words; owner order 2026-11-27 for
            the cascade): authorized access only, camera and
            microphone on attempt, a photograph recorded with the
            time, entry or not, attempts logged and preserved —
            plus the device-confirmation words. All of it stands
            behind ONE button, never printed on the landing. The
            text lives in ONE constant (LOGIN_DISCLAIMER,
            loginDisclaimer.ts). */}
        <div className="operator-auth__disclaimer">
          <button
            className="operator-auth__disclaimer-toggle"
            type="button"
            aria-expanded={disclaimerOpen}
            onClick={() => setDisclaimerOpen((current) => !current)}
          >
            Disclaimer and legal notice
          </button>
          {disclaimerOpen && (
            <aside aria-label="Login disclaimer">
              {!registrationMode && deviceStatus && (
                <p className="operator-auth__device">
                  {deviceStatus.trusted
                    ? `This device is confirmed (IP ${deviceStatus.ip}). Welcome back — email and password, then your authenticator code. No extra steps, no checkbox.`
                    : "This device or network is not confirmed yet, so full verification applies. After a successful sign-in this device is confirmed automatically — there is no checkbox and nothing extra to click."}
                </p>
              )}
              <h2>{LOGIN_DISCLAIMER.title}</h2>
              {LOGIN_DISCLAIMER.lines.map((line) => (
                <p key={line}>{line}</p>
              ))}
            </aside>
          )}
        </div>
        {/* PER-SEAT DOORS (owner order 2026-12-04, superseding
            the link that stood here under the 2026-11-26 order):
            this is the OPERATOR's sign-in and it shows no other
            seat's door. Each agent reaches their own sign-in the
            same way the Captain reaches his — they name their
            god at the front door and the door routes them
            straight to their own side (Hathor to the Financial
            Advisor's door at /violet, Osiris to the learner's
            door at /learner; see loginDoor.ts). No door here
            carries a person's name — role titles only. */}
        {/* SAVE MY LOGIN ON THIS DEVICE (owner order 2026-11-27
            ~23:18 CST): the button that makes a return visit
            straight. It records this device and its information
            beside the person whose god-name opened the door;
            the record passes the NAME door on return — the
            session and credentials still decide the entry —
            and signing out forgets the device. */}
        {!registrationMode && doorMatch && (
          <div className="operator-auth__saved-login">
            {savedLogin && savedLogin.seat === doorMatch.seat ? (
              <>
                <p className="operator-auth__device">
                  Your login is saved on this device — next time, the door stands open for you here.
                  Signing out forgets this device.
                </p>
                <button className="operator-auth__mode" type="button" onClick={forgetThisDevice}>
                  Forget this device
                </button>
              </>
            ) : (
              <button className="operator-auth__mode" type="button" onClick={saveLoginOnThisDevice}>
                Save my login on this device
              </button>
            )}
          </div>
        )}
      </section>
    </DoorFrame>
  );
}
