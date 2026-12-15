// Rig stub (Security Defense Map pass): the travel-guard server
// road cannot answer in the rig — this stub answers with the
// in-repo seed, exactly what a fresh core answers, so the page
// renders its ready state and the map can be measured live.
// Saves echo the file back the way the core road does.
import { seededTravelGuard, sanitizeTravelGuardFile, type TravelGuardFile } from "../src/avatar/travelGuard";

let standing: TravelGuardFile = seededTravelGuard(Date.now());

export const getTravelGuard = async () => ({ authorized: true, available: true, file: standing });

export const saveTravelGuard = async ({ data }: { data: { file: unknown } }) => {
  standing = { ...sanitizeTravelGuardFile(data.file), updatedAtMs: Date.now() };
  return { authorized: true, available: true, file: standing };
};
