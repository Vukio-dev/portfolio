import { SUPPORTED_LOCALES, type Locale } from "./locale";

export const PROJECT_STATUSES = [
  "self-hosted",
  "open-source",
  "production",
  "wip",
  "archived",
] as const;

export type ProjectStatus = (typeof PROJECT_STATUSES)[number];

export const MILESTONE_CATEGORIES = [
  "academic",
  "community",
  "experience",
] as const;

export type MilestoneCategory = (typeof MILESTONE_CATEGORIES)[number];

export const CERTIFICATION_CATEGORIES = [
  "language",
  "course",
  "technical",
] as const;

export type CertificationCategory = (typeof CERTIFICATION_CATEGORIES)[number];

export type TechnologyId = string;
export type MilestoneId = string;
export type ActivityId = string;
export type ProjectId = string;
export type CertificationId = string;
/** Spanish-format calendar period bound (`YYYY`, `MM-YYYY`, or `DD-MM-YYYY`). */
export type IsoYearMonth = string;
/** Closing period bound: a Spanish-format date (`YYYY`, `MM-YYYY`, `DD-MM-YYYY`) or `"ongoing"`. */
export type PeriodEnd = IsoYearMonth | "ongoing";

/**
 * Primary professional identity, curriculum profile, and technical alias (`vukio.dev`).
 * Personal social/contact channels are intentionally omitted (ADR 0001).
 */
export interface Vukio {
  readonly fullName: string;
  readonly alias: string;
  readonly domain: string;
  readonly headline: string;
  readonly bio: string;
  readonly location: string;
  readonly cvUrl: string;
  readonly portraitSrc: string;
  readonly portraitAlt: string;
}

export interface Technology {
  readonly id: TechnologyId;
  readonly name: string;
}

export interface Milestone {
  readonly id: MilestoneId;
  readonly title: string;
  readonly organization: string;
  readonly category: MilestoneCategory;
  readonly startDate: IsoYearMonth;
  readonly endDate?: PeriodEnd;
  readonly summary: string;
  readonly featured: boolean;
}

export interface Trajectory {
  readonly milestones: readonly Milestone[];
}

export interface Activity {
  readonly id: ActivityId;
  readonly title: string;
  readonly role: string;
  readonly organization: string;
  readonly startDate: IsoYearMonth;
  readonly endDate?: PeriodEnd;
  readonly summary: string;
  readonly imageSrc?: string;
  readonly imageAlt?: string;
  readonly url?: string;
  readonly milestoneId?: MilestoneId;
  readonly technologyIds?: readonly TechnologyId[];
  readonly featured: boolean;
}

export interface ProjectLinks {
  readonly repositoryUrl?: string;
  readonly documentationUrl?: string;
  readonly deploymentUrl?: string;
}

export interface ProjectDiagram {
  readonly alt: string;
  readonly caption: string;
}

export interface Project {
  readonly id: ProjectId;
  readonly title: string;
  readonly summary: string;
  readonly status: ProjectStatus;
  readonly startDate: IsoYearMonth;
  readonly endDate?: PeriodEnd;
  readonly technologyIds: readonly TechnologyId[];
  readonly milestoneId?: MilestoneId;
  readonly links: ProjectLinks;
  readonly diagram?: ProjectDiagram;
  readonly featured: boolean;
}

export interface Certification {
  readonly id: CertificationId;
  readonly title: string;
  readonly issuer: string;
  readonly category: CertificationCategory;
  readonly issuedDate: IsoYearMonth;
  readonly summary: string;
  readonly documentSrc?: string;
  readonly credentialUrl?: string;
  readonly milestoneId?: MilestoneId;
  readonly technologyIds?: readonly TechnologyId[];
  readonly featured: boolean;
}

export interface Portfolio {
  readonly vukio: Vukio;
  readonly technologies: readonly Technology[];
  readonly trajectory: Trajectory;
  readonly activities: readonly Activity[];
  readonly projects: readonly Project[];
  readonly certifications: readonly Certification[];
}

export type PortfolioValidationResult =
  | { readonly ok: true; readonly portfolio: Portfolio }
  | { readonly ok: false; readonly errors: readonly string[] };

export interface LegacyPortfolioCsvInput {
  readonly profile: string;
  readonly technologies: string;
  readonly projects: string;
  readonly activities: string;
  readonly milestones: string;
  readonly certifications: string;
}

export interface PortfolioStructuralCsvInput {
  readonly profile: string;
  readonly technologies: string;
  readonly projects: string;
  readonly activities: string;
  readonly milestones: string;
  readonly certifications: string;
}

export interface PortfolioLocaleCsvInput {
  readonly profile: string;
  readonly projects: string;
  readonly activities: string;
  readonly milestones: string;
  readonly certifications: string;
}

export interface PortfolioCsvInput {
  readonly structural: PortfolioStructuralCsvInput;
  readonly locales: Readonly<Record<Locale, PortfolioLocaleCsvInput>>;
}

export type LocalizedPortfolios = Readonly<Record<Locale, Portfolio>>;

export type LocalizedPortfoliosValidationResult =
  | { readonly ok: true; readonly portfolios: LocalizedPortfolios }
  | { readonly ok: false; readonly errors: readonly string[] };

function deepFreeze<T extends object>(value: T): T {
  for (const nested of Object.values(value)) {
    if (
      typeof nested === "object" &&
      nested !== null &&
      !Object.isFrozen(nested)
    ) {
      deepFreeze(nested);
    }
  }
  return Object.freeze(value);
}

const PERIOD_PATTERN =
  /^(?:(?:(0[1-9]|[12]\d|3[01])-)?(0[1-9]|1[0-2])-)?(\d{4})$/;

