// Rig stub for the rain data server fn — the bare vite rig
// cannot resolve TanStack server modules; the rain falls
// with no private tokens in the rig, which is all the
// layout proof needs.
export const getRainData = async () => ({ signedIn: false, tokens: [] as string[] });
