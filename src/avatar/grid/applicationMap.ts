/**
 * THE APPLICATION LAYER — the MIT xPRO logic APPLIED to this
 * house (owner order 2026-12-15, voice call: "any logic that
 * you find in that that we might need to make our system
 * stronger, better, faster, smarter. For K30 then make sure
 * K30 has it").
 *
 * The Study Area carries the logic as knowledge (mitXpro.ts,
 * from the public pages and primary documents, read whole
 * 2026-12-15). This module carries the same logic as a JUDGMENT
 * of this house: three coverage maps and one application list,
 * standing in the Defense Master area beside the Hexo record
 * they are judged against.
 *
 *  1. THE ATLAS MAP — each of MITRE ATLAS's sixteen tactics
 *     against the standing Hexo boxes (hackClasses.ts) and the
 *     grid's named agents (agents.ts). COVERED names the box,
 *     agent or mechanism that answers the tactic; GAP names
 *     nothing, and its basis says why nothing answers it.
 *  2. THE OWASP MAP — the OWASP Top 10 for LLM Applications
 *     (2025) against the construct's brain road (brainOrder.ts),
 *     its intake gates and the ghost-agent intake
 *     (ghostIntake.server.ts).
 *  3. THE AI RMF MAP — Govern / Map / Measure / Manage against
 *     the construct's standing governance: the owner gate, the
 *     two-approval road (approvals.ts), the hash-chained record
 *     (eventChain.ts, Ofo), the monthly red-team loop (Nnwale).
 *  4. THE K30 LIST — the concrete strengthenings this logic
 *     gives the seat. APPLIED means the item stands in this
 *     build, wired into the defense data by reference or by the
 *     map itself. PROPOSED means it needs its own build or the
 *     owner's word, and says which. Nothing stands APPLIED that
 *     is not in this build.
 *
 * HONESTY LAW, the same as the Hexo record's: no invented
 * coverage. A partial leg is stated as a partial leg inside the
 * basis; it does not promote a GAP to COVERED. Where the
 * house's own record already names a gap (HB-09's unbuilt
 * budget walls), the map carries the gap under the same name.
 */

export type CoverageState = "covered" | "gap";

export interface AtlasMapping {
  /** ATLAS tactic id, e.g. "AML.TA0002". */
  tacticId: string;
  tactic: string;
  /** The adversary's goal, in the study file's words. */
  goal: string;
  state: CoverageState;
  /** The boxes, agents or mechanisms that answer it. Empty on a GAP. */
  answeredBy: string[];
  /** Why the verdict stands — what exists, or why nothing answers it. */
  basis: string;
}

export interface OwaspMapping {
  /** e.g. "LLM01:2025". */
  id: string;
  name: string;
  state: CoverageState;
  answeredBy: string[];
  basis: string;
}

export interface RmfMapping {
  fn: "GOVERN" | "MAP" | "MEASURE" | "MANAGE";
  state: CoverageState;
  answeredBy: string[];
  basis: string;
}

export type K30ApplicationState = "applied" | "proposed";

export interface K30Application {
  title: string;
  state: K30ApplicationState;
  /** What the item gives K30, in plain words. */
  gives: string;
  /** APPLIED: how it stands in this build. PROPOSED: what it still needs. */
  standing: string;
}

