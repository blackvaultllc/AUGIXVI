#!/bin/bash
# THE WATCHER IS WATCHED (Grid Phase 2 — the dead-man leg that
# lives OUTSIDE the app): a systemd timer runs this every 5
# minutes on the Parrot. It reads the grid core's own heartbeat
# from the grid state file.
#   - augie.service not active            -> alert line + restart.
#   - state file present, heartbeat stale -> alert line + restart.
#   - state file ABSENT (the runtime has never booted — a build
#     or configuration fault a restart cannot cure): alert line
#     at most once an hour, NO restart. (First-night lesson
#     2026-12-14: restarting on an absent heartbeat looped the
#     service every few minutes and cured nothing.)
# The alert line is drained into the out-of-band outbox by the
# grid runtime the moment the watch breathes again. If the whole
# box is down, nothing here can speak: that silence is covered
# only by an external dead-man ping (GRID_DEADMAN_URL), which
# the panel names until it is set.
set -u
GRID_DIR="${AUGIE_GRID_DIR:-$HOME/.local/share/augie/grid}"
STATE="$GRID_DIR/state.json"
PENDING="$GRID_DIR/alerts-pending.jsonl"
MARKER="$GRID_DIR/.watchdog-noboot-alert"
NOW_MS=$(( $(date +%s) * 1000 ))
STALE_MS=600000

heartbeat_ms=0
if [ -f "$STATE" ]; then
  heartbeat_ms=$(python3 - "$STATE" <<'PY' 2>/dev/null || echo 0
import json, sys
try:
    s = json.load(open(sys.argv[1]))
    print(int(s.get("heartbeats", {}).get("grid-core", {}).get("lastSeenMs", 0)))
except Exception:
    print(0)
PY
)
fi

service_state=$(systemctl --user is-active augie.service 2>/dev/null || echo unknown)
age=$(( NOW_MS - heartbeat_ms ))

alert() {
  mkdir -p "$GRID_DIR"
  printf '{"atMs": %s, "severity": 4, "key": "watchdog:grid-core", "body": "%s"}\n' \
    "$NOW_MS" "$1" >> "$PENDING"
  logger -t augie-grid-watchdog "$1"
}

if [ "$service_state" != "active" ]; then
  alert "DEAD-MAN: augie.service is $service_state — the outside watcher is restarting it"
  systemctl --user restart augie.service || true
elif [ ! -f "$STATE" ]; then
  # Runtime never booted: report once an hour, never loop-restart.
  last=0
  [ -f "$MARKER" ] && last=$(cat "$MARKER" 2>/dev/null || echo 0)
  if [ $(( NOW_MS - last )) -gt 3600000 ]; then
    alert "DEAD-MAN: the grid watch has never booted (no state file) while augie.service is active — a build or configuration fault; restarting cannot cure it"
    echo "$NOW_MS" > "$MARKER"
  fi
elif [ "$age" -gt "$STALE_MS" ]; then
  alert "DEAD-MAN: the grid watch itself is silent (heartbeat age=$(( age / 1000 ))s) — the outside watcher is restarting augie.service"
  systemctl --user restart augie.service || true
fi
exit 0
