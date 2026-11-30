// ============================================================
// UI AI Project Inventory
// ============================================================
// The authoritative list of AI projects across University of Idaho units
// that IIDS coordinates, builds, or tracks. An "project" is a UI
// deployment / UI-owned effort — not a GitHub repo. Repos are artifacts;
// projects have home units, operational owners, and status-at-UI.
//
// AI4RA reference projects (prompt-library, evaluation-harness, AI4RA-UDM,
// mcp-ecfr, etc.) live on /ai4ra-ecosystem, not here.
// ============================================================

import type { WorkCategory } from "./work-categories";
import type {
  DeploymentEnvironment,
  EnterpriseSystemReplacement,
} from "./project-governance";

export type Visibility =
  | "Public"       // Everything about this entry can be shown publicly
  | "Partial"      // Entry acknowledged; UI deployment details embargoed
  | "Internal-only"; // Not shown on the public site at all

// Operational ladder — see docs/adr/0001-product-lifecycle-taxonomy.md.
// 11 lifecycle states + 1 meta state (`tracked`). Verification rules for
// each are spec'd in the ADR and enforced by lib/portfolio-verification.ts.
export type ProjectStatus =
  | "idea"
  | "scoping"
  | "approved"
  | "building"
  | "prototype"
  | "piloting"
  | "production"
  | "maintained"
  | "paused"
  | "sunsetting"
  | "archived"
  | "tracked";

// Public-stage rollup — what stakeholders see on /portfolio and the
// landing stat strip. Computed from `status` via `computePublicStage`.
export type PublicStage =
  | "exploring"
  | "building"
  | "live"
  | "paused"
  | "retired"
  | "tracked";

export type ProductionScope = "home-unit" | "institution-wide" | "external";

export interface PilotCohort {
  size: number;
  scope: string;
  namedUsers?: string[];
}

export type AI4RARelationship =
  | "Core"         // Dual-destiny: AI4RA OSS project + UI deployment
  | "Adjacent"     // Related but not AI4RA proper
  | "Reference"    // UI deployment consumes an AI4RA spec or tool
  | "UI-parallel"  // UI work running alongside AI4RA work
  | "None";

export type InstitutionalReviewStatus =
  | "OIT-endorsed"
  | "Under OIT review"
  | "N/A";

export interface OperationalOwner {
  name: string;
  title?: string;
}

export interface Project {
  slug: string;
  name: string;
  tagline: string;
  description: string;

  // Ownership
  homeUnits: string[];
  operationalOwners: OperationalOwner[];
  buildParticipants: string[];

  // Status
  status: ProjectStatus;
  visibility: Visibility;
  institutionalReviewStatus?: InstitutionalReviewStatus;

  // Governance intake — deployment target and incumbent-system economics.
  // Every project records an explicit value; use `to-be-determined` rather
  // than omitting facts that still need confirmation.
  //
  // The current/proposed split follows from the RCDS VM being a
  // transitional target (2026-08-05): where a thing runs now and where
  // it is headed are separate facts. `currentDeploymentEnvironment` is
  // omitted when nothing is running yet; `to-be-determined` is not a
  // valid current value (absence carries that meaning).
  proposedDeploymentEnvironment: DeploymentEnvironment;
  currentDeploymentEnvironment?: DeploymentEnvironment;
  enterpriseSystemReplacement: EnterpriseSystemReplacement;

  // Lifecycle taxonomy — see docs/adr/0001-product-lifecycle-taxonomy.md.
  // Required transitively by the verification rules for certain statuses
  // (e.g. `production` requires `productionScope` + `supportContact`,
  // `piloting` requires `pilotCohort`). Optional on the type so the audit
  // PR can land before the verifier; the verifier polices the transitives.
  iidsSponsor: string;
  featureComplete?: boolean;
  liveUrlIsStaging?: boolean;
  pilotCohort?: PilotCohort;
  productionScope?: ProductionScope;
  supportContact?: string;
  sunsetDate?: string;   // ISO date
  replacedBy?: string;   // successor slug or "manual-process"

  // AI4RA
  ai4raRelationship: AI4RARelationship;
  dualDestinyPlanned?: boolean;
  externalDeployments?: string[];

  // Artifacts
  repoUrl?: string;
  docsUrl?: string;
  liveUrl?: string;
  isPrivateRepo?: boolean;
  funding?: string;

  // Content
  operationalFunction: string;
  operationalExcellenceOutcome: string;
  features?: string[];
  tech?: string[];

  // Meta
  tags?: string[];
  trackingOnly?: boolean;
  relatedSlugs?: string[];

  // "By problem" exploration axis — see lib/work-categories.ts.
  // One project can sit in 2-3 categories.
  workCategories?: WorkCategory[];

  // Strategic-plan priority codes this project advances (e.g.
  // ["A.1", "D.2"]). Codes must match a Priority in
  // lib/strategic-plan/catalog.ts; scripts/verify-portfolio.ts fails the
  // build on unknown codes. Ship empty; IIDS fills in over time.
  strategicPlanAlignment?: string[];

  // Optional adoption proxy surfaced on the landing's Use lane. Use only
  // where defensibly true — e.g. "Used in 3 SLC meetings since March 2026"
  // or "Tracking 47 active observations." Omit if no honest signal exists.
  // Renders italic, small, below the owner line.
  usageNote?: string;
}