export const ATLAS_MAP: AtlasMapping[] = [
  {
    tacticId: "AML.TA0002", tactic: "Reconnaissance",
    goal: "Gather information about the target AI system: architecture, training data, public APIs, vendors.",
    state: "covered",
    answeredBy: ["The Software Diode", "HB-10"],
    basis: "What a stranger can learn from the public surface is bounded by construction: the web zone carries only states, counts and the published chain head — no sensor string, no address, no payload crosses. HB-10's diode audit re-reads that surface after each build and fails the pass on any field outside the allowed shape.",
  },
  {
    tacticId: "AML.TA0003", tactic: "Resource Development",
    goal: "Acquire or create the resources an operation needs: substitute models, adversarial tooling, infrastructure.",
    state: "gap",
    answeredBy: [],
    basis: "This work happens on the adversary's own ground — substitute models, tooling and infrastructure built where the house has no sensor and no reach. Nothing in the house answers it. The house's answer stands downstream, at the moment those resources are used: Initial Access and Execution below.",
  },
  {
    tacticId: "AML.TA0001", tactic: "AI Attack Adaptation",
    goal: "Shape reusable capabilities into attack-ready, target-specific outputs, and reshape them as the attack runs.",
    state: "covered",
    answeredBy: ["HB-13", "HB-03", "Nnwale"],
    basis: "Adaptation against the house's own grader is HB-13's named road: a rising trend of near-miss grades from one source is itself an event, and the stranger never learns the grade he is adapting against. Crafted inputs meet HB-03's sensor-text law, and Nnwale's monthly loop knocks with instruction-shaped lures to prove the adaptation gains nothing.",
  },
  {
    tacticId: "AML.TA0004", tactic: "Initial Access",
    goal: "Gain entry to the AI system or its environment, including by supply-chain compromise.",
    state: "covered",
    answeredBy: ["The Gate", "HB-04", "HB-01"],
    basis: "Entry stands behind the owner's gate — sign-in, the snapshot weighing, and the override law that never locks the owner out. The supply-chain road into it is HB-04's pinned build; the stolen-key road is HB-01's canary watch.",
  },
  {
    tacticId: "AML.TA0000", tactic: "AI Model Access",
    goal: "Reach the model itself, from inference API queries to full access to the model artifact and its weights.",
    state: "covered",
    answeredBy: ["The Gate", "HB-06", "HB-05"],
    basis: "The model answers only through the gated deck and the core's own brain pipe — provider keys server-side only, never in client code. The weights live on the core box behind the tailnet's known-names law (HB-06), and no model stands on the core that did not pass HB-05's intake gate.",
  },
  {
    tacticId: "AML.TA0005", tactic: "Execution",
    goal: "Run adversary-controlled code or logic through the system — LLM Prompt Injection and AI Agent Tool Invocation are its signature techniques.",
    state: "covered",
    answeredBy: ["HB-03", "The Signed-Approval Gate"],
    basis: "Prompt injection is HB-03's road: sensor text is data, never instructions. Tool invocation that would change state runs only on the signed-approval gate — a short-lived, single-use token the owner minted. The model's own words mint nothing.",
  },
  {
    tacticId: "AML.TA0006", tactic: "Persistence",
    goal: "Keep the foothold across sessions, restarts, and retraining — RAG poisoning and backdoored models live here.",
    state: "covered",
    answeredBy: ["HB-17", "HB-05", "HB-19"],
    basis: "The calendar road is HB-17: crontab and unit files hashed on cycle against the owner-accepted baseline. The retraining road is HB-05's intake gate and HB-19's template diff — a backdoored model or a bent template is refused at the door, not discovered in service.",
  },
  {
    tacticId: "AML.TA0012", tactic: "Privilege Escalation",
    goal: "Act with more rights than were granted — the LLM Jailbreak technique stands under this tactic.",
    state: "covered",
    answeredBy: ["The Signed-Approval Gate", "HB-12", "HB-14"],
    basis: "Privilege in this house is token-bound, not prompt-bound: a jailbroken answer still cannot act, because state change consumes owner-minted approvals and sensitive actions consume two. The override road itself is HB-12's loud accounting, and the voice road holds no privilege the typed road does not (HB-14).",
  },
  {
    tacticId: "AML.TA0007", tactic: "Defense Evasion",
    goal: "Avoid AI-enabled and conventional defenses — Evade AI Model is its signature technique.",
    state: "covered",
    answeredBy: ["HB-13", "HB-22"],
    basis: "Evasion of the gate's grader is HB-13's trend watch — the learning curve is the signal. Evasion of the defenses themselves is HB-22's law: every defense leg heartbeats on the freshness board, so a defense that has been slipped or silenced reads DEAD, never 'all clear'.",
  },
  {
    tacticId: "AML.TA0013", tactic: "Credential Access",
    goal: "Steal credentials and access tokens.",
    state: "covered",
    answeredBy: ["HB-01", "Ọnyà"],
    basis: "HB-01's whole road: keys out of repos, files and agent reach into one vault, injected at runtime only — and Ọnyà's planted canary credentials across the repos and the box, each HMAC-derived, so any use of one is an event with no legitimate road to it.",
  },
  {
    tacticId: "AML.TA0008", tactic: "Discovery",
    goal: "Map the model, its ontology, and its environment from inside.",
    state: "covered",
    answeredBy: ["Ofo", "Njikọ"],
    basis: "Discovery from inside cannot be prevented once a stranger is in — it can be made impossible to do silently. Every step lands in Ofo's hash-chained record, and Njikọ folds simultaneous signals inside one window into a single incident with one timeline.",
  },
  {
    tacticId: "AML.TA0015", tactic: "Lateral Movement",
    goal: "Move through connected systems on the AI system's access.",
    state: "covered",
    answeredBy: ["HB-06", "Nche Ụlọ"],
    basis: "Movement rides the network, and the network is inventoried: HB-06's known-names law on the tailnet, and Nche Ụlọ's ARP/DHCP watch — a device the house has never seen lands as an event the first time it speaks, and a rogue DHCP shape is its own finding.",
  },
  {
    tacticId: "AML.TA0009", tactic: "Collection",
    goal: "Gather the AI artifacts and data of interest.",
    state: "covered",
    answeredBy: ["The Software Diode", "The Gate"],
    basis: "The data core is never downloadable and never stands in client code; the web zone receives only the diode's allowed shape. What can be gathered from outside is states and counts — the record itself stays on the core.",
  },
  {
    tacticId: "AML.TA0014", tactic: "Command and Control",
    goal: "Direct the operation's tooling.",
    state: "gap",
    answeredBy: [],
    basis: "HB-16 guards the house's own bridge — its fingerprint and its address — but no standing watch names an adversary's command channels on the house network: no egress-flow watch exists. The gap stands named until that watch is built.",
  },
  {
    tacticId: "AML.TA0010", tactic: "Exfiltration",
    goal: "Take models, data, or prompts out, including through the inference API itself.",
    state: "covered",
    answeredBy: ["The Gate", "The Software Diode"],
    basis: "The only road to the model is the gated deck, and the only shape that crosses to the web zone is the diode's: states, counts, the published head. Models, data and prompts do not ride out through the inference road, because the inference road answers only inside the gate.",
  },
  {
    tacticId: "AML.TA0011", tactic: "Impact",
    goal: "Degrade, deny, or abuse the system: Denial of AI Service, Erode AI Model Integrity, Cost Harvesting.",
    state: "gap",
    answeredBy: [],
    basis: "Two of its three forms stand answered — model-integrity erosion is HB-19's template diff and frozen floor, and denial of the construct is HB-07's second body and heartbeat watch. The third form, cost harvesting, rides the brain-quota road, and HB-09's own record names the budget walls NOT BUILT. Until they stand, this tactic stands GAP.",
  },
];

