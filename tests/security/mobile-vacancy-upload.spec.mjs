import { devices, expect, test } from "@playwright/test";

const extractedVacancy =
  "Senior frontend vacancy requiring React, TypeScript, accessibility and product collaboration.";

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

const cameraPhoto = {
  buffer: Buffer.from(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=",
    "base64",
  ),
  mimeType: "image/png",
  name: "vacancy-camera-photo.png",
};

for (const deviceName of ["iPhone 13", "Pixel 7"]) {
  test(`${deviceName} camera photo is extracted and matched automatically`, async ({
    browser,
    baseURL,
  }) => {
    const context = await browser.newContext({ ...devices[deviceName] });
    const page = await context.newPage();
    const uploadedDocuments = [];

    await page.route("**/api/vacancy-extract", async (route) => {
      uploadedDocuments.push(route.request().postDataJSON());
      await route.fulfill({
        body: JSON.stringify({ text: extractedVacancy }),
        contentType: "application/json",
        status: 200,
      });
    });
    await page.route("**/api/vacancy-match", async (route) => {
      expect(route.request().postDataJSON()).toEqual({
        vacancy: extractedVacancy,
      });
      await route.fulfill({
        body: JSON.stringify(matcherResponse),
        contentType: "application/json",
        status: 200,
      });
    });

    try {
      await page.goto(baseURL || "/", { waitUntil: "networkidle" });
      await page.locator("#vacancy-match input[type=file]").setInputFiles({
        ...cameraPhoto,
      });

      await expect(page.locator("#matcher-vacancy")).toHaveValue(
        extractedVacancy,
      );
      await expect(page.locator(".matcher-results")).toBeVisible();
      expect(uploadedDocuments).toHaveLength(1);
      expect(uploadedDocuments[0]).toMatchObject({
        fileName: "vacancy-photo.jpg",
        mimeType: "image/jpeg",
      });
      expect(uploadedDocuments[0].data.length).toBeGreaterThan(0);
    } finally {
      await context.close();
    }
  });
}
