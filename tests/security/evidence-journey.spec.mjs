import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const matcherResponse = {
  matches: [
    {
      evidence: "Built a React interface.",
      id: "momants-ai-agent",
      skills: ["React"],
      title: "Momants.ai Agent",
    },
  ],
  missing: [],
  mode: "ai",
  requirementAnalysis: [
    {
      confidence: 95,
      evidence: [
        {
          excerpt: "Built a React interface with reusable components.",
          level: "verified",
          projectId: "momants-ai-agent",
          projectTitle: "Momants.ai Agent",
          relevance: "Direct React implementation.",
        },
      ],
      requirement: "React",
      status: "verified",
    },
  ],
  requirementDetails: [
    {
      category: "technology",
      name: "React",
      priority: "must-have",
    },
  ],
  requirements: ["React"],
};

test("a verified match creates an accessible personalized evidence journey", async ({
  page,
}) => {
  await page.route("**/api/vacancy-match", async (route) => {
    await route.fulfill({
      body: JSON.stringify(matcherResponse),
      contentType: "application/json",
      status: 200,
    });
  });

  await page.goto("/", { waitUntil: "networkidle" });
  const matcher = page.locator("#vacancy-match");
  await matcher.locator('button[aria-controls="matcher-form"]').click();
  await page
    .locator("#matcher-vacancy")
    .fill(
      "We are looking for a senior frontend engineer with strong React experience.",
    );
  await matcher.locator('button[type="submit"]').click();

  const evidenceBar = page.getByText("Personalized evidence path");
  await expect(evidenceBar).toBeVisible();

  const prioritizedProject = page.locator("#portfolio article").first();
  await expect(prioritizedProject).toHaveAttribute(
    "id",
    "portfolio-project-momants-ai-agent",
  );
  await expect(prioritizedProject).toContainText("1 matched requirement");
  await expect(prioritizedProject).toContainText("React");

  await page
    .getByRole("button", {
      name: "Show in portfolio: Momants.ai Agent",
    })
    .click();
  await expect(prioritizedProject).toBeFocused();

  await prioritizedProject.getByRole("link").click();
  const projectPreview = page.getByRole("dialog", {
    name: "Momants.ai Agent mobile project preview",
  });
  await expect(projectPreview).toBeVisible();
  await projectPreview
    .getByRole("link", { name: "Open full case study" })
    .click();
  await expect(page).toHaveURL(/\/project\/momants-ai-agent/);
  await page.goBack({ waitUntil: "networkidle" });

  await expect(page.getByText("Personalized evidence path")).toBeVisible();
  await expect(page.locator("#portfolio article").first()).toHaveAttribute(
    "id",
    "portfolio-project-momants-ai-agent",
  );

  await page.getByRole("button", { name: "Check another vacancy" }).click();
  await expect(page.locator("#matcher-vacancy")).toBeFocused();
  await expect(page.locator("#matcher-vacancy")).toHaveValue("");
  await expect(page.getByText("Personalized evidence path")).toBeHidden();

  const accessibility = await new AxeBuilder({ page })
    .include("#vacancy-match")
    .include("#portfolio")
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze();
  expect(accessibility.violations).toEqual([]);
});
