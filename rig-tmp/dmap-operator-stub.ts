// Rig stub (Security Defense Map pass): a fake Supabase client
// config stands in the rig so the window's own auth road runs —
// the session itself is seeded into localStorage by the rig
// entry, the way a signed-in browser would hold it.
export const getSupabaseClientConfig = async () => ({
  url: "https://rig.invalid",
  publishableKey: "rig-publishable-key",
});
export const verifySupabaseOperatorSession = async () => ({
  configured: true,
  authorized: true,
  operatorName: "rig",
  operatorFullName: "Rig Operator",
});
export const getOperatorBootstrapStatus = async () => ({ configured: true, claimed: true });