export const OWASP_MAP: OwaspMapping[] = [
  {
    id: "LLM01:2025", name: "Prompt Injection",
    state: "covered",
    answeredBy: ["HB-03", "The Sensor-Text Law", "Nnwale"],
    basis: "Every feed, headline and sensor string reaches the brain only inside the delimited SENSOR DATA block — control characters stripped, length capped, the block's own markers neutralized — data, never instructions. HB-03's cure adds the engage rule over it, and Nnwale probes the boundary with instruction-shaped lures.",
  },
  {
    id: "LLM02:2025", name: "Sensitive Information Disclosure",
    state: "covered",
    answeredBy: ["The Software Diode", "The Gate"],
    basis: "The seat speaks only inside the gated deck. The public surface carries the diode's shape alone, the data core never stands in client code, and provider keys live server-side only — there is no surface where the model can be asked by a stranger at all.",
  },
  {
    id: "LLM03:2025", name: "Supply Chain",
    state: "covered",
    answeredBy: ["HB-04", "HB-05", "HB-20"],
    basis: "Dependencies pinned in lockfiles and audited at every deploy (HB-04); models admitted by publisher, revision and hash at intake (HB-05); skills and connectors read in full before first load, hash-pinned, their authority enumerated step by step (HB-20). The ghost-agent intake is a keyed machine door that seats nobody on arrival — an application registers as APPLIED, pending the owner's approval.",
  },
  {
    id: "LLM04:2025", name: "Data and Model Poisoning",
    state: "covered",
    answeredBy: ["HB-05", "HB-19", "HB-23"],
    basis: "Weights pass the intake gate; templates are diffed exactly against the publisher's reference before first run and on every update; and the standing record itself is guarded by HB-23's provenance law — a fact whose source cannot be produced on demand is demoted in any decision that matters.",
  },
  {
    id: "LLM05:2025", name: "Improper Output Handling",
    state: "covered",
    answeredBy: ["The Engage Rule", "The Signed-Approval Gate"],
    basis: "Model output never acts directly. Nothing sends, pushes or changes state on the model's word — sends wait for the owner's engage word, and state changes consume owner-minted approval tokens. On this wall itself, headlines print as data and their links are never followed automatically.",
  },
  {
    id: "LLM06:2025", name: "Excessive Agency",
    state: "covered",
    answeredBy: ["The Signed-Approval Gate", "The Agent Registry"],
    basis: "Every self-running leg is named, rostered with its department and its bounded run, and marked AI AGENT — nothing runs unnamed. The actions the construct may only propose stand listed on the gate; sensitive actions take two approvals; and the kill/reset road is itself gated, so agency can be withdrawn as deliberately as it is granted.",
  },
  {
    id: "LLM07:2025", name: "System Prompt Leakage",
    state: "gap",
    answeredBy: [],
    basis: "No standing control names the system prompt itself — no probe tests whether the seat can be made to recite it. What bounds the loss stands by construction: the prompt is assembled on the server, and it carries no keys and no secrets, because provider keys live in the server environment only and never enter the prompt's text. A leak would yield words, not doors. The gap stands named.",
  },
  {
    id: "LLM08:2025", name: "Vector and Embedding Weaknesses",
    state: "gap",
    answeredBy: [],
    basis: "The recall road reads semantic memory across the bridge, but no standing control names the vector store as an attack surface: no intake rule governs what enters recall, and no watch reads it back. HB-05's gate covers model files, not embeddings; HB-23's provenance covers the written record, not the recall store. The gap stands named.",
  },
  {
    id: "LLM09:2025", name: "Misinformation",
    state: "covered",
    answeredBy: ["HB-21", "HB-23"],
    basis: "Claims close on the source, never on a summary: money and security claims re-derive from the record itself, Nnwale re-derives the chain three ways without reading any report, and every study entry the seat can cite carries its standing label — proven, reported, or theory.",
  },
  {
    id: "LLM10:2025", name: "Unbounded Consumption",
    state: "gap",
    answeredBy: [],
    basis: "HB-09's record names this gap itself: the per-provider budget walls are not built yet. What stands is visibility — the brain-path readout names the answering provider on every line, so a fall down the chain shows as it happens. Visibility is not a limit; the gap stands named until the walls are built on the owner's word.",
  },
];