export const projects: Project[] = [
  // ============================================================
  // Office of the President
  // ============================================================
  {
    slug: "stratplan",
    name: "Strategic Plan Dashboard",
    tagline:
      "Executive visibility into 337 tactics aligned to the UI 2025–2030 Strategic Plan.",
    description:
      "Data-driven dashboard visualizing and analyzing how 25 academic and administrative units align their tactics with the University's 2025–2030 Strategic Plan. Evolving toward an execution and investment portfolio tool. Currently used for executive review; could expand to unit self-service.",
    homeUnits: ["Office of the President"],
    operationalOwners: [{ name: "Michele Bartlett" }],
    buildParticipants: ["IIDS"],
    status: "production",
    visibility: "Public",
    proposedDeploymentEnvironment: "to-be-determined",
    currentDeploymentEnvironment: "rcds-vm",
    enterpriseSystemReplacement: { status: "to-be-determined" },
    ai4raRelationship: "None",
    iidsSponsor: "Barrie Robison",
    productionScope: "institution-wide",
    supportContact: "Barrie Robison",
    repoUrl: "https://github.com/ui-insight/StratPlanTacticsMB",
    liveUrl: "https://strategicplan.insight.uidaho.edu",
    operationalFunction:
      "Executive tracking of strategic plan execution across 25 units and 337 tactics. Alignment matrix, synergy finder, coverage analysis, investment portfolio analytics, redundancy detection, pillar deep-dive, unit portfolios, tactic explorer.",
    operationalExcellenceOutcome:
      "Makes strategic execution visible. Surfaces under-served priorities, cross-unit synergies, and misalignment. Supports investment prioritization conversations.",
    tech: ["React 19", "TypeScript", "Tailwind v4", "FastAPI", "PostgreSQL"],
    workCategories: ["executive-analytics"],
    strategicPlanAlignment: ["E.4"],
  },
  {
    slug: "water-law-database",
    name: "Water Law Database",
    tagline:
      "AI-enabled Idaho water law repository — SRBA decisions, records, and settlements.",
    description:
      "Tiered repository of Idaho water law centered on the Snake River Basin Adjudication (SRBA): judicial decisions, historical records, and key settlements, ingested from the existing system and from paper documents via large-scale OCR on IIDS's on-prem GPU cluster. A web interface supports natural-language queries and visualizations such as diversion maps, giving legislators, water managers, and rights holders fast, verified answers instead of relitigating past disputes. Through fall 2026 the work has centered on stakeholders rather than new features, and the Idaho Department of Water Resources (IDWR) is expected to provide $250,000 in one-time funding for FY2027.",
    homeUnits: ["Office of the President"],
    operationalOwners: [{ name: "Luke Sheneman" }],
    buildParticipants: ["IIDS"],
    status: "approved",
    visibility: "Public",
    proposedDeploymentEnvironment: "to-be-determined",
    enterpriseSystemReplacement: { status: "to-be-determined" },
    ai4raRelationship: "None",
    iidsSponsor: "Luke Sheneman",
    funding: "IDWR one-time funding, FY2027 ($250,000, expected)",
    repoUrl: "https://github.com/northwest-knowledge-network/water-rights",
    isPrivateRepo: true,
    operationalFunction:
      "Ingests SRBA decisions, historical paper records (OCR), and settlements into a unified database; answers natural-language questions and renders visualizations (e.g. diversion maps) over the corpus.",
    operationalExcellenceOutcome:
      "Reduces water-law inquiry and search time from archival research to a verified lookup. Preserves institutional memory of settled disputes for the state's water stakeholders.",
    relatedSlugs: ["mindrouter", "dgx-stack"],
    workCategories: ["knowledge-retrieval", "documents"],
    strategicPlanAlignment: ["D.4", "E.2"],
  },

  // ============================================================
  // Division of Financial Affairs
  // ============================================================
  {
    slug: "audit-dashboard",
    name: "Audit Dashboard",
    tagline:
      "AI-assisted audit observation lifecycle tracking for Internal Audit.",
    description:
      "Full-stack dashboard for tracking internal audit observations, corrective action items, and responsible-party assignments. Ingests audit report PDFs via OCR + LLM extraction (MindRouter dots.OCR + Qwen3), with human review before persistence. Work stopped in 2026 and the service is no longer running; the record is kept for institutional memory.",
    homeUnits: ["Division of Financial Affairs"],
    operationalOwners: [{ name: "Kim Salisbury" }],
    buildParticipants: ["IIDS"],
    status: "archived",
    visibility: "Public",
    proposedDeploymentEnvironment: "to-be-determined",
    currentDeploymentEnvironment: "rcds-vm",
    enterpriseSystemReplacement: { status: "to-be-determined" },
    ai4raRelationship: "None",
    iidsSponsor: "Barrie Robison",
    repoUrl: "https://github.com/ui-insight/AuditDashboard",
    operationalFunction:
      "Audit observation lifecycle: ingest report PDF → extract observations and action items → assign responsible parties → monitor closure with overdue alerts. Replaces spreadsheet tracking.",
    operationalExcellenceOutcome:
      "Closes the audit follow-through loop. Reduces risk of observations lingering past target dates. Gives leadership a living compliance-posture view.",
    tech: ["React 19", "FastAPI", "PostgreSQL 16", "MindRouter", "Qwen3"],
    relatedSlugs: ["mindrouter", "dgx-stack", "template-app"],
    workCategories: ["documents", "reconciliation"],
    strategicPlanAlignment: ["E.2", "E.4"],
  },
  {
    slug: "invoice-processing",
    name: "Invoice Processing",
    tagline:
      "AI extraction and validation for Accounts Payable vendor invoices.",
    description:
      "Automates the front of the AP invoice pipeline: emailed invoices are captured, invoices without a PO number are auto-rejected back to the submitter, and the rest have key fields extracted (PO number, dates, invoice number, amount, remit-to address) and compared against PO data in Banner. AP staff work a review queue in a dashboard — correcting low-confidence extractions, requesting fixes from submitters, and marking invoices processed. Retired after user acceptance testing: at a July 27, 2026 review, IIDS and Accounts Payable concluded that the wide variance in invoice formats made meaningful ROI unlikely without significant ongoing AP staff time, and the team redirected effort to Financial Affairs' bank reconciliation work. Stop-work was approved with the build roughly 75% feature-complete; the record is kept for institutional memory.",
    homeUnits: ["Division of Financial Affairs"],
    operationalOwners: [
      { name: "Daniele Ramona Bodden", title: "AP team lead" },
      { name: "Jake Milleson", title: "Purchasing lead" },
    ],
    buildParticipants: ["IIDS"],
    status: "archived",
    visibility: "Public",
    proposedDeploymentEnvironment: "to-be-determined",
    enterpriseSystemReplacement: { status: "to-be-determined" },
    ai4raRelationship: "None",
    iidsSponsor: "Colin Addington",
    operationalFunction:
      "Invoice intake for AP processors and departmental requesters: automated rejection of non-PO invoices, field extraction from PDFs and images, Banner PO matching, and a human-review queue with edit / request-correction / mark-processed actions.",
    operationalExcellenceOutcome:
      "Cuts manual capture and re-keying on a daily, continuous workload (20,000+ invoice entries since 2022). Estimated 0.7 FTE of AP capacity returned by automating rejections and extraction.",
    relatedSlugs: ["mindrouter", "retroactive-payment-requests"],
    workCategories: ["documents", "process"],
    strategicPlanAlignment: ["E.2"],
  },
  {
    slug: "historical-contracts",
    name: "Historical Contracts",
    tagline:
      "Bulk extraction of ~1,400 legacy contracts for the State Transparency Database.",
    description:
      "Extraction effort over the university's legacy contract pool (~1,400 documents): pull the fields the State of Idaho's Transparency Database requires and produce a clean upload for the state portal. The SIGGY contracts database serves as ground truth for validating extracted data. Approved and scoped; extraction begins once the same tooling proves itself on the smaller ongoing-contracts stream.",
    homeUnits: ["Division of Financial Affairs"],
    operationalOwners: [{ name: "Jake Milleson", title: "Purchasing lead" }],
    buildParticipants: ["IIDS"],
    status: "approved",
    visibility: "Public",
    proposedDeploymentEnvironment: "to-be-determined",
    enterpriseSystemReplacement: { status: "to-be-determined" },
    ai4raRelationship: "None",
    iidsSponsor: "Colin Addington",
    operationalFunction:
      "Batch field extraction from legacy contract documents, validated against the SIGGY contracts database, producing compliant State Transparency Database uploads and searchable contract records.",
    operationalExcellenceOutcome:
      "Turns days per contract into minutes per contract across a 1,400-document backlog — an estimated 5.2 FTE of one-time effort avoided, while bringing UI into compliance with state transparency requirements.",
    relatedSlugs: ["ongoing-contracts"],
    workCategories: ["documents", "reconciliation"],
    strategicPlanAlignment: ["D.4", "E.2"],
  },
  {
    slug: "ongoing-contracts",
    name: "Ongoing Contracts",
    tagline:
      "Field extraction from current contracts for the State Transparency Database.",
    description:
      "Companion to the Historical Contracts effort, covering the stream of new and active contracts: extract the required fields and build clean uploads for the State of Idaho's Transparency Database. Runs on the ArchAI contract-extraction tooling; currently paused while requested improvements to that application are prioritized and implemented.",
    homeUnits: ["Division of Financial Affairs"],
    operationalOwners: [{ name: "Jake Milleson", title: "Purchasing lead" }],
    buildParticipants: ["IIDS"],
    status: "paused",
    visibility: "Public",
    proposedDeploymentEnvironment: "to-be-determined",
    enterpriseSystemReplacement: { status: "to-be-determined" },
    ai4raRelationship: "None",
    iidsSponsor: "Colin Addington",
    operationalFunction:
      "Extracts State-Transparency-Database fields from current contracts as they arrive, keeping the state portal upload clean and contract records searchable.",
    operationalExcellenceOutcome:
      "Turns days per contract into minutes per contract on the ongoing stream — an estimated 0.6 FTE returned — and keeps state-portal compliance current instead of batch-remediated.",
    relatedSlugs: ["historical-contracts"],
    workCategories: ["documents", "reconciliation"],
    strategicPlanAlignment: ["D.4", "E.2"],
  },
  {
    slug: "out-of-state-tax-tracking",
    name: "Out-of-State Tax Tracking",
    tagline:
      "Multi-state payroll withholding tracking for out-of-state employees.",
    description:
      "Tracks state tax withholdings for UI employees working outside Idaho — including international W-4 cases routed through Payroll — and gets them remitted to the right state authorities. Automates the data transfer across systems that Payroll previously reconciled by hand. The project is feature-complete and paused pending onboarding onto OIT's Nexus platform, following the Retroactive Payment Requests module.",
    homeUnits: ["Division of Financial Affairs"],
    operationalOwners: [
      { name: "Cretia Bunney" },
      { name: "Lisa Davis" },
    ],
    buildParticipants: ["IIDS"],
    status: "paused",
    visibility: "Public",
    proposedDeploymentEnvironment: "nexus-module",
    enterpriseSystemReplacement: { status: "to-be-determined" },
    ai4raRelationship: "None",
    iidsSponsor: "Colin Addington",
    featureComplete: true,
    operationalFunction:
      "Tracks multi-state withholding obligations per employee and prepares correct remittances for state tax authorities, replacing manual cross-system data transfer.",
    operationalExcellenceOutcome:
      "Compliance with multi-state withholding requirements with less manual risk — an estimated 0.2 FTE of Payroll capacity returned.",
    workCategories: ["reconciliation", "process"],
    strategicPlanAlignment: ["E.2"],
  },
  {
    slug: "retroactive-payment-requests",
    name: "Retroactive Payment Requests",
    tagline:
      "Electronic retro-pay intake and payroll analyst dashboard.",
    description:
      "Replaces the paper/email retroactive payment request process with a validated electronic submission flow plus a dashboard for payroll analysts. Submissions are checked for completeness and verified against Banner data before they reach an analyst, so corrections happen at intake instead of mid-process. Deployed on OIT's Nexus platform and in production use by Payroll since July 2026; payroll-staff feedback now drives the enhancement backlog. The deployed source lives in an OIT repository that IIDS cannot access, so this site cannot track its development activity directly; status here rests on reports from Payroll and the build team.",
    homeUnits: ["Division of Financial Affairs"],
    operationalOwners: [
      { name: "Lisa Davis" },
      { name: "Cretia Bunney" },
    ],
    buildParticipants: ["IIDS"],
    status: "production",
    visibility: "Public",
    proposedDeploymentEnvironment: "nexus-module",
    currentDeploymentEnvironment: "nexus-module",
    enterpriseSystemReplacement: { status: "to-be-determined" },
    ai4raRelationship: "None",
    iidsSponsor: "Colin Addington",
    productionScope: "home-unit",
    supportContact: "Colin Addington",
    liveUrl: "https://nexus.uidaho.edu",
    usageNote:
      "In production use by Payroll on OIT's Nexus platform since July 2026.",
    operationalFunction:
      "Validated intake for retroactive pay requests (completeness checks, Banner verification) feeding a payroll-analyst dashboard for processing late or missed hours.",
    operationalExcellenceOutcome:
      "Employees are paid correctly with less back-and-forth: an estimated 0.3 FTE returned by shortening the process and catching incomplete submissions at intake.",
    relatedSlugs: ["invoice-processing", "nexus"],
    workCategories: ["process", "reconciliation"],
    strategicPlanAlignment: ["E.2"],
  },
  {
    slug: "bid-waiver-document-review",
    name: "Bid Waiver Document Review",
    tagline:
      "AI review of quotes and bid-waiver justifications for procurement compliance.",
    description:
      "A Vandalizer module that verifies three-quote compliance on purchases and reviews bid-waiver justifications against procurement rules, giving purchasing approvers and auditors a transparent rationale trail for sourcing decisions.",
    homeUnits: ["Division of Financial Affairs"],
    operationalOwners: [{ name: "Jake Milleson", title: "Purchasing lead" }],
    buildParticipants: ["IIDS"],
    status: "approved",
    visibility: "Public",
    proposedDeploymentEnvironment: "to-be-determined",
    enterpriseSystemReplacement: { status: "to-be-determined" },
    ai4raRelationship: "Reference",
    iidsSponsor: "Colin Addington",
    operationalFunction:
      "Checks purchase documentation for three-quote compliance and evaluates bid-waiver justifications, surfacing the rationale for approvers and auditors.",
    operationalExcellenceOutcome:
      "Faster waiver approvals with a transparent, auditable rationale — lawful sourcing with less manual document review.",
    relatedSlugs: ["vandalizer"],
    workCategories: ["documents", "process"],
    strategicPlanAlignment: ["E.2"],
  },
  {
    slug: "financial-planning-suite",
    name: "Financial Planning Suite (Axiom Replacement)",
    tagline:
      "In-house capital planning, budgeting, and tuition planning to replace Syntellis Axiom before the contract ends in 2027.",
    description:
      "Phased replacement of the Syntellis/Strata Axiom financial planning suite, whose contract runs through the end of calendar 2027 (~$200K/year to continue beyond that). Of the licensed modules, only Capital Planning is in production use; Strategic Financial Planning is signed off but unused, and the Budget & Forecasting and Tuition Planning implementations are stalled. Phase 1 delivers a capital planning solution before the contract ends so UI can exit Axiom without losing its one working module; later phases take up Budget & Forecasting, Tuition Planning, and Strategic Financial Planning — the modules the Budget Office originally wanted most.",
    homeUnits: ["Division of Financial Affairs"],
    operationalOwners: [{ name: "Kim Salisbury" }],
    buildParticipants: ["IIDS"],
    status: "scoping",
    visibility: "Partial",
    proposedDeploymentEnvironment: "to-be-determined",
    enterpriseSystemReplacement: {
      status: "yes",
      systemName: "Syntellis/Strata Axiom",
      annualCostUsd: 200000,
      renewalDate: "2028-01-01",
    },
    ai4raRelationship: "None",
    iidsSponsor: "Barrie Robison",
    operationalFunction:
      "Phase 1: capital planning — project intake, scoring, and multi-year capital budget development for the Budget Office. Later phases: annual budget development and forecasting, tuition and fee revenue modeling, and long-range strategic financial planning.",
    operationalExcellenceOutcome:
      "Avoids ~$200K/year in vendor fees from 2028 onward and replaces stalled vendor-module implementations with tools the Budget Office actually uses. Phase 1 protects the one Axiom module in production before the contract lapses.",
    relatedSlugs: ["audit-dashboard"],
    workCategories: ["executive-analytics", "process"],
  },

  // ============================================================
  // Human Resources
  // ============================================================
  {
    slug: "bls-cupa-code-prediction",
    name: "BLS Code Prediction",
    tagline:
      "Automated BLS occupation-code suggestions from job descriptions.",
    description:
      "A Vandalizer module that suggests Bureau of Labor Statistics occupation codes from a job description, replacing manual code identification in HR's classification workflow. Originally scoped to cover CUPA codes as well; narrowed to BLS for the first delivery. The simplified single-step SOC coding workflow was delivered in June 2026 and is in use by HR classification staff; HR testing and training on the workflow remain before broader rollout.",
    homeUnits: ["Human Resources"],
    operationalOwners: [{ name: "Brooke Dahmen" }],
    buildParticipants: ["IIDS"],
    status: "piloting",
    visibility: "Public",
    proposedDeploymentEnvironment: "to-be-determined",
    enterpriseSystemReplacement: { status: "to-be-determined" },
    ai4raRelationship: "Reference",
    iidsSponsor: "Colin Addington",
    pilotCohort: {
      size: 3,
      scope: "HR classification staff",
      namedUsers: ["Emma Grizzell", "Brandi Terwilliger", "Brooke Dahmen"],
    },
    liveUrl: "https://vandalizer.uidaho.edu",
    operationalFunction:
      "Reads a job description and proposes candidate BLS occupation codes for HR classification staff to confirm.",
    operationalExcellenceOutcome:
      "Replaces manual code lookup — an estimated 0.5 FTE of HR classification effort returned, with more consistent coding across positions.",
    relatedSlugs: ["vandalizer"],
    workCategories: ["process"],
    strategicPlanAlignment: ["E.2"],
  },

  // ============================================================
  // University Communications and Marketing
  // ============================================================
  {
    slug: "ucm-daily-register",
    name: "UCM Daily Register",
    tagline: "AI-assisted newsletter production pipeline for UCM.",
    description:
      "Editorial pipeline for The Daily Register and My UI. Submission intake, AI-assisted style editing (Claude or OpenAI via MindRouter, with AP + UI style enforcement), word-level diff review, section-organized auto-assembly, and branded .docx export. The application is in advanced user testing with the UCM newsletter team, is nearing a soft rollout, and is ready for repository migration to ui-AI4UI.",
    homeUnits: ["University Communications and Marketing"],
    operationalOwners: [
      { name: "Joy Bauer" },
      { name: "Leigh Cooper" },
      { name: "Jodi Walker" },
    ],
    buildParticipants: ["IIDS"],
    status: "piloting",
    visibility: "Public",
    proposedDeploymentEnvironment: "nexus-module",
    currentDeploymentEnvironment: "rcds-vm",
    enterpriseSystemReplacement: { status: "to-be-determined" },
    ai4raRelationship: "None",
    iidsSponsor: "Barrie Robison",
    pilotCohort: {
      size: 3,
      scope: "University Communications and Marketing newsletter team",
      namedUsers: ["Joy Bauer", "Leigh Cooper", "Jodi Walker"],
    },
    repoUrl: "https://github.com/ui-AI4UI/UCMDailyRegister",
    liveUrl: "https://ucmnews.insight.uidaho.edu",
    operationalFunction:
      "Editorial cycle from community submission through style-consistent AI editing, human review, newsletter assembly, and Word export. Data-driven style rules editable via UI.",
    operationalExcellenceOutcome:
      "Faster newsletter turnaround. Enforces AP + UI style consistently across issues. Reduces manual editorial burden per issue.",
    tech: ["React 19", "FastAPI", "SQLAlchemy 2.0", "MindRouter"],
    relatedSlugs: ["mindrouter", "nexus"],
    workCategories: ["documents", "process"],
    strategicPlanAlignment: ["E.2"],
  },
  {
    slug: "mindrouter-video-storyboard",
    name: "MindRouter Video Storyboard",
    tagline:
      "On-prem text- and image-to-video storyboarding for rapid advertising mockups.",
    description:
      "Video previsualization workflow requested by University Communications and Marketing to mock up an advertisement before filming. IIDS added a model-agnostic video-generation endpoint to MindRouter, currently backed by the open-weight LTX-Video 2.3 model on a dedicated NVIDIA H200, with integrated voice support. The standalone storyboard web application generates clips from text prompts, generated images, or uploaded keyframes; refines prompts with an AI function that considers the chosen keyframes; arranges clips on a storyboard with an app-aware AI chatbot guide; and stitches them into a draft video that can be exported and downloaded. Delivered to Melissa Hartley's team in July 2026; first production use is a 30-second UCM advertisement, for which Hartley produced two AI mockup proofs cut to music and voice-over in Premiere. Her first measured comparison (2026-08-06; one project, so directional): storyboard build 1.5 hours per AI mockup versus 3 hours for one static board, and first-cut editing 2 hours of timeline assembly plus a projected 4–6 hours fitting filmed content into the pre-timed timeline, versus 10–12 hours in the typical process — with the AI pre-draft expected to eliminate the first of three review/approval rounds. Fuller numbers are due after the first project completes filming and editing (early September 2026). CETL saw a demo in August 2026 and is likely to adopt the tool in place of the storyboard solution it had planned. Broader release is deliberately gated: UI has no policy for AI-generated media beyond a social-media disclosure request, so IIDS is drafting usage guidelines — surfaced in the application itself — with UCM brand leadership before wider rollout.",
    homeUnits: ["University Communications and Marketing"],
    operationalOwners: [{ name: "Melissa Hartley" }],
    buildParticipants: ["IIDS"],
    status: "piloting",
    visibility: "Public",
    proposedDeploymentEnvironment: "to-be-determined",
    currentDeploymentEnvironment: "rcds-vm",
    enterpriseSystemReplacement: { status: "no" },
    ai4raRelationship: "None",
    iidsSponsor: "Luke Sheneman",
    pilotCohort: {
      size: 1,
      scope:
        "UCM Video Production Center team — Melissa Hartley active; team accounts requested Aug 2026",
      namedUsers: ["Melissa Hartley"],
    },
    repoUrl: "https://github.com/ui-insight/MindRouter",
    liveUrl: "https://storyboard.insight.uidaho.edu",
    liveUrlIsStaging: true,
    operationalFunction:
      "Generates short video clips from prompts, generated images, or uploaded keyframes; adds generated voice or audio; sequences clips on a storyboard with an integrated app-aware AI guide; and stitches them into an exportable draft that UCM can refine in its existing editing workflow.",
    operationalExcellenceOutcome:
      "Compresses ad concept development from a filming-first process to rapid visual iteration, gives stakeholders a concrete mockup before production resources are committed, and avoids per-clip commercial generation credits during early creative development. First measured use (one UCM ad, Aug 2026): 50% faster storyboard builds and a first-cut edit dropping from 10–12 hours to roughly 6–8, with the pre-draft expected to remove an entire review/approval round.",
    features: [
      "Text-to-video clip generation",
      "Image-to-video clip generation with generated or uploaded keyframes",
      "Integrated voice and audio generation",
      "Storyboard sequencing and clip stitching",
      "App-aware AI chatbot guide",
      "AI prompt refinement informed by the selected keyframes",
      "Export and download of assembled draft videos",
    ],
    usageNote:
      "In production use on UCM's first 30-second ad (two AI mockup proofs, July 2026); UCM team accounts requested and CETL evaluating adoption after an Aug 2026 demo.",
    tech: ["MindRouter", "LTX-Video 2.3", "NVIDIA H200"],
    relatedSlugs: ["mindrouter", "dgx-stack", "ucm-daily-register"],
    workCategories: ["process"],
    strategicPlanAlignment: ["E.2"],
  },

  // ============================================================
  // Office of Sponsored Programs (ORED)
  // ============================================================
  {
    slug: "vandalizer",
    name: "Vandalizer",
    tagline: "AI-powered document intelligence for research administration.",
    description:
      "Open-source, self-hosted platform for AI-powered document review and data extraction, purpose-built for research administration. Structured LLM extraction, workflow engine, citation-backed RAG chat, multi-tenant workspaces. Developed under the AI4RA NSF GRANTED partnership and deployed at UI and Southern Utah University.",
    homeUnits: ["Office of Sponsored Programs (ORED)"],
    operationalOwners: [
      { name: "Sarah Martonick", title: "UI implementation owner" },
      { name: "John Brunsfeld", title: "Lead developer" },
    ],
    buildParticipants: ["IIDS"],
    status: "production",
    visibility: "Public",
    proposedDeploymentEnvironment: "to-be-determined",
    currentDeploymentEnvironment: "rcds-vm",
    enterpriseSystemReplacement: { status: "to-be-determined" },
    ai4raRelationship: "Core",
    dualDestinyPlanned: true,
    externalDeployments: ["Southern Utah University"],
    iidsSponsor: "John Brunsfeld",
    productionScope: "external",
    supportContact: "John Brunsfeld",
    repoUrl: "https://github.com/ui-insight/vandalizer",
    liveUrl: "https://vandalizer.uidaho.edu",
    funding: "NSF GRANTED Award #2427549",
    operationalFunction:
      "Document-heavy research administration work: RFA extraction, award/contract review, compliance filings. Structured extraction + workflow engine + citation-backed Q&A against document collections.",
    operationalExcellenceOutcome:
      "Staff time savings on document extraction. Higher extraction accuracy. Reusable extraction workflows. Citation-backed Q&A over RA document collections.",
    tech: ["React 19", "Python 3.11+", "FastAPI", "Docker"],
    relatedSlugs: ["mindrouter", "dgx-stack", "processmapping"],
    workCategories: ["documents", "research-admin"],
    strategicPlanAlignment: ["D.2", "E.2"],
  },
  {
    slug: "processmapping",
    name: "ProcessMapping",
    tagline: "Process intelligence platform for Research Administration.",
    description:
      "Full-stack app plus data repository for Research Administration process intelligence. Canonical process-map JSON, Vandalizer-powered transcript ingest, workflow comparison, schema-validated projection into insight-db. AI4RA dual-destiny project.",
    homeUnits: ["Office of Sponsored Programs (ORED)"],
    operationalOwners: [{ name: "Barrie Robison" }],
    buildParticipants: ["IIDS"],
    status: "prototype",
    visibility: "Public",
    proposedDeploymentEnvironment: "to-be-determined",
    currentDeploymentEnvironment: "rcds-vm",
    enterpriseSystemReplacement: { status: "to-be-determined" },
    ai4raRelationship: "Core",
    dualDestinyPlanned: true,
    iidsSponsor: "Barrie Robison",
    liveUrlIsStaging: true,
    repoUrl: "https://github.com/ui-insight/ProcessMapping",
    liveUrl: "https://processmapping.insight.uidaho.edu",
    operationalFunction:
      "Documents and analyzes RA processes: who does what, with which systems, using which inputs and outputs. Feeds requirements for OpenERA and similar tools. Surfaces coverage gaps between processes and current tooling.",
    operationalExcellenceOutcome:
      "Shared vocabulary and visibility for RA processes. Identifies process/tool coverage gaps. Requirements source for automation. Onboarding and training asset.",
    tech: ["React 19", "TypeScript", "Vite", "FastAPI", "Python 3.11+"],
    relatedSlugs: ["vandalizer"],
    workCategories: ["process", "research-admin"],
    strategicPlanAlignment: ["D.2", "E.2", "E.4"],
  },

  // ============================================================
  // Office of Research and Economic Development
  // ============================================================
  {
    slug: "openera",
    name: "OpenERA",
    tagline:
      "Open electronic research administration system — canonical UDM implementor for sponsored research.",
    description:
      "Institutional sponsored-research administration system, operated by IIDS for the Office of Research and Economic Development. The canonical implementor of the AI4RA Unified Data Model in research administration: 32 tables spanning 20 canonical UDM tables and 12 project-specific extensions. AI4RA Core dual-destiny project; designed to be deployable beyond UI as the partnership matures. As of July 2026, the team has outlined the VERAS-replacement MVP and the required dual-operation period, with three to four developers contributing; the repository has since moved to the ui-AI4UI GitHub organization.",
    homeUnits: ["Office of Research and Economic Development"],
    operationalOwners: [
      { name: "Sarah Martonick", title: "UI implementation owner" },
    ],
    buildParticipants: ["IIDS"],
    status: "building",
    visibility: "Partial",
    proposedDeploymentEnvironment: "nexus-module",
    currentDeploymentEnvironment: "rcds-vm",
    enterpriseSystemReplacement: {
      status: "yes",
      systemName: "VERAS",
      annualCostUsd: 150_000,
      renewalDate: "2027-03-31",
    },
    ai4raRelationship: "Core",
    dualDestinyPlanned: true,
    iidsSponsor: "Barrie Robison",
    liveUrlIsStaging: true,
    repoUrl: "https://github.com/ui-AI4UI/OpenERA",
    liveUrl: "https://openera-dev.insight.uidaho.edu",
    operationalFunction:
      "Sponsored-research administration: proposal lifecycle, award management, compliance, and reporting for ORED. Anchors the institutional research-admin data layer that Vandalizer, ProcessMapping, and adjacent ORED tools build against.",
    operationalExcellenceOutcome:
      "On-prem, UDM-aligned ERA system with shared data semantics across ORED tooling. Enables AI features (extraction, lookup, classification) on research-admin data without third-party data egress. Reference deployment for AI4RA partners.",
    tech: ["React", "TypeScript", "Tailwind CSS", "FastAPI", "SQLAlchemy 2.0", "PostgreSQL 16"],
    relatedSlugs: ["vandalizer", "processmapping", "nexus"],
    workCategories: ["research-admin"],
    strategicPlanAlignment: ["D.2", "E.2"],
  },

  // ============================================================
  // ORED + Office of General Counsel (dual home)
  // ============================================================
  {
    slug: "execord",
    name: "Compliance AI",
    tagline:
      "Legal-risk triage of federal and Idaho law against University of Idaho policy.",
    description:
      "Compliance app, formerly the ExecOrd / EO Compliance Tool (the \"EL Compliance\" app in its codebase), that ingests federal Executive Orders, Federal Register rules and notices, the parts of the Code of Federal Regulations the university is bound by, the U.S. Code, enacted Idaho law, the Idaho Code, active-session bills, Idaho administrative rules, State Board of Education policy, and the University of Idaho's policy manuals. It scores each document for legal risk, extracts the obligations it creates, and cross-references the corpora against each other, so a compliance reviewer can ask what a document requires and which UI policy already covers it. In 2026 it was refactored from a standalone repository into the flagship app of RET, a multi-app retrieval platform in which one backend and one frontend serve several independently configured apps (the platform's second app is the RAG Evaluation Tool); Entra ID single sign-on was added in September 2026. The app seeds user groups for General Counsel, OSP, ORED, and IIDS, and is in pilot with the Office of General Counsel.",
    homeUnits: ["Office of Research and Economic Development", "Office of General Counsel"],
    operationalOwners: [{ name: "Sarah Martonick" }],
    buildParticipants: ["IIDS", "Justin Riggs"],
    status: "piloting",
    visibility: "Public",
    proposedDeploymentEnvironment: "to-be-determined",
    currentDeploymentEnvironment: "rcds-vm",
    enterpriseSystemReplacement: { status: "to-be-determined" },
    ai4raRelationship: "None",
    iidsSponsor: "Barrie Robison",
    // size is a floor: OGC headcount not yet confirmed.
    pilotCohort: { size: 1, scope: "Office of General Counsel pilot users" },
    repoUrl: "https://github.com/ui-insight/RAG_evaluation_tool",
    isPrivateRepo: true,
    liveUrl: "https://eocompliance.insight.uidaho.edu",
    operationalFunction:
      "Ingests federal and Idaho legal corpora and UI policy manuals on scheduled crawls, triages each document for legal risk, extracts obligations, cross-references corpora, and answers compliance questions through cited chat, reports, and daily and weekly digests.",
    operationalExcellenceOutcome:
      "Systematic EO response posture. Reduces scramble when new EOs drop. Living view of EO-driven obligations for leadership.",
    tech: ["FastAPI", "Next.js", "PostgreSQL", "Qdrant", "Redis", "Dramatiq", "MindRouter"],
    relatedSlugs: ["rag-eval"],
    workCategories: ["documents", "process"],
    strategicPlanAlignment: ["E.4"],
  },
  {
    slug: "rag-eval",
    name: "RAG Evaluation Tool",
    tagline:
      "Measures whether a change to the retrieval pipeline made answers better, against published benchmarks.",
    description:
      "The second app on RET, the multi-app retrieval platform that also runs Compliance AI. It imports public benchmark corpora that ship their own questions and relevance judgments, runs the same retrieval-augmented generation stack every other RET app runs, and scores the answers against that published ground truth, layer by layer, so a retrieval-only run costs no LLM calls. It is the platform's control case: it declares no app-specific prompts, configuration, or schedulers, so anything that works here works on the shared platform alone. Researchers create datasets, run benchmarks, and chat; platform admins import and manage the standardized corpora. As of September 2026 the benchmarking function itself is switched off by default behind a configuration flag; ingestion, retrieval, and chat still run.",
    homeUnits: ["IIDS"],
    operationalOwners: [{ name: "Justin Riggs" }],
    buildParticipants: ["IIDS", "Justin Riggs"],
    status: "building",
    visibility: "Public",
    proposedDeploymentEnvironment: "to-be-determined",
    enterpriseSystemReplacement: { status: "no" },
    ai4raRelationship: "Adjacent",
    iidsSponsor: "Barrie Robison",
    repoUrl: "https://github.com/ui-insight/RAG_evaluation_tool",
    isPrivateRepo: true,
    operationalFunction:
      "Imports standardized benchmark corpora with their published questions and relevance judgments, runs RET's hybrid retrieval (dense, BM25, and knowledge-graph channels fused and reranked) and generation over them, and scores retrieval and answers against the published ground truth.",
    operationalExcellenceOutcome:
      "Changes to the retrieval pipeline that Compliance AI and future RET apps depend on are measured against public ground truth before they ship, instead of judged by impression.",
    tech: ["FastAPI", "Next.js", "PostgreSQL", "Qdrant", "Redis", "Dramatiq", "MindRouter"],
    relatedSlugs: ["execord", "mindrouter"],
    workCategories: ["ai-infrastructure", "knowledge-retrieval"],
    strategicPlanAlignment: ["E.2"],
  },

  // ============================================================
  // Strategic Enrollment Management
  // ============================================================
  {
    slug: "sem-experiential",
    name: "SEM Experiential Learning",
    tagline:
      "Co-built with SEM — experiential learning and student engagement records.",
    description:
      "Platform for managing experiential learning and student engagement records. MVP covers organizations, events, attendance, dashboard metrics, and admin user lifecycle. Scaffolded from TEMPLATE-app following OpenERA patterns. This is an early example of IIDS diffusing agentic-coding capability out into partner units: SEM is co-building alongside IIDS, not just consuming. OIT took the application over in fall 2026 and now owns it; its deployment and use are tracked by OIT, not IIDS, so status questions go to OIT.",
    homeUnits: ["Strategic Enrollment Management"],
    operationalOwners: [
      { name: "Dean Kahler", title: "Vice Provost of SEM" },
    ],
    buildParticipants: ["IIDS", "SEM", "OIT (deployment)"],
    status: "tracked",
    trackingOnly: true,
    visibility: "Public",
    proposedDeploymentEnvironment: "to-be-determined",
    enterpriseSystemReplacement: { status: "to-be-determined" },
    ai4raRelationship: "None",
    iidsSponsor: "Barrie Robison",
    repoUrl: "https://github.com/ui-insight/SEM-experiential",
    operationalFunction:
      "Single record of student engagement: events, attendance, organizations. Foundation for verified experience transcripts.",
    operationalExcellenceOutcome:
      "Consolidates fragmented student engagement tracking. Supports recruitment/retention reporting. Demonstrates unit-led co-build pattern — a repeatable path for other UI units to develop their own AI-assisted tooling.",
    tags: ["diffusion"],
    relatedSlugs: ["template-app"],
    workCategories: ["coordination"],
    strategicPlanAlignment: ["B.3"],
  },

  // ============================================================
  // Athletics
  // ============================================================
  {
    slug: "sidearm-pipeline",
    name: "Vandals Stats Pipeline",
    tagline:
      "Trusted athletics data warehouse and exploratory workspace for Sports Information Directors.",
    description:
      "Internal athletics data warehouse that ingests public Sidearm boxscores and season statistics, normalizes game and player history in PostgreSQL, preserves source provenance and coverage windows, and gives Sports Information Directors an evidence-backed workspace for record-book research, notable-achievement review, and downstream website-ready data. Release 1 was internal-SID-first, with public website integration deferred. Work stopped after August 2026 with no Athletics owner on record, and the project is archived; the record is kept for institutional memory.",
    homeUnits: ["Athletics"],
    operationalOwners: [],
    buildParticipants: ["IIDS"],
    status: "archived",
    visibility: "Public",
    proposedDeploymentEnvironment: "oit-managed-tbd",
    enterpriseSystemReplacement: { status: "no" },
    ai4raRelationship: "None",
    iidsSponsor: "Barrie Robison",
    repoUrl: "https://github.com/ui-insight/sidearm-pipeline",
    operationalFunction:
      "Ingests and normalizes Sidearm boxscores and cumulative season statistics; maintains a provenance-aware athletics record book; and supports SID review, comparison, export, achievement suggestions, and governed natural-language questions over verified warehouse facts.",
    operationalExcellenceOutcome:
      "Turns fragmented public athletics statistics into a durable institutional record, reduces manual record-book research, and gives Athletics staff faster access to evidence they can confidently use in coverage and website publishing.",
    tech: [
      "React 19",
      "TypeScript",
      "Tailwind CSS",
      "FastAPI",
      "SQLAlchemy 2.0",
      "PostgreSQL 16",
      "Docker",
    ],
    relatedSlugs: ["template-app", "mindrouter", "nexus"],
    workCategories: ["knowledge-retrieval", "process"],
    strategicPlanAlignment: ["E.1", "E.2"],
  },

  // ============================================================
  // Research Faculty Development (ORED)
  // ============================================================
  {
    slug: "rfd-companion",
    name: "RFD Hub",
    tagline:
      "One accountable workspace for Research and Faculty Development operations.",
    description:
      "Standalone operational workspace for proposal-development support, faculty-development programs, internal competitions, events, reviews, shared calendars, and staff and faculty next actions. It supersedes the standalone RFD CAREER Dashboard: CAREER Club program and cohort tracking now live here. RFD Hub (built as RFD Companion) is deployed and in use by RFD, has replaced InfoReady for RFD's internal competitions, integrates with OpenERA through explicit least-privilege APIs, and will replace TDX for proposal-development operations after a controlled cutover.",
    homeUnits: ["Research Faculty Development (ORED)"],
    operationalOwners: [
      {
        name: "Carly Cummings",
        title: "Director of Research and Faculty Development",
      },
    ],
    buildParticipants: ["IIDS", "Research and Faculty Development"],
    status: "production",
    productionScope: "home-unit",
    supportContact: "Barrie Robison",
    visibility: "Public",
    proposedDeploymentEnvironment: "to-be-determined",
    currentDeploymentEnvironment: "rcds-vm",
    enterpriseSystemReplacement: {
      status: "yes",
      systemName: "InfoReady",
      annualCostUsd: 17_000,
      renewalDate: "2026-11-06",
    },
    ai4raRelationship: "Adjacent",
    iidsSponsor: "Barrie Robison",
    repoUrl: "https://github.com/ui-insight/RFDModule",
    isPrivateRepo: true,
    liveUrl: "https://rfdhub.insight.uidaho.edu",
    operationalFunction:
      "Coordinates RFD service requests, proposal checklists and task schedules, faculty-development programs and cohorts, competitions, events, reviews, shared deadlines, and role-scoped next actions while exchanging authoritative proposal and award data with OpenERA.",
    operationalExcellenceOutcome:
      "Replaces fragmented spreadsheets and vendor-shaped workflows with one RFD-owned operating model, reduces duplicate entry across research-administration systems, and retires the approximately $17,000-per-year InfoReady contract.",
    tech: [
      "React",
      "TypeScript",
      "FastAPI",
      "SQLAlchemy 2.0",
      "PostgreSQL 16",
      "Redis",
      "arq",
      "Docker",
    ],
    relatedSlugs: ["openera", "rfd-career"],
    workCategories: ["research-admin", "process", "coordination"],
    strategicPlanAlignment: ["D.2", "E.2", "E.4"],
  },
  {
    slug: "rfd-career",
    name: "RFD CAREER Dashboard",
    tagline:
      "Cohort progress dashboard for the CAREER Club program, superseded by RFD Hub.",
    description:
      "Interactive cohort dashboard that tracked participant progress through CAREER Club workbook data, helping faculty development program leaders identify stuck participants and evaluate program effectiveness. Piloted with a 12-person CAREER Club cohort. Superseded by RFD Hub, which carries CAREER Club program and cohort tracking inside RFD's single operational workspace; the standalone dashboard was taken offline in September 2026.",
    homeUnits: ["Research Faculty Development (ORED)"],
    operationalOwners: [{ name: "Eric Torok" }],
    buildParticipants: ["IIDS"],
    status: "archived",
    visibility: "Public",
    proposedDeploymentEnvironment: "to-be-determined",
    enterpriseSystemReplacement: { status: "to-be-determined" },
    ai4raRelationship: "Adjacent",
    iidsSponsor: "Barrie Robison",
    sunsetDate: "2026-09-15",
    replacedBy: "rfd-companion",
    repoUrl: "https://github.com/ui-insight/RFD-career",
    operationalFunction:
      "Visualizes CAREER Club cohort and individual-participant progress against workbook rubric milestones.",
    operationalExcellenceOutcome:
      "Cohort visibility for program leaders. Data-driven program improvement. Stronger NSF CAREER-grant pipeline.",
    tech: ["React", "TypeScript", "Vite", "FastAPI"],
    workCategories: ["executive-analytics"],
    strategicPlanAlignment: ["D.2", "E.3"],
  },

  // ============================================================
  // UI Library
  // ============================================================
  {
    slug: "universo",
    name: "UniVerso",
    tagline:
      "AI-powered research discovery for the University of Idaho.",
    description:
      "Conversational research discovery platform: users search and discover UI research through natural-language queries, powered by vector search (ChromaDB) and LLM-generated overviews. Surfaces researchers, projects, and outputs across the university to internal and external audiences; the site is public and needs no sign-in. Every default model runs on MindRouter: gpt-oss-120b writes overviews, qwen3.6-27b classifies queries and checks relevance, qwen3.8-27b writes summaries, and Qwen3-Embedding-8B produces embeddings. An administrator can switch any of them to OpenAI at runtime. Uniquely uses a MongoDB + ChromaDB stack rather than the Postgres + UDM line shared by the AI4RA-aligned projects.",
    homeUnits: ["UI Library"],
    operationalOwners: [
      { name: "Devin Becker", title: "Associate Dean of the Library" },
    ],
    buildParticipants: ["IIDS"],
    status: "production",
    visibility: "Public",
    proposedDeploymentEnvironment: "to-be-determined",
    currentDeploymentEnvironment: "rcds-vm",
    enterpriseSystemReplacement: { status: "to-be-determined" },
    ai4raRelationship: "None",
    iidsSponsor: "Barrie Robison",
    productionScope: "institution-wide",
    supportContact: "Devin Becker",
    repoUrl: "https://github.com/ui-iids/universo",
    isPrivateRepo: true,
    liveUrl: "https://universo.uidaho.edu",
    operationalFunction:
      "Conversational interface for discovering UI research: search across researchers, projects, and outputs; AI-generated overviews summarise discovery results in context.",
    operationalExcellenceOutcome:
      "Lowers the barrier to discovering what UI researchers do — internally for cross-unit collaboration, externally for partners and prospective collaborators. Library-led complement to the ORED-led research-administration stack.",
    tech: [
      "FastAPI",
      "Python 3.13",
      "React 19",
      "Vite",
      "TypeScript",
      "MongoDB",
      "ChromaDB",
      "LangChain",
      "MindRouter",
    ],
    relatedSlugs: ["mindrouter"],
    workCategories: ["research-admin"],
    strategicPlanAlignment: ["D.2"],
  },

  // ============================================================
  // IIDS — Applications
  // ============================================================
  {
    slug: "accessforge",
    name: "AccessForge",
    tagline:
      "Agentic PDF accessibility remediation with human review where automation stops.",
    description:
      "Working prototype that scans PDFs for accessibility issues, uses MindRouter-backed agent workflows and PDF tooling to iteratively remediate the document, and flags issues that still require human judgment. The review interface compares original and remediated accessibility scores, organizes findings by severity and rule, and exports the remediated PDF. The need (Seth Vieux, Office of the President, 2026-09-03, with input from Chad Neilson and Sukha Worob): units already run disparate checkers (Siteimprove, Adobe Acrobat Pro) that score PDFs but do not fix them, so remediation is manual and scales with document complexity. The university's marketing website carries well over 2,000 PDFs that fail WCAG 2.1 AA, UCM turned away an estimated 4–8 PDFs per week over summer 2026 for lack of trained remediators, and the intranet likely holds several thousand more (UCM and OIT are sizing that risk). Today's cost pool: CETL employs 10 part-time students (20 hours/week each, funded by a strategic-plan initiative grant) plus its own experts to remediate courses (30 completed to date); UCM Creative Services remediates on request at $85/hour, 1–5 hours per document; UCM's web team spends significant time reviewing submitted PDFs. State and local government entities must meet WCAG 2.1 AA by April 26, 2027; two Idaho state agencies have already been sued over accessibility. Pilot users will come from CETL's ad-hoc accessibility advisory committee (stood up 2025–26) and the UCM Web Team; Sukha Worob (one of two campus web-accessibility SMEs, with Beth Ropski in CETL) has offered to help develop and test. CDAR is separately exploring a commercial AI remediation product, so remediation cost avoided is the primary ROI measure, with staff hours saved, processing time, and tool usage as secondary metrics. The Provost has expressed interest in replicating CETL's student-remediator model for non-academic units. Seth Vieux judges there is no rush to put the tool in users' hands ahead of the deadline; training on existing tools is available meanwhile. Seth Vieux is the product owner.",
    homeUnits: ["IIDS"],
    operationalOwners: [
      { name: "Luke Sheneman", title: "Lead developer" },
      {
        name: "Seth Vieux",
        title: "Product owner, Office of the President",
      },
      {
        name: "Sukha Worob",
        title: "Web-accessibility SME — development and test partner",
      },
    ],
    buildParticipants: ["IIDS"],
    status: "prototype",
    visibility: "Public",
    proposedDeploymentEnvironment: "to-be-determined",
    enterpriseSystemReplacement: { status: "to-be-determined" },
    ai4raRelationship: "None",
    iidsSponsor: "Luke Sheneman",
    featureComplete: true,
    operationalFunction:
      "Scans uploaded PDFs against WCAG 2.1 AA and ADA Title II accessibility rules, applies iterative automated remediation, rescans the result, and presents unresolved findings for human review before download. Intended for every faculty and staff member who publishes digital content; requested that it eventually assist authors while creating accessible documents, not only after the fact.",
    operationalExcellenceOutcome:
      "Reduces the manual effort required to make institutional PDFs accessible while preserving a clear human-review step for issues automation cannot resolve reliably. Primary measure is remediation cost avoided against the $85/hour, 1–5 hours-per-document Creative Services benchmark, across a marketing-site backlog of 2,000+ non-compliant PDFs and an inflow of 4–8 per week (UCM estimate, summer 2026); secondary measures are staff hours saved, processing time, documents remediated, and tool usage. Institutional stake: the April 26, 2027 WCAG 2.1 AA deadline for state and local government entities.",
    features: [
      "Original and remediated accessibility scoring",
      "Iterative agentic PDF remediation",
      "WCAG 2.1 AA and ADA Title II rule checks",
      "Severity-ranked issue review",
      "Human-review flags for unresolved findings",
      "Original/remediated document comparison",
      "Remediated PDF export",
    ],
    tech: ["MindRouter", "Agentic workflows", "PDF remediation tooling"],
    relatedSlugs: ["mindrouter"],
    workCategories: ["documents", "process"],
    strategicPlanAlignment: ["E.2"],
    usageNote:
      "First working remediation test completed 2026-08-28 after an overnight prototype build; pilot users identified from CETL's accessibility advisory committee and the UCM Web Team (2026-09-03).",
  },
  {
    slug: "campus-services-maintenance",
    name: "Campus Services Maintenance Tracker",
    tagline:
      "Phone-first inventory, maintenance logging, and life-cycle tracking for Campus Services buildings and equipment.",
    description:
      "Web application, called VandalWorks in its codebase, that gives Campus Services one shared place to inventory the equipment and building systems it owns, schedule and log maintenance, and support repair-or-replace decisions. Today those records live in scattered spreadsheets or nowhere. Technicians log a completed service or repair against equipment or a place in a few taps on a phone. Admins keep the inventory, schedules, parts, and technician assignments current. Everyone can find a unit on a building map and open its floor plan. The pilot dataset is the South Hill complex: 14 buildings, 234 units, and about 8,800 pieces of equipment and furniture. The governing constraint is simple, small, and affordable. It complements StarRez and FAMIS and replaces neither, and version 1 has no integrations. The prototype meets every acceptance criterion in its requirements. Entra ID sign-on is built and waits on the university's app registration. Pilot use waits on that and on hosting, and production waits on the OIT Enterprise AI Framework stages.",
    homeUnits: ["Campus Services"],
    operationalOwners: [
      { name: "Greg Fizzell", title: "App owner, Campus Services" },
    ],
    buildParticipants: ["IIDS"],
    status: "prototype",
    featureComplete: true,
    visibility: "Public",
    proposedDeploymentEnvironment: "oit-managed-tbd",
    enterpriseSystemReplacement: { status: "no" },
    ai4raRelationship: "None",
    iidsSponsor: "Colin Addington",
    repoUrl: "https://github.com/ui-insight/campus-services-maintenance",
    isPrivateRepo: true,
    operationalFunction:
      "Keeps the inventory of Campus Services equipment and building systems, records each service and repair from the field, shows what is due across buildings, and keeps the install dates and service history that repair-or-replace decisions need. Access is limited to an admin and up to about a dozen technicians.",
    operationalExcellenceOutcome:
      "Scheduled maintenance happens before equipment fails, so a routine service replaces an emergency replacement, and the record of what is in each building outlasts staff changes.",
    features: [
      "Phone-first maintenance logging by technicians",
      "Equipment and building-system inventory",
      "Maintenance schedules and a what's-due view",
      "Building maps and floor plans for the South Hill complex",
      "Admin and technician roles, with Entra ID sign-on awaiting app registration",
    ],
    tech: [
      "React",
      "TypeScript",
      "Vite",
      "Tailwind v4",
      "FastAPI",
      "PostgreSQL 16",
      "Microsoft Entra ID",
    ],
    relatedSlugs: ["template-app"],
    workCategories: ["process"],
    strategicPlanAlignment: ["E.2"],
  },
  {
    slug: "classroom-utilization-explorer",
    name: "Classroom Utilization Explorer",
    tagline:
      "Interactive view of how fully and how often University of Idaho classrooms are used, by building, room, and year.",
    description:
      "Interactive dashboard of classroom use for Facilities Services space planning. The university's space inventory lives in FAMIS, coded to the national Postsecondary Education Facilities Inventory and Classification Manual (FICM), and class schedules live in 25Live, which the Registrar's office uses for scheduling. The two systems are not integrated, so each year the Space Planner exports both and reconciles them by hand, including combining lecture and lab sections that meet in different rooms. The resulting metrics, weekly room hours, weekly student contact hours, and seat fill per room, continue the measures from the university's 2023 space utilization study. The starting point is the Classroom Utilization Explorer demo in the U of I × MindRouter App Gallery, built by an AI agent on MindRouter. It loads a section-schedule file in the browser and shows a week-by-hour heatmap, per-room utilization and seat fill, double-booking conflicts, and a find-a-room tool, but runs only on a synthetic sample term today. The project will connect it to the yearly exports, add trends over time by building, room, and space-use code, and later add a campus map. Direct API access to FAMIS and 25Live is a later step that depends on access arrangements with the system owners. Its first audience is the university's executive leadership, which has asked for a closer look at classroom use. Amy Thompson will co-build it with Luke Sheneman and learn the AI-assisted build process along the way.",
    homeUnits: ["Facilities Services"],
    operationalOwners: [{ name: "Amy Thompson", title: "Space Planner" }],
    buildParticipants: ["IIDS", "Facilities Services"],
    status: "approved",
    visibility: "Public",
    proposedDeploymentEnvironment: "to-be-determined",
    enterpriseSystemReplacement: { status: "to-be-determined" },
    ai4raRelationship: "None",
    iidsSponsor: "Luke Sheneman",
    docsUrl: "https://ai.uidaho.edu/docs/gallery/apps/room-utilization/",
    operationalFunction:
      "Takes the yearly FAMIS space inventory and 25Live class schedule exports, combines sections that share a class, and computes room hours, student contact hours, and seat fill per room and space-use code, with year-over-year trends.",
    operationalExcellenceOutcome:
      "Replaces a manual yearly spreadsheet reconciliation with a repeatable view, and gives leadership evidence for decisions about classroom allocation, repurposing, and where classroom technology upgrades are worth funding. No measure of time saved is defined yet.",
    relatedSlugs: ["campus-services-maintenance", "data-infrastructure-pilot"],
    workCategories: ["executive-analytics", "reconciliation"],
    strategicPlanAlignment: ["E.1", "E.2"],
  },
  {
    slug: "bank-reconciliation",
    name: "Bank Reconciliation",
    tagline:
      "Matches bank statements against Banner general ledger exports and produces an auditable reconciliation statement.",
    description:
      "Web application for Business Operations in the Division of Finance and Administration. Users upload a bank export and a Banner general ledger export, map each file's columns onto a common transaction model, run matching rules, and confirm or reject the proposed matches until only outstanding items remain. The result is a standard bank reconciliation statement for audit, exportable to Excel and PDF. It covers the bursar, payroll, and accounts payable bank accounts. Matthew Rueger built the first version, and IIDS took it forward. It runs today on an IIDS development host with no pilot data loaded. The application has not been named, and whether it enters the OIT Enterprise AI Framework has not been decided. Sign-on through Entra ID is planned.",
    homeUnits: ["Division of Finance and Administration"],
    operationalOwners: [{ name: "Matthew Rueger" }],
    buildParticipants: ["IIDS", "Matthew Rueger"],
    status: "building",
    visibility: "Public",
    proposedDeploymentEnvironment: "to-be-determined",
    enterpriseSystemReplacement: { status: "to-be-determined" },
    ai4raRelationship: "None",
    iidsSponsor: "Colin Addington",
    repoUrl: "https://github.com/ui-insight/bank-reconciliation",
    isPrivateRepo: true,
    operationalFunction:
      "Takes bank and general ledger exports, maps their columns, proposes matches under user-defined rules, records each confirmed or rejected match, and produces the reconciliation statement auditors expect.",
    operationalExcellenceOutcome:
      "Monthly bank reconciliation becomes a review of proposed matches instead of a manual comparison of two spreadsheets, with a record of every decision for audit.",
    features: [
      "CSV and Excel upload for bank and ledger sources",
      "Column mapping onto a common transaction model",
      "Rule-based matching with confirm and reject review",
      "Unmatched-item view and reconciliation summary",
      "Reconciliation statement export to Excel and PDF",
    ],
    tech: ["React 19", "TypeScript", "Tailwind v4", "FastAPI", "SQLAlchemy", "PostgreSQL"],
    relatedSlugs: ["template-app"],
    workCategories: ["reconciliation"],
    strategicPlanAlignment: ["E.2"],
  },
  {
    slug: "rcds-invoicing",
    name: "RCDS Invoicing",
    tagline:
      "Quarterly billing for Research Computing and Data Services, from ClickUp time entries to emailed PDF invoices.",
    description:
      "Web application for Research Computing and Data Services (RCDS) that automates quarterly service-center billing. It reads projects, time entries, rates, and invoice history from ClickUp, calculates charges for hourly development, storage, and hosting, generates PDF invoices, and emails them to clients. Staff review, edit, track, and audit invoices in an admin dashboard. It replaces a manual spreadsheet workflow. ClickUp stays the system of record for billing data, and the application keeps only its own user accounts and per-project billed-through markers. It runs on the RCDS development Kubernetes cluster. Production hosting at rcds-billing.insight.uidaho.edu with Entra sign-on is planned.",
    homeUnits: ["Research Computing and Data Services (RCDS)"],
    operationalOwners: [{ name: "Colin Addington" }],
    buildParticipants: ["IIDS", "Anjal Karki", "Jarred Kvamme"],
    status: "building",
    visibility: "Public",
    proposedDeploymentEnvironment: "to-be-determined",
    enterpriseSystemReplacement: { status: "no" },
    ai4raRelationship: "None",
    iidsSponsor: "Colin Addington",
    repoUrl: "https://github.com/ui-insight/RCDSInvoicing",
    isPrivateRepo: true,
    operationalFunction:
      "Pulls each quarter's billable work from ClickUp, applies RCDS rates, produces and emails the invoices, and records what has been billed so the next quarter starts where this one ended.",
    operationalExcellenceOutcome:
      "Quarterly service-center invoicing runs from the time already recorded in ClickUp instead of being rebuilt by hand in a spreadsheet each quarter.",
    features: [
      "ClickUp projects, time entries, and rates as the billing source",
      "Charge calculation for development, storage, and hosting",
      "PDF invoice generation and email delivery",
      "Admin dashboard to review, edit, and audit invoices",
    ],
    tech: ["React", "FastAPI", "PostgreSQL 16", "ClickUp API", "Kubernetes", "ArgoCD"],
    relatedSlugs: [],
    workCategories: ["process"],
    strategicPlanAlignment: ["E.2"],
  },
  {
    slug: "governance-registry",
    name: "Data Governance Council Registry",
    tagline:
      "One versioned record of what the Data Governance Council considered, decided, and communicated.",
    description:
      "Application and versioned repository for the Data Governance Council's record: source documents, meetings, decisions, roster, data domains, and action items, each with version history and a visible approval status. The council charter asks the co-chairs to maintain a repository of council work with OIT, and the co-chairs adopted this one as a pilot in September 2026, in place of keeping the record in SharePoint, Teams, and email. Meetings and decisions reach published status only through co-chair review. Staff intake uses MindRouter to read uploaded documents and extract cited findings, and a person reviews those findings before anything enters the library. A learning glossary explains council vocabulary while members read. The registry records authority and outcomes. It does not replace the Unified Technology Request workflow or an enterprise data catalog, and it links to requests by identifier. Council content stays private until the co-chairs decide otherwise.",
    homeUnits: ["Data Governance Council", "IIDS"],
    operationalOwners: [
      { name: "Barrie Robison", title: "Co-chair, Data Governance Council" },
      { name: "Ben Hunter", title: "Co-chair, Data Governance Council" },
    ],
    buildParticipants: ["IIDS"],
    status: "building",
    visibility: "Public",
    proposedDeploymentEnvironment: "oit-managed-tbd",
    currentDeploymentEnvironment: "rcds-vm",
    enterpriseSystemReplacement: { status: "no" },
    ai4raRelationship: "None",
    iidsSponsor: "Barrie Robison",
    repoUrl: "https://github.com/ui-AI4UI/governance-registry",
    isPrivateRepo: true,
    operationalFunction:
      "Holds the council's documents and versions, records meetings and decisions with their evidence, routes records through co-chair review before publication, and gives members and the campus a role-based reading view. University single sign-on is built and waits on the university app registration.",
    operationalExcellenceOutcome:
      "Gives a new member or chair one place to find what the council decided, on what evidence, and which version is current, without searching email threads and Teams channels.",
    features: [
      "Document library with version history and comparison",
      "Meeting, decision, and matter records with cited evidence",
      "Co-chair review before publication",
      "AI-assisted document intake with human review",
      "Learning glossary for council vocabulary",
      "Role-based access through Entra ID",
    ],
    tech: [
      "React 19",
      "TypeScript",
      "Vite",
      "Tailwind v4",
      "FastAPI",
      "PostgreSQL 16",
      "MindRouter",
      "Microsoft Entra ID",
      "Docker",
    ],
    relatedSlugs: ["template-app", "mindrouter"],
    workCategories: ["documents", "process"],
    strategicPlanAlignment: ["E.2", "E.4"],
  },
  {
    slug: "curriculum-atlas",
    name: "Curriculum Atlas",
    tagline:
      "Shows how degree programs and departments rely on courses taught by other departments.",
    description:
      "Working draft that reads the public University of Idaho catalog and maps the curriculum as a network: which programs depend on which departments, which courses carry the most programs, and how prerequisites chain across units. Erin James asked for it in consultation with Gwen Gorzelsky, as part of assessing and revising campus program health processes and explaining the curricular ecosystem to the State Board of Education. Luke Sheneman built the current draft with AI assistance. It reports catalog structure, not enrollment. Its issue log keeps catalog problems apart from its own parsing limits: of 398 logged issues, 319 come from the catalog, 67 from the atlas's parsing, and 12 from the legacy tool. The catalog publishes no requirements for 58 of 160 graduate programs, so the atlas cannot yet show how those programs depend on other units. The production source is the curriculum-atlas branch of its repository, not the default branch. The team considers it finished when they are confident it has no major errors or inconsistencies in how it represents the catalog.",
    homeUnits: ["Academic Initiatives", "IIDS"],
    operationalOwners: [
      { name: "Erin James", title: "Director of Curricular Innovation" },
      {
        name: "Gwen Gorzelsky",
        title: "Vice-Provost of Academic Initiatives",
      },
      { name: "Luke Sheneman", title: "Lead developer" },
    ],
    buildParticipants: ["IIDS"],
    status: "prototype",
    visibility: "Public",
    proposedDeploymentEnvironment: "to-be-determined",
    currentDeploymentEnvironment: "nkn-hosted",
    enterpriseSystemReplacement: { status: "no" },
    ai4raRelationship: "None",
    iidsSponsor: "Luke Sheneman",
    liveUrl: "https://courseview.nkn.uidaho.edu",
    repoUrl: "https://github.com/ejamesuidaho/ui-dependency-networks",
    operationalFunction:
      "Crawls the published catalog each edition, parses program requirements and course prerequisites, and answers questions about how units and programs depend on each other through network views, program and department profiles, and a chat agent. Current users are the Director of Curricular Innovation and the Vice-Provost of Academic Initiatives.",
    operationalExcellenceOutcome:
      "Gives program health reviews a shared, evidence-linked view of how the curriculum connects, so questions about which programs depend on a department no longer need manual catalog work. No measure of time saved is defined yet.",
    features: [
      "Department-to-department dependency network",
      "Program and department profiles with evidence",
      "Keystone course and hidden-prerequisite analysis",
      "What-if view of removing a unit's courses",
      "Catalog data-quality log",
      "Plain-language chat over the catalog data",
    ],
    tech: ["React", "TypeScript", "Vite", "Python", "FastAPI", "SQLite", "MindRouter", "nginx", "Docker"],
    relatedSlugs: ["execord", "mindrouter"],
    workCategories: ["executive-analytics", "knowledge-retrieval"],
    strategicPlanAlignment: ["A.1", "E.2"],
  },

  // ============================================================
  // College of Graduate Studies
  // ============================================================
  {
    slug: "dissertation-formatter",
    name: "COGS Dissertation & Thesis Formatter",
    tagline:
      "Applies the official College of Graduate Studies template to a thesis or dissertation without rewriting a word of student text.",
    description:
      "Graduate students upload a Word thesis or dissertation and get it back in the official College of Graduate Studies template. MindRouter reads the document's structure — title-page metadata, chapter starts, heading hierarchy, appendices — and returns block-index ranges only; the student confirms each detected decision, and the generator transplants the original OOXML blocks into the COGS template deterministically. A mandatory verbatim-verification pass compares every retained block before the download is released, so formatting changes while student-authored content does not. Direct response to the COGS unit strategic-plan tactic \"Create an AI tool for dissertation or thesis formatting.\" IIDS build led by Colin Addington. A refreshed pilot release went live 8 September 2026 after a first round of COGS feedback; COGS staff are testing it against real submitted dissertations and logging formatting defects for the next round.",
    homeUnits: ["College of Graduate Studies"],
    operationalOwners: [
      { name: "Molly Sheffler" },
      { name: "Jerry McMurtry", title: "Dean, College of Graduate Studies" },
    ],
    buildParticipants: ["IIDS"],
    status: "piloting",
    visibility: "Public",
    proposedDeploymentEnvironment: "to-be-determined",
    currentDeploymentEnvironment: "rcds-vm",
    enterpriseSystemReplacement: { status: "no" },
    ai4raRelationship: "None",
    iidsSponsor: "Barrie Robison",
    pilotCohort: {
      size: 2,
      scope:
        "College of Graduate Studies staff testing against real submitted theses and dissertations",
      namedUsers: ["Molly Sheffler", "Jerry McMurtry"],
    },
    repoUrl: "https://github.com/ui-AI4UI/dissertation",
    isPrivateRepo: true,
    liveUrl: "https://dissertation.insight.uidaho.edu",
    operationalFunction:
      "Upload .docx → AI structure mapping (block ranges only) → student confirms title-page metadata, font, chapter starts, heading hierarchy, and paragraph layout → deterministic transplant into the COGS template with isolated chapter numbering, landscape-aware page numbering, and updateable contents and caption lists → margin, page-number, text-size, and caption checks → verbatim verification → download. Students see actionable follow-ups; COGS administrators see the full diagnostic report.",
    operationalExcellenceOutcome:
      "Removes the format-review bottleneck at thesis and dissertation submission. Students stop learning Word template internals under deadline; COGS staff review substance instead of margins and page numbers; the verbatim guarantee gives advisers and committees confidence that content was untouched.",
    tech: [
      "React 19",
      "TypeScript",
      "Vite",
      "Tailwind v4",
      "FastAPI",
      "PostgreSQL 16",
      "MindRouter",
      "Docker",
    ],
    relatedSlugs: ["mindrouter"],
    workCategories: ["documents", "process"],
    strategicPlanAlignment: ["A.3", "E.2"],
  },

  // ============================================================
  // IIDS — Infrastructure
  // ============================================================
  {
    slug: "mindrouter",
    name: "MindRouter",
    tagline:
      "Production LLM load balancer and unified API fronting UI's on-prem AI compute.",
    description:
      "LLM inference load balancer fronting a heterogeneous Ollama + vLLM cluster. Provides unified OpenAI-, Ollama-, and Anthropic-compatible endpoints with fair-share scheduling, quotas, telemetry, Azure AD SSO, and full audit logging. Open-sourced at mindrouter.ai and deployed at UI.",
    homeUnits: ["IIDS"],
    operationalOwners: [{ name: "Luke Sheneman" }],
    buildParticipants: ["IIDS"],
    status: "production",
    visibility: "Public",
    proposedDeploymentEnvironment: "platform",
    enterpriseSystemReplacement: { status: "to-be-determined" },
    ai4raRelationship: "Core",
    dualDestinyPlanned: true,
    iidsSponsor: "Luke Sheneman",
    productionScope: "external",
    supportContact: "Luke Sheneman",
    repoUrl: "https://github.com/ui-insight/MindRouter",
    liveUrl: "https://mindrouter.uidaho.edu",
    operationalFunction:
      "Shared institutional LLM inference substrate. Every AI app at UI routes through it. Fair-share scheduling, quotas, audit trail, on-prem compute, cost control.",
    operationalExcellenceOutcome:
      "Enables every downstream AI app at UI. Keeps data on-prem for compliance. Avoids per-seat vendor lock-in. Institutional audit trail. Fair access across research and operations workloads.",
    tech: ["Python 3.11+", "Docker", "Ollama", "vLLM", "Azure AD SSO"],
    relatedSlugs: [
      "dgx-stack",
      "audit-dashboard",
      "vandalizer",
      "ucm-daily-register",
      "accessforge",
    ],
    workCategories: ["ai-infrastructure"],
    strategicPlanAlignment: ["A.3", "E.2"],
  },
  {
    slug: "mindrouter-365",
    name: "MindRouter 365",
    tagline:
      "A MindRouter chat panel inside Excel, Word, PowerPoint, Outlook, OneNote, and Teams.",
    description:
      "Microsoft 365 add-in that puts a chat panel backed by MindRouter in Excel, Word, PowerPoint, Outlook, and OneNote on the web, and runs the same panel as a Teams tab. Users send the current selection as context and insert answers back into the file. With tools on, the model reads and edits the open workbook, document, or deck, and every change waits behind a confirmation card. Tools and skills come from MCP servers listed in one index, starting with the AI4RA MCP server's federal, scholarly, and University of Idaho sources. Workflows run several skills in order with the panel in charge and keep an append-only log, and in Excel three worksheet functions let a model answer in a cell. The add-in is static files plus a proxy that forwards each user's own MindRouter key and stores nothing. In Teams it reads nothing from Teams and writes nothing into it, so it needs no Entra registration or Graph permissions. It runs today from a demo host. The production path on mindrouter.uidaho.edu is not yet served, and central deployment through the Microsoft 365 and Teams admin centers has not happened.",
    homeUnits: ["IIDS"],
    operationalOwners: [{ name: "Nathan Layman", title: "Lead developer" }],
    buildParticipants: ["IIDS"],
    status: "building",
    visibility: "Public",
    proposedDeploymentEnvironment: "to-be-determined",
    currentDeploymentEnvironment: "rcds-vm",
    enterpriseSystemReplacement: { status: "no" },
    ai4raRelationship: "Adjacent",
    iidsSponsor: "Nathan Layman",
    repoUrl: "https://github.com/ui-insight/mindrouter-365",
    isPrivateRepo: true,
    operationalFunction:
      "Brings MindRouter's on-prem models into the Microsoft 365 apps staff already use, with document tools behind confirmation cards, MCP tool servers for outside and institutional sources, and skills that encode how an office does a job.",
    operationalExcellenceOutcome:
      "Staff use AI where the work already sits, on university-hosted models, without pasting university data into consumer tools or leaving the document they are working in.",
    features: [
      "Chat panel in Excel, Word, PowerPoint, Outlook, OneNote on the web, and Teams",
      "Document tools that act only after a confirmation card",
      "MCP tool servers and skills listed from one index",
      "Workflows that run skills in order with an append-only log",
      "Excel cell functions: ASK, CLASSIFY, EXTRACT",
    ],
    tech: ["JavaScript", "Office.js", "Microsoft Teams JS", "MCP", "MindRouter", "Caddy"],
    relatedSlugs: ["mindrouter", "vandalizer"],
    workCategories: ["ai-infrastructure", "documents"],
    strategicPlanAlignment: ["E.2"],
  },
  {
    slug: "dgx-stack",
    name: "DGX Stack",
    tagline:
      "On-prem vLLM + OCR appliance on NVIDIA DGX Spark (Grace-Blackwell).",
    description:
      "Two-container stack for NVIDIA DGX Spark that serves a multimodal LLM via vLLM alongside a document-OCR container. Supports Gemma 4 26B and Qwen 3.5 35B FP8. Deployed at UI as a MindRouter backend; also deployed at Southern Utah University (AI4RA partner) for Vandalizer.",
    homeUnits: ["IIDS"],
    operationalOwners: [{ name: "Luke Sheneman" }],
    buildParticipants: ["IIDS"],
    status: "maintained",
    visibility: "Public",
    proposedDeploymentEnvironment: "platform",
    enterpriseSystemReplacement: { status: "to-be-determined" },
    ai4raRelationship: "Adjacent",
    externalDeployments: ["Southern Utah University"],
    iidsSponsor: "Luke Sheneman",
    productionScope: "external",
    supportContact: "Luke Sheneman",
    repoUrl: "https://github.com/ui-insight/dgx-stack",
    operationalFunction:
      "On-prem LLM + OCR appliance. Serves as a backend node to MindRouter. Provides the OCR used by Audit Dashboard, Vandalizer, OpenERA. Supports air-gapped workloads.",
    operationalExcellenceOutcome:
      "On-prem AI compute without cloud recurring costs. Supports compliance-sensitive and air-gapped workloads. Backbone for institutional OCR and LLM serving.",
    tech: ["Docker", "vLLM", "NVIDIA Container Toolkit", "CUDA 13"],
    relatedSlugs: ["mindrouter", "audit-dashboard", "vandalizer"],
    workCategories: ["ai-infrastructure"],
    strategicPlanAlignment: ["D.2", "E.2"],
  },
  {
    slug: "data-infrastructure-pilot",
    name: "Data Infrastructure Pilot",
    tagline:
      "AI4RA data lakehouse pilot aligning the data behind the AI4UI application family.",
    description:
      "Pilot connecting structured and unstructured data sources to a shared data lakehouse serving the AI4RA partnership, starting with Banner plus at least one other system — fully documented with a data dictionary. The longer vision expands the lake to include ArchAI contract data, targeted core documents from proposals, and other sources the AI4UI application family draws on. Distinct from OIT's Databricks platform deployment, whose workspace OIT controls in its entirety (clarified 2026-08-05, superseding the July reading that the two were one effort).",
    homeUnits: ["IIDS"],
    operationalOwners: [
      { name: "Arpan Pal" },
      { name: "Nathan Layman" },
    ],
    buildParticipants: ["IIDS"],
    status: "approved",
    visibility: "Public",
    proposedDeploymentEnvironment: "platform",
    enterpriseSystemReplacement: { status: "to-be-determined" },
    ai4raRelationship: "Adjacent",
    iidsSponsor: "Colin Addington",
    operationalFunction:
      "Establishes governed lakehouse access to institutional data sources, with documentation and data dictionaries, as the shared substrate for AI4UI applications.",
    operationalExcellenceOutcome:
      "Aligns the data used and created by AI4UI applications on one governed foundation instead of per-project extracts — the E.1 data-warehouse priority made concrete.",
    tech: ["Databricks"],
    relatedSlugs: ["dgx-stack", "nexus"],
    workCategories: ["ai-infrastructure"],
    strategicPlanAlignment: ["E.1", "E.2"],
  },
  {
    slug: "template-app",
    name: "TEMPLATE-app",
    tagline:
      "Archived reference scaffold for earlier UI business applications.",
    description:
      "Archived scaffold that established an opinionated starting point for University business applications built with agentic AI development. It combined UI's technology stack, documentation standards, data-governance classification, security controls (JWT, RBAC, dependency scanning), CI/CD, and agent guidance. The record is retained as a reference for applications that adopted its patterns.",
    homeUnits: ["IIDS"],
    operationalOwners: [{ name: "Barrie Robison" }],
    buildParticipants: ["IIDS"],
    status: "archived",
    visibility: "Public",
    proposedDeploymentEnvironment: "not-applicable",
    enterpriseSystemReplacement: { status: "no" },
    ai4raRelationship: "Adjacent",
    iidsSponsor: "Luke Sheneman",
    repoUrl: "https://github.com/ui-insight/TEMPLATE-app",
    operationalFunction:
      "Standardizes how new UI business apps start. Enforces data governance, security, documentation, CI/CD, and agentic-development norms from day one. Consumed by SEM-experiential, Audit Dashboard, StratPlanTactics.",
    operationalExcellenceOutcome:
      "Consistent app patterns across UI units. Faster new-app delivery. Propagates institutional standards by construction. Lowers the barrier for unit-led co-builds (the SEM pattern).",
    tech: ["React 19", "TypeScript", "Tailwind v4", "FastAPI", "PostgreSQL"],
    tags: ["diffusion"],
    relatedSlugs: [
      "sem-experiential",
      "audit-dashboard",
      "stratplan",
      "nexus",
    ],
    workCategories: ["ai-infrastructure"],
    strategicPlanAlignment: ["E.2", "E.4"],
  },

  // ============================================================
  // Tracked — not built by IIDS
  // ============================================================
  {
    slug: "oit-data-modernization",
    name: "OIT Data Modernization (Huron)",
    tagline: "Enterprise data modernization led by OIT with Huron consulting.",
    description:
      "OIT is leading an institutional data modernization effort in partnership with Huron Consulting. The work is tracked here as part of the AI projects inventory; detailed information will be added as OIT shares scope, timelines, and integration points with related IIDS-built work.",
    homeUnits: ["Office of Information Technology"],
    operationalOwners: [],
    buildParticipants: ["OIT", "Huron Consulting"],
    status: "tracked",
    visibility: "Public",
    proposedDeploymentEnvironment: "to-be-determined",
    enterpriseSystemReplacement: { status: "to-be-determined" },
    ai4raRelationship: "None",
    iidsSponsor: "Barrie Robison",
    operationalFunction:
      "Enterprise data modernization scope to be confirmed.",
    operationalExcellenceOutcome:
      "Foundation for institutional reporting, analytics, and interoperability across enterprise systems.",
    trackingOnly: true,
    strategicPlanAlignment: ["E.1"],
  },
  {
    slug: "ir-reporting-modernization",
    name: "IR Reporting Modernization (SAS Replacement)",
    tagline:
      "OIT-led replacement of the SAS platform behind Institutional Research's reporting dashboards.",
    description:
      "OIT is replacing SAS, the platform behind Institutional Research's reporting dashboards, with modern reporting tooling. Retiring the SAS contract is projected to save $80,000–$100,000 annually (per OIT, July 2026; recorded conservatively at the low end). Tracked here as part of the AI projects inventory; detail will be added as OIT shares scope and timeline.",
    homeUnits: ["Office of Information Technology"],
    operationalOwners: [
      { name: "Dan Ewart", title: "Vice President for Information Technology" },
    ],
    buildParticipants: ["OIT"],
    status: "tracked",
    visibility: "Public",
    proposedDeploymentEnvironment: "to-be-determined",
    enterpriseSystemReplacement: {
      status: "yes",
      systemName: "SAS (Institutional Research reporting)",
      annualCostUsd: 80_000,
    },
    ai4raRelationship: "None",
    iidsSponsor: "Barrie Robison",
    operationalFunction:
      "Replaces the SAS-based reporting dashboards Institutional Research runs today with modern, OIT-supported tooling. Scope to be confirmed.",
    operationalExcellenceOutcome:
      "Retires the SAS contract — $80,000–$100,000 per year in hard-dollar savings — and moves institutional reporting onto supported tooling.",
    trackingOnly: true,
  },
  {
    slug: "nexus",
    name: "Nexus",
    tagline:
      "OIT-managed application platform where UI application modules are deployed.",
    description:
      "React + FastAPI application platform running on OIT-managed secure infrastructure, built collaboratively by OIT and IIDS. Nexus is the institutional template where University of Idaho application modules are deployed, providing a shared, audited, and security-hardened runtime for AI-enabled and traditional unit-level apps. Complements the archived TEMPLATE-app: TEMPLATE-app was the development scaffold, and Nexus is the production landing zone. Governed by OIT's Enterprise AI Development Framework (the approved tech stack) and AI-Assisted Builder Guide (the six-stage pathway for teams outside OIT). The Retroactive Payment Requests module is deployed on Nexus and in production use by Payroll; OpenERA and UCM Daily Register are next through the pathway. Nexus continues to receive regular updates; recurring security-review tickets and approval steps on pull requests are the main reported delivery friction.",
    homeUnits: ["Office of Information Technology"],
    operationalOwners: [
      { name: "Kali Armitage" },
      { name: "Colin Addington" },
    ],
    buildParticipants: ["OIT", "IIDS"],
    status: "tracked",
    visibility: "Public",
    proposedDeploymentEnvironment: "platform",
    enterpriseSystemReplacement: { status: "no" },
    ai4raRelationship: "None",
    iidsSponsor: "Barrie Robison",
    trackingOnly: true,
    liveUrl: "https://nexus.uidaho.edu",
    tech: ["React", "FastAPI", "OIT managed infrastructure"],
    operationalFunction:
      "Hosts UI application modules on OIT-managed secure infrastructure with a consistent runtime, identity, and security baseline. Target deployment surface for new UI apps that need institutional hosting.",
    operationalExcellenceOutcome:
      "Standardizes where institutional application modules live. Shared security posture, audit trail, and operational footprint across UI units. Reduces per-app hosting overhead and fragmentation.",
    relatedSlugs: [
      "template-app",
      "openera",
      "ucm-daily-register",
      "retroactive-payment-requests",
    ],
    workCategories: ["ai-infrastructure"],
    strategicPlanAlignment: ["E.1", "E.4"],
  },
];