function daysInMonth(year: number, month: number): number {
  if (month === 2) {
    const isLeap = (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
    return isLeap ? 29 : 28;
  }
  return month === 4 || month === 6 || month === 9 || month === 11 ? 30 : 31;
}

function parseDateBound(
  raw: IsoYearMonth,
  bound: "start" | "end",
): number | null {
  const match = PERIOD_PATTERN.exec(raw.trim());
  if (!match) return null;

  const year = Number(match[3]);
  const month = match[2] ? Number(match[2]) : bound === "start" ? 1 : 12;
  const maxDay = daysInMonth(year, month);
  const day = match[1] ? Number(match[1]) : bound === "start" ? 1 : maxDay;
  if (day > maxDay) return null;

  return year * 10000 + month * 100 + day;
}

interface ParsedPeriod {
  readonly id: string;
  readonly isOngoing: boolean;
  readonly startBound: number;
  readonly effectiveEndBound: number;
}

type PeriodParseFailure = "invalid-start" | "invalid-end" | "inverted-range";

type PeriodParseResult =
  | { readonly ok: true; readonly period: ParsedPeriod }
  | { readonly ok: false; readonly failures: readonly PeriodParseFailure[] };

function parsePeriodBounds(
  id: string,
  startDate: IsoYearMonth,
  endDate: PeriodEnd | undefined,
): PeriodParseResult {
  const startBound = parseDateBound(startDate, "start");
  const failures: PeriodParseFailure[] = [];
  if (startBound === null) {
    failures.push("invalid-start");
  }

  if (endDate === undefined) {
    if (startBound === null) return { ok: false, failures };
    return {
      ok: true,
      period: {
        id,
        isOngoing: false,
        startBound,
        effectiveEndBound: startBound,
      },
    };
  }

  if (endDate === "ongoing") {
    if (startBound === null) return { ok: false, failures };
    return {
      ok: true,
      period: {
        id,
        isOngoing: true,
        startBound,
        effectiveEndBound: Number.POSITIVE_INFINITY,
      },
    };
  }

  const endBound = parseDateBound(endDate, "end");
  if (endBound === null) {
    failures.push("invalid-end");
  } else if (startBound !== null && endBound < startBound) {
    failures.push("inverted-range");
  }

  if (failures.length > 0 || startBound === null || endBound === null) {
    return { ok: false, failures };
  }

  return {
    ok: true,
    period: { id, isOngoing: false, startBound, effectiveEndBound: endBound },
  };
}

function compareReverseChronology(a: ParsedPeriod, b: ParsedPeriod): number {
  if (a.isOngoing && !b.isOngoing) return -1;
  if (!a.isOngoing && b.isOngoing) return 1;
  if (a.isOngoing && b.isOngoing) return a.startBound - b.startBound;

  const endDiff = b.effectiveEndBound - a.effectiveEndBound;
  return endDiff !== 0 ? endDiff : a.startBound - b.startBound;
}

function validatePeriodAndOrder(
  collectionLabel: string,
  entityLabel: string,
  id: string,
  startDate: IsoYearMonth,
  endDate: PeriodEnd | undefined,
  previous: ParsedPeriod | null,
  errors: string[],
): ParsedPeriod | null {
  const parsed = parsePeriodBounds(id, startDate, endDate);
  if (!parsed.ok) {
    for (const failure of parsed.failures) {
      if (failure === "invalid-start") {
        errors.push(
          `${entityLabel} "${id}" requires a valid startDate (YYYY, MM-YYYY, or DD-MM-YYYY).`,
        );
      } else if (failure === "invalid-end") {
        errors.push(
          `${entityLabel} "${id}" endDate must be "ongoing" or a valid date (YYYY, MM-YYYY, or DD-MM-YYYY).`,
        );
      } else {
        errors.push(
          `${entityLabel} "${id}" has incoherent period: endDate "${endDate}" precedes startDate "${startDate}".`,
        );
      }
    }
    return previous;
  }

  const current = parsed.period;
  if (previous !== null && compareReverseChronology(previous, current) > 0) {
    errors.push(
      `${collectionLabel} must be ordered in reverse-chronological order ("ongoing" first by startDate ascending, then by endDate ?? startDate descending, ties by startDate ascending): "${current.id}" cannot follow "${previous.id}".`,
    );
    return previous;
  }

  return current;
}

export function formatPeriod(
  startDate: IsoYearMonth,
  endDate?: PeriodEnd,
): string {
  const start = startDate.trim();
  if (endDate === undefined) return start;
  if (endDate === "ongoing") return `${start} — presente`;
  return `${start} — ${endDate.trim()}`;
}

function isLinktreeHost(hostname: string): boolean {
  const host = hostname.toLowerCase();
  return (
    host === "linktree.vukio.dev" ||
    host.endsWith(".linktree.vukio.dev") ||
    host === "linktr.ee" ||
    host.endsWith(".linktr.ee")
  );
}

function validateDirectHttpUrl(
  ownerLabel: string,
  linkLabel: string,
  rawUrl: string | undefined,
  errors: string[],
): void {
  if (rawUrl === undefined) return;

  const trimmed = rawUrl.trim();
  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    errors.push(
      `${ownerLabel} ${linkLabel} "${rawUrl}" must be a valid absolute URL.`,
    );
    return;
  }

  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
    errors.push(
      `${ownerLabel} ${linkLabel} "${rawUrl}" must use http or https.`,
    );
    return;
  }

  if (isLinktreeHost(parsed.hostname)) {
    errors.push(
      `${ownerLabel} ${linkLabel} "${rawUrl}" must point directly to the target resource, not linktree.vukio.dev (ADR 0001).`,
    );
  }
}

function validateAssetOrDirectUrl(
  ownerLabel: string,
  fieldLabel: string,
  rawUrl: string,
  errors: string[],
): void {
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    errors.push(`${ownerLabel} requires a non-empty ${fieldLabel}.`);
    return;
  }

  if (trimmed.startsWith("/")) {
    if (trimmed.startsWith("//") || /\s/.test(trimmed)) {
      errors.push(
        `${ownerLabel} ${fieldLabel} "${rawUrl}" must be a valid root-relative "/" path without whitespace.`,
      );
    }
    return;
  }

  validateDirectHttpUrl(ownerLabel, fieldLabel, trimmed, errors);
}

const CERTIFICATION_DOCUMENT_PREFIX = "/certifications/";

function validateCertificationDocumentSrc(
  ownerLabel: string,
  raw: string,
  errors: string[],
): void {
  const hasValidStructure =
    raw.startsWith(CERTIFICATION_DOCUMENT_PREFIX) &&
    raw.endsWith(".pdf") &&
    !/\s/.test(raw) &&
    !raw.includes("//") &&
    raw
      .slice(CERTIFICATION_DOCUMENT_PREFIX.length)
      .split("/")
      .every(
        (segment) =>
          segment.length > 0 &&
          segment !== "." &&
          segment !== ".." &&
          segment !== ".pdf",
      );

  if (!hasValidStructure) {
    errors.push(
      `${ownerLabel} documentSrc "${raw}" must be a clean root-relative "/certifications/*.pdf" path without whitespace or traversal segments.`,
    );
  }
}

