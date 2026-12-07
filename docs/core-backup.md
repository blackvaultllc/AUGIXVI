# Standing Core Backup (Part H-4, owner order 2026-12-07)

The home core's memory and construct state live in one directory on the
Parrot:

    ~/.local/share/augie/

(core memory JSONL, the gate log, notification replies, the snapshot
stoplight, the Captain's Deck records, the Superintelligence Watch
proposals, the brain benchmark, the Case Room files, and the rest of the
construct's state.)

## The standing backup

A user-level script and timer on the Parrot keep versioned copies:

- Script: `~/bin/augie-core-backup.sh`
- Timer: `augie-core-backup.timer` (systemd user timer, daily, with a
  randomized delay; `Persistent=true` so a missed run catches up at boot)
- Destination: `~/augie-backups/augie-core-<YYYYMMDD-HHMMSS>.tar.gz`
- Retention: the newest 14 archives are kept; older ones are removed by
  the script itself.

Each archive is the whole `~/.local/share/augie/` tree, taken with tar
while the service runs (the stores are append-only JSON/JSONL, so a live
copy is consistent enough for restore; for a byte-exact freeze, stop
`augie.service` first — see below).

## Verify a backup exists

    ls -lt ~/augie-backups/ | head
    systemctl --user list-timers augie-core-backup.timer
    systemctl --user status augie-core-backup.service

## Restore

1. Stop the app so nothing writes during the restore:

       systemctl --user stop augie.service

2. Move the current state aside (never delete it first):

       mv ~/.local/share/augie ~/.local/share/augie.pre-restore-$(date +%Y%m%d-%H%M%S)

3. Unpack the chosen archive into place:

       mkdir -p ~/.local/share/augie
       tar -xzf ~/augie-backups/augie-core-<STAMP>.tar.gz -C ~/.local/share/augie --strip-components=1

   (Archives are rooted at the `augie/` directory itself.)

4. Restart and verify:

       systemctl --user start augie.service
       curl -s -o /dev/null -w '%{http_code}\n' http://127.0.0.1:8081/

   A 200 means the copy is serving; sign in as the operator and open the
   Captain's Deck — its figures are counted from the restored records.

## Notes

- `.env.server` (the app's secrets file in `~/augie-app`) is NOT part of
  this backup and never enters any archive or the git repo. Restore does
  not touch it.
- The git repo (github.com/blackvaultllc/AUGIXVI) holds the construct's
  code only — never the core data, never secrets.
