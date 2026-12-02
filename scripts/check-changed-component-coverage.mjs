import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import process from "node:process";

const COVERED_COMPONENTS = new Set([
  "apps/web/components/organisms/CareerAgent/CareerAgent.tsx",
  "apps/web/components/organisms/Contact/Contact.tsx",
  "apps/web/components/organisms/Navbar/Navbar.tsx",
  "apps/web/components/organisms/VacancyMatcher/VacancyMatcher.tsx",
]);

const MINIMUM_COVERAGE = 80;

export const parseChangedLines = (diff) => {
  const changed = new Map();
  let file;

  for (const line of diff.split("\n")) {
    if (line.startsWith("+++ b/")) {
      file = line.slice(6);
      continue;
    }

    const hunk = line.match(/^@@ -\d+(?:,\d+)? \+(\d+)(?:,(\d+))? @@/);
    if (!file || !hunk || !COVERED_COMPONENTS.has(file)) continue;

    const start = Number(hunk[1]);
    const count = Number(hunk[2] ?? 1);
    const lines = changed.get(file) ?? new Set();
    for (let offset = 0; offset < count; offset += 1) lines.add(start + offset);
    changed.set(file, lines);
  }

  return changed;
};

export const parseLcov = (lcov) => {
  const coverage = new Map();
  let file;

  for (const line of lcov.split("\n")) {
    if (line.startsWith("SF:")) {
      const source = line.slice(3).replaceAll("\\", "/");
      const marker = source.indexOf("apps/web/");
      file = marker >= 0 ? source.slice(marker) : source;
      coverage.set(file, new Map());
      continue;
    }

    if (file && line.startsWith("DA:")) {
      const [lineNumber, hits] = line.slice(3).split(",").map(Number);
      coverage.get(file).set(lineNumber, hits);
    }
  }

  return coverage;
};

export const calculateChangedCoverage = (changed, coverage) => {
  let executable = 0;
  let covered = 0;

  for (const [file, changedLines] of changed) {
    const fileCoverage = coverage.get(file) ?? new Map();
    for (const line of changedLines) {
      if (!fileCoverage.has(line)) continue;
      executable += 1;
      if (fileCoverage.get(line) > 0) covered += 1;
    }
  }

  return {
    covered,
    executable,
    percentage: executable ? (covered / executable) * 100 : 100,
  };
};

const main = () => {
  const base = process.env.COVERAGE_BASE_SHA;
  if (!base) throw new Error("COVERAGE_BASE_SHA is required");

  const diff = execFileSync(
    "git",
    ["diff", "--unified=0", `${base}...HEAD`, "--", ...COVERED_COMPONENTS],
    { encoding: "utf8" },
  );
  const changed = parseChangedLines(diff);
  const coverage = parseLcov(
    readFileSync("apps/web/coverage/lcov.info", "utf8"),
  );
  const result = calculateChangedCoverage(changed, coverage);

  console.log(
    `Changed component line coverage: ${result.percentage.toFixed(1)}% (${result.covered}/${result.executable})`,
  );
  if (result.percentage < MINIMUM_COVERAGE) {
    throw new Error(
      `Changed behavior-heavy component coverage must be at least ${MINIMUM_COVERAGE}%`,
    );
  }
};

if (process.argv[1]?.endsWith("check-changed-component-coverage.mjs")) main();
