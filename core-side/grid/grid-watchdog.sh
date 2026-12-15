#!/bin/bash
# THE WATCHER IS WATCHED (Grid Phase 2 — the dead-man leg that
# lives OUTSIDE the app): a systemd timer runs this every 5
# minutes on the Parrot. It reads the grid core's own heartbeat
# from the grid state file. If the watch has been silent for over
# 10 minutes — or augie.service is not active — it (1) leaves an
# alert line the grid runtime drains into the out-of-band outbox
# the moment the watch breathes again, and (2) restarts
# augie.service. If the whole box is down, nothing here can speak:
# that silence is covered only by an external dead-man ping
# (GRID_DEADMAN_URL), which the panel names until it is set.
set -u
GRID_DIR="${AUGIE_GRID_DIR:-$HOME/.local/share/augie/grid}"
STATE="$GRID_DIR/state.json"
PENDING="$GRID_DIR/alerts-pending.jsonl"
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

if [ "$service_state" != "active" ] || [ "$heartbeat_ms" -eq 0 ] || [ "$age" -gt "$STALE_MS" ]; then
  mkdir -p "$GRID_DIR"
  printf '{"atMs": %s, "severity": 4, "key": "watchdog:grid-core", "body": "DEAD-MAN: the grid watch itself is silent (service=%s, heartbeat age=%ss) — the outside watcher is restarting augie.service"}\n' \
    "$NOW_MS" "$service_state" "$(( age / 1000 ))" >> "$PENDING"
  logger -t augie-grid-watchdog "grid watch silent (service=$service_state age=${age}ms) — restarting augie.service"
  systemctl --user restart augie.service || true
fi
exit 0