export function createPortfolio(input: Portfolio): PortfolioValidationResult {
  const errors: string[] = [];

  for (const field of [
    "fullName",
    "alias",
    "domain",
    "headline",
    "bio",
    "location",
    "portraitAlt",
  ] as const) {
    if (!input.vukio[field].trim()) {
      errors.push(`Vukio identity requires a non-empty ${field}.`);
    }
  }
  validateAssetOrDirectUrl("Vukio", "cvUrl", input.vukio.cvUrl, errors);
  validateAssetOrDirectUrl(
    "Vukio",
    "portraitSrc",
    input.vukio.portraitSrc,
    errors,
  );

  const technologyIds = new Set<TechnologyId>();
  for (const tech of input.technologies) {
    if (!tech.id.trim() || !tech.name.trim()) {
      errors.push("Every Technology requires a non-empty id and name.");
      continue;
    }
    if (technologyIds.has(tech.id)) {
      errors.push(`Duplicate Technology id "${tech.id}".`);
    }
    technologyIds.add(tech.id);
  }

  const milestoneIds = new Set<MilestoneId>();
  let previousMilestonePeriod: ParsedPeriod | null = null;
  for (const milestone of input.trajectory.milestones) {
    if (!milestone.id.trim() || !milestone.title.trim()) {
      errors.push("Every Milestone requires a non-empty id and title.");
      continue;
    }
    if (!milestone.organization.trim()) {
      errors.push(
        `Milestone "${milestone.id}" requires a non-empty organization.`,
      );
    }
    if (!milestone.summary.trim()) {
      errors.push(`Milestone "${milestone.id}" requires a non-empty summary.`);
    }
    if (!MILESTONE_CATEGORIES.includes(milestone.category)) {
      errors.push(
        `Milestone "${milestone.id}" has invalid category "${milestone.category}".`,
      );
    }
    if (typeof milestone.featured !== "boolean") {
      errors.push(
        `Milestone "${milestone.id}" requires a boolean featured flag.`,
      );
    }
    previousMilestonePeriod = validatePeriodAndOrder(
      "Trajectory Milestones",
      "Milestone",
      milestone.id,
      milestone.startDate,
      milestone.endDate,
      previousMilestonePeriod,
      errors,
    );
    if (milestoneIds.has(milestone.id)) {
      errors.push(`Duplicate Milestone id "${milestone.id}".`);
    }
    milestoneIds.add(milestone.id);
  }

  const activityIds = new Set<ActivityId>();
  let previousActivityPeriod: ParsedPeriod | null = null;
  for (const activity of input.activities) {
    if (!activity.id.trim() || !activity.title.trim()) {
      errors.push("Every Activity requires a non-empty id and title.");
    }
    if (!activity.role.trim()) {
      errors.push(`Activity "${activity.id}" requires a non-empty role.`);
    }
    if (!activity.organization.trim()) {
      errors.push(
        `Activity "${activity.id}" requires a non-empty organization.`,
      );
    }
    if (!activity.summary.trim()) {
      errors.push(`Activity "${activity.id}" requires a non-empty summary.`);
    }
    if (typeof activity.featured !== "boolean") {
      errors.push(
        `Activity "${activity.id}" requires a boolean featured flag.`,
      );
    }
    if (activity.id.trim()) {
      if (activityIds.has(activity.id)) {
        errors.push(`Duplicate Activity id "${activity.id}".`);
      }
      activityIds.add(activity.id);
      previousActivityPeriod = validatePeriodAndOrder(
        "Portfolio Activities",
        "Activity",
        activity.id,
        activity.startDate,
        activity.endDate,
        previousActivityPeriod,
        errors,
      );
    }

    if (activity.imageSrc !== undefined) {
      validateAssetOrDirectUrl(
        `Activity "${activity.id}"`,
        "imageSrc",
        activity.imageSrc,
        errors,
      );
      if (activity.imageAlt === undefined || !activity.imageAlt.trim()) {
        errors.push(
          `Activity "${activity.id}" requires a non-empty imageAlt when imageSrc is provided.`,
        );
      }
    } else if (activity.imageAlt !== undefined) {
      errors.push(
        `Activity "${activity.id}" cannot define imageAlt without imageSrc.`,
      );
    }

    validateDirectHttpUrl(
      `Activity "${activity.id}"`,
      "url",
      activity.url,
      errors,
    );

    if (
      activity.milestoneId !== undefined &&
      !milestoneIds.has(activity.milestoneId)
    ) {
      errors.push(
        `Activity "${activity.id}" references unknown Milestone "${activity.milestoneId}".`,
      );
    }

    for (const techId of activity.technologyIds ?? []) {
      if (!technologyIds.has(techId)) {
        errors.push(
          `Activity "${activity.id}" references unknown Technology "${techId}".`,
        );
      }
    }
  }

  const projectIds = new Set<ProjectId>();
  let previousProjectPeriod: ParsedPeriod | null = null;
  for (const project of input.projects) {
    if (!project.id.trim() || !project.title.trim()) {
      errors.push("Every Project requires a non-empty id and title.");
    }
    if (!project.summary.trim()) {
      errors.push(`Project "${project.id}" requires a non-empty summary.`);
    }
    if (!PROJECT_STATUSES.includes(project.status)) {
      errors.push(
        `Project "${project.id}" has invalid status "${project.status}".`,
      );
    }
    if (typeof project.featured !== "boolean") {
      errors.push(`Project "${project.id}" requires a boolean featured flag.`);
    }
    if (
      project.diagram !== undefined &&
      (!project.diagram.alt.trim() || !project.diagram.caption.trim())
    ) {
      errors.push(
        `Project "${project.id}" diagram requires non-empty alt and caption.`,
      );
    }
    if (project.id.trim()) {
      if (projectIds.has(project.id)) {
        errors.push(`Duplicate Project id "${project.id}".`);
      }
      projectIds.add(project.id);
      previousProjectPeriod = validatePeriodAndOrder(
        "Portfolio Projects",
        "Project",
        project.id,
        project.startDate,
        project.endDate,
        previousProjectPeriod,
        errors,
      );
    }

    if (project.technologyIds.length === 0) {
      errors.push(
        `Project "${project.id}" must reference at least one Technology.`,
      );
    }
    for (const techId of project.technologyIds) {
      if (!technologyIds.has(techId)) {
        errors.push(
          `Project "${project.id}" references unknown Technology "${techId}".`,
        );
      }
    }

    if (
      project.milestoneId !== undefined &&
      !milestoneIds.has(project.milestoneId)
    ) {
      errors.push(
        `Project "${project.id}" references unknown Milestone "${project.milestoneId}".`,
      );
    }

    validateDirectHttpUrl(
      `Project "${project.id}"`,
      "repositoryUrl",
      project.links.repositoryUrl,
      errors,
    );
    validateDirectHttpUrl(
      `Project "${project.id}"`,
      "documentationUrl",
      project.links.documentationUrl,
      errors,
    );
    validateDirectHttpUrl(
      `Project "${project.id}"`,
      "deploymentUrl",
      project.links.deploymentUrl,
      errors,
    );
  }

  const certificationIds = new Set<CertificationId>();
  let previousCertification: {
    readonly id: CertificationId;
    readonly issuedBound: number;
  } | null = null;
  for (const cert of input.certifications) {
    if (!cert.id.trim() || !cert.title.trim()) {
      errors.push("Every Certification requires a non-empty id and title.");
    }
    if (!cert.issuer.trim()) {
      errors.push(`Certification "${cert.id}" requires a non-empty issuer.`);
    }
    if (!cert.summary.trim()) {
      errors.push(`Certification "${cert.id}" requires a non-empty summary.`);
    }
    if (!CERTIFICATION_CATEGORIES.includes(cert.category)) {
      errors.push(
        `Certification "${cert.id}" has invalid category "${cert.category}".`,
      );
    }
    if (typeof cert.featured !== "boolean") {
      errors.push(
        `Certification "${cert.id}" requires a boolean featured flag.`,
      );
    }
    if (cert.id.trim()) {
      if (certificationIds.has(cert.id)) {
        errors.push(`Duplicate Certification id "${cert.id}".`);
      }
      certificationIds.add(cert.id);
    }

    const issuedBound = parseDateBound(cert.issuedDate, "start");
    if (issuedBound === null) {
      errors.push(
        `Certification "${cert.id}" requires a valid issuedDate (YYYY, MM-YYYY, or DD-MM-YYYY).`,
      );
    } else if (
      previousCertification !== null &&
      issuedBound > previousCertification.issuedBound
    ) {
      errors.push(
        `Portfolio Certifications must be ordered in reverse-chronological order by issuedDate descending: "${cert.id}" cannot follow "${previousCertification.id}".`,
      );
    } else {
      previousCertification = { id: cert.id, issuedBound };
    }

    if (cert.documentSrc !== undefined) {
      validateCertificationDocumentSrc(
        `Certification "${cert.id}"`,
        cert.documentSrc,
        errors,
      );
    }

    validateDirectHttpUrl(
      `Certification "${cert.id}"`,
      "credentialUrl",
      cert.credentialUrl,
      errors,
    );

    if (
      cert.milestoneId !== undefined &&
      !milestoneIds.has(cert.milestoneId)
    ) {
      errors.push(
        `Certification "${cert.id}" references unknown Milestone "${cert.milestoneId}".`,
      );
    }

    if (cert.technologyIds !== undefined) {
      const seenCertTechIds = new Set<TechnologyId>();
      for (const techId of cert.technologyIds) {
        if (!techId.trim() || techId !== techId.trim()) {
          errors.push(
            `Certification "${cert.id}" contains an empty or untrimmed Technology id "${techId}".`,
          );
          continue;
        }
        if (seenCertTechIds.has(techId)) {
          errors.push(
            `Certification "${cert.id}" contains duplicate Technology id "${techId}".`,
          );
          continue;
        }
        seenCertTechIds.add(techId);
        if (!technologyIds.has(techId)) {
          errors.push(
            `Certification "${cert.id}" references unknown Technology "${techId}".`,
          );
        }
      }
    }
  }

  if (errors.length > 0) {
    return { ok: false, errors: Object.freeze(errors) };
  }

  return {
    ok: true,
    portfolio: deepFreeze(structuredClone(input)),
  };
}

