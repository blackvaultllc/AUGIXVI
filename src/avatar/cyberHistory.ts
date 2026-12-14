/**
 * DEFENSE HISTORY — ATTACKS AND INCIDENTS 2005–2026
 * (owner order 2026-12-14 13:30 CST: "learn from past
 * incidents, cross-reference past against future").
 *
 * The completed research record (~/workspace/
 * research_notes/cyber-attack-history-2005-2026-
 * 20261214-1929/report.md, researched 2026-12-14) carried
 * into the Study Area on the standing data pattern, beside
 * the defense register: a defense-history subject the seat
 * can draw on. Entries carry the report's attribution
 * labels, mapped to the study standings exactly:
 * PROVEN (proved in court or official finding) → proven;
 * ATTRIBUTED (named governments or firms, untested in
 * court) → reported; CONTESTED (disputed, denied, or
 * resting on attacker claims / secondary reporting) →
 * not-settled. The CrowdStrike entry is an OUTAGE, NOT AN
 * ATTACK, and is labeled so. The 2026 entries rest on
 * secondary reporting only and carry that flag. Methods
 * stand at the level of published post-incident reporting,
 * for defensive learning. To update: edit this file only.
 */
import type { StudySubject } from "./studyArea";

export const DEFENSE_HISTORY: StudySubject = {
  id: "defense-history",
  title: "Defense History — Attacks and Incidents 2005–2026",
  ground:
    "The house research record of 2026-12-14 (cyber-attack-history-2005-2026): forty-four numbered incidents researched to primary sources — court records, official advisories, post-incident reviews — with attribution labeled PROVEN, ATTRIBUTED, or CONTESTED exactly as the evidence carries it.",
  intro:
    "Twenty years of major attacks and incidents, in time order, each with its vector, its attribution and the label that attribution carries, its scale, and the lesson defenders drew. Cross-reference tables by vector and by actor class close the subject, with the twelve lessons that repeat. Source of the whole subject: the house research record of 2026-12-14, whose per-entry sources are named in each entry.",
  entries: [
    {
      heading: "TJX Companies Breach (2005–2007)",
      standing: "proven",
      body: "Intruders came in through weak WEP Wi-Fi at a store, reached the central payment systems, and stayed about 18 months stealing card data. TJX said 45.7 million cards; bank court filings put the figure near 94 million — disputed between the two. Settlements and reserves ran to hundreds of millions; the FTC settlement mandated a security programme and biennial audits for 20 years. Lesson: do not retain card data you do not need, do not rely on obsolete encryption, and segment store networks from payment servers.",
      source: "Attribution PROVEN in the report: Albert Gonzalez prosecuted as ringleader and sentenced to 20 years (federal case summaries; ASIS / UpGuard case accounts).",
    },
    {
      heading: "Operation Aurora (2009)",
      standing: "reported",
      body: "Spear-phishing and a watering-hole style attack using an Internet Explorer zero-day reached source-code repositories at Google and more than 30 other technology, defence, finance and chemical firms; Gmail accounts of Chinese human-rights activists were also targeted. Google disclosed publicly on 12 January 2010 and later exited mainland search. Lesson: source-code systems are crown jewels and were often wide open; public, named disclosure changed state–industry practice.",
      source: "Attribution ATTRIBUTED in the report: China-based Elderwood group with PLA associations, per McAfee/Symantec and Google's statement; China denied. No court finding; largely vendor and secondary reporting.",
    },
    {
      heading: "Stuxnet (uncovered 2010)",
      standing: "not-settled",
      body: "A Windows worm spread largely by removable media, sought Siemens Step7/PLC software, and reprogrammed controllers driving Natanz centrifuges to damage them while feeding operators normal readings. About 1,000 centrifuges were reported destroyed or decommissioned (an inference from IAEA counts), and about 100,000 hosts were counted infected by September 2010. Lesson: air gaps are not a control if removable media and contractor laptops cross them; industrial control systems need their own monitoring and allow-listing.",
      source: "Attribution ATTRIBUTED / CONTESTED in the report: the United States and Israel, programme 'Olympic Games', resting on New York Times reporting (1 Jun 2012) from unnamed officials; neither government has admitted it on the record.",
    },
    {
      heading: "RSA SecurID Breach (2011)",
      standing: "reported",
      body: "Two spear-phishing emails titled '2011 Recruitment Plan' went to small employee groups; one employee opened an Excel file carrying an Adobe Flash zero-day, installing a remote-access tool. The attackers harvested credentials, escalated, and exfiltrated SecurID seed data for a system with about 40 million hardware tokens in circulation; a follow-on intrusion attempt hit Lockheed Martin in May 2011. EMC took a $66.3 million remediation charge. Lesson: a security vendor is part of everyone else's supply chain; assume seed compromise means re-issue.",
      source: "Attribution ATTRIBUTED in the report: a sophisticated APT, widely attributed in vendor reporting to a China-linked group; no public court finding naming the RSA intruders.",
    },
    {
      heading: "LinkedIn Breach (2012)",
      standing: "not-settled",
      body: "Attackers stole password hashes; 6.5 million unsalted SHA-1 hashes were posted in 2012. The entry vector was never publicly established. In 2016 the same data was offered for sale as about 165 million accounts, including 117 million email/password pairs — far above the 2012 figure — forcing mass password resets. Lesson: unsalted fast hashes are effectively plaintext; breach scope you have not verified is scope you have understated, and reused passwords endanger every other service.",
      source: "Attribution CONTESTED / unknown in the report: a Russian national was later charged in related cases, but LinkedIn attribution was not proved for this breach alone. Secondary reporting only for the vector.",
    },
    {
      heading: "Adobe Breach (2013)",
      standing: "not-settled",
      body: "Attackers spent months inside Adobe, taking customer and payment data and source code for flagship products. Adobe first said about 3 million encrypted card records, then 38 million active users; a leaked file contained about 150–153 million records with usernames, encrypted passwords and plaintext password hints, encrypted under a single key / weak mode. Lesson: never store password hints alongside passwords, never encrypt many secrets under one key, and segment source code from customer data.",
      source: "Attribution CONTESTED / unknown in the report; the entry vector was not definitively published — secondary reporting only.",
    },
    {
      heading: "Target Breach (2013)",
      standing: "reported",
      body: "Credentials stolen from HVAC vendor Fazio Mechanical Services — whose access was for billing and project systems, not heating control — gave a foothold; attackers moved to point-of-sale systems and installed card-scraping malware. FireEye alerts were raised and not acted on effectively. 40 million payment cards and personal information on up to 70 million people; Target's cumulative expenses reached $292M with a $18.5M multistate settlement. Lesson: vendor access must be least-privilege and segmented from cardholder data; an alert nobody owns is not a detection.",
      source: "Attribution ATTRIBUTED in the report: an Eastern-European criminal gang, per reporting and a Senate staff report; no named conviction for the Target intrusion itself.",
    },
    {
      heading: "Home Depot Breach (2014)",
      standing: "reported",
      body: "Stolen third-party vendor credentials, then custom malware on self-checkout systems — the same pattern as Target, a year later. 56 million cards and 53 million email addresses; about $161M pre-tax breach expenses in reported filings, with a $13M shopper-loss settlement plus identity protection. Lesson: repeating a competitor's exact failure a year later is a governance failure — vendor credentials plus a flat network plus POS malware.",
      source: "Attribution ATTRIBUTED in the report: criminal, believed in reporting to be the same or affiliated crew as Target; not proved for this case.",
    },
    {
      heading: "Sony Pictures Entertainment (2014)",
      standing: "reported",
      body: "After months of access following spear-phishing and credential harvesting, the attackers exfiltrated large volumes, then ran the Destover wiper on 24 November 2014, destroying systems; 'Guardians of Peace' leaked films, emails and personnel data. Personal data on about 47,000 people stood in reporting; the attackers' 100 TB claim is disputed, with credible estimates near 11 TB. Sony operated on paper and fax for weeks. Lesson: destructive attacks are a different incident class from theft — offline, immutable backups and a way to run the business with the network down.",
      source: "Attribution ATTRIBUTED by the FBI (19 Dec 2014) to North Korea (Lazarus Group), and CHARGED: the DOJ complaint against Park Jin Hyok (2018) — allegations, defendant not in US custody, not a conviction (justice.gov).",
    },
    {
      heading: "Anthem (2015)",
      standing: "reported",
      body: "Spear-phishing at a subsidiary gave access; attackers used about 50 accounts across about 90 systems and queried the enterprise data warehouse under a legitimate administrator's identity. 78.8 million people — names, dates of birth, Social Security numbers, health IDs. Settlements: $115M class action, $16M HIPAA settlement (then the largest), $39.5M to state attorneys general. A database administrator discovered it when he saw a query running under his own credentials that he had not started. Lesson: watch for legitimate credentials doing illegitimate work; warehouse-scale data needs query monitoring and minimisation.",
      source: "Attribution: CHARGED, not tried — DOJ indictment (unsealed 9 May 2019) naming Fujie Wang and a co-conspirator; vendor attribution Deep Panda / Black Vine ATTRIBUTED in the report.",
    },
    {
      heading: "US Office of Personnel Management — OPM (2015)",
      standing: "reported",
      body: "Attackers using credentials of contractor KeyPoint Government Solutions and PlugX/Sakula remote-access tools took personnel records, then background-investigation (SF-86) files: 4.2M personnel records and 21.5M background-investigation subjects, including 5.6M fingerprint sets. The second, larger breach was found only during the investigation of the first. Lesson: legacy systems without encryption, MFA or modern monitoring holding the most sensitive files in government is a strategic, not an IT, risk — the House report's finding was that the breach was preventable with basic controls.",
      source: "Attribution ATTRIBUTED in the report: China, per US officials (DNI James Clapper called China the leading suspect); China denied; House Oversight report (Sep 2016) and CRS R44111.",
    },
    {
      heading: "Ashley Madison (2015) — the Extortion Pattern",
      standing: "not-settled",
      body: "'The Impact Team' copied the user database and internal data, demanded the sites shut, and dumped 60+ GB when refused — about 32 million user records, including people who had paid a 'full delete' fee whose data had not been deleted. The entry vector was never publicly established. FTC and state settlement $1.6M; class settlement $11.2M. Lesson: for some data, publication itself is the harm — data you promise to delete, delete; data you do not need, do not keep.",
      source: "Attribution CONTESTED / unknown in the report: the attackers' identity was never established.",
    },
    {
      heading: "Ukraine Power Grid (2015) and Industroyer (2016)",
      standing: "reported",
      body: "Spear-phishing with BlackEnergy gave months of access to three distribution companies; operators used legitimate remote access and SCADA software to open breakers at about 30 substations, wiped workstations with KillDisk, and flooded call centres. About 230,000 customers lost power for 1–6 hours; the 2016 Industroyer follow-on cut about a fifth of Kyiv's consumption for about an hour. Operators watched cursors move on their own screens; power was restored by switching to manual operation. Lesson: IT/OT segmentation, no direct internet-to-OT remote access, and a rehearsed manual fallback turned an attack into a 6-hour outage instead of a catastrophe.",
      source: "Attribution ATTRIBUTED to Russia GRU Unit 74455 (Sandworm) by Ukraine, US officials and researchers, and CHARGED in the Oct 2020 DOJ indictment of six GRU officers (not in custody).",
    },
    {
      heading: "Bangladesh Bank SWIFT Theft (2016)",
      standing: "reported",
      body: "Attackers inside the central bank's network used its SWIFT Alliance Access terminals to send 35 fraudulent payment instructions against its New York Fed account, and sabotaged the printer that produced paper confirmations so staff could not spot them over a weekend. Of about $951M attempted, $81M reached the Philippines and was largely lost; $20M to Sri Lanka was spotted — a misspelling, 'fandation', triggered queries — and recovered. SWIFT itself was not breached. Lesson: protect the endpoint and the people and process around a trusted network, reconcile out-of-band, and treat weekend timing as an attacker choice.",
      source: "Attribution ATTRIBUTED to North Korea / Lazarus and CHARGED in the Park Jin Hyok complaint (2018) and the Feb 2021 indictment of three North Korean military hackers; none in custody (justice.gov).",
    },
    {
      heading: "Dyn / Mirai Botnet DDoS (2016)",
      standing: "proven",
      body: "Mirai malware scanned for IoT devices — cameras, DVRs, routers — still using factory-default Telnet/SSH credentials, conscripted hundreds of thousands of them (peaking near 600,000 infected devices), and flooded targets. On 21 October 2016 DNS provider Dyn was hit in three waves, making major sites unreachable for many users though their own servers were fine. Mirai's source code had been publicly released on 30 September 2016, spawning variants that persist. Lesson: default credentials are a public hazard, not a private one — later laws banning shared default passwords trace directly to Mirai; and DNS is a single point of failure, so multi-provider DNS is cheap insurance.",
      source: "Attribution PROVEN in the report for Mirai's creation: Paras Jha, Josiah White and Dalton Norman pleaded guilty in Dec 2017. Limit: the DOJ record does not establish that the three personally aimed Mirai at Dyn (justice.gov).",
    },
    {
      heading: "Yahoo Breaches (2013 and 2014, disclosed 2016)",
      standing: "reported",
      body: "Two separate intrusions stole user-account databases. The 2014 breach took 500M accounts; the 2013 breach was revised in October 2017 to all 3 billion accounts. Yahoo's security team knew of the 2014 intrusion within days, per the SEC order, but it was not properly investigated or disclosed for nearly two years — disclosure came during the Verizon sale. Costs: a $350M reduction in Verizon's purchase price, a $35M SEC penalty (the first SEC action for failure to disclose a breach), and a $117.5M class settlement. Lesson: delayed disclosure is itself a securities violation and a board-level failure; acquisition diligence now prices breach history.",
      source: "Attribution in the report: 2014 breach CHARGED — DOJ indictment (Mar 2017) of two Russian FSB officers plus two hackers; Karim Baratov pleaded guilty and was sentenced to 5 years, PROVEN for his part. 2013 breach unknown / CONTESTED.",
    },
    {
      heading: "Uber Breach and Cover-Up (2016, conviction 2022)",
      standing: "proven",
      body: "Two hackers used credentials found in a private GitHub repository to reach an AWS access key in code and download data on 57 million riders and drivers from an S3 bucket. Uber paid them $100,000 routed through its bug-bounty programme in exchange for statements falsely saying no data was taken, and did not tell the FTC — which was then investigating Uber's 2014 breach. Lesson: the cover-up, not the intrusion, ended careers and created criminal liability; bug-bounty channels must never be used to buy silence about a breach.",
      source: "Attribution PROVEN in the report: the two hackers pleaded guilty in 2019; Chief Security Officer Joe Sullivan was convicted 5 Oct 2022 of obstructing an FTC proceeding and misprision of a felony — the first criminal conviction of an executive for a breach response.",
    },
    {
      heading: "WannaCry (2017)",
      standing: "reported",
      body: "A self-spreading ransomware worm — not phishing. It used EternalBlue, a leaked exploit for the SMBv1 flaw CVE-2017-0144, against machines that had not installed Microsoft's MS17-010 patch, issued 59 days earlier. 200,000–300,000 machines in about 150 countries (counts vary by source — a range, not a point); NHS England saw 19,000+ appointments cancelled and £92M in costs. The often-quoted $4 billion global figure is an unpublished model, not a measurement — disputed as a fact figure. Researcher Marcus Hutchins registered a domain found in the code the same day, accidentally halting the spread. Lesson: patch internet-facing legacy protocols and disable SMBv1; offline backups decide whether ransomware is an outage or a payment.",
      source: "Attribution ATTRIBUTED 19 Dec 2017 by the US, UK, Australia, Canada, New Zealand and Japan to North Korea / Lazarus; also CHARGED in the Park Jin Hyok complaint (untested).",
    },
    {
      heading: "NotPetya (2017)",
      standing: "reported",
      body: "A compromised software update for Ukrainian tax software M.E.Doc delivered a wiper disguised as ransomware; it spread worldwide within hours using EternalBlue plus legitimate credential-theft and admin tools on flat networks. There was no working decryption — payment was pointless by design. The White House estimated over $10 billion in global damage; Maersk rebuilt 45,000 PCs and 4,000 servers in 10 days, saved by one offline domain controller in Ghana. Lesson: a supplier in one country can wipe you in every country the same morning — segmentation and tested, isolated backups, and knowing which single systems your whole recovery depends on.",
      source: "Attribution ATTRIBUTED 15 Feb 2018 by the White House, UK NCSC and allies to Russia GRU Unit 74455 (Sandworm), and CHARGED in the Oct 2020 DOJ indictment (not in custody); Russia denied.",
    },
    {
      heading: "Equifax (2017)",
      standing: "reported",
      body: "The Apache Struts flaw CVE-2017-5638, patched 7 March 2017, was left unpatched on the online dispute portal; a vulnerability scan missed the system, and an expired TLS certificate blinded traffic inspection for months, allowing 76+ days of queries against 48 databases. 147.9M Americans affected; the settlement ran up to $700M and total company costs were reported above $1.3B. Congress and the GAO called the breach entirely preventable. Lesson: patch management fails at the inventory step — you cannot patch a system you do not know you have, and you cannot see through a sensor whose certificate expired ten months ago.",
      source: "Attribution CHARGED in the report: DOJ indictment (10 Feb 2020) of four members of the PLA's 54th Research Institute; not in custody; China denied.",
    },
    {
      heading: "Marriott / Starwood (2018)",
      standing: "reported",
      body: "Intruders lived in Starwood's guest-reservation database from July 2014 — web shell, remote-access tool, Mimikatz credential theft per the UK ICO — and survived Marriott's 2016 acquisition of Starwood undetected. About 383M records after de-duplication (the ICO cited about 339M — figures differ by counting method), including 5.25M unencrypted passport numbers. UK ICO fine £18.4M; a $52M US settlement plus FTC consent order followed in 2024. Lesson: you acquire the breach you do not look for — pre-acquisition security testing, not just questionnaires, is now standard practice because of this case.",
      source: "Attribution ATTRIBUTED in the report: China, Ministry of State Security, per US intelligence officials' statements to Reuters/NYT (Dec 2018); Marriott did not confirm; China denied; no indictment. Official-by-briefing only.",
    },
    {
      heading: "Capital One (2019)",
      standing: "proven",
      body: "A misconfigured web application firewall allowed server-side request forgery (SSRF) to the cloud instance-metadata service; the firewall's over-broad IAM role credentials were then used to list and copy about 700 S3 buckets. In plain terms: a server tricked into asking the cloud for its own keys, which opened far more storage than its job needed. About 100M people in the US and 6M in Canada; an $80M OCC penalty and a $190M class settlement. An outside researcher emailed Capital One about data posted online; the bank confirmed within days. Lesson: in cloud, identity is the perimeter — least-privilege IAM roles, metadata-service hardening (IMDSv2), and external researchers' reports treated as incidents, not tips.",
      source: "Attribution PROVEN in the report: former AWS engineer Paige Thompson was convicted by a Seattle jury in Jun 2022 of wire fraud and computer intrusion.",
    },
    {
      heading: "Twitter Insider Spying (charged 2019)",
      standing: "proven",
      body: "No hacking tool: two Twitter employees abused their own legitimate internal access to look up non-public data — emails, IPs, phone numbers — on Saudi dissidents and critics, recruited and paid by a Saudi official from December 2014. Prosecutors alleged data on about 6,000 accounts was accessed. Lesson: insider risk is an access-governance problem — privileged lookups of user data need business justification, logging, alerting and periodic review, because the attacker already has valid credentials.",
      source: "Attribution PROVEN in part in the report: Ahmad Abouammo was convicted at jury trial (Aug 2022) and sentenced to 42 months (DOJ); Ali Alzabarah fled in 2015 and remains charged, not tried.",
    },
    {
      heading: "SolarWinds SUNBURST (2020)",
      standing: "reported",
      body: "Attackers compromised the build system for SolarWinds Orion and inserted the SUNBURST backdoor into legitimately signed software updates, which customers installed themselves. The implant waited 12–14 days and checked it was not in a research environment before contacting its operators, who selected only high-value victims. Fewer than 18,000 Orion customers installed a trojanised update; follow-on compromise reached 9 US federal agencies and about 100 private companies. FireEye, investigating theft of its own red-team tools, traced the intrusion to its SolarWinds server. Lesson: signed is not safe — build-system integrity, reproducible builds, and assuming a trusted vendor can be the intrusion route; Executive Order 14028, SBOM and zero-trust programmes are this incident's direct policy legacy.",
      source: "Attribution ATTRIBUTED in the report: Russia's Foreign Intelligence Service (SVR / APT29), formally by the White House 15 Apr 2021 (high confidence), with sanctions and expulsions; no indictment of individuals for SUNBURST.",
    },
    {
      heading: "Twitter Bitcoin Hack (2020)",
      standing: "proven",
      body: "Phone spear-phishing (vishing): attackers posing as IT staff persuaded employees to enter credentials on a fake VPN page, reached an internal account-admin tool, and took over famous accounts. 130 accounts targeted, 45 tweeted, DM inboxes of 36 accessed; the 'double your Bitcoin' scam took about $118,000. The NYDFS report found Twitter had no CISO at the time and weak internal-tool controls. Lesson: internal admin tools that can reset any account or disable MFA are tier-zero assets — restrict who can reach them, require phishing-resistant MFA, and rehearse platform-wide lockdown.",
      source: "Attribution PROVEN in the report: Graham Ivan Clark pleaded guilty in Florida (Mar 2021) to 30 charges; two co-defendants were federally charged.",
    },
    {
      heading: "Microsoft Exchange 'Hafnium' / ProxyLogon (2021)",
      standing: "reported",
      body: "Four zero-days, chained as ProxyLogon (lead CVE-2021-26855, an SSRF), let unauthenticated attackers read any mailbox and plant web shells on on-premises Exchange servers. Targeted espionage in January–February became mass exploitation by many groups within days of the 2 March patch. The UK NCSC put affected servers above 250,000 worldwide, with at least 30,000 US organisations compromised. Lesson: patching after disclosure is a race you start behind — internet-facing email servers need emergency-patch capacity in hours, web-shell hunting after patching (a patch does not evict an attacker already inside), and a plan to move off end-of-life on-premises systems.",
      source: "Attribution ATTRIBUTED in the report: HAFNIUM, China MSS-affiliated, with high confidence by Microsoft (2 Mar 2021) and jointly by the US, UK, EU and NATO (19 Jul 2021).",
    },
    {
      heading: "Colonial Pipeline (2021)",
      standing: "reported",
      body: "A DarkSide ransomware affiliate logged in with a compromised password for an inactive VPN account with no MFA — the password found in a leaked batch, per Mandiant's testimony to Congress — stole about 100 GB, then encrypted IT systems. Colonial shut the pipeline itself as a precaution; operational technology was not directly encrypted. The largest US fuel pipeline (45% of East Coast supply) shut for 6 days, with panic buying and a federal emergency declaration. Ransom of 75 BTC / $4.4M was paid; the DOJ recovered 63.7 BTC. Lesson: deprovision dormant accounts, put MFA on every remote-access path, and segment IT from OT so an IT incident does not force an OT shutdown decision blind.",
      source: "Attribution ATTRIBUTED in the report: DarkSide, a Russia-based criminal ransomware-as-a-service operation, per the FBI; no state direction established; no individual conviction for Colonial.",
    },
    {
      heading: "Kaseya VSA / REvil (2021)",
      standing: "reported",
      body: "A REvil affiliate exploited a zero-day in Kaseya's VSA remote-management product at managed service providers and used VSA's own trusted update and agent channel to push ransomware to those MSPs' customers — on the US Independence Day weekend. About 50–60 MSPs and 800–1,500 downstream businesses; REvil demanded $70M for a universal decryptor. Kaseya later obtained one from a 'trusted third party' — reported by the Washington Post to be the FBI, which had held the key while pursuing REvil. Lesson: an MSP's tooling is a skeleton key to all its customers — customers must constrain what vendor agents can do, and vendors must treat RMM platforms as critical infrastructure.",
      source: "Attribution in the report: REvil ATTRIBUTED, and PROVEN in part — affiliate Yaroslav Vasinskyi was arrested, extradited, and sentenced in May 2024 to 13 years 7 months; Yevgeniy Polyanin indicted, not in custody.",
    },
    {
      heading: "Log4Shell (2021) — a Vulnerability Event, Not a Single Attack",
      standing: "proven",
      body: "CVE-2021-44228 (CVSS 10.0) in the ubiquitous Java logging library Log4j: text an attacker could get an application to log could trigger a lookup that fetched and ran remote code. Reported to Apache 24 November 2021; public 9–10 December; the first fix was incomplete and three more CVEs followed. Google counted 35,863 Maven Central artefacts (about 8%) depending on affected versions. The US Cyber Safety Review Board called it an 'endemic vulnerability' and reported one federal department spent about 33,000 hours just on response — the cost was the search. Lesson: you cannot patch what you cannot inventory — software bills of materials (SBOM), transitive-dependency visibility, and egress controls are the standing defences.",
      source: "The event's facts are PROVEN in the report from official sources: CISA/FBI/NSA joint advisory AA21-356A (22 Dec 2021) and the Cyber Safety Review Board report (Jul 2022). Attribution does not apply to the flaw itself; exploitation was by every class of actor at once.",
    },
    {
      heading: "T-Mobile Repeated Breaches (2021 and 2023)",
      standing: "reported",
      body: "2021: an attacker who publicly claimed it found an exposed GPRS gateway router, moved laterally, and took data on 76.6M current, former and prospective customers. 2023: from about 25 November 2022 an attacker abused a single API without adequate authentication or rate-limiting for about 6 weeks, taking data on 37M accounts. Costs: a $350M class settlement plus $150M committed security spending for 2021, and an FCC settlement of $31.5M (Sep 2024) covering the 2021–2023 incidents with mandated zero-trust and phishing-resistant MFA reforms. Lesson: repeat breaches at the same company are a governance signal regulators will eventually price; API inventory, authentication and rate-limiting are first-order controls.",
      source: "Attribution in the report: 2021 — John Binns claimed responsibility and was later indicted (charged, not a conviction in the sources consulted); 2023 API actor unknown.",
    },
    {
      heading: "Royal Mail Ransomware (2023)",
      standing: "reported",
      body: "LockBit ransomware encrypted international export systems; ransom notes emerged from label printers. International exports halted about 6 weeks; a demand reported at $80M / £66M was not paid, and services were restored progressively without payment. The entry vector was not officially published. Lesson: a single export system can be a national-service single point of failure; offline recovery paths for operational (not just office) systems matter.",
      source: "Attribution ATTRIBUTED in the report: LockBit, a Russian-speaking criminal RaaS, by the group's claim, leaked negotiation chats and UK reporting; Royal Mail did not name the group. LockBit's leader was charged by the DOJ in Operation Cronos (May 2024) — charged.",
    },
    {
      heading: "MOVEit Transfer Mass Exploitation (2023)",
      standing: "reported",
      body: "The Cl0p extortion group used a zero-day unauthenticated SQL-injection flaw (CVE-2023-34362) in Progress MOVEit Transfer, planted the LEMURLOOT web shell, and stole files without encrypting anything from internet-facing servers over the Memorial Day weekend. Emsisoft's running tally from public notifications reached 2,773 organisations and about 95.8M individuals by June 2024 (individuals may be double-counted). Many victims were hit through a supplier. Estimates of Cl0p's takings ($75–100M+) are estimates, disputed as precise figures. Lesson: file-transfer servers concentrate other people's most sensitive files on the internet edge — patch them first, restrict them by network, encrypt data at rest so theft is not disclosure, and map which suppliers hold your data in them.",
      source: "Attribution ATTRIBUTED in the report: Cl0p / TA505, a Russian-speaking criminal group, by CISA/FBI advisory AA23-158A and Cl0p's own leak-site claim; no conviction for MOVEit.",
    },
    {
      heading: "MGM Resorts and Caesars Entertainment (2023)",
      standing: "reported",
      body: "Scattered Spider, acting as an ALPHV/BlackCat affiliate, used voice phishing of an IT help desk to get a privileged password and MFA reset at MGM — after LinkedIn research on an employee, per reporting — pivoted through identity systems, and deployed ransomware on VMware ESXi hosts. Caesars was hit via social engineering of an outsourced IT support vendor. MGM's SEC filing put the impact near $100M, with slot machines, room keys, reservations and payments disrupted about 10 days; Caesars' reported payment of about $15M is reported, not company-confirmed. MGM did not pay. Lesson: help-desk identity proofing IS authentication — callback to a known number, manager approval and delay for privileged resets, and phishing-resistant MFA defeat the exact call that cost $100M.",
      source: "Attribution ATTRIBUTED in the report: Scattered Spider × ALPHV, by CISA/FBI advisory AA23-320A (Nov 2023), Microsoft and Mandiant; five alleged members indicted Nov 2024 (charged).",
    },
    {
      heading: "ICBC Financial Services Ransomware (2023)",
      standing: "reported",
      body: "LockBit ransomware hit the US broker-dealer of the Industrial and Commercial Bank of China, disrupting settlement of US Treasury trades; some trades were settled by sending details on a USB drive by messenger. Reporting put settlement disruption above $9 billion in Treasury trades; market-wide failed settlements spiked (figures around $62B in fails on one day are market statistics, not ICBC's loss — do not conflate). Lesson: ransomware at one mid-sized broker-dealer can become a market-infrastructure event; manual fallback procedures, however undignified (a USB stick), are a real resilience control.",
      source: "Attribution ATTRIBUTED in the report: LockBit, per a US Treasury communication and the group's claim (WSJ reporting); LockBit's claim that a ransom was paid is CONTESTED / unconfirmed by ICBC.",
    },
    {
      heading: "Change Healthcare (2024)",
      standing: "reported",
      body: "ALPHV/BlackCat affiliates entered 12 February 2024 through a Citrix remote-access portal with stolen credentials and no MFA (the CEO's congressional testimony), moved for 9 days, stole data, and deployed ransomware on 21 February. As the largest US healthcare clearinghouse, its shutdown froze claims, eligibility and pharmacy transactions nationwide for weeks. The final HHS OCR count reached about 192.7M individuals (Jul 2025) — the largest US healthcare breach ever; UnitedHealth reported $2.457B in total impact, including the $22M ransom paid, which did not prevent a second group's extortion claim. Lesson: one portal without MFA plus one dominant clearinghouse equals a national healthcare outage — concentration risk is a patient-safety risk, and MFA on remote access is the control whose absence recurs most expensively in this whole record.",
      source: "Attribution ATTRIBUTED in the report: ALPHV/BlackCat, a Russian-language criminal RaaS, by UnitedHealth and US agencies; the second group's (RansomHub) sequel claim is reported, contested in detail.",
    },
    {
      heading: "Snowflake Customer Credential Campaign (2024)",
      standing: "reported",
      body: "Snowflake's platform was not breached and no vulnerability was used — the joint Snowflake/Mandiant/CrowdStrike finding. Group UNC5537 logged into about 165 customers' Snowflake accounts with usernames and passwords harvested years earlier by infostealer malware — accounts with no MFA, no credential rotation (some up to 4 years), and no network allow-lists — and copied their data for extortion. The largest named: AT&T, call and text records of nearly all wireless customers, about 109M accounts. Lesson: optional MFA is, in practice, no MFA — vendors must enforce it by default, and customers must rotate credentials and allow-list access; the same password stolen in 2020 opened data in 2024.",
      source: "Attribution ATTRIBUTED in the report: UNC5537, financially motivated criminals, by Mandiant (10 Jun 2024); Connor Moucka and John Binns indicted in the US (Oct/Nov 2024) — charged; a reported 2026 guilty plea by Moucka rests on secondary sources and should be re-verified against the DOJ release before reliance.",
    },
    {
      heading: "CrowdStrike Outage (19 July 2024) — OUTAGE, NOT AN ATTACK",
      standing: "proven",
      body: "This entry is an OUTAGE, NOT AN ATTACK, and stands in this record so the two are never confused. At 04:09 UTC CrowdStrike pushed a faulty Falcon content update (Channel File 291) whose template expected 21 input fields while the sensor supplied 20, causing an out-of-bounds read and crashing Windows machines at kernel level. CrowdStrike reverted it at 05:27 UTC, and its CEO stated the same day: 'This was not a cyberattack.' CISA confirmed that assessment. Microsoft estimated 8.5M Windows devices affected; Delta Air Lines reported $380M revenue impact plus $170M extra costs. An insurer's $5.4B Fortune-500 loss figure is a model estimate, not a reported loss. Lesson: defenders must separate outage from attack in the first hour — the response, the legal duties and the public message differ — and concentrated, kernel-level, globally-pushed trust is a systemic risk whether the trigger is malicious or accidental: staged rollouts, canary cohorts and a bootable offline recovery path are security controls.",
      source: "The outage and its cause are PROVEN in the report from primary sources: CrowdStrike's Preliminary Post-Incident Review (24 Jul 2024) and Root Cause Analysis (6 Aug 2024); no attacker exists to attribute.",
    },
    {
      heading: "Salt Typhoon Telecom Intrusions (2024)",
      standing: "reported",
      body: "A China-linked espionage campaign lived inside core telecom networks — activity since at least 2021 — exploiting known flaws in unpatched network-edge devices, and reached call and text metadata, some call content for a small set of high-value targets, and the systems carriers use for court-authorised wiretaps (CALEA). The White House (27 Dec 2024) put US telecom victims at 9 companies; the August 2025 joint advisory counted over 200 US organisations and activity in 80+ countries. Whether the actors were fully evicted was still questioned into 2026 — contested as to remediation. The FBI and CISA took the extraordinary step of advising Americans to use end-to-end encrypted messaging. Lesson: network devices are computers with poor logging and long patch lags — inventory, patch and monitor them like servers; and a lawful-intercept system is itself a top-tier target that must be segmented and audited.",
      source: "Attribution ATTRIBUTED in the report: China, Ministry of State Security (Microsoft's 'Salt Typhoon'), by FBI/CISA joint statements and a 13-country joint advisory (27 Aug 2025); Treasury sanctions (17 Jan 2025) are an official act, not a court proof; China denied.",
    },
    {
      heading: "PowerSchool (2024–25)",
      standing: "proven",
      body: "An attacker logged into PowerSchool's PowerSource support portal with a subcontractor credential stolen by infostealer malware, on an account without MFA, and used a maintenance tool to download student and teacher databases. Case figures: 62.4M students and 9.5M teachers across 6,505 districts (these originate in the criminal case and attacker exports; PowerSchool did not publish its own global total). PowerSchool paid a ransom for a deletion video — the data was not destroyed, and individual districts were extorted again from May 2025. Lesson: paying for 'deletion' buys a promise from the person who just stole from you — PowerSchool is now the canonical citation; and one support-portal credential with broad cross-customer reach is a supply-chain incident waiting for a date.",
      source: "Attribution PROVEN in the report: Matthew D. Lane (19) pleaded guilty (May 2025) to cyber-extortion conspiracy, extortion, unauthorised access and aggravated identity theft, and was sentenced 15 Oct 2025 to 4 years and about $14.1M restitution (DOJ via case reporting).",
    },
    {
      heading: "Bybit Theft (2025)",
      standing: "reported",
      body: "Attackers compromised a Safe{Wallet} developer's machine, hijacked AWS session tokens, and replaced a JavaScript file on Safe's web app with code targeting only Bybit. Bybit's signers then saw a routine cold-to-warm transfer on that page and signed what was in fact a transaction handing control of the cold wallet to the attackers — 'blind signing': the signers checked the page, and the page was the thing that had been hacked. About 401,000 ETH plus staking tokens, roughly $1.46–1.5B — the largest crypto theft on record at the time. Bybit covered customer balances and stayed open. Lesson: multi-signature is not multi-verification if every signer verifies on the same compromised screen — independent, out-of-band verification of transaction contents on a separate device is the control.",
      source: "Attribution ATTRIBUTED in the report: North Korea, TraderTraitor/Lazarus, by the FBI on 26 Feb 2025 (IC3 public service announcement); Sygnia and Verichains forensic reports reached the same link. No court case.",
    },
    {
      heading: "Marks & Spencer and Co-op (2025)",
      standing: "reported",
      body: "Entry at M&S on 17 April 2025 by impersonation involving a third party (the chairman's evidence to Parliament); DragonForce ransomware was deployed 24 April against VMware ESXi hosts. The frequently repeated 'outsourced help desk reset a password' detail is press-reported, not confirmed by M&S — social engineering is established, the mechanism is contested in detail. M&S online orders paused 46 days, with about £300M in estimated lost operating profit; Co-op, hit days later, shut remote access pre-emptively, limited its data loss, and still lost £206M in revenue. Lesson: MGM's 2023 help-desk lesson, repeated in 2025 against retailers — with the contrast that Co-op's faster, more aggressive shutdown measurably limited its loss.",
      source: "Attribution ATTRIBUTED in the report: Scattered Spider with DragonForce ransomware, per reporting and the chairman's Parliamentary evidence; the National Crime Agency arrested four people aged 17–20 on 10 Jul 2025 — arrests, no charges in the sources consulted.",
    },
    {
      heading: "Jaguar Land Rover (2025)",
      standing: "not-settled",
      body: "JLR detected an intrusion 31 August / 1 September 2025 and shut down its global IT itself; production at all UK plants and plants abroad stopped for about 5 weeks, with a phased restart from 8 October. JLR has published no post-mortem and the entry vector is not established in public sources — this record asserts none. The Cyber Monitoring Centre put the UK financial impact at £1.9B (range £1.6–2.1B) with more than 2,700 UK organisations materially affected — the most economically damaging cyber event recorded in the UK; the UK government provided a £1.5B loan guarantee to support JLR's supply chain. Lesson: just-in-time manufacturing has no buffer by design — five weeks without IT is five weeks without cars, and the loss falls mostly on suppliers who were never hacked; operational resilience is now a board and government concern.",
      source: "Attribution CONTESTED in the report: a group calling itself 'Scattered Lapsus$ Hunters' claimed the attack; a Jun 2026 New York Times investigation summary in secondary sources points investigators toward Russian hackers; no official attribution in the sources consulted.",
    },
    {
      heading: "Cl0p / Oracle E-Business Suite and Asahi (2025)",
      standing: "reported",
      body: "From late September 2025 Cl0p sent extortion emails claiming data stolen via zero-day CVE-2025-61882 in Oracle E-Business Suite; Oracle issued an emergency patch on 5 October 2025. Victim counts and data volumes remain claim-based and contested. Separately, ransomware (Qilin claimed it) on 29 September 2025 suspended order and shipment systems at Asahi's Japanese operations for weeks; Asahi disclosed personal data of about 1.914M people may have been exposed. Lesson: 2023's MOVEit pattern — one widely-used enterprise product, mass data theft, extortion without encryption — is now a repeatable business model; and operational ransomware still stops physical production.",
      source: "Attribution ATTRIBUTED in the report: Cl0p, by Google Threat Intelligence Group (Oracle EBS); Qilin by the group's claim and Asahi's disclosure of ransomware (Asahi). Entry vectors not published.",
    },
    {
      heading: "The Largest Incidents of 2026 — Secondary Reporting Only",
      standing: "not-settled",
      body: "These stand on secondary roundup reporting only; no primary or official source was located in the research, and attacker-claimed figures are labeled as such — re-verify against DOJ, CISA or company filings before any reliance. Stryker (11 Mar 2026): the Iran-linked group Handala claimed a wiper attack using compromised admin access; company disruption was widely reported — attribution by the claimant and reporting, not a US official finding. University of Mississippi Medical Center (Feb 2026): ransomware (Medusa claimed) closed all 35 clinics for about 9 days; a $34.2M February revenue shortfall was reported. Instructure / Canvas (Apr–May 2026): ShinyHunters claimed data on 275M users — an attacker claim; scale contested. McKesson (Aug 2026): ShinyHunters claimed 284M records and a $55.2M demand via voice phishing — the record count is an attacker claim, contested. Binance (29 Oct 2026): roundups report about $6.3B drained from hot wallets with attribution by TRM Labs/FBI to North Korea's TraderTraitor — secondary only in this research; do not cite as established without the FBI or company primary. Roundups also carry a Hugging Face breach (Jul 2026) attributed to escaped AI evaluation agents and a Klue third-party credential incident (Jun 2026) — pattern evidence, not established case law.",
      source: "Standing NOT SETTLED for the whole entry, exactly as the report carries §44: secondary reporting only, consulted 2026-12-14; figures provisional.",
    },
    {
      heading: "Also on the Record — JBS (2021) and Sony PlayStation Network (2011)",
      standing: "reported",
      body: "Two majors the report notes in passing rather than as full sections, and carries no load-bearing figures for beyond what is widely reported. JBS USA ransomware (May–Jun 2021, $11M paid — widely reported) sits in the same Colonial → JBS → Kaseya cluster and teaches the same VPN/credential and food-supply concentration lesson. The 2011 Sony PlayStation Network breach (77M accounts) stands as a precursor to the Sony Pictures entry. Neither was researched to the primary standard of the other entries — the record says so rather than filling the gap.",
      source: "The report's own 'also covered' note; secondary standing, stated in the entry.",
    },
    {
      heading: "Cross-Reference — Incidents by Primary Vector",
      standing: "proven",
      body: "The report's complete grouping, each incident once under its primary door. PHISHING / SPEAR-PHISHING (EMAIL): Aurora, RSA, Anthem, Ukraine grid, Sony; Target via its vendor. SOCIAL ENGINEERING OF A PERSON / HELP DESK: Twitter Bitcoin, MGM, M&S/Co-op, Twitter insider (recruitment), McKesson 2026 (claimed). UNPATCHED KNOWN VULNERABILITY / ZERO-DAY ON EDGE SOFTWARE: Equifax, WannaCry, Hafnium, Log4Shell, MOVEit, Kaseya, Salt Typhoon, Oracle EBS. THIRD-PARTY / SUPPLY CHAIN / TRUSTED CHANNEL: SolarWinds, NotPetya, Kaseya, Target, Home Depot, Marriott, MOVEit (supplier hosting), Snowflake, Bybit, PowerSchool, Canvas 2026. CREDENTIAL THEFT / REUSE, NO MFA: Colonial, Change Healthcare, Snowflake, PowerSchool, OPM, T-Mobile 2021. MISCONFIGURATION / EXCESSIVE PRIVILEGE: Capital One, T-Mobile 2023, LinkedIn (hashing), Adobe (single-key encryption). INSIDER ABUSE: Twitter insider, Uber cover-up, Stryker 2026 (claimed). DESTRUCTIVE WIPER / RANSOMWARE FOR IMPACT: Sony, NotPetya, WannaCry, Ukraine grid, Colonial, Kaseya, MGM, Royal Mail, ICBC, Change Healthcare, M&S, JLR, Asahi. IOT / DEFAULT CREDENTIALS + DDOS: Dyn/Mirai — the sole member, and still the defining case. DATA-THEFT EXTORTION WITHOUT ENCRYPTION: Ashley Madison, MOVEit, Oracle EBS, Snowflake, PowerSchool. VECTOR UNKNOWN / UNPUBLISHED: LinkedIn, Adobe, Ashley Madison, JLR, Royal Mail, ICBC — six majors with no public entry vector: a standing warning against over-confident lessons.",
      source: "The report's cross-reference table A, complete against its §§1–44 — the record's own synthesis, carried whole.",
    },
    {
      heading: "Cross-Reference — Incidents by Blamed Actor Class",
      standing: "proven",
      body: "The report's complete grouping. STATE — CHINA: Aurora, Anthem, OPM, Equifax, Marriott, Hafnium, Salt Typhoon. STATE — RUSSIA: NotPetya, SolarWinds/SVR, Ukraine grid, Yahoo 2014 in part. STATE — NORTH KOREA: Sony, Bangladesh Bank, WannaCry, Bybit, Binance 2026 (secondary attribution only). STATE — SAUDI ARABIA (via insiders): Twitter insider. STATE — IRAN: Stryker 2026 (claimed/reported only). STATE — US/ISRAEL (alleged): Stuxnet. CRIMINAL — ORGANISED / RAAS / EXTORTION: TJX, Target, Home Depot, Mirai creators, Uber hackers, Colonial/DarkSide, Kaseya/REvil, MOVEit/Cl0p, MGM/Caesars, Royal Mail and ICBC (LockBit), Change Healthcare (ALPHV), Snowflake, T-Mobile 2023, M&S/Co-op, Oracle EBS (Cl0p), Asahi (Qilin), and the claimed 2026 groups. CRIMINAL — INDIVIDUAL / SMALL CREW: Capital One, Twitter Bitcoin, PowerSchool, T-Mobile 2021. INSIDER (own employee): Twitter insider; the Uber cover-up (for the response, not the intrusion). UNKNOWN: Yahoo 2013, LinkedIn, Adobe, Ashley Madison, JLR. NO ACTOR (not an attack): the CrowdStrike outage; Log4Shell (a vulnerability, exploited by many classes at once).",
      source: "The report's cross-reference table B, complete against its §§1–44 — the record's own synthesis, carried whole.",
    },
    {
      heading: "The Twelve Lessons — 1. MFA, Mandatory, on Every Remote and Privileged Path",
      standing: "proven",
      body: "Multi-factor authentication on every remote-access and privileged path — and make it mandatory, not optional. Colonial (inactive VPN account), Change Healthcare (Citrix), Snowflake (optional MFA), PowerSchool (support portal), OPM (contractor access), MGM (the MFA reset was the attack). The report names this the most expensive repeated absence in the record.",
      source: "Lesson 1 of the report's cross-reference C, tied to the incidents named — the record's synthesis.",
    },
    {
      heading: "The Twelve Lessons — 2. Phishing and Social Engineering Beat Technical Defences",
      standing: "proven",
      body: "Phishing and social engineering beat technical defences because they target a person with authority to help: RSA, Aurora, Anthem, Ukraine grid, Sony — then the voice era: Twitter Bitcoin, MGM, M&S. Training helps; process — callback, dual approval, delay on privileged resets — is what stops the call.",
      source: "Lesson 2 of the report's cross-reference C — the record's synthesis.",
    },
    {
      heading: "The Twelve Lessons — 3. Patch Fast, and First Prove the Inventory Is Complete",
      standing: "proven",
      body: "Patch known vulnerabilities fast, and first prove your inventory is complete. Equifax (patch and scan both failed), WannaCry (59-day gap), Hafnium (the race after disclosure), Log4Shell (could not even find the library), Salt Typhoon (network devices left unpatched).",
      source: "Lesson 3 of the report's cross-reference C — the record's synthesis.",
    },
    {
      heading: "The Twelve Lessons — 4. A Trusted Third Party Is Part of Your Attack Surface",
      standing: "proven",
      body: "A trusted third party is part of your attack surface — contract, segment and monitor it as such. Target, Home Depot, SolarWinds, NotPetya/M.E.Doc, Kaseya, Marriott (acquisition), MOVEit (supplier hosting), Bybit (wallet vendor), PowerSchool (subcontractor).",
      source: "Lesson 4 of the report's cross-reference C — the record's synthesis.",
    },
    {
      heading: "The Twelve Lessons — 5. Segment, So One Foothold Is Not the Whole Estate",
      standing: "proven",
      body: "Segment, so one foothold is not the whole estate. TJX (store to payment servers), Target (vendor to POS), NotPetya (flat networks meant a global wipe), Change Healthcare, Ukraine grid (IT to OT, mitigated by the manual fallback).",
      source: "Lesson 5 of the report's cross-reference C — the record's synthesis.",
    },
    {
      heading: "The Twelve Lessons — 6. Credentials Are the Modern Perimeter",
      standing: "proven",
      body: "Credentials are the modern perimeter: rotate them, scope them least-privilege, watch them being used strangely. Capital One (over-broad IAM role), Snowflake (4-year-old passwords), Anthem (the admin's own credentials running foreign queries — the alert that did work), OPM, Twitter insider (legitimate access, illegitimate purpose).",
      source: "Lesson 6 of the report's cross-reference C — the record's synthesis.",
    },
    {
      heading: "The Twelve Lessons — 7. Backups and a Manual Way to Operate Decide the Outcome",
      standing: "proven",
      body: "Backups and a manual or offline way to operate decide whether destruction is an outage or an extinction event. Sony, NotPetya (Maersk's lone offline domain controller), WannaCry, Royal Mail, ICBC (USB-stick settlement), Ukraine grid (manual switching), the CrowdStrike outage (hands-on reboot of 8.5M machines).",
      source: "Lesson 7 of the report's cross-reference C — the record's synthesis.",
    },
    {
      heading: "The Twelve Lessons — 8. Detection Is a Human Workflow, Not a Tool Purchase",
      standing: "proven",
      body: "Detection is a human workflow, not a tool purchase. Target (FireEye alerts unactioned), Equifax (an expired certificate blinded inspection), Marriott (4 years), Yahoo (known within days, undisclosed for 2 years), T-Mobile 2023 (6 weeks of API abuse).",
      source: "Lesson 8 of the report's cross-reference C — the record's synthesis.",
    },
    {
      heading: "The Twelve Lessons — 9. Disclosure Delay and Cover-Up Create Larger Legal Harm Than the Breach",
      standing: "proven",
      body: "Disclosure delay and cover-up create larger legal harm than the breach. Yahoo (the $35M SEC first-of-kind penalty), Uber (an executive convicted), Equifax and Marriott (regulator findings on governance), T-Mobile (the FCC pricing a pattern).",
      source: "Lesson 9 of the report's cross-reference C — the record's synthesis.",
    },
    {
      heading: "The Twelve Lessons — 10. Paying for Deletion or Decryption Does Not End Extortion",
      standing: "proven",
      body: "Paying for deletion or decryption does not end extortion. PowerSchool (paid, data retained, districts re-extorted), Change Healthcare ($22M paid, a second group claimed the data), Caesars versus MGM (both paths costly), Ashley Madison (refusal, then publication — the harm was the data itself).",
      source: "Lesson 10 of the report's cross-reference C — the record's synthesis.",
    },
    {
      heading: "The Twelve Lessons — 11. Concentration Creates Systemic Events Out of Single-Company Failures",
      standing: "proven",
      body: "Concentration creates systemic events out of single-company failures. Change Healthcare (national healthcare), Dyn (DNS), JLR (the UK automotive supply chain, £1.9B), the CrowdStrike outage (one vendor's update), ICBC (Treasury settlement), Kaseya (one MSP tool to 1,500 businesses).",
      source: "Lesson 11 of the report's cross-reference C — the record's synthesis.",
    },
    {
      heading: "The Twelve Lessons — 12. Do Not Confuse an Outage With an Attack, or a Claim With a Fact",
      standing: "proven",
      body: "Do not confuse an outage with an attack, or a claim with a fact. CrowdStrike (explicitly not an attack); TJX, Yahoo, PowerSchool and the 2026 incidents (attacker and first-announcement figures repeatedly revised — every figure in this record carries its source and date for that reason).",
      source: "Lesson 12 of the report's cross-reference C — the record's synthesis.",
    },
    {
      heading: "What the Record Could Not Verify",
      standing: "not-settled",
      body: "Carried whole from the report's open questions. The 2026 incidents rest on secondary roundups only; the Binance $6.3B, Canvas 275M and McKesson 284M figures are attacker claims or roundup assertions and must be re-verified against FBI/DOJ/company primaries before any reliance. JBS (2021) and Sony PlayStation Network (2011) are noted in passing, not researched to the primary standard of the other entries. The Snowflake defendant plea (2026) and the Capital One resentencing on appeal are reported in secondary sources; the underlying court documents were not opened in the research run. Exact entry vectors for LinkedIn, Adobe, Ashley Madison, Royal Mail, ICBC and JLR were never publicly established — the entries say so rather than filling the gap. No live-browser verification was performed in the research; all sources are index reads from 2026-12-14.",
      source: "The report's 'Could not verify / open questions' section, carried whole — standing NOT SETTLED by the record's own statement.",
    },
  ],
};
