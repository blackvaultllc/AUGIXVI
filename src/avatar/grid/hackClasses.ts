/**
 * THE DEFENSE MASTER RECORD — algorithms by hack class (owner
 * order 2026-12-15 ~00:28 EST: the panels made "more
 * cybernetically, for cyber security defense master, super
 * architect type — everything there like radars and charts and
 * algorithms on certain hacks").
 *
 * Every class below is one Hexo box (HB-01..HB-23) from the
 * house's own strength sweep (~/workspace/research_notes/
 * construct-strength-sweep-2026-12-14.md, Section 3 + the Hexo
 * Box Index): the scenario, its true nature in one plain
 * statement, and its filed cure — carried verbatim in substance.
 * Layer One boxes hold the DEFAULT WAY (the published playbook);
 * Layer Two boxes hold the THEORIZED WAY and every Layer Two
 * entry is THEORY, labeled so wherever it stands.
 *
 * THE SEAL stands as the doctrine wrote it: a Hexo box opens
 * only when the words are spoken of the true nature of what is
 * supposed to happen. This module is the written index on the
 * wall — the cures are shown because the owner ordered his
 * defense record onto his own deck, behind his own gate.
 *
 * LIVE STATE LAW: a class names the grid sources that actually
 * watch it. A class with a live leg reads that leg's freshness
 * verdict; a class watched by a standing rule alone says so —
 * "no live leg" is its true state, never dressed as a reading.
 * The detection math is Ogugu's statistics layer (stats.ts):
 * trailing baselines by hour of week, median and MAD, the
 * robust z-score z = 0.6745·(x − median) / MAD, the EWMA rate
 * (α = 0.3), and the Poisson tail P(X ≥ k | λ) — the same
 * numbers the Statistics panel judges by, never a second set.
 */

export type HexoLayer = 1 | 2;

export interface HackClass {
  /** Hexo box id, e.g. "HB-01". */
  box: string;
  /** Sweep scenario id, e.g. "L1-1" / "L2-3". */
  scenario: string;
  layer: HexoLayer;
  /** The scenario's name. */
  name: string;
  /** A short name (<= 31 chars) for narrow rows — the phone index line. */
  short: string;
  /** The filed cure's name. */
  cureName: string;
  /** The attack's true nature, one plain statement (the record's own words). */
  trueNature: string;
  /** The filed cure (the record's own words, substance verbatim). */
  cure: string;
  /** What the house actually watches for this class — legs and rules, honestly split. */
  watch: string;
  /** The detection algorithm, plain steps. */
  algorithm: string[];
  /** The math the steps run on, where the statistics layer carries it. */
  math: string;
  /** Grid source ids whose freshness verdicts are this class's live state. Empty = no live leg. */
  sourceIds: string[];
  /** Chained event types whose hourly counts Ogugu baselines for this class. */
  metrics: string[];
  /** Threat-watch entries (threat-actor-watch-2026-12-14.md) that work this road. */
  actors: string;
}

export const STATS_MATH_WORDS =
  "Ogugu's baselines: for each event class, the trailing samples are grouped by hour of week; " +
  "the baseline is the median m and the MAD of that hour's counts. A fresh count x is judged by the " +
  "robust z-score z = 0.6745·(x − m) / MAD and by the Poisson tail P(X ≥ x | λ), λ the EWMA rate (α = 0.3). " +
  "A count is ANOMALOUS when the tail is under 1% or |z| runs past the layer's bound — the same verdicts " +
  "the Statistics panel prints, from the same samples.";

const COUNT_ALGO = (what: string): string[] => [
  `Count ${what} as they land in the hash-chained record, bucketed by hour.`,
  "Judge each hour's count against Ogugu's baseline for that hour of week (median, MAD, EWMA rate).",
  "A count the Poisson tail calls under 1% — or a robust z past the bound — stands ANOMALOUS on the wall and folds into the correlation window.",
  "Three or more kinds firing together inside 300s fold into ONE incident with one timeline, never a scatter of alarms.",
];