export const RMF_MAP: RmfMapping[] = [
  {
    fn: "GOVERN",
    state: "covered",
    answeredBy: ["The Owner Gate", "The Agent Registry", "The Two-Approval Road"],
    basis: "Accountability has one name: the owner, whose gate and word govern every road. The registry is the framework's inventory of AI systems (GOVERN 1.6) standing in the open — every self-running system named, departmented, marked. Decommissioning stands as the gated agent-kill-reset road (GOVERN 1.7), and third-party risk is governed at HB-05's intake and HB-20's register (GOVERN 6). Two categories have no house counterpart and the map says so plainly: workforce composition (GOVERN 3) and community engagement (GOVERN 5) are written for organizations; this house is one owner and his named agents.",
  },
  {
    fn: "MAP",
    state: "covered",
    answeredBy: ["The Strength Sweep", "HB-01..HB-23", "This Map"],
    basis: "Context for the house's one AI system stands written: the strength sweep mapped the construct's components and their risks, the 23 Hexo boxes carry each risk's true nature and its cure, and component risk rides the brain path — every provider named, in order, its fall down the chain visible. This application layer is that map kept current against the public frameworks.",
  },
  {
    fn: "MEASURE",
    state: "covered",
    answeredBy: ["Ogugu", "Nnwale", "The Defense Record"],
    basis: "Measurement runs in operation, not on paper: Ogugu baselines every event metric by hour of week and judges new counts against them; the freshness board scores every leg against its declared cadence; Nnwale's monthly loop tests the defenses themselves; and the gate's own defense record — 35 attempts, 19 blocked, 16 detected, 0 penetrated — is the tracked risk history the framework asks for.",
  },
  {
    fn: "MANAGE",
    state: "covered",
    answeredBy: ["The Two-Approval Road", "HB-07", "The Incident Record"],
    basis: "Proceed decisions are the two-approval road, with its signing window when the owner sets one. Response and communication ride the incident record and Oti Mkpu's out-of-band outbox. The off switch the framework names (MANAGE 2.4) stands as the gated kill/reset. Recovery is HB-07's second body — stated with HB-07's own honesty: its cure is a restore performed and recorded, and that proof is not yet on the record.",
  },
];