// ============================================================
// Helpers
// ============================================================

// Operational status → public stage rollup. See ADR 0001.
export function computePublicStage(status: ProjectStatus): PublicStage {
  switch (status) {
    case "idea":
    case "scoping":
    case "approved":
      return "exploring";
    case "building":
    case "prototype":
      return "building";
    case "piloting":
    case "production":
    case "maintained":
      return "live";
    case "paused":
      return "paused";
    case "sunsetting":
    case "archived":
      return "retired";
    case "tracked":
      return "tracked";
  }
}

export function isProjectStatus(s: string): s is ProjectStatus {
  return (PROJECT_STATUSES as readonly string[]).includes(s);
}

// String-input version of computePublicStage. Postgres-sourced rows
// carry status as a plain string; if a row has a status outside the
// canonical union (drift, legacy data, etc.), bucket it as
// `exploring` so the UI never crashes.
export function publicStageFromStatus(status: string): PublicStage {
  if (isProjectStatus(status)) return computePublicStage(status);
  return "exploring";
}

export function getProjectBySlug(slug: string): Project | undefined {
  return projects.find((i) => i.slug === slug);
}

export function getRelatedProjects(i: Project): Project[] {
  if (!i.relatedSlugs) return [];
  return i.relatedSlugs
    .map((slug) => getProjectBySlug(slug))
    .filter((x): x is Project => x !== undefined);
}

