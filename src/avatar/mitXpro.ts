/**
 * MIT xPRO — AI AND CYBERSECURITY LOGIC
 * (owner order 2026-12-15, voice call: "see what logic that
 * they're offering at that school, grab all of it, make sure
 * we add all that logic to my system" — the certificate
 * declined in the same breath: "I can make a bunch of
 * certificates myself and put my name on it").
 *
 * The public curriculum map of MIT xPRO's two AI/cybersecurity
 * programs, and the public framework logic the curricula stand
 * on, carried into the Study Area on the standing data pattern.
 * Pulled 2026-12-15 from public pages only — the xPRO course
 * page, the Emeritus delivery pages, and the primary public
 * framework documents (NIST, MITRE ATLAS, OWASP). NO paid
 * course content, lectures, or enrolled materials stand here
 * or were touched: the deliverable is exactly what the school
 * publicly offers people to learn.
 *
 * Labels carried exactly as the area holds them: curriculum
 * facts and framework substance are PROVEN from the pages and
 * primary documents named in each entry's source; the numbers
 * the pages cite from other publishers stand REPORTED; the
 * house reading at the end stands THEORY, never dressed as
 * fact. To update: edit this file only.
 */
import type { StudySubject } from "./studyArea";

const XPRO_PAGE =
  "MIT xPRO course page, “AI and Cybersecurity: Strategies for Resilience and Defense” (xpro.mit.edu/courses/course-v1:xPRO+AICY), read 2026-12-15";
const EMERITUS_AICY =
  "Emeritus delivery page for the same program (mit-xpro-education.emeritus.com/ai-and-cybersecurity), read 2026-12-15";
const EMERITUS_PCC =
  "MIT xPRO / Emeritus page, “Professional Certificate in Cybersecurity” (executive-ed.xpro.mit.edu/professional-certificate-cybersecurity), read 2026-12-15";

