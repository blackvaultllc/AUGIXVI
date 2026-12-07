/**
 * THE PRESENTATION STORE (owner order 2026-12-07): when a
 * deity needs to show the operator something — a panel such
 * as PULSE — the deity steps aside and the panel rises in
 * front. This module is the one wire between the panel
 * family and the stage: every FloatingWindow registers
 * itself here while it stands, and the stage reads whether
 * ANY panel stands, so the figure at center steps aside for
 * the whole family at once — PULSE first, and every window
 * built on the same base after it, for every deity's stage.
 *
 * No panel content lives here, and no geometry: the store
 * only counts standing panels. The movement itself is the
 * stylesheet's (§53: the presenting seat), and the rise and
 * fade are the window's own animations.
 */
import { useSyncExternalStore } from "react";

const registrations = new Set<object>();
const listeners = new Set<() => void>();

function emit() {
  for (const listener of listeners) listener();
}

/** A panel takes its stand; the returned function clears
 *  the registration when the panel goes away. Each call is
 *  its own registration, so two panels never mask each
 *  other. */
export function registerPanel(id: string): () => void {
  void id;
  const token = {};
  registrations.add(token);
  emit();
  return () => {
    registrations.delete(token);
    emit();
  };
}

export function anyPanelOpen(): boolean {
  return registrations.size > 0;
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** The stage's read: true while at least one panel stands. */
export function useAnyPanelOpen(): boolean {
  return useSyncExternalStore(subscribe, anyPanelOpen, anyPanelOpen);
}