// Retired = sunsetting or archived. Retired projects keep their detail
// pages (links to them circulate), but list views leave them out by
// default; /portfolio shows them under its Retired stage filter.
export function isRetiredStatus(status: string): boolean {
  return publicStageFromStatus(status) === "retired";
}

// The projects a public list view shows by default: not Internal-only,
// not retired.
export function getListedProjects(): Project[] {
  return projects.filter(
    (i) => i.visibility !== "Internal-only" && !isRetiredStatus(i.status)
  );
}

// Group ordering for display — home-unit groups appear in this order.
export const HOME_UNIT_GROUP_ORDER = [
  "Office of the President",
  "Office of Sponsored Programs (ORED)",
  "Office of Research and Economic Development",
  "Research Faculty Development (ORED)",
  "UI Library",
  "College of Graduate Studies",
  "Division of Financial Affairs",
  "Strategic Enrollment Management",
  "Athletics",
  "University Communications and Marketing",
  "Office of General Counsel",
  "Office of Information Technology",
  "IIDS",
];

export function groupByHomeUnit(
  items: Project[]
): { unit: string; items: Project[] }[] {
  // A project is listed under its FIRST home unit for grouping.
  const groups = new Map<string, Project[]>();
  for (const i of items) {
    const primary = i.homeUnits[0] || "Unclassified";
    const existing = groups.get(primary) || [];
    existing.push(i);
    groups.set(primary, existing);
  }
  const ordered = HOME_UNIT_GROUP_ORDER.filter((u) => groups.has(u)).map(
    (unit) => ({ unit, items: groups.get(unit) || [] })
  );
  // Any unexpected home units get appended at the end
  for (const [unit, items] of groups.entries()) {
    if (!HOME_UNIT_GROUP_ORDER.includes(unit)) {
      ordered.push({ unit, items });
    }
  }
  return ordered;
}