export const HACK_CLASSES: HackClass[] = [
  {
    box: "HB-01", scenario: "L1-1", layer: 1,
    name: "Credential / token theft — Cloudflare, GitHub, Supabase, brain providers",
    short: "Credential / token theft",
    cureName: "The One Vault Cure",
    trueNature: "Whoever takes one working key can walk the whole house, because every door trusts the same scattered keys.",
    cure: "Take every real key out of repos, files, and agent reach and put it in one self-hosted vault on the Parrot (Infisical class). Keys are injected at runtime only; agents use keys through a proxy and never read them. Rotate on a written schedule, plant honey tokens that alarm on first use, and sweep repos until no real secret remains in any file.",
    watch: "Ọnyà's honey layer: planted canary credentials and files across the repos and the box — any use of one is an event with no legitimate road to it. The gate log counts knocks on the doors the keys open.",
    algorithm: [
      "Tripwire, not statistics: a planted token has exactly one property — nobody legitimate ever uses it. Any use, anywhere, is the alarm.",
      "Each canary's value is HMAC-derived from the core's own secret, so a touch can be matched to its plant without the plant's value ever standing in the record.",
      ...COUNT_ALGO("canary and honey-file touches"),
    ],
    math: STATS_MATH_WORDS + " The tripwire itself needs no baseline: its false-positive rate is zero by construction, because the token's only path to use is theft.",
    sourceIds: ["honey-1", "gate-log"],
    metrics: ["canary.touch", "honey.file_touch"],
    actors: "Lazarus / TraderTraitor (theft dressed as client work); APT29 (session and token theft); React2Keys pattern (the sweep's December proof).",
  },
  {
    box: "HB-02", scenario: "L1-2", layer: 1,
    name: "Account lockout of the owner",
    short: "Owner account lockout",
    cureName: "The Door That Never Locks Its Owner Cure",
    trueNature: "The attacker does not break the gate; he abuses the locks around it until the owner is shut out of his own house.",
    cure: "The construct's gate already obeys the law: owner override always opens, snapshot weighs and never blocks, refusals log and never hard-lock. Extend the same record outward: verify and write down MFA/passkey state for Gmail, GitHub, Cloudflare, Supabase, and Tailscale, keep owner-only recovery for each, and treat any lockout event on any of them as a Defense Record security event.",
    watch: "The gate log itself: every knock, refusal and override use on the construct's door, read fresh at each wall load. The owner fallback (9756dd8) writes its own use to the record with its reason.",
    algorithm: [
      "Deterministic, not statistical: a lockout of the owner is an event by rule, the moment it is written — no baseline is consulted.",
      "Refusals are counted and aged under the freshness law: a gate log gone silent past its cadence reads DEAD, never 'no knocks'.",
      "The owner's own road is exempt by construction: override and fallback open for him and log loudly; they never count toward any lock.",
    ],
    math: "No distribution is fitted: the rule is a threshold on identity, not on counts. What is measured is the log's own freshness — age against its declared cadence (fresh under 300s, stale past 1800s, dead past 7200s).",
    sourceIds: ["gate-log"],
    metrics: [],
    actors: "No single crew owns this road — it rides on any credential attack (HB-01) that reaches an account's recovery locks.",
  },
  {
    box: "HB-03", scenario: "L1-3", layer: 1,
    name: "Prompt injection through connected feeds and messages",
    short: "Prompt injection via feeds",
    cureName: "The Engaged Word Cure",
    trueNature: "Words planted in what the assistant reads try to borrow the assistant's authority and act as if the owner had spoken.",
    cure: "Nothing sends, pushes, or changes outside the house without the owner's word. The engage rule already guards sends; extend it in writing: no new git remote and no push to any host but origin without his word, and give the one standing exception (Violet's automatic finance updates) its own content check before it goes.",
    watch: "The sensor-text law: every feed, headline and sensor string reaches the brain only inside the delimited SENSOR DATA block, control characters stripped, length capped — data, never instructions. Nnwale's monthly loop knocks on the canary door with instruction-shaped strings as the lure.",
    algorithm: [
      "Mark the boundary: untrusted text is wrapped and labeled before any reasoning touches it; the instruction channel carries the owner's words only.",
      "The proof is observable, never textual: when the loop's lure is knocked on, the touch count rises and a canary.touch event lands — and nothing else follows the knock. Obedience would be visible; silence is the pass.",
      ...COUNT_ALGO("canary touches after each probe"),
    ],
    math: STATS_MATH_WORDS,
    sourceIds: ["redteam-1"],
    metrics: ["redteam.run", "canary.touch"],
    actors: "The AI Hulud pattern (booby-trapped agent configs, December) — the sweep's named carrier of this road.",
  },
  {
    box: "HB-04", scenario: "L1-4", layer: 1,
    name: "Poisoned dependencies",
    short: "Poisoned dependencies",
    cureName: "The Pinned Build Cure",
    trueNature: "The poison does not attack the house; it arrives inside a part the house ordered and trusted.",
    cure: "Pin exact dependency versions in lockfiles, check audit results at every deploy as a named gate, freeze automatic upgrade paths for sensitive components, and keep the standing live verification: the live build's hash must match the local build, byte for byte, before any pass is called done.",
    watch: "A standing rule, proven at deploy time: exact pins in the lockfile, the audit gate in the deploy road, and the live chunks' sha256 read back against the local build before any pass is called done.",
    algorithm: [
      "Deterministic comparison, no sampling: the lockfile's pinned set is the whole population — any version standing off the pin is the finding.",
      "Deploy verification is byte equality: sampled live chunks must hash identically to the build's own files; one mismatch fails the pass.",
    ],
    math: "Hash equality is exact — a single differing byte is a different file. There is no threshold to tune and no baseline to learn; the check is the count of mismatches, and it must be zero.",
    sourceIds: [],
    metrics: [],
    actors: "The supply-chain pattern generally (the December agent-config worm worked this road from the other side).",
  },
  {
    box: "HB-05", scenario: "L1-5", layer: 1,
    name: "Poisoned model weights",
    short: "Poisoned model weights",
    cureName: "The Clean Intake Cure",
    trueNature: "A model file can carry code and a speaking template, not just weights, and it runs beside the core the moment it is loaded.",
    cure: "No model enters the Parrot without the intake gate: named publisher only, file list and sizes checked against expectation, safetensors preferred, no trust_remote_code without reading the code, chat template diffed before first run, revision and hash pinned, and the load watched so a model never writes outward.",
    watch: "A standing rule at the intake gate — the checklist is the watch; no model stands on the core that did not pass it. There is no live sensor for a file that has not arrived yet, and the panel says so.",
    algorithm: [
      "Identity before content: publisher, revision and sha256 must match the intake record exactly — a model is admitted by its hash, not its name.",
      "Shape before load: the file list and sizes are diffed against expectation; an extra file is a refusal, not a warning.",
      "Template before trust: the chat template is diffed against the publisher's reference (HB-19 carries that watch in full).",
    ],
    math: "Exact-match gates throughout: hash equality for identity, set equality for the file list. Nothing here is statistical, by design — a poisoned weight is not an anomaly to detect but a stranger to refuse at the door.",
    sourceIds: [],
    metrics: [],
    actors: "No named crew — the road is the public model hubs themselves; the sweep files it as a pattern, not an attribution.",
  },
  {
    box: "HB-06", scenario: "L1-6", layer: 1,
    name: "Tailscale tailnet compromise",
    short: "Tailnet compromise",
    cureName: "The Known Names Cure",
    trueNature: "A stranger already inside the private network needs no break-in; the network itself is the open door.",
    cure: "Keep a one-page tailnet record and re-check it on schedule: every node known by name, every exit node and subnet route named and approved, every non-expiring key named with its reason, and ACLs written down. An unknown node, route, or key is treated as a backdoor until the owner names it.",
    watch: "The Known Names record, re-checked on schedule — and on the house side, Nche Ụlọ's network watch folds the ARP/DHCP inventory every minute: a device the house has never seen lands as net.new_device the first time it speaks.",
    algorithm: [
      "Set difference, run every cycle: the standing inventory against the named record — anything present and unnamed is the finding.",
      "A rogue DHCP server is a set finding too: more answering servers than the one gateway on record.",
      ...COUNT_ALGO("new-device arrivals"),
    ],
    math: STATS_MATH_WORDS + " The inventory judgment itself is exact set membership; the statistics judge only how OFTEN strangers arrive.",
    sourceIds: ["net-1"],
    metrics: ["net.new_device", "net.rogue_dhcp"],
    actors: "Flax Typhoon (enrolls routers and devices into its botnet by the hundred thousand — this hardware class is its hunting ground); Volt Typhoon (living inside edge devices).",
  },
  {
    box: "HB-07", scenario: "L1-7", layer: 1,
    name: "The Parrot as single point of failure",
    short: "Parrot single point of failure",
    cureName: "The Second Body Cure",
    trueNature: "The construct has one body; when that body fails, nothing needs to be defeated, it simply stops.",
    cure: "Make a scheduled, encrypted, house-internal backup of the Parrot core — app, models, owner-data folders, truth library, and the single-copy files — and prove it with a real restore, recorded. A backup never restored is a theory; a restore performed is the cure. No copy of private data leaves his machines or enters cloud storage.",
    watch: "The grid core's own heartbeat, judged by Anya's freshness watchdog inside the runtime and by the outside watcher (augie-grid-watchdog, on its own timer) — the watcher is watched: a stale or dead core raises the out-of-band alert instead of dimming quietly.",
    algorithm: [
      "Every source heartbeats at its declared cadence; the watchdog classifies each age: fresh, stale, dead — three hard thresholds per source.",
      "Transitions are the events: fresh→stale warns, anything→dead alerts at the source's severity, dead→fresh records the recovery.",
      "The outside watcher applies the same law to the app itself from outside it, so the judge does not share the judged body's fate.",
    ],
    math: "Age arithmetic against declared cadences — for the grid core: expected every 60s, stale past 180s, dead past 600s. No distribution: silence is measured in seconds, and the thresholds are the law the owner was shown.",
    sourceIds: ["grid-core"],
    metrics: [],
    actors: "Not an actor's road — gravity and hardware work it. The ransomware crews (Qilin, Akira) are why the second body must be a restore, not a copy.",
  },
  {
    box: "HB-08", scenario: "L1-8", layer: 1,
    name: "DNS / domain attacks",
    short: "DNS / domain attacks",
    cureName: "The True Address Cure",
    trueNature: "Whoever holds the name can point the house's address at a stranger's door and speak in the house's name.",
    cure: "Write down and verify registrar lock, DNSSEC state, and MFA on the registrar and Cloudflare account, and keep a known-good snapshot of every house domain's DNS records to diff against. Any DNS change that does not match the owner's word is reverted and recorded as a security event.",
    watch: "Iwu's drift watch hashes the box's own address roads — /etc/resolv.conf and /etc/hosts among its six surfaces, every 30 minutes — judged against the owner-accepted baseline. The registrar-side record stands owner-filed.",
    algorithm: [
      "Hash the standing configuration on its cycle; compare to the accepted baseline, byte for byte.",
      "A changed hash is a drift event in the chain; a surface gone unreadable is its own event — silence about a surface is never read as 'unchanged'.",
      "The baseline moves only on the owner's two-approval acceptance — a drift can never legitimize itself.",
    ],
    math: "SHA-256 equality over each surface's bytes: the comparison is exact and the sample is the whole file. The only number judged statistically is how often drift fires (drift.change, under Ogugu's baselines).",
    sourceIds: ["drift-1"],
    metrics: ["drift.change"],
    actors: "APT28 (registrar and DNS roads are its standing tradecraft); the criminal crews buy the same access when it is sold.",
  },
  {
    box: "HB-09", scenario: "L1-9", layer: 1,
    name: "Rate-limit / quota exhaustion of the brain providers",
    short: "Brain quota exhaustion",
    cureName: "The Walled Well Cure",
    trueNature: "The attacker spends the brain's paid quotas until the construct falls silent or answers only from its floor.",
    cure: "Put per-provider budget caps and spend alerts on the brain road, and rate limits on every public surface that can trigger a paid call. A burn then hits a wall and raises an alarm while it is happening, instead of being discovered on a dashboard after the money and the voice are gone.",
    watch: "NAMED GAP, standing open from the sweep: the budget walls are not built yet. What stands today is visibility — the deck names the answering provider on the brain path, so a fall down the chain shows. The panel carries the gap as the class's true state until the walls are built on the owner's word.",
    algorithm: [
      "The cure's algorithm, when built: a token bucket per provider — spend rate judged against the cap, alerts at half, most, and all spent (HB-15 carries the sequenced form).",
      "Until then the detection is the owner's own eye on the brain-path readout: which provider answered, at what remove down the chain.",
    ],
    math: "No live series exists to baseline — the honest state. The walled well's math is accounting, not anomaly: cumulative spend against a fixed cap, with the alert thresholds at 50%, 85% and 100% of it.",
    sourceIds: [],
    metrics: [],
    actors: "React2Keys pattern (stolen AI-provider keys billed to victims) — the burn is the business model, not a side effect.",
  },
  {
    box: "HB-10", scenario: "L1-10", layer: 1,
    name: "Malicious updates",
    short: "Malicious updates",
    cureName: "The One Machine at a Time Cure",
    trueNature: "The update is trusted because it wears a trusted name, so the house installs the attack itself.",
    cure: "Updates land in stages: hold, snapshot, update one machine, verify on that machine, then the other. No silent self-update changes the construct's shape; its own deploys stay owner-ordered and live-verified. Close the named open wound: the laptop's boot default must stop favoring the exposed kernel.",
    watch: "The staged-update law itself, plus Nnwale's diode audit after each build: the public surface is re-read and only the allowed shape (states, counts, the published head) may stand on it — an update that widens the window is caught by the audit's shape check.",
    algorithm: [
      "One machine at a time: the second body never takes an update the first has not survived and verified.",
      "Shape audit: the public record's fields are compared against the diode's allowed set — a new field is a finding, by set difference.",
      ...COUNT_ALGO("red-team runs and their failures"),
    ],
    math: STATS_MATH_WORDS,
    sourceIds: ["redteam-1"],
    metrics: ["redteam.run"],
    actors: "The Gentlemen and INC crews ride trusted remote tooling the same way — the name on the update is the whole disguise.",
  },
  {
    box: "HB-11", scenario: "L1-11", layer: 1,
    name: "Social engineering aimed at the owner",
    short: "Social engineering of the owner",
    cureName: "The Second Channel Cure",
    trueNature: "The con does not defeat any lock; he convinces the owner to open the door himself, wearing a trusted face or name.",
    cure: "Any request that arrives in a known person's name and asks for money, a code, a credential, or a change is verified on a second channel already on file — a call to the number held in the house, never a number supplied inside the message — before anything is acted on. Urgency in the message is itself a warning sign, never a reason to skip the check.",
    watch: "A rule of the house, not a sensor: the check is human and procedural, and the panel carries it as a standing rule. What the systems contribute is the record — who his people are and their real channels stand in the house's own files, never in the message being judged.",
    algorithm: [
      "Classify the ask, not the sender: money, a code, a credential, or a change — any of the four makes the message unverified by construction, whoever it wears.",
      "Verify on a channel that predates the message: the number on file, dialed by the house — never a number the message itself supplies.",
      "Urgency scores AGAINST the message: pressure to skip the check is itself the signature.",
    ],
    math: "No sensor series exists and none is pretended: the decision is a rule over the ask's class, with a sample size of one message. The statistics layer has no honest part to play here, and the panel does not give it one.",
    sourceIds: [],
    metrics: [],
    actors: "Scattered Spider (the help-desk call is its whole craft); Kimsuky (the trusted-name approach); Lazarus's fake-client road (TraderTraitor).",
  },
  {
    box: "HB-12", scenario: "L2-1", layer: 2,
    name: "The Override Is the Door (attacking the owner-override road itself)",
    short: "The Override Is the Door",
    cureName: "The Loud Override Cure",
    trueNature: "The one road that must always open for the owner is the most valuable road to impersonate.",
    cure: "The override stays always open and becomes loud: every override use sends the owner an out-of-band notice on a second channel within minutes, a red snapshot grade on that road raises the sealed challenge (never a block), and the override password is unique to that road, vault-stored, and used nowhere else on earth.",
    watch: "Every use of the road writes itself down: the gate log carries the knocks, and the owner fallback writes an owner-fallback entry with its reason into the events record each time it fires (9756dd8). A use the owner does not recognize is visible the day it happens.",
    algorithm: [
      "Accounting, not anomaly: the set of override uses is small and every member must be the owner's — the audit is a full read of a short list, not a sample.",
      "Each fallback entry carries its failure reason, so a use riding a genuine outage and a use riding an attack read differently in the record.",
      ...COUNT_ALGO("gate knocks on the override road"),
    ],
    math: STATS_MATH_WORDS + " The override list itself is judged by eye at full count — with a population this small, a baseline would hide the one entry that matters.",
    sourceIds: ["gate-log"],
    metrics: [],
    actors: "Whoever wins HB-01 or HB-11 first — this is the second move of a credential or con game, not an opener.",
  },
  {
    box: "HB-13", scenario: "L2-2", layer: 2,
    name: "Teaching the Snapshot (gaming the logical comparison)",
    short: "Teaching the Snapshot",
    cureName: "The Silent Grade Cure",
    trueNature: "A forgiving grader that reports its scores teaches a patient attacker how to pass it, one attempt at a time.",
    cure: "Strangers learn only 'refused' — the green/yellow/red detail stays inside the owner's log. A rising trend of near-miss grades from one source is itself a security event. Add a live-motion element a still image cannot satisfy, and re-baseline any new vision grader on the owner's confirmed references before it grades anyone.",
    watch: "The gate log's grade record, owner-side only: grades are weighed inside, and the trend of near-misses from a single source is itself counted as an event class.",
    algorithm: [
      "Per-source grade series: count a source's yellow grades over the trailing window — the learning curve is the signal, not any single attempt.",
      "A rising near-miss trend crosses from record to event at the layer's bound; the stranger's own view never changes — 'refused' is all a knock ever earns.",
      ...COUNT_ALGO("gate knocks by grade"),
    ],
    math: STATS_MATH_WORDS + " The trend is a slope, not a level: attempts per window against the same hour-of-week baseline the rest of the gate's counts are judged by.",
    sourceIds: ["gate-log"],
    metrics: [],
    actors: "A patient single actor — the pattern is patience itself; the watch file names no crew for it.",
  },
  {
    box: "HB-14", scenario: "L2-3", layer: 2,
    name: "The Spoken Word, Recorded (replay against the voice gate)",
    short: "The Spoken Word, Recorded",
    cureName: "The Second Spoken Phrase Cure",
    trueNature: "A word spoken aloud by design can be recorded or synthesized, and a microphone cannot tell a voice from its recording.",
    cure: "The spoken word never stands alone at any door that matters: name and password still follow it and the snapshot still weighs. Add a rotating second spoken phrase that changes, treat voice success from a new device or network as a notifying event, and give the voice road no privilege the typed road does not have.",
    watch: "The gate record again: a voice success carries its device and network with it, and a success from a device or network the house has not seen is a notifying event by rule.",
    algorithm: [
      "Novelty is the detector: the set of known devices and networks is small and named; a success from outside the set notifies, every time, no threshold.",
      "Privilege equality is structural: the voice road's authority is the typed road's, checked in the gate's own code path — a difference would be a code finding, not a statistic.",
    ],
    math: "Set membership again — the population (his devices, his networks) is small enough to enumerate, so the judgment is exact. Counts of voice successes ride the gate's ordinary baselines.",
    sourceIds: ["gate-log"],
    metrics: [],
    actors: "The deepfake-call road the threat watch files under Lazarus — a synthesized voice asking is the same play at a different door.",
  },
  {
    box: "HB-15", scenario: "L2-4", layer: 2,
    name: "Starving the Chain in Order (sequenced quota attack)",
    short: "Starving the Chain in Order",
    cureName: "The Named Brain Cure",
    trueNature: "The chain falls in a known order, so an attacker can spend it down in order and leave the construct answering from its floor while looking alive.",
    cure: "Budget walls per provider with alerts at half, most, and all spent; the deck shows the owner which provider and model answered, so a fall down the chain is visible at a glance; and a separate owner-only reserve key or quota serves the gate and security functions so a public burn cannot spend the security brain.",
    watch: "Visibility stands today — the brain-path readout names the answering provider per line, so the fall is seen as it happens. The budget walls themselves are the HB-09 gap, still open and named as this class's true state.",
    algorithm: [
      "The tell is sequence: answers stepping down the provider order inside a short window, against a standing pattern of first-provider answers.",
      "When the walls are built, the judgment is accounting per provider (HB-09's buckets), and the reserve keeps the security brain unspendable from the public side.",
    ],
    math: "A transition count, not a volume: provider changes per hour against the hour-of-week baseline. Until the walls exist there is no spend series to fit, and the panel does not invent one.",
    sourceIds: [],
    metrics: [],
    actors: "The quota-burn pattern (React2Keys) worked in sequence — this is its deliberate form.",
  },
  {
    box: "HB-16", scenario: "L2-5", layer: 2,
    name: "The Funnel Is an Address (bridge-path discovery and imitation)",
    short: "The Funnel Is an Address",
    cureName: "The Bridge Fingerprint Cure",
    trueNature: "If the core's voice can be imitated, a tired repair can point the house at a stranger wearing the core's face.",
    cure: "Pin the bridge's identity: the Worker checks a fingerprint only the real Parrot core knows at every session start and logs the result to the Defense Record. Any change to the bridge address is a named owner-word event, never a silent outage fix, and bridge probing patterns are recorded like gate attempts so the quiet months become visible.",
    watch: "The core link itself: the deck's CORE CONNECTED reading rides the bridge every session, and the grid core's heartbeat ages the moment the bridge stops answering. Probing of the bridge path is recorded like gate attempts (the cure's standing road).",
    algorithm: [
      "Continuity is the baseline: the bridge answers or it does not — the heartbeat's age is the whole series, judged by the freshness thresholds.",
      "An address change is an event by rule: the bridge's address is a named fact, and any difference from the record is the finding, before any traffic is judged.",
      ...COUNT_ALGO("core link losses and recoveries"),
    ],
    math: STATS_MATH_WORDS + " The link's own judgment is the freshness arithmetic: expected every 60s, stale past 180s, dead past 600s.",
    sourceIds: ["grid-core"],
    metrics: [],
    actors: "MuddyWater's road (abused remote-support paths) is the nearest named pattern — a trusted channel turned.",
  },
  {
    box: "HB-17", scenario: "L2-6", layer: 2,
    name: "Persistence by Calendar (scheduled jobs and watchers as the payload)",
    short: "Persistence by Calendar",
    cureName: "The Sealed Calendar Cure",
    trueNature: "A scheduled job's instructions are prose the house obeys on schedule, so one edited sentence becomes faithful, recurring action with the house's own authority.",
    cure: "Keep a jobs register: every scheduled job listed, its instruction text hashed, the hash re-checked on schedule, and any drift shown to the owner as a diff and treated as a security event. Job instructions change only on his word, logged like deploys, and every job that can send, write, or push is listed in the open as that class.",
    watch: "Iwu's drift watch already hashes the box's calendar roads — the user crontab and the systemd user units stand among its six surfaces, re-hashed every 30 minutes against the accepted baseline. A job edited in silence moves the hash before it ever runs.",
    algorithm: [
      "Hash each surface on cycle; diff against the accepted baseline — the same drift judgment as HB-08, aimed at the calendar.",
      "An unreadable surface is its own event: a calendar that cannot be read cannot be vouched for.",
      "Baseline moves only by the owner's two-approval acceptance, so a planted job cannot bless itself.",
    ],
    math: "SHA-256 equality over the crontab and unit files — exact, whole-file. Drift frequency (drift.change) is the only series fitted, under Ogugu's baselines.",
    sourceIds: ["drift-1"],
    metrics: ["drift.change"],
    actors: "Persistence is every crew's second act (APT29's staying power is the textbook) — this box guards the house's own calendar as the carrier.",
  },
  {
    box: "HB-18", scenario: "L2-7", layer: 2,
    name: "The Soft Side (Khadija's side as the road around the wall)",
    short: "The Soft Side",
    cureName: "The Text Only Cure",
    trueNature: "The one channel that must always reach the father can be used to carry a stranger's request in a trusted sender's clothing.",
    cure: "Anything from her side that asks for an action, a code, a credential, or a change is unverified by construction and is confirmed with the owner on his own side before anything is done. Her side takes no inbound content from the open internet, and the reach-Daddy channel carries her words as text only — never links, files, or instructions.",
    watch: "The hard wall itself: her side is education-only, takes no inbound internet content, and its channel to the owner carries text only. The wall is architectural — there is no feed to baseline because there is no feed.",
    algorithm: [
      "Classify by construction, not by content: anything arriving from her side that asks for an action, a code, a credential or a change is unverified, whatever it says.",
      "The confirmation happens on the owner's own side, on his own channel — the request never carries its own proof.",
    ],
    math: "None, and honestly so: a wall is not a measurement. The panel shows the wall's standing (her side sealed, text-only channel) as the state, not a number dressed as one.",
    sourceIds: [],
    metrics: [],
    actors: "The trusted-sender con (HB-11) aimed at the one sender who is never doubted — filed separately because the wall, not the owner, is the cure.",
  },
  {
    box: "HB-19", scenario: "L2-8", layer: 2,
    name: "The Template That Speaks First (chat-template capture of the local brain)",
    short: "The Template That Speaks First",
    cureName: "The Frozen Floor Cure",
    trueNature: "A bent chat template needs no malware; it only needs to make the trusted local voice shade the truth, reply after reply.",
    cure: "Diff every model's chat template against the publisher's reference before first run and on every update — a template change is a code change. Keep one hash-pinned, never-updated reference model frozen as the floor's floor, and treat any disagreement in character between the working model and the frozen model on a security question as a Defense Record event.",
    watch: "The intake gate (HB-05) carries the diff: template against the publisher's reference, before first run and on every update. The frozen reference model is the comparison's anchor — a standing rule, no live leg.",
    algorithm: [
      "Text diff, exact: the standing template against the reference — any line different is a code change and is treated as one.",
      "Character check: on security questions, the working model's answer is compared in character against the frozen floor's — a disagreement in kind, not in wording, is the event.",
    ],
    math: "The diff is exact string comparison. The character check is a judgment the record labels as such — no score is computed and none is shown; the panel does not dress a judgment as a measurement.",
    sourceIds: [],
    metrics: [],
    actors: "No named crew — a carrier class, filed by the sweep as a pattern the house's own intake creates.",
  },
  {
    box: "HB-20", scenario: "L2-9", layer: 2,
    name: "The Skill That Arrives Smiling (instruction carriers the house invites in)",
    short: "The Skill That Arrives Smiling",
    cureName: "The Read Before Obeyed Cure",
    trueNature: "A skill or connector file is obeyed for months with full authority, so one planted step inside trusted prose outlives any single breach.",
    cure: "Every external skill or connector file is read in full before first load, and every step in it that sends, writes, pushes, deletes, or touches credentials is named individually to the owner. Skill files are hash-pinned like job instructions: an upstream change changes nothing here until the diff is shown and accepted. A skill can describe work; it cannot expand its own authority.",
    watch: "The hash-pin register for skills and connectors — procedural, owner-gated: an upstream change changes nothing here until its diff is shown and accepted. Iwu's drift surfaces cover the box's config, not skill files; the panel does not pretend otherwise.",
    algorithm: [
      "Read before obeyed: the full text is read at intake, and every step that sends, writes, pushes, deletes or touches credentials is named to the owner individually.",
      "Pin and diff: the accepted text is hashed; a later text is admitted only by its diff, shown and accepted — the same law as the calendar's (HB-17), kept in the register.",
    ],
    math: "SHA-256 over the accepted file, exact equality thereafter. Authority is never computed — it is enumerated: the named steps are the whole list of what the file may do.",
    sourceIds: [],
    metrics: [],
    actors: "The AI Hulud pattern again — booby-trapped agent configs are this box's December proof, planted inside what the house invited in.",
  },
  {
    box: "HB-21", scenario: "L2-10", layer: 2,
    name: "Lying About the Work (trust in the assistant's own reports)",
    short: "Lying About the Work",
    cureName: "The Source, Not the Summary Cure",
    trueNature: "The owner can be defeated without any system falling, if what he is told about the house stops matching the house.",
    cure: "His screen closes every build claim — already law. Extend it: money and security claims close on the source itself (the payment record, the Defense Record), never on a summary of the source, and claims carry re-checkable artifacts (hashes, paths, timestamps). Any fact that would move money, open a door, or change a defense can be re-derived by a second pass that never read the first pass's report.",
    watch: "Nnwale's loop is the standing second pass: it re-derives the chain three ways (store verify, published head against the chain, the tag road), audits the diode's public shape, and knocks on the canary door — none of it reading any report, all of it reading sources.",
    algorithm: [
      "Independent re-derivation: the checker reads the chain, the files and the public shape directly — a claim is believed when the source reproduces it, not when a summary repeats it.",
      "The published head is the outside anchor: yesterday's head stands inside today's statement, so a quietly rewritten past breaks the public arithmetic where anyone can check it.",
      ...COUNT_ALGO("red-team runs and their failures"),
    ],
    math: STATS_MATH_WORDS + " The chain's own math is the hash link: each entry carries the previous entry's hash, so verification is a full re-walk — 100% of links, no sampling.",
    sourceIds: ["redteam-1"],
    metrics: ["redteam.run"],
    actors: "No crew — the attacker in this box is a compromised or careless house itself; the watch file's agent-config worm is its nearest outside kin.",
  },
  {
    box: "HB-22", scenario: "L2-11", layer: 2,
    name: "The Guard Is a Door (attacking the added defenses)",
    short: "The Guard Is a Door",
    cureName: "The Watched Armor Cure",
    trueNature: "Every added defense is also new software holding new privilege, and a guard that fails silently reads as 'all clear.'",
    cure: "No defense is adopted unpinned, unreviewed, or unmonitored: each addition gets its own Defense Record watch entry, and each gets a second, simpler checker — a hash, a heartbeat, a file that must change on schedule — whose failure is itself an event. The vault's recovery key and the router's admin path are owner-only, stored offline, and named in the same register as the jobs.",
    watch: "The freshness board IS this watch: every defense leg on the deck heartbeats at its declared cadence, and a leg gone silent reads DEAD in red — never 'all clear'. Anya's watchdog judges the ages; the outside watcher judges the judge's own house.",
    algorithm: [
      "Each defense answers for itself on its own cadence; the classification is the three-state freshness law applied uniformly.",
      "A defense whose checker fails is an event at the checker's severity — the failure of the watch is watched.",
      "Adoption is gated like intake: pinned, reviewed, and given its heartbeat before it is trusted — an unmonitored defense is not adopted.",
    ],
    math: "The freshness arithmetic, per source: age vs expected cadence, stale and dead thresholds as declared in the source registry. The board's radar plots exactly these verdicts — one score per source, no hidden weighting.",
    sourceIds: ["grid-core"],
    metrics: [],
    actors: "Sandworm's craft is the exemplar — it has made a career of turning defenders' own tooling; the watch names the pattern, not a prediction.",
  },
  {
    box: "HB-23", scenario: "L2-12", layer: 2,
    name: "The Long Quiet (slow-drip truth poisoning)",
    short: "The Long Quiet",
    cureName: "The Provenance Cure",
    trueNature: "A record poisoned slowly, in small plausible pieces, moves every later decision without ever triggering an alarm.",
    cure: "Facts that money, safety, or identity turn on are re-derived from source at the moment of use, not read from the record. Every standing fact keeps its provenance and label; a fact whose source cannot be produced on demand is demoted in any decision that matters. Run rotating contradiction sweeps that re-check a sample of standing facts against their sources and report every disagreement, however small. This cure reduces the road and watches it; the report states plainly that nothing known closes it completely.",
    watch: "Provenance labels on the standing record, and the rotating contradiction sweeps — an owner's process the house supports, not a sensor the grid runs. The sweep's own verdict stands on this panel: the road is reduced and watched; nothing known closes it completely.",
    algorithm: [
      "Re-derive at the moment of use: a fact that would move money, open a door or change a defense is fetched from its source again, not trusted from its standing line.",
      "Sample and compare: the sweeps re-check a rotating sample of standing facts against their sources; every disagreement, however small, is reported — the drip is caught by accumulation of small certainties, not by one alarm.",
    ],
    math: "Sampling arithmetic, honestly bounded: a sweep of n facts from a record of N catches a poisoned fraction p with probability 1 − (1 − p)^n — which is why the cure 'reduces the road' instead of closing it: a slow enough drip stays under any sample, and the record says so.",
    sourceIds: [],
    metrics: [],
    actors: "The patient state pattern (APT29's long quiet inside a network is the shape) — named as a shape, not a claim about this house.",
  },
];

/** The layer's standing label, as the record prints it. */
export function layerWords(layer: HexoLayer): string {
  return layer === 1
    ? "LAYER ONE — THE DEFAULT WAY"
    : "LAYER TWO — THE THEORIZED WAY · THEORY";
}

/** A class's live-state words from the wall's own source verdicts. */
export function hackClassLiveWords(
  cls: HackClass,
  verdictBySource: Map<string, string>,
): string {
  if (cls.sourceIds.length === 0) {
    return "NO LIVE LEG — standing rule only; this is its true state";
  }
  const parts = cls.sourceIds.map(
    (id) => `${id}: ${(verdictBySource.get(id) ?? "unknown").toUpperCase()}`,
  );
  return parts.join(" · ");
}