export const MIT_XPRO_AI_CYBERSECURITY: StudySubject = {
  id: "mit-xpro-ai-cybersecurity",
  title: "MIT xPRO — AI and Cybersecurity Logic",
  ground:
    "The public pages of MIT xPRO's two AI/cybersecurity programs (the xPRO course page and the Emeritus delivery pages), and the primary public framework documents the curricula stand on (NIST AI RMF 1.0, MITRE ATLAS, the OWASP Top 10 for LLM Applications, NIST CSF 2.0) — read whole and firsthand 2026-12-15. Public material only: no paid course content stands here.",
  intro:
    "What the school publicly offers people to learn, taken as a knowledge structure: the four-week AI and cybersecurity program's module map, the 24-week Professional Certificate's section and week map, and under both, the framework logic they teach from — the NIST AI Risk Management Framework, MITRE ATLAS, the OWASP LLM risk list, and the NIST Cybersecurity Framework. The commercial facts stand plain on the offer entries, so the value can be judged from facts. The certificate was declined; the logic was taken.",
  entries: [
    {
      heading: "The Four-Week Program — The Offer, Stated Plain",
      standing: "proven",
      body: "“AI and Cybersecurity: Strategies for Resilience and Defense” — an MIT xPRO program delivered with Emeritus, the learning collaborator: Emeritus collects the payment and runs enrollment, support, and the platform. Four weeks, live online, 4–5 hours per week. Price $3,250. Two CEUs. The xPRO page lists a cohort starting February 17, 2027, with further cohorts through 2027. The published audience: CTOs, CISOs, and senior IT leaders; cybersecurity, risk, and compliance executives; digital transformation leaders; technical leads in AI, data, or infrastructure roles. The learning shape: live faculty sessions, real-world case studies, simulations and assessments, office hours, peer learning, an AI tutor, and a capstone experience. The certificate is a certificate of completion from MIT xPRO plus the 2 CEUs — graded pass/fail, 75% required to pass, verified digital certificate only, no alumni status, not Title IV-eligible, platform access for 24 months from the start date. Lead faculty: Keri Pearlson of MIT Sloan, former executive director of CAMS (Cybersecurity at MIT Sloan); supporting faculty Etay Maor, chief security strategist at Cato Networks. The stated objectives: integrate AI into cybersecurity strategy for threat detection, response speed, and resilience; address the risks AI brings to defense and offense; manage AI's ethical and governance challenges, especially Shadow AI and AI system abuse; design strong defenses against AI-powered cybercrime.",
      source: `${XPRO_PAGE}; ${EMERITUS_AICY} (fee, delivery, certificate, and pass rule)`,
    },
    {
      heading: "Module 1 — AI and Cybersecurity: Vulnerabilities and Cyber Crime",
      standing: "proven",
      body: "The opening module of the four: how AI and machine learning create new vulnerabilities and power new cyber crime. Participant accounts carried on the program page name the attack scenarios worked in the program — poisoning, prompt injection, and jailbreaks — paired with governance and defense frameworks. Stated honestly, as the area holds its ground: the public pages publish the module titles and the program's stated outcomes; the internal week-by-week syllabus is not public, and this map does not invent it.",
      source: `${EMERITUS_AICY} (“What You Will Learn” — the four module titles; participant accounts)`,
    },
    {
      heading: "Module 2 — AI Tactics and Strategic Governance",
      standing: "proven",
      body: "The governance module: AI tactics on both sides of the line, and the strategic governance an executive layer needs over them. The frameworks named in this subject (Part: the framework entries below) are introduced in the program as the reference points for executive-level strategy — the NIST AI Risk Management Framework, MITRE ATLAS, the AI Secure-by-Design Executive Framework, and the MIT AI Risk Taxonomy Tool.",
      source: `${EMERITUS_AICY} (module list; “Frameworks and Tools”)`,
    },
    {
      heading: "Module 3 — AI Abuse, Agents, and Autonomous Cybersecurity",
      standing: "proven",
      body: "The abuse module: AI systems misused, AI agents as attack surface and as attackers, and autonomous cybersecurity — defense that acts at machine speed, and the risks that come with handing it the keys. This is the module aimed at the ground where an AI system is itself the thing attacked, the thing attacking, and the thing defending, all three at once.",
      source: `${EMERITUS_AICY} (module list; program overview)`,
    },
    {
      heading: "Module 4 — Shadow AI, Human Risk, and Trust",
      standing: "proven",
      body: "The closing module: Shadow AI — AI tools adopted inside an organization without approval or oversight — human risk, and trust. The xPRO page names this ground outright in the program's objectives: managing AI's ethical and governance challenges, “especially when dealing with Shadow AI and AI system abuse.”",
      source: `${XPRO_PAGE} (objectives); ${EMERITUS_AICY} (module list)`,
    },
    {
      heading: "The Case Studies and the Capstone",
      standing: "proven",
      body: "The four-week program teaches from four named case studies of real AI-powered cybercrime: the $25 Million Deepfake Video Conference; the CEO Voice Cloning Attack; the Energy Company CEO Fraud; and the Livestream Crypto Scam. On top of them stands the capstone experience: evaluate enterprise risk, navigate complex threat environments, and develop AI-integrated security strategies grounded in both technical rigor and executive decision-making.",
      source: `${EMERITUS_AICY} (“Case Studies”; capstone description)`,
    },
    {
      heading: "The Frameworks the Four-Week Program Names",
      standing: "proven",
      body: "Per the program's delivery page, participants are introduced to four frameworks and tools that “shape AI security and serve as reference points for understanding emerging risks and executive-level strategies”: MITRE ATLAS; the AI Secure-by-Design Executive Framework; the MIT AI Risk Taxonomy Tool; and the NIST AI Risk Management Framework. The substance of ATLAS and the AI RMF stands in this subject's framework entries below, from the primary public documents. Third-party curriculum coverage also names OWASP; the OWASP substance stands in its own entry on its own citation.",
      source: `${EMERITUS_AICY} (“Frameworks and Tools”)`,
    },
    {
      heading: "The Numbers the Program Pages Cite",
      standing: "reported",
      body: "Claims the pages carry from other publishers, filed as reporting, not adjudication: 69% of enterprises believe AI is necessary for cybersecurity, and 93% of cybersecurity professionals expect AI-enabled threats to impact their organizations (both Deloitte, per the page); 3.4 million cybersecurity roles unfilled worldwide (ISC2 Cybersecurity Workforce Study, per the page). The 24-week page cites estimated US cybercrime costs of USD 1.82 trillion by 2028 (Statista, 2025) and 457,000 unfilled US cybersecurity positions in 2025 (LinkedIn Pulse).",
      source: `${EMERITUS_AICY} (statistics block, sources named on the page); ${EMERITUS_PCC} (statistics block)`,
    },
    {
      heading: "The 24-Week Program — The Offer, Stated Plain",
      standing: "proven",
      body: "The “Professional Certificate in Cybersecurity” — an MIT xPRO program delivered with Emeritus. Twenty-four weeks, online, 10–15 hours per week. Price $7,750. Thirty-six CEUs. The certificate is a certificate of completion from MIT xPRO plus the 36 CEUs: graded pass/fail, with a cumulative score of 75% across assignments, quizzes, and a final project required to pass, and — in the page's own FAQ — the program “does not grant academic credit.” Its depth, in the program's own words: it “focuses on conceptual depth and strategic knowledge rather than on intensive technical training.” It includes personalized feedback from program leaders, guest speakers, career coaching and mentorship (career services provided by Emeritus; job placement is not guaranteed), and a capstone project on network development, presented as a portfolio piece. Faculty named on the page include Keri Pearlson, Nickolai Zeldovich (MIT EECS and CSAIL), Stuart Madnick, Danny Weitzner, Larry Susskind, Una-May O'Reilly, Barbara Johnson, Rajiv Shridhar, and Howard Shrobe.",
      source: `${EMERITUS_PCC} (overview, highlights, certificate, and FAQ)`,
    },
    {
      heading: "Section 1 — Introduction to Cybersecurity (Weeks 1–8)",
      standing: "proven",
      body: "The first eight weeks: an introduction to cybersecurity with a focus on fundamental concepts and identity and access management (IAM). Week 1: Introduction to Cybersecurity Risk Management. Week 2: Cybersecurity Foundation Concepts. Week 3: Federal Government Role: Law, Operations, and Standards. Week 4: Threats and Vulnerabilities. Week 5: Cybersecurity for Critical Urban Infrastructure. Week 6: Identity and Access Management (IAM) Concepts. Week 7: IAM Layers and Technology. Week 8: Preparing for a Job in Cybersecurity Risk Management.",
      source: `${EMERITUS_PCC} (“Section Summaries”; “What Will You Learn” week list)`,
    },
    {
      heading: "Section 2 — Defensive Cybersecurity (Weeks 9–16)",
      standing: "proven",
      body: "The second eight weeks: defensive cybersecurity — a deep dive into cryptography, the security operations center (SOC), incident response (IR), secure systems and network administration, and cloud security. Week 9: Introduction to Defensive Cybersecurity. Week 10: Cryptography. Week 11: Security Operations Center (SOC). Week 12: Incident Response (IR). Week 13: Secure Systems Administration. Week 14: Secure Network Administration. Week 15: Cloud Security. Week 16: Preparing for a Job in Cybersecurity Operations.",
      source: `${EMERITUS_PCC} (“Section Summaries”; “What Will You Learn” week list)`,
    },
    {
      heading: "Section 3 — Offensive Cybersecurity (Weeks 17–24)",
      standing: "proven",
      body: "The final eight weeks: offensive cybersecurity — penetration testing, social engineering, AI, privacy, regulation, data governance, operational technology (OT), and Internet of Things (IoT) risk. Week 17: Introduction to Offensive Cybersecurity. Week 18: Penetration Testing Part 1. Week 19: Penetration Testing Part 2. Week 20: Social Engineering. Week 21: Artificial Intelligence. Week 22: Policy and Privacy, Regulation, and Data Governance. Week 23: OT and IoT Risk. Week 24: Preparing for a Job in Offensive Cybersecurity Operations.",
      source: `${EMERITUS_PCC} (“Section Summaries”; “What Will You Learn” week list)`,
    },
    {
      heading: "The Frameworks the 24-Week Program Names",
      standing: "proven",
      body: "Four frameworks stand named on the program page as its foundations: the NIST Cybersecurity Framework Version 2.0 (the page notes it is “structured around six core functions” giving “a holistic view of the cybersecurity risk life cycle”); ISO 27001, the international standard for an information security management system; COBIT, ISACA's framework for IT management and governance; and PCI DSS, the payment card industry's data security standard. The page states the list is key examples, not exhaustive. The CSF 2.0 substance stands in its own entry below.",
      source: `${EMERITUS_PCC} (“Program Frameworks”)`,
    },
    {
      heading: "NIST AI RMF — The Four Functions",
      standing: "proven",
      body: "The Artificial Intelligence Risk Management Framework (AI RMF 1.0, NIST AI 100-1, released January 26, 2023) is a voluntary framework for managing the risks of AI systems across their design, development, use, and evaluation. Its Core is four functions, 19 categories, and 72 subcategories. GOVERN is cross-cutting — it informs the other three; MAP, MEASURE, and MANAGE repeat per system across its life. GOVERN (6 categories): the culture, policies, accountability, and processes for AI risk, including third parties. MAP (5 categories): establish one system's context — purpose, users, setting, components, who can be affected — and identify its risks. MEASURE (4 categories): test, evaluate, verify, and validate what MAP found, with metrics, before deployment and in operation, tracked over time. MANAGE (4 categories): prioritize the risks and act — treat, respond, recover, communicate — including the decision whether a system proceeds at all.",
      source:
        "NIST, Artificial Intelligence Risk Management Framework (AI RMF 1.0), NIST AI 100-1 (January 2023), via nist.gov/itl/ai-risk-management-framework, read 2026-12-15",
      lesson:
        "The shape is a loop with a government over it: govern always, then for each system — know it, test it, act on what the tests say. Nothing deploys on hope.",
    },
    {
      heading: "NIST AI RMF — Govern and Map, Category by Category",
      standing: "proven",
      body: "GOVERN 1: policies, processes, procedures, and practices for AI risk are in place and transparent — including an inventory of AI systems (1.6) and processes to decommission systems safely (1.7). GOVERN 2: accountability structures — roles, responsibilities, training; executive leadership takes responsibility for risk decisions. GOVERN 3: workforce diversity, equity, inclusion, and accessibility in the risk work. GOVERN 4: a culture that considers and communicates AI risk, with channels to raise concerns. GOVERN 5: processes to engage relevant AI actors, including affected communities, and collect their feedback. GOVERN 6: policies for third-party AI risk — software, data, models, and the supply chain. MAP 1: context established — intended purpose, users, deployment setting, applicable law, and the organization's risk tolerances. MAP 2: the AI system is categorized. MAP 3: the system's capabilities, goals, expected benefits, and costs are understood. MAP 4: risks and benefits of every component are mapped, including third-party data, software, and models. MAP 5: impacts are characterized — likelihood and magnitude for individuals, groups, organizations, and society.",
      source:
        "NIST AI 100-1, Core tables (GOVERN and MAP categories), via the NIST AI RMF pages, read 2026-12-15",
    },
    {
      heading: "NIST AI RMF — Measure and Manage, Category by Category",
      standing: "proven",
      body: "MEASURE 1: appropriate methods and metrics are identified and selected — and what cannot be measured is documented, not skipped. MEASURE 2: the system is evaluated for the trustworthy characteristics — test sets, metrics, and tools documented; the system monitored in production; security and resilience, privacy, and fairness and bias among the evaluated characteristics. MEASURE 3: identified risks are tracked over time. MEASURE 4: feedback on whether the measurement itself works is gathered and acted on. MANAGE 1: risks are prioritized and responded to — including the determination of whether development or deployment proceeds (1.1), the response options of mitigating, transferring, avoiding, or accepting (1.3), and residual risk documented for downstream users (1.4). MANAGE 2: strategies maximize benefits and minimize negative impacts — including mechanisms to supersede, disengage, or deactivate the AI system (2.4): the framework's off switch. MANAGE 3: risks from third-party entities are managed. MANAGE 4: risk treatment, response, recovery, and communication plans are documented and executed — the incident road.",
      source:
        "NIST AI 100-1, Core tables (MEASURE and MANAGE categories), via the NIST AI RMF pages, read 2026-12-15",
    },
    {
      heading: "NIST AI RMF — The Seven Trustworthy Characteristics, and the 2.0 Draft",
      standing: "proven",
      body: "AI RMF 1.0 names seven characteristics of trustworthy AI: valid and reliable; safe; secure and resilient; accountable and transparent; explainable and interpretable; privacy-enhanced; and fair, with harmful bias managed. The MEASURE function is where a system is evaluated against them. Current standing, stated as the record stands: on December 9, 2026, NIST released an initial public draft of version 2.0, renamed the SI Risk Management Framework (NIST SP 2400-101 ipd), with public comments open until February 8, 2027. Version 1.0 remains the current final version — the draft is not final, and the map in this subject is 1.0's.",
      source:
        "NIST AI 100-1 (the seven characteristics); NIST AI Risk Management Framework page, nist.gov — the 2.0 draft notice of December 9, 2026, read 2026-12-15",
    },
    {
      heading: "MITRE ATLAS — The Adversary Map for AI Systems",
      standing: "proven",
      body: "ATLAS — the Adversarial Threat Landscape for Artificial-Intelligence Systems — is MITRE's living knowledge base of adversary tactics and techniques against AI systems, modeled on ATT&CK and built from real-world attack observations and realistic demonstrations by AI red teams and security groups. Its structure: tactics (the adversary's goals) over techniques and sub-techniques (how the goals are carried out), with mitigations and documented case studies beside them. ATLAS now publishes monthly calendar-versioned releases; the 2026 data releases define 16 tactics. Two tactics are ATLAS's own, with no ATT&CK counterpart: AI Model Access and AI Attack Adaptation. As counted from the v2026.09 data release: 120 techniques, 88 sub-techniques, 40 mitigations, and 73 case studies — counts move with each monthly release.",
      source:
        "MITRE ATLAS, atlas.mitre.org, and its published data releases (v2026.09 counts), read 2026-12-15",
      lesson:
        "ATT&CK taught defenders to name what an attacker is doing while he does it. ATLAS is that same discipline carried onto AI systems — the attack on the model has a map now, and the map is public.",
    },
    {
      heading: "ATLAS — The Sixteen Tactics",
      standing: "proven",
      body: "The sixteen tactics of the current ATLAS matrix, in matrix order, each with the adversary's goal. Reconnaissance (AML.TA0002): gather information about the target AI system — architecture, training data, public APIs, vendors. Resource Development (AML.TA0003): acquire or create the resources an operation needs — substitute models, adversarial tooling, infrastructure. AI Attack Adaptation (AML.TA0001): shape reusable capabilities into attack-ready, target-specific outputs, and reshape them as the attack runs — crafted adversarial inputs, proxy models, planted backdoors. Initial Access (AML.TA0004): gain entry to the AI system or its environment, including by supply-chain compromise. AI Model Access (AML.TA0000): reach the model itself, from inference API queries to full access to the model artifact and its weights. Execution (AML.TA0005): run adversary-controlled code or logic through the system — signature techniques include LLM Prompt Injection (AML.T0051) and AI Agent Tool Invocation. Persistence (AML.TA0006): keep the foothold across sessions, restarts, and retraining — RAG poisoning and backdoored models live here. Privilege Escalation (AML.TA0012): act with more rights than were granted — the LLM Jailbreak technique stands under this tactic. Defense Evasion (AML.TA0007): avoid AI-enabled and conventional defenses — Evade AI Model is its signature technique. Credential Access (AML.TA0013): steal credentials and access tokens. Discovery (AML.TA0008): map the model, its ontology, and its environment from inside. Lateral Movement (AML.TA0015): move through connected systems on the AI system's access. Collection (AML.TA0009): gather the AI artifacts and data of interest. Command and Control (AML.TA0014): direct the operation's tooling. Exfiltration (AML.TA0010): take models, data, or prompts out — including through the inference API itself. Impact (AML.TA0011): degrade, deny, or abuse the system — Denial of AI Service, Erode AI Model Integrity, Cost Harvesting.",
      source:
        "MITRE ATLAS data releases (2026), tactic set and identifiers, via atlas.mitre.org, read 2026-12-15",
    },
    {
      heading: "OWASP Top 10 for LLM Applications (2025)",
      standing: "proven",
      body: "The OWASP GenAI Security Project's ranked list of the most critical risks in applications built on large language models. LLM01:2025 Prompt Injection — crafted inputs alter the model's behavior in unintended ways. LLM02:2025 Sensitive Information Disclosure — the model or its application reveals sensitive data. LLM03:2025 Supply Chain — the LLM supply chain of models, data, plugins, and platforms is susceptible to compromise. LLM04:2025 Data and Model Poisoning — pre-training, fine-tuning, or embedding data is manipulated. LLM05:2025 Improper Output Handling — model output is passed on without sufficient validation or sanitization. LLM06:2025 Excessive Agency — the system is granted more functionality, permissions, or autonomy than the task needs. LLM07:2025 System Prompt Leakage — the system prompt, and the secrets or rules inside it, are exposed. LLM08:2025 Vector and Embedding Weaknesses — the vector stores and embeddings behind retrieval systems are attacked or leak. LLM09:2025 Misinformation — the application relies on false or misleading model output. LLM10:2025 Unbounded Consumption — the model's resource use is driven without limit, denying service or harvesting cost.",
      source:
        "OWASP GenAI Security Project, “OWASP Top 10 for LLM Applications” (2025), genai.owasp.org/llm-top-10, read 2026-12-15",
    },
    {
      heading: "NIST CSF 2.0 — The Six Functions Under the 24-Week Program",
      standing: "proven",
      body: "The Cybersecurity Framework 2.0 (NIST CSWP 29, 2024), which the 24-week program names as a foundation, organizes cybersecurity outcomes under six functions: GOVERN — the organization's risk strategy, roles, and policies; IDENTIFY — assets, risks, and improvement; PROTECT — safeguards; DETECT — find events; RESPOND — act on incidents; RECOVER — restore capabilities. GOVERN is the 2.0 addition: the function that wraps the other five in accountability, where the 1.x framework had only the five operational functions.",
      source:
        "NIST, The NIST Cybersecurity Framework (CSF) 2.0, CSWP 29 (2024); named on the 24-week program page (“Program Frameworks”), read 2026-12-15",
    },
    {
      heading: "What This Logic Is Worth Without the Certificate — THEORY",
      standing: "theory",
      body: "The house reading, filed as theory and never as the school's claim: what the school sells is the sequence, the faculty, the cohort, and the certificate — the logic itself stands on public frameworks any practitioner can read at the source, and the map in this subject is the whole public structure of it. Read against this house's own construct, the frameworks rhyme with what already stands here: a cure record kept per attack class is ATLAS-shaped bookkeeping; a grid that governs, identifies, protects, detects, responds, and recovers is the CSF shape; a seat that inventories its own systems, measures them, and keeps an off switch is the AI RMF shape. Whether holding the map without the course delivers the same working knowledge as the course itself is NOT PROVEN — the course's exercises, faculty judgment, and capstone feedback are not public, and this map does not claim them.",
      source:
        "The house's own reading of the public record in this subject, 2026-12-15 — interpretation, labeled THEORY",
    },
  ],
};