// ============================================================
// Lifecycle Display — UI helpers for ADR 0001
// ============================================================
// Labels, colors, and rollups for the operational ladder and
// public-stage axes. Imported by PortfolioCard, PortfolioFilters,
// and the landing stat strip.
//
// Color rule (locked in .impeccable.md):
//   - Public-stage chips carry stage-specific color (silver / huckleberry /
//     clearwater / gray / huckleberry-tint).
//   - Operational chips are ALWAYS neutral surface — same restraint as
//     the work-categories chips. No per-status color.
// ============================================================

export const PUBLIC_STAGE_LABEL: Record<PublicStage, string> = {
  exploring: "Exploring",
  building: "Building",
  live: "Live",
  paused: "Paused",
  retired: "Retired",
  tracked: "Tracked",
};

// Tailwind class strings for each public-stage chip.
// Each entry is a one-shot className for a chip with border + bg + text.
export const PUBLIC_STAGE_CHIP: Record<PublicStage, string> = {
  exploring: "border-brand-silver/40 bg-brand-silver/10 text-brand-silver",
  building: "border-brand-huckleberry/30 bg-brand-huckleberry/10 text-brand-huckleberry",
  live: "border-brand-clearwater/40 bg-brand-clearwater/10 text-brand-clearwater",
  // Paused uses the caution/amber family (already the codebase signal for
  // blockers) — a deliberate hold reads distinctly from the brand-accent
  // stages without borrowing reserved Pride Gold.
  paused: "border-amber-300 bg-amber-50 text-amber-700",
  retired: "border-gray-200 bg-gray-50 text-gray-500",
  tracked: "border-brand-huckleberry/30 bg-brand-huckleberry/10 text-brand-huckleberry",
};

