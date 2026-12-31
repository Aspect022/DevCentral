import { createHmac } from "node:crypto";
import { expect, test } from "@playwright/test";

const secret = process.env.SECRET_KEY;
test.skip(!secret, "Needs the whole stack, with SECRET_KEY set and a user whose _id is 1");

/** Signs a session the way the backend does, because GitHub's sign-in page can't be automated. */
function session() {
  const part = (value: object) => Buffer.from(JSON.stringify(value)).toString("base64url");
  const body = `${part({ alg: "HS256", typ: "JWT" })}.${part({ sub: "1", exp: Math.floor(Date.now() / 1000) + 600 })}`;
  return `${body}.${createHmac("sha256", secret!).update(body).digest("base64url")}`;
}

test("browser items move to the account and show up on another computer", async ({ browser, baseURL }) => {
  const laptop = await browser.newContext({ baseURL });
  const page = await laptop.newPage();
  await page.goto("/ideas");
  await expect(page.getByRole("link", { name: "Sign in with GitHub" })).toBeVisible();
  await page.getByRole("button", { name: "Start with an empty workspace" }).click();
  await page.getByLabel("Write it down before it goes").fill("Offline mode");
  await page.getByRole("button", { name: "Keep idea" }).click();

  const cookie = { name: "devcentral_session", value: session(), url: baseURL!, httpOnly: true };
  await laptop.addCookies([cookie]);
  await page.reload();
  await page.getByRole("button", { name: "Move it to your account" }).click();
  await page.getByRole("button", { name: "Turn into a task" }).click();
  await page.getByLabel("Name a project for it").fill("App");
  await Promise.all([
    page.waitForResponse((response) => response.url().includes("/api/ideas/") && response.ok()),
    page.getByRole("button", { name: "Add to board" }).click(),
  ]);

  const desktop = await browser.newContext({ baseURL });
  await desktop.addCookies([cookie]);
  const other = await desktop.newPage();
  await other.goto("/board");
  await expect(other.getByRole("region", { name: "To do" }).getByText("Offline mode")).toBeVisible();
  await other.getByRole("button", { name: "Sign out" }).click();
  await expect(other.getByRole("link", { name: "Sign in with GitHub" })).toBeVisible();
  await expect(other.getByText("Offline mode")).toHaveCount(0);
});
