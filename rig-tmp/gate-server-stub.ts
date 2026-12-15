// Gate rig stubs (2026-12-14 gate pass): the bare vite rig
// has no server, so the gate's server roads answer as they
// answer a fresh, unverified arrival — the landing stands
// with the greeting, which is the surface being measured.
export const getSupabaseClientConfig = async () => null;
export const getOperatorBootstrapStatus = async () => ({ configured: false, claimed: false });
export const verifySupabaseOperatorSession = async () => null;
export const getDoorStatus = async () => ({
  available: false,
  recorded: false,
  opened: false,
  strikes: 0,
});
export const recordGateNameAttempt = async () => ({ recorded: false, strikes: 0 });
export const clearDoorStrikesForSession = async () => ({ authorized: false, cleared: false });
export const getOwnerChallenge = async () => null;
export const postOwnerWeighing = async () => undefined;
export const postGateAttempt = async () => undefined;
const rigFn = (f: never) => f;

// Rig stub (this pass): the stage's deck-unlock road — in
// the rig the deck simply stays locked; the gate landing
// being measured never reaches it.
export const attemptDeckUnlock = async () => ({ unlocked: false });
// Rig stub (window rig): the gate log's operator-verified
// reads — in the rig they answer unavailable/empty, and the
// window shows its honest notes. The frame, the dock, and
// the resize machinery being measured are the real ones.
export const getGateNameAttempts = async () => ({ configured: false, authorized: false, available: false, attempts: [] });
export const getDoorFlagged = async () => ({ configured: false, authorized: false, available: false, flagged: [] });
export const getDoorRestrictions = async () => ({ configured: false, authorized: false, available: false, restrictions: [] });
export const releaseDoorRestriction = async () => ({ authorized: false, released: false });

// Rig stub (window rig): the gate log's photo/attempt
// record reads — unavailable in the rig, honestly noted.
export const getGateAttempts = async () => ({ configured: false, authorized: false, available: false, attempts: [] });
export const getGateAttemptPhoto = async () => null;
export const getPhotoChecks = async () => ({ configured: false, authorized: false, available: false, checks: [] });
export const getPhotoCheckPhoto = async () => null;

// ── The react-start/server importers in the gate graph ─────
// (connections / brain pipe / core bridge / book of secrets /
// registry access): the landing never calls them; they exist
// so the rig graph resolves.
export const getConnectionSlots = rigFn(async () => []);
export const saveConnectionSlot = rigFn(async () => ({}));
export const clearConnectionSlot = rigFn(async () => ({}));
export const bootConnections = async () => {};
export const PROVIDER_SECRETS = {};
export const SIMULATED_PROVIDER = "simulated";
export const getCloudKeyStatus = rigFn(async () => ({}));
export const askCloudBrain = rigFn(async () => ({}));
export const speakServer = rigFn(async () => ({}));
export const CORE_BRIDGE_TOKEN_HEADER = "x-core-bridge-token";
export const readServerEnv = () => undefined;
export const getCoreBridgeConfig = () => null;
export const coreBridgeArmed = () => false;
export const bridgeTokenMatches = () => false;
export const parseRelayRecordsView = () => null;
export const relayReadCoreRecords = async () => null;
export const relayAppendCoreRecords = async () => false;
export const writeSecret = rigFn(async () => ({}));
export const readSecrets = rigFn(async () => ({}));
export const hasOperatorRegistry = async () => false;
export const requestOperatorRegistry = async () => null;
export const answerOwnerChallengeFn = rigFn(async () => ({ ok: false }));
export const listTrustedDevices = rigFn(async () => []);
export const postPhotoCheck = rigFn(async () => ({}));
export const verifyOperatorAccess = rigFn(async () => ({ ok: false }));