// Reading-order list — used by the filter UI and the landing stat strip.
// `tracked` is omitted from the conventional progression and tacked on
// at the end since it's a meta-state that bypasses the ladder.
export const PUBLIC_STAGE_ORDER: PublicStage[] = [
  "exploring",
  "building",
  "live",
  "paused",
  "retired",
  "tracked",
];

export const OPERATIONAL_LABEL: Record<ProjectStatus, string> = {
  idea: "Idea",
  scoping: "Scoping",
  approved: "Approved",
  building: "Building",
  prototype: "Prototype",
  piloting: "Piloting",
  production: "Production",
  maintained: "Maintained",
  paused: "Paused",
  sunsetting: "Sunsetting",
  archived: "Archived",
  tracked: "Tracked",
};

// The operational ladder as an ordered list — the single source any UI
// should build a status picker from. Derived from OPERATIONAL_LABEL
// rather than hand-maintained: that record is `Record<ProjectStatus,
// string>`, so tsc refuses to compile if a union member is missing, and
// JS preserves insertion order for string keys, so this comes out in
// ladder order for free.
//
// Hand-maintained copies of this list are how the taxonomy drifted before
// (a July 2026 audit found four divergent copies, two of them wrong).
// Import this instead of retyping the values.
export const PROJECT_STATUSES = Object.keys(
  OPERATIONAL_LABEL
) as ProjectStatus[];

