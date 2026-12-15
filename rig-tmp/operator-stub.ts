// Rig stub: no Supabase client config stands in the rig.
export const getSupabaseClientConfig = async () => null;
// Rig stub (this pass): the deck's new defense-record and
// gate-strip roads verify an operator session before they
// read; in the rig there is no session — the reads answer
// "not configured", and the panels show their honest
// unavailable state, which is what the stills measure.
export const verifySupabaseOperatorSession = async () => ({
  configured: false,
  authorized: false,
  operatorName: null,
  operatorFullName: null,
});
export const getOperatorBootstrapStatus = async () => ({ configured: false, claimed: false });