const PROFILE_CSV_COLUMNS = [
  "fullName",
  "alias",
  "domain",
  "headline",
  "bio",
  "location",
  "cvUrl",
  "portraitSrc",
  "portraitAlt",
] as const;

const TECHNOLOGIES_CSV_COLUMNS = ["id", "name"] as const;

const PROJECTS_CSV_COLUMNS = [
  "id",
  "title",
  "summary",
  "status",
  "startDate",
  "endDate",
  "technologyIds",
  "milestoneId",
  "repositoryUrl",
  "documentationUrl",
  "deploymentUrl",
  "featured",
] as const;

const ACTIVITIES_CSV_COLUMNS = [
  "id",
  "title",
  "role",
  "organization",
  "startDate",
  "endDate",
  "summary",
  "imageSrc",
  "imageAlt",
  "url",
  "milestoneId",
  "technologyIds",
  "featured",
] as const;

const MILESTONES_CSV_COLUMNS = [
  "id",
  "title",
  "organization",
  "category",
  "startDate",
  "endDate",
  "summary",
  "featured",
] as const;

const CERTIFICATIONS_CSV_COLUMNS = [
  "id",
  "title",
  "issuer",
  "category",
  "issuedDate",
  "summary",
  "documentSrc",
  "credentialUrl",
  "milestoneId",
  "technologyIds",
  "featured",
] as const;

interface RawCsvRow {
  readonly cells: readonly string[];
  readonly hadQuotes: boolean;
}

function parseCsvRecords(
  source: string,
  tableName: string,
  errors: string[],
): string[][] | null {
  const text = source.startsWith("\uFEFF") ? source.slice(1) : source;
  if (text.trim().length === 0) {
    errors.push(`${tableName} CSV is empty (missing header row).`);
    return null;
  }

  const rows: RawCsvRow[] = [];
  let currentCells: string[] = [];
  let field = "";
  let atFieldStart = true;
  let inQuotes = false;
  let justClosedQuote = false;
  let rowHadQuotes = false;

  const flushCell = () => {
    currentCells.push(field);
    field = "";
    atFieldStart = true;
    justClosedQuote = false;
  };

  const flushRow = () => {
    flushCell();
    rows.push({ cells: currentCells, hadQuotes: rowHadQuotes });
    currentCells = [];
    rowHadQuotes = false;
  };

  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i]!;

    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i += 1;
        } else {
          inQuotes = false;
          justClosedQuote = true;
        }
      } else {
        field += ch;
      }
      continue;
    }

    if (justClosedQuote) {
      if (ch === ",") {
        flushCell();
        continue;
      }
      if (ch === "\r" || ch === "\n") {
        if (ch === "\r" && text[i + 1] === "\n") {
          i += 1;
        }
        flushRow();
        continue;
      }
      errors.push(
        `${tableName} CSV has unexpected characters after closing quote.`,
      );
      return null;
    }

    if (atFieldStart && ch === '"') {
      inQuotes = true;
      atFieldStart = false;
      rowHadQuotes = true;
      continue;
    }

    if (ch === '"') {
      errors.push(
        `${tableName} CSV has an unexpected quote inside an unquoted field.`,
      );
      return null;
    }

    if (ch === ",") {
      flushCell();
      continue;
    }

    if (ch === "\r" || ch === "\n") {
      if (ch === "\r" && text[i + 1] === "\n") {
        i += 1;
      }
      flushRow();
      continue;
    }

    field += ch;
    atFieldStart = false;
  }

  if (inQuotes) {
    errors.push(`${tableName} CSV has an unclosed quoted field.`);
    return null;
  }

  if (currentCells.length > 0 || !atFieldStart || justClosedQuote) {
    flushRow();
  }

  while (
    rows.length > 0 &&
    !rows[rows.length - 1]!.hadQuotes &&
    rows[rows.length - 1]!.cells.length === 1 &&
    rows[rows.length - 1]!.cells[0]!.trim() === ""
  ) {
    rows.pop();
  }

  return rows.map((row) => [...row.cells]);
}

