// Rig stub: the cameras server road cannot answer in the
// rig — reads reject, the surface renders its honest
// could-not-be-read state, geometry is measured with it.
const no = async () => {
  throw new Error("rig: no server");
};
export const getCameras = no;
export const ptzCamera = no;
