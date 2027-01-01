import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  // The tests must not depend on GitHub or its rate limit.
  await page.route("https://api.github.com/**", (route) => route.fulfill({
    json: route.request().url().includes("/files")
      ? [{ filename: "src/app.ts", status: "modified", additions: 1, deletions: 1, patch: "@@ -1 +1 @@\n-old();\n+fresh();" }]
      : { title: "Fix the cache", user: { login: "octocat" }, state: "open", merged: false, html_url: "https://github.com/a/b/pull/7", additions: 1, deletions: 1, changed_files: 1 },
  }));
});

test("tasks are added, moved, kept after a reload and deleted", async ({ page }) => {
  await page.goto("/board");
  await page.getByRole("button", { name: "Start with an empty workspace" }).click();
  await page.getByLabel("Project name").fill("Site");
  await page.getByRole("button", { name: "Create project" }).click();

  await page.getByRole("button", { name: "New task" }).click();
  await page.getByLabel("Title").fill("Write the docs");
  await page.getByLabel("Priority").selectOption("high");
  await page.getByRole("button", { name: "Add task" }).click();
  const doing = page.getByRole("region", { name: "Doing" });
  await page.getByRole("button", { name: /Write the docs/ }).dragTo(doing);
  await expect(doing.getByText("Write the docs")).toBeVisible();

  await page.reload();
  await doing.getByRole("button", { name: /Write the docs/ }).click();
  await page.getByRole("button", { name: "Delete task" }).click();
  await expect(page.getByText("Write the docs")).toHaveCount(0);
});

test("an idea becomes a task", async ({ page }) => {
  await page.goto("/ideas");
  await page.getByLabel("Write it down before it goes").fill("Dark mode");
  await page.getByRole("button", { name: "Keep idea" }).click();
  await page.getByRole("listitem").filter({ hasText: "Dark mode" }).getByRole("button", { name: "Turn into a task" }).click();
  await page.getByRole("button", { name: "Add to board" }).click();
  await expect(page.getByRole("listitem").filter({ hasText: "Dark mode" })).toContainText("Planned");
  await page.getByRole("link", { name: "Board" }).click();
  await expect(page.getByRole("region", { name: "To do" }).getByText("Dark mode")).toBeVisible();
});

test("search finds a snippet by its code", async ({ page }) => {
  await page.goto("/snippets");
  await page.getByRole("button", { name: "New snippet" }).click();
  await page.getByLabel("Title").fill("Debounce");
  await page.getByLabel("Code").fill("const quietly = 250;");
  await page.getByRole("button", { name: "Save snippet" }).click();
  await page.getByRole("link", { name: "Board" }).click();
  await page.keyboard.press("Control+k");
  await page.getByLabel("Find a task, snippet, idea or review").fill("quietly");
  await page.keyboard.press("Enter");
  await expect(page.getByRole("heading", { name: "Debounce" })).toBeVisible();
});

test("a pull request is reviewed file by file", async ({ page }) => {
  await page.goto("/reviews");
  await page.getByLabel("Public pull request on GitHub").fill("not a link");
  await page.getByRole("button", { name: "Start review" }).click();
  await expect(page.getByText("Paste a pull request link")).toBeVisible();
  await page.getByLabel("Public pull request on GitHub").fill("https://github.com/a/b/pull/7/files");
  await page.getByRole("button", { name: "Start review" }).click();
  await expect(page.getByRole("heading", { name: "Fix the cache" })).toBeVisible();
  await page.getByText("src/app.ts").click();
  await expect(page.getByText("+fresh();")).toBeVisible();
  await page.getByLabel("Note on this file").fill("What clears this?");
  await page.getByRole("button", { name: "Needs changes" }).click();
  await page.reload();
  await page.getByRole("button", { name: /Fix the cache/ }).click();
  await expect(page.getByLabel("Note on this file")).toHaveValue("What clears this?");
});

test("a backup brings a cleared workspace back, and only once", async ({ page }) => {
  await page.goto("/ideas");
  await page.getByLabel("Write it down before it goes").fill("Dark mode");
  await page.getByRole("button", { name: "Keep idea" }).click();
  const started = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download a backup" }).click();
  const file = await (await started).path();

  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await expect(page.getByText("Dark mode")).toHaveCount(0);
  await page.getByLabel("Backup file").setInputFiles(file);
  await expect(page.getByText(/items brought back/)).toBeVisible();
  await expect(page.getByText("Dark mode")).toHaveCount(1);
  await expect(page.getByText("Compare two cities side by side")).toHaveCount(1);

  await page.getByLabel("Backup file").setInputFiles(file);
  await expect(page.getByText("Everything in it is already here.")).toBeVisible();
  await page.reload();
  await expect(page.getByText("Dark mode")).toHaveCount(1);
});

test("a wrong or damaged file changes nothing", async ({ page }) => {
  await page.goto("/ideas");
  const open = (content: string) => page.getByLabel("Backup file").setInputFiles({ name: "x.json", mimeType: "application/json", buffer: Buffer.from(content) });
  await open("hello");
  await expect(page.getByRole("alert").filter({ hasText: "isn't a DevCentral backup" })).toBeVisible();
  await open(JSON.stringify({ app: "devcentral", ideas: [{ id: "1", title: 5 }] }));
  await expect(page.getByRole("alert").filter({ hasText: "damaged" })).toBeVisible();
  await expect(page.getByText("Compare two cities side by side")).toBeVisible();
});

test("the first click after writing a note is not lost", async ({ page }) => {
  await page.goto("/reviews");
  await page.getByLabel("Overall note").fill("Read the tests first.");
  await page.getByLabel("Overall note").focus();
  const button = page.getByRole("button", { name: "Needs changes", exact: true });
  const box = (await button.boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.waitForTimeout(100);
  await page.mouse.up();
  await expect(button).toHaveAttribute("aria-pressed", "true");
});