// Tooltip-grade definitions for the colored chips on PortfolioCard. Each
// string is short enough to read in a native `title` tooltip; together
// they replace the bottom-of-page "How to read this inventory" callout.
export const PUBLIC_STAGE_TITLE: Record<PublicStage, string> = {
  exploring: "Exploring — idea, scoping, or approval phase; not yet being built.",
  building: "Building — actively being built or prototyped by IIDS.",
  live: "Live — piloting, in production, or maintained.",
  paused: "Paused — deliberately on hold; not abandoned, may resume.",
  retired: "Retired — sunsetting or archived.",
  tracked: "Tracked — in the inventory but not built by IIDS.",
};

export const OPERATIONAL_TITLE: Record<ProjectStatus, string> = {
  idea: "Idea — proposal not yet evaluated.",
  scoping:
    "Scoping — named owner engaged; feasibility and shape being worked out before a go decision.",
  approved: "Approved — green-lit but not yet started.",
  building: "Building — under active development.",
  prototype: "Prototype — early build, not yet user-tested.",
  piloting: "Piloting — limited user base validating the build.",
  production: "Production — broadly deployed and in use.",
  maintained: "Maintained — production with ongoing support.",
  paused: "Paused — active development deliberately halted; expected to resume.",
  sunsetting: "Sunsetting — being phased out.",
  archived: "Archived — fully retired.",
  tracked: "Tracked — externally owned, in inventory only.",
};

// Inverse of computePublicStage — for the filter drill-in.
// Lists the 1-N operational states that roll up into each public stage,
// in approximate ladder order.
export const STAGE_OPERATIONAL_ROLLUP: Record<PublicStage, ProjectStatus[]> = {
  exploring: ["idea", "scoping", "approved"],
  building: ["building", "prototype"],
  live: ["piloting", "production", "maintained"],
  paused: ["paused"],
  retired: ["sunsetting", "archived"],
  tracked: ["tracked"],
};

// Aggregate stage counts across a list of items keyed by status. Used by
// the landing stat strip and the /portfolio header. Returns the stages
// in PUBLIC_STAGE_ORDER, with zero-count stages dropped.
export function stageBreakdown(
  items: ReadonlyArray<{ status: string }>
): Array<{ stage: PublicStage; count: number }> {
  const counts = new Map<PublicStage, number>();
  for (const item of items) {
    const stage = publicStageFromStatus(item.status);
    counts.set(stage, (counts.get(stage) ?? 0) + 1);
  }
  return PUBLIC_STAGE_ORDER.filter((s) => (counts.get(s) ?? 0) > 0).map(
    (stage) => ({ stage, count: counts.get(stage)! })
  );
}
