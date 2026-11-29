import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test("Study session controls complete a real guided interaction without external provider calls", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  const errors: string[] = [];
  const requests: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("request", (request) => requests.push(request.url()));
  await page.goto("/study");
  await expect(page.getByTestId("lyceum-study-session")).toBeVisible();
  await expect(
    page.getByRole("heading", { level: 1, name: /Chain rule, one layer at a time/ }),
  ).toBeVisible();
  await expect(page.getByText("Demo data", { exact: true })).toHaveCount(1);
  for (const pane of ["study-path", "study-lesson", "study-note"]) {
    await expect(page.locator(`.${pane}`)).toBeInViewport();
  }
  await expect(page.getByRole("button", { name: "Check reasoning" })).toBeInViewport();

  await page.getByRole("button", { name: "Check reasoning" }).click();
  await expect(page.getByRole("status")).toContainText("Write a thought first");
  const answer = page.getByRole("textbox", { name: "Your reasoning" });
  await answer.fill("4(3x²+1)³ times 6x");
  await page.getByRole("button", { name: "Check reasoning" }).click();
  await expect(page.getByRole("status")).toContainText("Pattern recognized");
  await expect(page.getByText("1 of 3 guided checks matched")).toBeVisible();
  await expect(page.getByRole("button", { name: "Check reasoning" })).toBeInViewport();

  await page.getByRole("button", { name: "Reveal hint" }).click();
  await expect(page.getByRole("article", { name: "Learning hint" })).toBeVisible();
  await page.getByRole("button", { name: "Hide hint" }).click();
  await expect(page.getByRole("article", { name: "Learning hint" })).toHaveCount(0);
  await page.getByRole("button", { name: "Clear answer" }).click();
  await expect(answer).toBeEmpty();
  await expect(page.getByText("0 of 3 guided checks matched")).toBeVisible();
  await answer.fill("4(3x²+1)³ times 6x");
  await page.getByRole("button", { name: "Check reasoning" }).click();
  await page.getByRole("button", { name: "Next checkpoint" }).click();
  await expect(page.getByText("g(x) = (2x + 5)³")).toBeVisible();
  await page.getByRole("radio", { name: "Reflect" }).check();
  await expect(page.getByText("outer′(inner) × inner′")).toBeVisible();
  await page.getByRole("radio", { name: "Apply" }).check();
  await answer.fill("I think it is x");
  await page.getByRole("button", { name: "Check reasoning" }).click();
  await expect(page.getByRole("status")).toContainText("Keep working");
  await answer.fill("6(2x + 5)²");
  await page.getByRole("button", { name: "Check reasoning" }).click();
  await expect(page.getByRole("status")).toContainText("Pattern recognized");
  await page.getByRole("radio", { name: "Reflect" }).check();
  await answer.fill("The outer change is multiplied by the inner rate.");
  await page.getByRole("button", { name: "Check reasoning" }).click();
  await expect(page.getByText("3 of 3 guided checks matched")).toBeVisible();
  await expect(page.getByRole("button", { name: "Restart checkpoints" })).toBeInViewport();
  await page.getByRole("button", { name: "Restart checkpoints" }).click();
  await expect(page.getByText("0 of 3 guided checks matched")).toBeVisible();
  await expect(page.getByRole("radio", { name: "Understand" })).toBeChecked();

  await page.getByRole("link", { name: "Leave session" }).click();
  await expect(page.getByTestId("lyceum-live-today")).toBeVisible();
  await page
    .getByRole("navigation", { name: "Main sections" })
    .getByRole("button", { name: "Study session" })
    .click();
  await expect(page.getByTestId("lyceum-study-session")).toBeVisible();
  await page
    .getByRole("navigation", { name: "Workspace" })
    .getByRole("link", { name: "Today" })
    .click();
  await expect(page.getByTestId("lyceum-live-today")).toBeVisible();
  await page.goto("/study");
  await page.getByRole("link", { name: "Lyceum Today" }).click();
  await expect(page.getByTestId("lyceum-live-today")).toBeVisible();
  expect(errors).toEqual([]);
  expect(requests.every((url) => url.startsWith("http://127.0.0.1:4173/"))).toBe(true);
});

test("Study stage deep link is functional; keyboard skip and unknown stage are safe", async ({
  page,
}) => {
  await page.goto("/study?checkpoint=reflect");
  await expect(page.getByRole("radio", { name: "Reflect" })).toBeChecked();
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Skip to study content" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("#main-content")).toBeFocused();
  await page.goto("/study?checkpoint=unrecognized");
  await expect(page.getByRole("radio", { name: "Understand" })).toBeChecked();
});

test("Study 320px high-contrast reduced-motion layout has no dead controls or tagged axe violations", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 760 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/study");
  await page.evaluate(() => {
    document.documentElement.dataset.transparency = "off";
    document.documentElement.dataset.contrast = "high";
    document.documentElement.dataset.motion = "off";
  });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await expect(page.getByRole("heading", { name: "Find the inner function." })).toBeVisible();
  await expect(page.getByRole("button", { name: "Next checkpoint" })).toBeVisible();
  const audit = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze();
  expect(
    audit.violations,
    JSON.stringify(
      audit.violations.map((rule) => ({
        id: rule.id,
        targets: rule.nodes.map((node) => node.target),
      })),
    ),
  ).toEqual([]);
  expect(await page.locator(".study-main").innerText()).not.toMatch(
    /\b(sample|QA|preview|fixture|gallery|shared components|Highlighted)\b|Scale: 0/i,
  );
  await expect(page.locator('button[disabled], a[aria-disabled="true"]')).toHaveCount(0);
});
