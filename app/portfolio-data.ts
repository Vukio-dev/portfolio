import fs from "node:fs";
import path from "node:path";
import { createPortfolioFromCsv, type Portfolio } from "@/domain/portfolio";

const DATA_DIR = path.join(process.cwd(), "data");

function readCsvFile(filename: string): string {
  return fs.readFileSync(path.join(DATA_DIR, filename), "utf8");
}

/**
 * Synchronous build-time loader for the Git-tracked RFC 4180 CSV content tables (ADR 0003).
 * Uses predictable synchronous I/O so Next.js `cacheComponents` prerenders `/` into static HTML.
 */
export function loadPortfolio(): Portfolio {
  const result = createPortfolioFromCsv({
    profile: readCsvFile("profile.csv"),
    technologies: readCsvFile("technologies.csv"),
    projects: readCsvFile("projects.csv"),
    activities: readCsvFile("activities.csv"),
    milestones: readCsvFile("milestones.csv"),
    certifications: readCsvFile("certifications.csv"),
  });

  if (!result.ok) {
    throw new Error(
      `Invalid Portfolio CSV content in data/*.csv:\n${result.errors.join("\n")}`,
    );
  }

  return result.portfolio;
}