function parseCsvTable<TColumn extends string>(
  source: string,
  tableName: string,
  expectedColumns: readonly TColumn[],
  errors: string[],
  requireExactOrder = false,
): Record<TColumn, string>[] | null {
  const records = parseCsvRecords(source, tableName, errors);
  if (records === null || records.length === 0) {
    return null;
  }

  const header = records[0]!.map((col) => col.trim());
  const expectedSet = new Set<string>(expectedColumns);
  const indexByColumn = new Map<TColumn, number>();

  if (header.length !== expectedColumns.length) {
    errors.push(
      `${tableName} CSV header must contain columns: ${expectedColumns.join(", ")}.`,
    );
    return null;
  }

  for (let colIdx = 0; colIdx < header.length; colIdx += 1) {
    const colName = header[colIdx]!;
    if (!expectedSet.has(colName) || indexByColumn.has(colName as TColumn)) {
      errors.push(
        `${tableName} CSV header must contain exact unique columns: ${expectedColumns.join(", ")}.`,
      );
      return null;
    }
    if (requireExactOrder && colName !== expectedColumns[colIdx]) {
      errors.push(
        `${tableName} CSV header must match exact column order: ${expectedColumns.join(", ")}.`,
      );
      return null;
    }
    indexByColumn.set(colName as TColumn, colIdx);
  }

  const mappedRows: Record<TColumn, string>[] = [];
  for (let rowIdx = 1; rowIdx < records.length; rowIdx += 1) {
    const record = records[rowIdx]!;
    if (record.length !== header.length) {
      errors.push(
        `${tableName} CSV row ${rowIdx + 1} has ${record.length} columns, expected ${header.length}.`,
      );
      continue;
    }

    const mapped = {} as Record<TColumn, string>;
    for (const col of expectedColumns) {
      mapped[col] = record[indexByColumn.get(col)!]!;
    }
    mappedRows.push(mapped);
  }

  return mappedRows;
}

function optionalCsvField(value: string): string | undefined {
  return value === "" ? undefined : value;
}

function parseFeaturedFlag(
  raw: string,
  entityLabel: string,
  id: string,
  errors: string[],
): boolean {
  const normalized = raw.trim();
  if (normalized === "true") return true;
  if (normalized === "false") return false;
  errors.push(
    `${entityLabel} "${id}" requires featured to be strictly "true" or "false" (received "${raw}").`,
  );
  return false;
}

function parsePipeIds(
  raw: string,
  entityLabel: string,
  id: string,
  errors: string[],
): string[] {
  if (raw.trim() === "") return [];
  const parts = raw.split("|").map((part) => part.trim());
  if (parts.some((part) => part === "")) {
    errors.push(
      `${entityLabel} "${id}" has an empty segment in technologyIds "${raw}".`,
    );
    return [];
  }
  return parts;
}

function sortReverseChronologically<
  T extends {
    readonly id: string;
    readonly startDate: IsoYearMonth;
    readonly endDate?: PeriodEnd;
  },
>(items: readonly T[]): T[] {
  const decorated = items.map((item, rowIndex) => {
    const parsed = parsePeriodBounds(item.id, item.startDate, item.endDate);
    return {
      item,
      rowIndex,
      period: parsed.ok ? parsed.period : null,
    };
  });

  decorated.sort((a, b) => {
    if (a.period !== null && b.period !== null) {
      const cmp = compareReverseChronology(a.period, b.period);
      if (cmp !== 0) return cmp;
    } else if (a.period !== null && b.period === null) {
      return -1;
    } else if (a.period === null && b.period !== null) {
      return 1;
    }
    return a.rowIndex - b.rowIndex;
  });

  return decorated.map((entry) => entry.item);
}

function sortCertificationsReverseChronologically(
  items: readonly Certification[],
): Certification[] {
  const decorated = items.map((item, rowIndex) => ({
    item,
    rowIndex,
    issuedBound: parseDateBound(item.issuedDate, "start"),
  }));

  decorated.sort((a, b) => {
    if (a.issuedBound !== null && b.issuedBound !== null) {
      const diff = b.issuedBound - a.issuedBound;
      if (diff !== 0) return diff;
    } else if (a.issuedBound !== null && b.issuedBound === null) {
      return -1;
    } else if (a.issuedBound === null && b.issuedBound !== null) {
      return 1;
    }
    return a.rowIndex - b.rowIndex;
  });

  return decorated.map((entry) => entry.item);
}

export function createPortfolioFromCsv(
  input: LegacyPortfolioCsvInput,
): PortfolioValidationResult {
  const csvErrors: string[] = [];

  const profileRows = parseCsvTable(
    input.profile,
    "profile",
    PROFILE_CSV_COLUMNS,
    csvErrors,
  );
  const technologyRows = parseCsvTable(
    input.technologies,
    "technologies",
    TECHNOLOGIES_CSV_COLUMNS,
    csvErrors,
  );
  const projectRows = parseCsvTable(
    input.projects,
    "projects",
    PROJECTS_CSV_COLUMNS,
    csvErrors,
  );
  const activityRows = parseCsvTable(
    input.activities,
    "activities",
    ACTIVITIES_CSV_COLUMNS,
    csvErrors,
  );
  const milestoneRows = parseCsvTable(
    input.milestones,
    "milestones",
    MILESTONES_CSV_COLUMNS,
    csvErrors,
  );
  const certificationRows = parseCsvTable(
    input.certifications,
    "certifications",
    CERTIFICATIONS_CSV_COLUMNS,
    csvErrors,
    true,
  );

  if (profileRows !== null && profileRows.length !== 1) {
    csvErrors.push(
      `profile CSV must contain exactly 1 data row (received ${profileRows.length}).`,
    );
  }

  if (
    profileRows === null ||
    profileRows.length !== 1 ||
    technologyRows === null ||
    projectRows === null ||
    activityRows === null ||
    milestoneRows === null ||
    certificationRows === null
  ) {
    return { ok: false, errors: Object.freeze(csvErrors) };
  }

  const profile = profileRows[0]!;
  const technologies: Technology[] = technologyRows.map((row) => ({
    id: row.id.trim(),
    name: row.name.trim(),
  }));

  const milestones: Milestone[] = milestoneRows.map((row) => ({
    id: row.id.trim(),
    title: row.title,
    organization: row.organization,
    category: row.category.trim() as MilestoneCategory,
    startDate: row.startDate.trim(),
    endDate: optionalCsvField(row.endDate.trim()),
    summary: row.summary,
    featured: parseFeaturedFlag(
      row.featured,
      "Milestone",
      row.id.trim(),
      csvErrors,
    ),
  }));

  const activities: Activity[] = activityRows.map((row) => ({
    id: row.id.trim(),
    title: row.title,
    role: row.role,
    organization: row.organization,
    startDate: row.startDate.trim(),
    endDate: optionalCsvField(row.endDate.trim()),
    summary: row.summary,
    imageSrc: optionalCsvField(row.imageSrc),
    imageAlt: optionalCsvField(row.imageAlt),
    url: optionalCsvField(row.url),
    milestoneId: optionalCsvField(row.milestoneId.trim()),
    technologyIds: parsePipeIds(
      row.technologyIds,
      "Activity",
      row.id.trim(),
      csvErrors,
    ),
    featured: parseFeaturedFlag(
      row.featured,
      "Activity",
      row.id.trim(),
      csvErrors,
    ),
  }));

  const projects: Project[] = projectRows.map((row) => ({
    id: row.id.trim(),
    title: row.title,
    summary: row.summary,
    status: row.status.trim() as ProjectStatus,
    startDate: row.startDate.trim(),
    endDate: optionalCsvField(row.endDate.trim()),
    technologyIds: parsePipeIds(
      row.technologyIds,
      "Project",
      row.id.trim(),
      csvErrors,
    ),
    milestoneId: optionalCsvField(row.milestoneId.trim()),
    links: {
      repositoryUrl: optionalCsvField(row.repositoryUrl),
      documentationUrl: optionalCsvField(row.documentationUrl),
      deploymentUrl: optionalCsvField(row.deploymentUrl),
    },
    featured: parseFeaturedFlag(
      row.featured,
      "Project",
      row.id.trim(),
      csvErrors,
    ),
  }));

  const certifications: Certification[] = certificationRows.map((row) => ({
    id: row.id.trim(),
    title: row.title,
    issuer: row.issuer,
    category: row.category.trim() as CertificationCategory,
    issuedDate: row.issuedDate.trim(),
    summary: row.summary,
    documentSrc: optionalCsvField(row.documentSrc),
    credentialUrl: optionalCsvField(row.credentialUrl),
    milestoneId: optionalCsvField(row.milestoneId.trim()),
    technologyIds: parsePipeIds(
      row.technologyIds,
      "Certification",
      row.id.trim(),
      csvErrors,
    ),
    featured: parseFeaturedFlag(
      row.featured,
      "Certification",
      row.id.trim(),
      csvErrors,
    ),
  }));

  const domainResult = createPortfolio({
    vukio: {
      fullName: profile.fullName,
      alias: profile.alias,
      domain: profile.domain,
      headline: profile.headline,
      bio: profile.bio,
      location: profile.location,
      cvUrl: profile.cvUrl,
      portraitSrc: profile.portraitSrc,
      portraitAlt: profile.portraitAlt,
    },
    technologies,
    trajectory: { milestones: sortReverseChronologically(milestones) },
    activities: sortReverseChronologically(activities),
    projects: sortReverseChronologically(projects),
    certifications: sortCertificationsReverseChronologically(certifications),
  });

  if (csvErrors.length > 0) {
    const mergedErrors = domainResult.ok
      ? csvErrors
      : [...csvErrors, ...domainResult.errors];
    return { ok: false, errors: Object.freeze(mergedErrors) };
  }

  return domainResult;
}

