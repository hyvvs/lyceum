import { mkdir, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { chromium } from "@playwright/test";

// Evidence from actual apps/web/dist served by Vite preview, never Storybook.
const origin = "http://127.0.0.1:4173";
const folder = resolve("docs/qa/m0-ui-fidelity/screens");
await mkdir(folder, { recursive: true });
const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({
  viewport: { width: 1440, height: 900 },
  deviceScaleFactor: 1,
  colorScheme: "dark",
});
const page = await context.newPage();
const errors = [];
const externalRequests = [];
page.on("pageerror", (error) => errors.push(error.message));
page.on("request", (request) => {
  if (!request.url().startsWith(`${origin}/`)) externalRequests.push(request.url());
});
const evidence = [];
async function capture(name, route, expected, status) {
  await page.locator(expected).waitFor({ state: "visible" });
  await page.screenshot({ path: resolve(folder, `${name}-1440x900.png`), animations: "disabled" });
  const paneBoxes = {};
  for (const pane of ["study-path", "study-lesson", "study-note"]) {
    if (await page.locator(`.${pane}`).count()) {
      const box = await page.locator(`.${pane}`).boundingBox();
      if (box) paneBoxes[pane] = box;
    }
  }
  const record = {
    name,
    route,
    status,
    kind: "fresh-built apps/web production preview",
    title: await page.title(),
    viewport: { width: 1440, height: 900 },
    expectedVisible: await page.locator(expected).isVisible(),
    scrollWidth: await page.evaluate(() => document.documentElement.scrollWidth),
    paneBoxes,
    errorCount: errors.length,
    externalRequests: [...externalRequests],
  };
  evidence.push(record);
  if (record.errorCount || externalRequests.length || record.scrollWidth > 1440)
    throw new Error(`Capture failed runtime integrity for ${name}: ${JSON.stringify(record)}`);
}
try {
  let response = await page.goto(`${origin}/study`, { waitUntil: "networkidle" });
  if (response?.status() !== 200) throw new Error(`Study status: ${response?.status()}`);
  await capture(
    "study-session-default-production",
    "/study",
    ".study-transcript .lyceum-chat-bubble--tutor",
    response.status(),
  );

  await page.getByRole("textbox", { name: "Your reasoning" }).fill("4(3x² + 1)³ times 6x");
  await page.getByRole("button", { name: "Check reasoning" }).click();
  await page.getByText("1 of 3 guided checks matched").waitFor();
  await capture(
    "study-session-mid-answer-production",
    "/study",
    ".study-transcript .lyceum-chat-bubble--learner",
    response.status(),
  );

  await page.getByRole("radio", { name: "Apply" }).check();
  await page.getByRole("textbox", { name: "Your reasoning" }).fill("6(2x + 5)²");
  await page.getByRole("button", { name: "Check reasoning" }).click();
  await page.getByRole("radio", { name: "Reflect" }).check();
  await page
    .getByRole("textbox", { name: "Your reasoning" })
    .fill("The outer rate changes according to how quickly the inner function changes.");
  await page.getByRole("button", { name: "Check reasoning" }).click();
  await page.getByText("3 of 3 guided checks matched").waitFor();
  await capture(
    "study-session-completed-production",
    "/study",
    ".study-transcript .lyceum-chat-bubble--learner",
    response.status(),
  );

  response = await page.goto(`${origin}/`, { waitUntil: "networkidle" });
  if (response?.status() !== 200) throw new Error(`Today status: ${response?.status()}`);
  await capture(
    "today-study-round-production",
    "/",
    "[data-testid='lyceum-live-today']",
    response.status(),
  );

  await writeFile(
    resolve(folder, "study-round-capture-evidence.json"),
    `${JSON.stringify(evidence, null, 2)}\n`,
  );
  console.log(JSON.stringify(evidence, null, 2));
} finally {
  await context.close();
  await browser.close();
}
