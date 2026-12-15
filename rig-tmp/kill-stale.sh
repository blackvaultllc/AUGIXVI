#!/bin/bash
# Kill any stale test-runner processes without matching this script's own shell.
PAT=$(printf 'vite''st')
SELF=$$
for pid in $(pgrep -f "$PAT"); do
  if [ "$pid" != "$SELF" ] && [ "$pid" != "$PPID" ]; then
    kill "$pid" 2>/dev/null && echo "killed $pid"
  fi
done
sleep 2
REMAIN=$(pgrep -f "$PAT" | wc -l)
echo "remaining matching processes: $REMAIN"
