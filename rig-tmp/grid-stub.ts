// Rig stub: the grid wall's server road cannot answer in
// the rig (no operator session, no server) — every read
// rejects, the wall renders its honest could-not-be-read
// state, and the window geometry is measured with it.
const no = async () => {
  throw new Error("rig: no server");
};
export const getGridWall = no;
export const ackGridAlert = no;
export const updateGridIncident = no;
export const exportGridEvidence = no;
export const issueGridApproval = no;
export const runGridAction = no;
export const setGridKillSwitch = no;
