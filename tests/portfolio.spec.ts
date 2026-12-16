import { expect, test, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { mkdir } from "node:fs/promises";
import path from "node:path";

const firstProjects = [
  "Loomfield",
  "Sift Agent",
  "Kilo Models",
  "Jujutsu Skills",
  "Browser Loot",
  "Lazysnake",
];

async function expectNoOverflow(page: Page) {
  const size = await page.evaluate(() => ({
    viewport: document.documentElement.clientWidth,
    page: document.documentElement.scrollWidth,
  }));
  expect(
    size.page,
    `Document is ${size.page}px wide in a ${size.viewport}px viewport`,
  ).toBeLessThanOrEqual(size.viewport);
}

test.beforeEach(async ({ page }) => {
  await page.route("https://api.github.com/**", (route) => route.abort());
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
});

test("introduces the developer and connects every navigation link to a real section", async ({
  page,
}) => {
  await expect(page).toHaveTitle(/V Keerthi Vikram/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "V Keerthi Vikram",
  );
  const navigation = page.getByRole("navigation", { name: "Main navigation" });
  await navigation
    .getByRole("link", { name: "All projects", exact: true })
    .click();
  await expect(page).toHaveURL(/#projects$/);
  await expect(page.locator("#projects")).toBeInViewport();
  for (const href of await navigation
    .locator("a")
    .evaluateAll((links) => links.map((link) => link.getAttribute("href")))) {
    expect(href).toMatch(/^#/);
    await expect(page.locator(href!)).toHaveCount(1);
  }
  await expect(
    page.getByRole("link", { name: "Connect on LinkedIn" }),
  ).toHaveAttribute("href", "https://www.linkedin.com/in/v-keerthi-vikram/");
});

test("builds Loomfield commands for all three target languages", async ({
  page,
}) => {
  const work = page.locator("#work");
  await expect(
    work.getByRole("heading", { name: "Loomfield", exact: true }),
  ).toBeVisible();
  await expect(
    work.getByRole("link", { name: "View source" }).first(),
  ).toHaveAttribute("href", "https://github.com/vkeerthivikram/loomfield");
  const framework = work.getByRole("combobox", { name: "Framework" });
  await expect(framework.locator("option")).toHaveCount(9);
  await framework.selectOption("crewai");
  await expect(work.locator("code")).toHaveText(
    "loomfield new my-project --backend crewai",
  );
  await work.getByRole("button", { name: "TypeScript" }).click();
  await expect(framework.locator("option")).toHaveCount(4);
  await expect(work.locator("code")).toHaveText(
    "loomfield new my-project --backend langgraph_ts",
  );
  await work.getByRole("button", { name: "Go", exact: true }).click();
  await expect(framework.locator("option")).toHaveCount(1);
  await expect(work.locator("code")).toHaveText(
    "loomfield new my-project --backend google_adk_go",
  );
});

test("copies the current command and recovers when clipboard access is denied", async ({
  page,
}) => {
  await page.evaluate(() => {
    Object.defineProperty(navigator, "clipboard", {
      value: {
        writeText: async (text: string) => {
          if (sessionStorage.getItem("copied")) throw new Error("Denied");
          sessionStorage.setItem("copied", text);
        },
      },
    });
  });
  const copy = page.getByRole("button", { name: "Copy command" });
  await page.getByRole("combobox", { name: "Framework" }).selectOption("crewai");
  await copy.click();
  await expect(copy).toHaveText("Copied");
  expect(await page.evaluate(() => sessionStorage.getItem("copied"))).toBe(
    "loomfield new my-project --backend crewai",
  );
  await page.getByRole("button", { name: "Go", exact: true }).click();
  await expect(copy).toHaveText("Copy");
  await copy.click();
  await expect(page.getByText(/Clipboard unavailable/)).toBeVisible();
  await expect(page.locator("code")).toContainText("google_adk_go");
});

test("syncs complete public pages and keeps the last good list on retry failure", async ({
  page,
}) => {
  await expect(page.getByText(/Sync failed/)).toBeVisible();
  let fail = false;
  const repo = {
    private: false,
    fork: false,
    language: "Rust",
    topics: ["robotics"],
  };
  await page.route(
    "https://api.github.com/users/vkeerthivikram/repos?*",
    async (route) => {
      const second =
        new URL(route.request().url()).searchParams.get("page") === "2";
      if (second && fail) return route.fulfill({ status: 403 });
      await route.fulfill({
        json: second
          ? [
              { ...repo, name: "new-public", description: "A new project" },
              { ...repo, name: "secret", private: true },
              { ...repo, name: "upstream-copy", fork: true },
            ]
          : [
              { ...repo, name: "LOOMFIELD" },
              ...Array.from({ length: 99 }, (_, i) => ({
                ...repo,
                name: `sample-${i}`,
              })),
            ],
      });
    },
  );
  const sync = page.getByRole("button", { name: "Sync GitHub" });
  await sync.click();
  await expect(page.getByText(/102 public repos/)).toBeVisible();
  await expect(page.locator(".archive-project-name").first()).toHaveText(
    "Loomfield",
  );
  const search = page.getByRole("searchbox");
  await search.fill("new-public");
  await page.getByRole("button", { name: /^new-public/ }).click();
  await expect(
    page.getByRole("link", { name: "View on GitHub" }),
  ).toHaveAttribute("href", "https://github.com/vkeerthivikram/new-public");
  await page.keyboard.press("Escape");
  fail = true;
  await sync.click();
  await expect(page.getByText(/Sync failed/)).toBeVisible();
  await expect(page.locator(".archive-project-name")).toHaveText([
    "new-public",
  ]);
  await search.fill("secret");
  await expect(page.locator(".archive-project")).toHaveCount(0);
});

test("shows six curated projects and expands to all 22 distinct repositories", async ({
  page,
}) => {
  const rows = page.locator(".archive-project");
  await expect(rows).toHaveCount(6);
  await expect(page.locator(".archive-project-name")).toHaveText(firstProjects);
  await page.getByRole("button", { name: "Show all 22 projects" }).click();
  await expect(rows).toHaveCount(22);
  const names = await page.locator(".archive-project-name").allTextContents();
  expect(new Set(names).size).toBe(22);
  for (const name of [
    "Loomfield",
    "VKV Portfolio",
    "Kilo Code",
    "Kilo Cloud",
    "Ballnote",
    "Taskly",
    "Kilo Models",
    "Jujutsu Skills",
    "Dracula for Fedilab",
    "Dracula for Libreddit",
  ]) {
    await expect(
      page.getByRole("button", { name: new RegExp(`^${name}\\b`) }),
    ).toBeVisible();
  }
  await expect(page.getByRole("status")).toHaveText(
    "Showing 22 of 22 projects",
  );
  await page.getByRole("button", { name: "Show fewer projects" }).click();
  await expect(rows).toHaveCount(6);
  await expect(
    page.getByRole("button", { name: "Show all 22 projects" }),
  ).toHaveAttribute("aria-expanded", "false");
});

test("filters by project type, searches technology, and recovers from an empty result", async ({
  page,
}) => {
  const filters = page.getByRole("group", {
    name: "Filter projects by category",
  });
  const search = page.getByRole("searchbox", { name: "Find a project" });

  await filters.getByRole("button", { name: "Apps", exact: true }).click();
  await expect(page.locator(".archive-project")).toHaveCount(5);
  await expect(
    filters.getByRole("button", { name: "Apps", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
  await search.fill("Rust");
  await expect(page.locator(".archive-project-name")).toHaveText(["Clipit"]);
  await expect(page.getByRole("status")).toHaveText(
    "Showing 1 of 1 project matching your filters",
  );

  await search.fill("no-such-project-9317");
  await expect(page.locator(".archive-project")).toHaveCount(0);
  await expect(
    page.getByText("No projects found.", { exact: true }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Clear filters" }).click();
  await expect(search).toHaveValue("");
  await expect(
    filters.getByRole("button", { name: "All", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(".archive-project")).toHaveCount(6);

  await filters.getByRole("button", { name: "Themes", exact: true }).click();
  await page.getByRole("button", { name: "Show all 7 projects" }).click();
  await expect(page.locator(".archive-project")).toHaveCount(7);
  await search.fill("Dracula");
  await expect(page.locator(".archive-project")).toHaveCount(5);
  await search.fill("");
  await expect(page.locator(".archive-project")).toHaveCount(6);
  await expect(
    page.getByRole("button", { name: "Show all 7 projects" }),
  ).toHaveAttribute("aria-expanded", "false");
  await filters
    .getByRole("button", { name: "Developer tools", exact: true })
    .click();
  await expect(page.locator(".archive-project")).toHaveCount(3);
  await filters.getByRole("button", { name: "AI & agents" }).click();
  await expect(page.locator(".archive-project-name")).toHaveText(
    firstProjects.slice(0, 4),
  );
  await filters.getByRole("button", { name: "Forks" }).click();
  await expect(page.locator(".archive-project-name")).toHaveText([
    "Kilo Code",
    "Kilo Cloud",
  ]);
  await search.fill("kilocode");
  await expect(page.locator(".archive-project-name")).toHaveText(["Kilo Code"]);
  await search.clear();
  await filters
    .getByRole("button", { name: "Experiments", exact: true })
    .click();
  await expect(page.locator(".archive-project-name")).toHaveText(["Passage"]);
});

test("explains unfinished work honestly and supports keyboard dialog dismissal and focus recovery", async ({
  page,
}) => {
  await page.getByRole("button", { name: "Experiments" }).click();
  const trigger = page.getByRole("button", { name: /^Passage\b/ });
  await trigger.click();
  const dialog = page.getByRole("dialog", { name: "Passage" });
  await expect(dialog).toBeVisible();
  await expect(
    dialog.getByText("Development paused", { exact: true }),
  ).toBeVisible();
  await expect(
    dialog.getByText(/There is no tested release yet/),
  ).toBeVisible();
  await expect(
    dialog.getByRole("link", { name: "View on GitHub" }),
  ).toHaveAttribute("href", "https://github.com/vkeerthivikram/passage");
  const close = dialog.getByRole("button", { name: "Close project details" });
  await expect(close).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(
    dialog.getByRole("link", { name: "View on GitHub" }),
  ).toBeFocused();
  await page.keyboard.press("Shift+Tab");
  await expect(close).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(dialog).not.toBeVisible();
  await expect(trigger).toBeFocused();
  await expect(page.locator("body")).not.toHaveCSS("overflow", "hidden");

  await trigger.click();
  await close.click();
  await expect(dialog).not.toBeVisible();
  await expect(trigger).toBeFocused();

  await trigger.click();
  await page.mouse.click(2, 2);
  await expect(dialog).not.toBeVisible();
  await expect(trigger).toBeFocused();
});

test("loads every visual without runtime errors and captures the complete page", async ({
  page,
}, testInfo) => {
  const runtimeErrors: string[] = [];
  page.on("pageerror", (error) => runtimeErrors.push(error.message));
  await page.reload();
  await expect(page.locator(".hero-figure svg")).toBeVisible();
  await page.getByRole("button", { name: "Show all 22 projects" }).click();
  for (const name of ["Ballnote", "Kilo Models", "Taskly"]) {
    await page.getByRole("button", { name: new RegExp(`^${name}\\b`) }).click();
    const dialog = page.getByRole("dialog", { name });
    const images = dialog.locator("img");
    await expect(images).toHaveCount(name === "Ballnote" ? 2 : 1);
    for (const image of await images.all()) {
      await image.evaluate((element) => element.decode());
      await expect(image).toBeVisible();
      await expect(image).not.toHaveAttribute("alt", "");
    }
    await page.keyboard.press("Escape");
    await expect(dialog).not.toBeVisible();
  }
  await page.getByRole("button", { name: "Show fewer projects" }).click();
  expect(runtimeErrors).toEqual([]);
  await expectNoOverflow(page);
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await page.evaluate(() => document.fonts.ready);
  await mkdir(path.join("docs", "qa"), { recursive: true });
  await page.screenshot({
    path: path.join("docs", "qa", `${testInfo.project.name}-full.png`),
    fullPage: true,
    animations: "disabled",
  });
});

test("keeps the page and expanded collection within 320, 390, 768, and 1536 pixel layouts", async ({
  page,
}, testInfo) => {
  test.skip(
    testInfo.project.name === "mobile-chromium",
    "The desktop browser runs each explicit viewport width.",
  );
  await page.getByRole("button", { name: "Show all 22 projects" }).click();
  for (const width of [320, 390, 768, 1536]) {
    await test.step(`${width}px viewport`, async () => {
      await page.setViewportSize({ width, height: 900 });
      await expectNoOverflow(page);
      await page.getByRole("button", { name: /^Passage\b/ }).click();
      await expectNoOverflow(page);
      const dialogBounds = await page.getByRole("dialog").boundingBox();
      expect(dialogBounds).not.toBeNull();
      expect(dialogBounds!.x).toBeGreaterThanOrEqual(0);
      expect(dialogBounds!.x + dialogBounds!.width).toBeLessThanOrEqual(width);
      await page.keyboard.press("Escape");
    });
  }
});

test("honors reduced motion preferences", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.reload();
  await expect(page.locator("html")).toHaveCSS("scroll-behavior", "auto");
  await expect(page.locator(".hero-copy")).toHaveCSS("animation-name", "none");
  await expect(page.locator(".hero-figure")).toHaveCSS(
    "animation-name",
    "none",
  );
  const knot = page.locator(".hero-figure svg");
  await expect(knot).toHaveCSS("animation-name", "none");
  await knot.hover();
  await expect(knot).toHaveCSS("transform", "none");
  await page.getByRole("button", { name: /^Loomfield\b/ }).click();
  await expect(page.getByRole("dialog")).toHaveCSS("animation-name", "none");
  await expect(page.locator(".archive-project-arrow").first()).toHaveCSS(
    "transition-duration",
    "0s",
  );
});

test("passes automated accessibility checks on the page and project details", async ({
  page,
}) => {
  // Three complete axe scans can exceed the normal interaction-test budget
  // on a busy developer machine.
  test.setTimeout(60_000);
  const scan = () =>
    new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();
  let report = await scan();
  expect(report.violations).toEqual([]);
  await page.getByRole("button", { name: "Show all 22 projects" }).click();
  report = await scan();
  expect(report.violations).toEqual([]);
  await page.getByRole("button", { name: /^Passage\b/ }).click();
  report = await scan();
  expect(report.violations).toEqual([]);
});
