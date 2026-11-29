import { mkdir, writeFile } from "node:fs/promises";
import AxeBuilder from "@axe-core/playwright";
import { chromium } from "@playwright/test";

/** Independently replay previously inconclusive axe rules on actual Storybook states. */
const url = "http://127.0.0.1:6006";
const entries = [
  ["select-closed", "primitives-select--light", null],
  ["select-open", "primitives-select--light", "combobox"],
  ["tooltip-open", "primitives-tooltip--full-motion", "button"],
  ["visually-hidden", "primitives-visuallyhidden--default", null],
  ["today-production", null, null],
  ["study-production", null, null],
];
const browser = await chromium.launch({ headless: true });
const records = [];
try {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  for (const [name, storyId, activate] of entries) {
    const page = await context.newPage();
    const location = storyId
      ? `${url}/iframe.html?id=${storyId}&viewMode=story`
      : name === "study-production"
        ? "http://127.0.0.1:4173/study"
        : "http://127.0.0.1:4173/";
    await page.goto(location, { waitUntil: "networkidle" });
    if (activate === "combobox") {
      await page.getByRole("combobox").first().click();
    } else if (activate === "button") {
      await page.getByRole("button").first().hover();
      await page.waitForTimeout(450);
    }
    const report = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
      .analyze();
    records.push({
      name,
      location,
      passedRuleCount: report.passes.length,
      violationRuleCount: report.violations.length,
      violations: report.violations.map((rule) => ({
        id: rule.id,
        help: rule.help,
        nodes: rule.nodes.map((node) => node.target),
      })),
      incomplete: report.incomplete.map((rule) => ({
        id: rule.id,
        help: rule.help,
        impact: rule.impact,
        nodes: rule.nodes.map((node) => ({
          target: node.target,
          summary: node.failureSummary,
          any: node.any.map(({ message, data }) => ({ message, data })),
          all: node.all.map(({ message, data }) => ({ message, data })),
          none: node.none.map(({ message, data }) => ({ message, data })),
        })),
      })),
    });
    await page.close();
  }
  await mkdir("docs/qa/m0-ui-fidelity", { recursive: true });
  await writeFile(
    "docs/qa/m0-ui-fidelity/axe-incomplete-recheck.json",
    `${JSON.stringify(records, null, 2)}\n`,
  );
  console.log(JSON.stringify(records, null, 2));
} finally {
  await browser.close();
}