const STRUCTURAL_PROFILE_CSV_COLUMNS = [
  "fullName",
  "alias",
  "domain",
  "cvUrl",
  "portraitSrc",
] as const;

const STRUCTURAL_PROJECTS_CSV_COLUMNS = [
  "id",
  "status",
  "startDate",
  "endDate",
  "technologyIds",
  "milestoneId",
  "repositoryUrl",
  "documentationUrl",
  "deploymentUrl",
  "featured",
] as const;

const STRUCTURAL_ACTIVITIES_CSV_COLUMNS = [
  "id",
  "startDate",
  "endDate",
  "imageSrc",
  "url",
  "milestoneId",
  "technologyIds",
  "featured",
] as const;

const STRUCTURAL_MILESTONES_CSV_COLUMNS = [
  "id",
  "category",
  "startDate",
  "endDate",
  "featured",
] as const;

const STRUCTURAL_CERTIFICATIONS_CSV_COLUMNS = [
  "id",
  "category",
  "issuedDate",
  "documentSrc",
  "credentialUrl",
  "milestoneId",
  "technologyIds",
  "featured",
] as const;

const LOCALE_PROFILE_CSV_COLUMNS = [
  "headline",
  "bio",
  "location",
  "portraitAlt",
] as const;

const LOCALE_PROJECTS_CSV_COLUMNS = ["id", "title", "summary"] as const;

const LOCALE_ACTIVITIES_CSV_COLUMNS = [
  "id",
  "title",
  "role",
  "organization",
  "summary",
  "imageAlt",
] as const;

const LOCALE_MILESTONES_CSV_COLUMNS = [
  "id",
  "title",
  "organization",
  "summary",
] as const;

const LOCALE_CERTIFICATIONS_CSV_COLUMNS = [
  "id",
  "title",
  "issuer",
  "summary",
] as const;

function indexKeyedRows<TRow extends { readonly id: string }>(
  rows: readonly TRow[],
  tableName: string,
  errors: string[],
): Map<string, TRow> {
  const byId = new Map<string, TRow>();
  for (let idx = 0; idx < rows.length; idx += 1) {
    const row = rows[idx]!;
    const id = row.id.trim();
    if (!id) {
      errors.push(`${tableName} CSV row ${idx + 2} requires a non-empty id.`);
      continue;
    }
    if (byId.has(id)) {
      errors.push(`${tableName} CSV contains duplicate id "${id}".`);
      continue;
    }
    byId.set(id, row);
  }
  return byId;
}

function checkTableParity<TRow extends { readonly id: string }>(
  structuralById: ReadonlyMap<string, unknown>,
  localeRows: readonly TRow[],
  locale: Locale,
  tableName: string,
  errors: string[],
): { readonly byId: Map<string, TRow>; readonly complete: boolean } {
  const qualifiedName = `${locale}/${tableName}`;
  const localeById = indexKeyedRows(localeRows, qualifiedName, errors);
  let complete = true;

  for (const id of structuralById.keys()) {
    if (!localeById.has(id)) {
      errors.push(
        `${qualifiedName} CSV is missing translation for id "${id}".`,
      );
      complete = false;
    }
  }

  for (const id of localeById.keys()) {
    if (!structuralById.has(id)) {
      errors.push(
        `${qualifiedName} CSV contains orphan id "${id}" not present in structural ${tableName} CSV.`,
      );
    }
  }

  return { byId: localeById, complete };
}

function requireLocalizedText(
  tableName: string,
  rowLabel: string,
  field: string,
  value: string,
  errors: string[],
): void {
  if (!value.trim()) {
    errors.push(`${tableName} CSV ${rowLabel} requires a non-empty ${field}.`);
  }
}

