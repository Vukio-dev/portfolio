import fs from "node:fs";
import path from "node:path";
import { SUPPORTED_LOCALES, type Locale } from "@/domain/locale";
import {
  createPortfoliosFromCsv,
  type LocalizedPortfolios,
  type Portfolio,
  type PortfolioLocaleCsvInput,
} from "@/domain/portfolio";

const DATA_DIR = path.join(process.cwd(), "data");

function readCsvFile(...segments: string[]): string {
  return fs.readFileSync(path.join(DATA_DIR, ...segments), "utf8");
}

/**
 * Synchronous build-time loader for root structural CSV tables (`data/*.csv`) and
 * per-locale text CSV tables (`data/<locale>/*.csv`) validated together for 1:1 parity
 * (ADR 0004 refining ADR 0003). Uses synchronous I/O so Next.js `cacheComponents`
 * prerenders `/es` and `/en` into static HTML.
 */
export function loadPortfolios(): LocalizedPortfolios {
  const locales = Object.fromEntries(
    SUPPORTED_LOCALES.map((locale) => [
      locale,
      {
        profile: readCsvFile(locale, "profile.csv"),
        projects: readCsvFile(locale, "projects.csv"),
        activities: readCsvFile(locale, "activities.csv"),
        milestones: readCsvFile(locale, "milestones.csv"),
        certifications: readCsvFile(locale, "certifications.csv"),
      } satisfies PortfolioLocaleCsvInput,
    ]),
  ) as Record<Locale, PortfolioLocaleCsvInput>;

  const result = createPortfoliosFromCsv({
    structural: {
      profile: readCsvFile("profile.csv"),
      technologies: readCsvFile("technologies.csv"),
      projects: readCsvFile("projects.csv"),
      activities: readCsvFile("activities.csv"),
      milestones: readCsvFile("milestones.csv"),
      certifications: readCsvFile("certifications.csv"),
    },
    locales,
  });

  if (!result.ok) {
    throw new Error(
      `Invalid Portfolio CSV content in data/*.csv and data/<locale>/*.csv:\n${result.errors.join("\n")}`,
    );
  }

  return result.portfolios;
}

export function loadPortfolio(locale: Locale): Portfolio {
  return loadPortfolios()[locale];
}
