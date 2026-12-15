// Rig stub for dnaMark.server — the rig never reads the
// owner's mark; the segment road answers unread, honestly.
export async function getDnaMarkSegment(_args: { data: { offset: number } }) {
  return { read: false as const, offset: 0, bits: "" };
}