export function createPortfoliosFromCsv(
  input: PortfolioCsvInput,
): LocalizedPortfoliosValidationResult {
  const csvErrors: string[] = [];

  const structuralProfileRows = parseCsvTable(
    input.structural.profile,
    "profile",
    STRUCTURAL_PROFILE_CSV_COLUMNS,
    csvErrors,
  );
  const technologyRows = parseCsvTable(
    input.structural.technologies,
    "technologies",
    TECHNOLOGIES_CSV_COLUMNS,
    csvErrors,
  );
  const structuralProjectRows = parseCsvTable(
    input.structural.projects,
    "projects",
    STRUCTURAL_PROJECTS_CSV_COLUMNS,
    csvErrors,
  );
  const structuralActivityRows = parseCsvTable(
    input.structural.activities,
    "activities",
    STRUCTURAL_ACTIVITIES_CSV_COLUMNS,
    csvErrors,
  );
  const structuralMilestoneRows = parseCsvTable(
    input.structural.milestones,
    "milestones",
    STRUCTURAL_MILESTONES_CSV_COLUMNS,
    csvErrors,
  );
  const structuralCertificationRows = parseCsvTable(
    input.structural.certifications,
    "certifications",
    STRUCTURAL_CERTIFICATIONS_CSV_COLUMNS,
    csvErrors,
    true,
  );

  if (structuralProfileRows !== null && structuralProfileRows.length !== 1) {
    csvErrors.push(
      `profile CSV must contain exactly 1 data row (received ${structuralProfileRows.length}).`,
    );
  }

  interface ParsedLocaleTables {
    readonly profile:
      | Record<(typeof LOCALE_PROFILE_CSV_COLUMNS)[number], string>[]
      | null;
    readonly projects:
      | Record<(typeof LOCALE_PROJECTS_CSV_COLUMNS)[number], string>[]
      | null;
    readonly activities:
      | Record<(typeof LOCALE_ACTIVITIES_CSV_COLUMNS)[number], string>[]
      | null;
    readonly milestones:
      | Record<(typeof LOCALE_MILESTONES_CSV_COLUMNS)[number], string>[]
      | null;
    readonly certifications:
      | Record<(typeof LOCALE_CERTIFICATIONS_CSV_COLUMNS)[number], string>[]
      | null;
  }

  const parsedByLocale = new Map<Locale, ParsedLocaleTables>();

  for (const locale of SUPPORTED_LOCALES) {
    const localeInput = input.locales?.[locale];
    if (!localeInput) {
      csvErrors.push(`Missing CSV tables for locale "${locale}".`);
      continue;
    }

    const profile = parseCsvTable(
      localeInput.profile,
      `${locale}/profile`,
      LOCALE_PROFILE_CSV_COLUMNS,
      csvErrors,
    );
    const projects = parseCsvTable(
      localeInput.projects,
      `${locale}/projects`,
      LOCALE_PROJECTS_CSV_COLUMNS,
      csvErrors,
    );
    const activities = parseCsvTable(
      localeInput.activities,
      `${locale}/activities`,
      LOCALE_ACTIVITIES_CSV_COLUMNS,
      csvErrors,
    );
    const milestones = parseCsvTable(
      localeInput.milestones,
      `${locale}/milestones`,
      LOCALE_MILESTONES_CSV_COLUMNS,
      csvErrors,
    );
    const certifications = parseCsvTable(
      localeInput.certifications,
      `${locale}/certifications`,
      LOCALE_CERTIFICATIONS_CSV_COLUMNS,
      csvErrors,
      true,
    );

    if (profile !== null && profile.length !== 1) {
      csvErrors.push(
        `${locale}/profile CSV must contain exactly 1 data row (received ${profile.length}).`,
      );
    }

    parsedByLocale.set(locale, {
      profile,
      projects,
      activities,
      milestones,
      certifications,
    });
  }

  const structuralProjectsById =
    structuralProjectRows !== null
      ? indexKeyedRows(structuralProjectRows, "projects", csvErrors)
      : null;
  const structuralActivitiesById =
    structuralActivityRows !== null
      ? indexKeyedRows(structuralActivityRows, "activities", csvErrors)
      : null;
  const structuralMilestonesById =
    structuralMilestoneRows !== null
      ? indexKeyedRows(structuralMilestoneRows, "milestones", csvErrors)
      : null;
  const structuralCertificationsById =
    structuralCertificationRows !== null
      ? indexKeyedRows(structuralCertificationRows, "certifications", csvErrors)
      : null;

  interface IndexedLocaleTables {
    readonly profile: Record<
      (typeof LOCALE_PROFILE_CSV_COLUMNS)[number],
      string
    >;
    readonly projects: Map<
      string,
      Record<(typeof LOCALE_PROJECTS_CSV_COLUMNS)[number], string>
    >;
    readonly activities: Map<
      string,
      Record<(typeof LOCALE_ACTIVITIES_CSV_COLUMNS)[number], string>
    >;
    readonly milestones: Map<
      string,
      Record<(typeof LOCALE_MILESTONES_CSV_COLUMNS)[number], string>
    >;
    readonly certifications: Map<
      string,
      Record<(typeof LOCALE_CERTIFICATIONS_CSV_COLUMNS)[number], string>
    >;
  }

  const joinableLocales = new Map<Locale, IndexedLocaleTables>();

  for (const locale of SUPPORTED_LOCALES) {
    const parsed = parsedByLocale.get(locale);
    if (!parsed) continue;

    const projectsParity =
      structuralProjectsById !== null && parsed.projects !== null
        ? checkTableParity(
            structuralProjectsById,
            parsed.projects,
            locale,
            "projects",
            csvErrors,
          )
        : null;
    const activitiesParity =
      structuralActivitiesById !== null && parsed.activities !== null
        ? checkTableParity(
            structuralActivitiesById,
            parsed.activities,
            locale,
            "activities",
            csvErrors,
          )
        : null;
    const milestonesParity =
      structuralMilestonesById !== null && parsed.milestones !== null
        ? checkTableParity(
            structuralMilestonesById,
            parsed.milestones,
            locale,
            "milestones",
            csvErrors,
          )
        : null;
    const certificationsParity =
      structuralCertificationsById !== null && parsed.certifications !== null
        ? checkTableParity(
            structuralCertificationsById,
            parsed.certifications,
            locale,
            "certifications",
            csvErrors,
          )
        : null;

    if (
      parsed.profile !== null &&
      parsed.profile.length === 1 &&
      projectsParity !== null &&
      projectsParity.complete &&
      activitiesParity !== null &&
      activitiesParity.complete &&
      milestonesParity !== null &&
      milestonesParity.complete &&
      certificationsParity !== null &&
      certificationsParity.complete
    ) {
      joinableLocales.set(locale, {
        profile: parsed.profile[0]!,
        projects: projectsParity.byId,
        activities: activitiesParity.byId,
        milestones: milestonesParity.byId,
        certifications: certificationsParity.byId,
      });
    }
  }

  if (
    structuralProfileRows === null ||
    structuralProfileRows.length !== 1 ||
    technologyRows === null ||
    structuralProjectsById === null ||
    structuralActivitiesById === null ||
    structuralMilestonesById === null ||
    structuralCertificationsById === null
  ) {
    return { ok: false, errors: Object.freeze(csvErrors) };
  }

  const structuralProfile = structuralProfileRows[0]!;
  const technologies: Technology[] = technologyRows.map((row) => ({
    id: row.id.trim(),
    name: row.name.trim(),
  }));

  const parsedMilestones = Array.from(structuralMilestonesById.entries()).map(
    ([id, row]) => ({
      id,
      category: row.category.trim() as MilestoneCategory,
      startDate: row.startDate.trim(),
      endDate: optionalCsvField(row.endDate.trim()),
      featured: parseFeaturedFlag(row.featured, "Milestone", id, csvErrors),
    }),
  );

  const parsedActivities = Array.from(structuralActivitiesById.entries()).map(
    ([id, row]) => ({
      id,
      startDate: row.startDate.trim(),
      endDate: optionalCsvField(row.endDate.trim()),
      imageSrc: optionalCsvField(row.imageSrc),
      url: optionalCsvField(row.url),
      milestoneId: optionalCsvField(row.milestoneId.trim()),
      technologyIds: parsePipeIds(
        row.technologyIds,
        "Activity",
        id,
        csvErrors,
      ),
      featured: parseFeaturedFlag(row.featured, "Activity", id, csvErrors),
    }),
  );

  const parsedProjects = Array.from(structuralProjectsById.entries()).map(
    ([id, row]) => ({
      id,
      status: row.status.trim() as ProjectStatus,
      startDate: row.startDate.trim(),
      endDate: optionalCsvField(row.endDate.trim()),
      technologyIds: parsePipeIds(row.technologyIds, "Project", id, csvErrors),
      milestoneId: optionalCsvField(row.milestoneId.trim()),
      links: {
        repositoryUrl: optionalCsvField(row.repositoryUrl),
        documentationUrl: optionalCsvField(row.documentationUrl),
        deploymentUrl: optionalCsvField(row.deploymentUrl),
      },
      featured: parseFeaturedFlag(row.featured, "Project", id, csvErrors),
    }),
  );

  const parsedCertifications = Array.from(
    structuralCertificationsById.entries(),
  ).map(([id, row]) => ({
    id,
    category: row.category.trim() as CertificationCategory,
    issuedDate: row.issuedDate.trim(),
    documentSrc: optionalCsvField(row.documentSrc),
    credentialUrl: optionalCsvField(row.credentialUrl),
    milestoneId: optionalCsvField(row.milestoneId.trim()),
    technologyIds: parsePipeIds(
      row.technologyIds,
      "Certification",
      id,
      csvErrors,
    ),
    featured: parseFeaturedFlag(row.featured, "Certification", id, csvErrors),
  }));

  const domainErrors: string[] = [];
  const portfoliosByLocale = {} as Record<Locale, Portfolio>;

  for (const locale of SUPPORTED_LOCALES) {
    const localeTables = joinableLocales.get(locale);
    if (!localeTables) continue;

    for (const field of LOCALE_PROFILE_CSV_COLUMNS) {
      requireLocalizedText(
        `${locale}/profile`,
        "row 1",
        field,
        localeTables.profile[field],
        csvErrors,
      );
    }

    const milestones: Milestone[] = parsedMilestones.map((structural) => {
      const text = localeTables.milestones.get(structural.id)!;
      requireLocalizedText(
        `${locale}/milestones`,
        `row "${structural.id}"`,
        "title",
        text.title,
        csvErrors,
      );
      requireLocalizedText(
        `${locale}/milestones`,
        `row "${structural.id}"`,
        "organization",
        text.organization,
        csvErrors,
      );
      requireLocalizedText(
        `${locale}/milestones`,
        `row "${structural.id}"`,
        "summary",
        text.summary,
        csvErrors,
      );
      return {
        ...structural,
        title: text.title,
        organization: text.organization,
        summary: text.summary,
      };
    });

    const activities: Activity[] = parsedActivities.map((structural) => {
      const text = localeTables.activities.get(structural.id)!;
      requireLocalizedText(
        `${locale}/activities`,
        `row "${structural.id}"`,
        "title",
        text.title,
        csvErrors,
      );
      requireLocalizedText(
        `${locale}/activities`,
        `row "${structural.id}"`,
        "role",
        text.role,
        csvErrors,
      );
      requireLocalizedText(
        `${locale}/activities`,
        `row "${structural.id}"`,
        "organization",
        text.organization,
        csvErrors,
      );
      requireLocalizedText(
        `${locale}/activities`,
        `row "${structural.id}"`,
        "summary",
        text.summary,
        csvErrors,
      );

      const imageAlt = optionalCsvField(text.imageAlt);
      if (structural.imageSrc !== undefined && !text.imageAlt.trim()) {
        csvErrors.push(
          `${locale}/activities CSV row "${structural.id}" requires a non-empty imageAlt when activities CSV defines imageSrc.`,
        );
      } else if (structural.imageSrc === undefined && imageAlt !== undefined) {
        csvErrors.push(
          `${locale}/activities CSV row "${structural.id}" cannot define imageAlt when activities CSV omits imageSrc.`,
        );
      }

      return {
        ...structural,
        title: text.title,
        role: text.role,
        organization: text.organization,
        summary: text.summary,
        imageAlt,
      };
    });

    const projects: Project[] = parsedProjects.map((structural) => {
      const text = localeTables.projects.get(structural.id)!;
      requireLocalizedText(
        `${locale}/projects`,
        `row "${structural.id}"`,
        "title",
        text.title,
        csvErrors,
      );
      requireLocalizedText(
        `${locale}/projects`,
        `row "${structural.id}"`,
        "summary",
        text.summary,
        csvErrors,
      );
      return {
        ...structural,
        title: text.title,
        summary: text.summary,
      };
    });

    const certifications: Certification[] = parsedCertifications.map(
      (structural) => {
        const text = localeTables.certifications.get(structural.id)!;
        requireLocalizedText(
          `${locale}/certifications`,
          `row "${structural.id}"`,
          "title",
          text.title,
          csvErrors,
        );
        requireLocalizedText(
          `${locale}/certifications`,
          `row "${structural.id}"`,
          "issuer",
          text.issuer,
          csvErrors,
        );
        requireLocalizedText(
          `${locale}/certifications`,
          `row "${structural.id}"`,
          "summary",
          text.summary,
          csvErrors,
        );
        return {
          ...structural,
          title: text.title,
          issuer: text.issuer,
          summary: text.summary,
        };
      },
    );

    const domainResult = createPortfolio({
      vukio: {
        fullName: structuralProfile.fullName,
        alias: structuralProfile.alias,
        domain: structuralProfile.domain,
        headline: localeTables.profile.headline,
        bio: localeTables.profile.bio,
        location: localeTables.profile.location,
        cvUrl: structuralProfile.cvUrl,
        portraitSrc: structuralProfile.portraitSrc,
        portraitAlt: localeTables.profile.portraitAlt,
      },
      technologies,
      trajectory: { milestones: sortReverseChronologically(milestones) },
      activities: sortReverseChronologically(activities),
      projects: sortReverseChronologically(projects),
      certifications: sortCertificationsReverseChronologically(certifications),
    });

    if (!domainResult.ok) {
      domainErrors.push(
        ...domainResult.errors.map((err) => `[${locale}] ${err}`),
      );
      continue;
    }

    portfoliosByLocale[locale] = domainResult.portfolio;
  }

  if (csvErrors.length > 0 || domainErrors.length > 0) {
    return {
      ok: false,
      errors: Object.freeze([...csvErrors, ...domainErrors]),
    };
  }

  return {
    ok: true,
    portfolios: deepFreeze(portfoliosByLocale),
  };
}