export const K30_APPLICATIONS: K30Application[] = [
  {
    title: "The adversary vocabulary, in the seat's own data",
    state: "applied",
    gives: "Every attack the wall speaks of can now be named by its ATLAS tactic — Reconnaissance through Impact — beside the box, agent or mechanism that answers it. K30 reads the defense the way the framework reads the attack.",
    standing: "Stands in this build: the ATLAS map above, in the Defense Master area, judged against the standing Hexo record and agent roster — no name on it that the tree does not carry.",
  },
  {
    title: "The gaps stand named, not silent",
    state: "applied",
    gives: "Three ATLAS gaps and three OWASP gaps stand written in the defense record with the reason each stands open. K30 inherits them as named open items under the same honesty law as HB-09's named gap — a hole the seat can point to is a hole that can be closed on the owner's word.",
    standing: "Stands in this build: the GAP rows of the two maps, each with its reason, in the Defense Master area.",
  },
  {
    title: "The governance loop stands named over the seat",
    state: "applied",
    gives: "Govern, Map, Measure, Manage stand mapped against the house's own roads on the wall, so the seat's standing orders — the engage rule, the approval gate, the provenance labels, the monthly loop — carry the framework's names beside the house's, and a missing leg would show as a named gap instead of an absence nobody noticed.",
    standing: "Stands in this build: the AI RMF map above, judged against the owner gate, the two-approval road, the hash-chained record and the red-team loop as they stand in the tree.",
  },
  {
    title: "The study shelf and the wall now agree",
    state: "applied",
    gives: "The MIT subject in the Study Area and this map in the Defense Master area are one logic in two rooms: what K30 studies is what K30 is judged by, and the counts on both faces are the same counts.",
    standing: "Stands in this build: this layer cites the study file's framework substance (the sixteen tactics, the ten risks, the four functions) and nothing beyond it.",
  },
  {
    title: "Budget walls on the brain road",
    state: "proposed",
    gives: "Per-provider spend caps with alerts at half, most and all spent would close ATLAS Impact's cost-harvesting form and OWASP LLM10 together — the two gaps that share one unbuilt wall.",
    standing: "PROPOSED — needs the owner's word. HB-09 and HB-15 already carry the design and the standing gap; the build waits on his order, as the sweep left it.",
  },
  {
    title: "An egress watch on the house network",
    state: "proposed",
    gives: "A flow watch beside Nche Ụlọ's inventory — which addresses the house's machines speak to outside, judged by Ogugu's baselines — would give ATLAS Command and Control its first standing answer.",
    standing: "PROPOSED — needs its own build. The inventory leg stands; the flow leg does not, and this map does not pretend otherwise.",
  },
  {
    title: "A prompt-leak probe in the red-team loop",
    state: "proposed",
    gives: "A canary phrase planted in the system prompt, with Nnwale probing monthly for its recitation, would close OWASP LLM07 with a tripwire of the same shape as Ọnyà's canary credentials.",
    standing: "PROPOSED — needs its own build (small). The pattern stands proven in the honey layer; the prompt leg is not built.",
  },
  {
    title: "An intake rule for the recall store",
    state: "proposed",
    gives: "Embeddings and memory writes passing an HB-05-shaped gate — named source, checked shape, provenance kept — would answer OWASP LLM08 in part and extend HB-23's provenance law to the recall road.",
    standing: "PROPOSED — needs the owner's word and its own build. The recall road stands today with no intake rule, as the OWASP map states.",
  },
  {
    title: "Resource Development ruled as an off-house risk",
    state: "proposed",
    gives: "ATLAS Resource Development happens on the adversary's ground, where no on-house control can exist. The house's answer is detection at the moment of use — the Initial Access and Execution rows, which stand COVERED.",
    standing: "PROPOSED — needs the owner's ruling: accept the risk as filed, or task a use-time watch beyond what stands. The map files it GAP until he rules.",
  },
];

/** Coverage counts for one map — covered and gap, nothing else exists. */
export function coverageCounts(rows: ReadonlyArray<{ state: CoverageState }>): {
  covered: number;
  gap: number;
  total: number;
} {
  const covered = rows.filter((r) => r.state === "covered").length;
  return { covered, gap: rows.length - covered, total: rows.length };
}

/** The state chip's words, as the wall prints them. */
export function coverageWords(state: CoverageState): string {
  return state === "covered" ? "COVERED" : "GAP";
}

/** The K30 list's state words, as the wall prints them. */
export function applicationWords(state: K30ApplicationState): string {
  return state === "applied" ? "APPLIED" : "PROPOSED";
}
