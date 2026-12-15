// Rig stubs for the gate strip's server roads: the rig has
// no operator session and no server, so both reads answer
// as they answer an unverified caller — the strip renders
// its sealed standing, and the layout is measured with it.
export const getGateLog = async () => ({
  configured: true,
  authorized: false,
  available: false,
  entries: [],
  total: 0,
});
export const getStoplightLog = async () => ({
  authorized: false,
  storageAvailable: false,
  entries: [],
});

// Rig stub (this pass): the combat news panel reads the
// Sector Watch log; in the rig it cannot answer, and the
// panel shows its honest UNAVAILABLE state.
export const getSectorWatch = async () => null;
