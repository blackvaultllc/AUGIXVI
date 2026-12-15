#!/bin/bash
# OFO'S GIT-TAG ROAD (Grid Phase 3, item 2) — the published chain
# head carried outside the house entirely: once a day, the head
# record in the grid dir is committed into a dedicated checkout of
# the AUGIXVI repo and pushed with an annotated tag
# chain-head-YYYY-MM-DD (signed when a signing key is configured).
# GitHub's copy is outside the box: a later rewrite of the core's
# record cannot reach back and change the tag.
#
# This road arms only when git credentials stand on the core. When
# they do not, the script writes its state into chain-tag-state.json
# (ok:false, reason) and exits clean — the panel reads the state
# and names the wait. It never fabricates a push.
set -u
GRID_DIR="${AUGIE_GRID_DIR:-$HOME/.local/share/augie/grid}"
HEAD_FILE="$GRID_DIR/chain-head.json"
STATE="$GRID_DIR/chain-tag-state.json"
WORK="${CHAIN_TAG_WORK:-$HOME/augie-chain-tags}"
NODE_BIN="${NODE_BIN:-$HOME/.local/node22/bin/node}"

write_state() {
  "$NODE_BIN" -e '
    const fs = require("fs");
    const [path, ok, reason, tag] = process.argv.slice(1);
    fs.writeFileSync(path, JSON.stringify({ atMs: Date.now(), ok: ok === "1", reason, tag: tag || null }));
  ' "$STATE" "$1" "$2" "$3" 2>/dev/null || true
}

[ -f "$HEAD_FILE" ] || { write_state 0 "no chain head published yet" ""; exit 0; }

DATE=$("$NODE_BIN" -e 'console.log(JSON.parse(require("fs").readFileSync(process.argv[1], "utf8")).date)' "$HEAD_FILE" 2>/dev/null)
[ -n "$DATE" ] || { write_state 0 "chain head unreadable" ""; exit 0; }
TAG="chain-head-$DATE"

if ! git -C "$WORK" rev-parse --git-dir >/dev/null 2>&1; then
  write_state 0 "WAITING — CREDENTIALS: no chain-tag checkout stands on the core (the publisher's clone is an owner step)" ""
  exit 0
fi
if git -C "$WORK" tag -l "$TAG" | grep -qx "$TAG"; then
  write_state 1 "already published" "$TAG"
  exit 0
fi

mkdir -p "$WORK/chain-heads"
cp "$HEAD_FILE" "$WORK/chain-heads/$DATE.json"
git -C "$WORK" add "chain-heads/$DATE.json" >/dev/null 2>&1
git -C "$WORK" commit -q -m "Chain head $DATE (Ofo, Grid Phase 3)" >/dev/null 2>&1 || {
  write_state 0 "commit failed on the core — the tag road needs a look" ""; exit 0; }
if git config --get user.signingkey >/dev/null 2>&1; then
  git -C "$WORK" tag -s "$TAG" -m "AUGIXVI grid chain head for $DATE" >/dev/null 2>&1 || {
    write_state 0 "signed tag failed — the signing key needs a look" ""; exit 0; }
else
  git -C "$WORK" tag -a "$TAG" -m "AUGIXVI grid chain head for $DATE" >/dev/null 2>&1 || {
    write_state 0 "tag failed on the core" ""; exit 0; }
fi
if git -C "$WORK" push origin HEAD "refs/tags/$TAG" >/dev/null 2>&1; then
  write_state 1 "published" "$TAG"
else
  write_state 0 "WAITING — CREDENTIALS: the push was refused; the tag stands locally only" "$TAG"
fi
exit 0
