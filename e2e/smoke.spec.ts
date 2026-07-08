import { test, expect } from "@playwright/test";

test.describe("AI Trend Sentinel — smoke", () => {
  test("home route boots the SPA and mounts the React root", async ({ page }) => {
    await page.goto("/");
    await expect(page).toHaveTitle(/AI Trend Sentinel/i);
    // The app mounts into #root; confirm React actually rendered into it.
    const root = page.locator("#root");
    await expect(root).not.toBeEmpty();
  });

  test("unauthenticated home renders the dashboard shell with a Sign In action", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { name: "Dashboard" })).toBeVisible();
    await expect(page.getByRole("button", { name: /sign in/i })).toBeVisible();
  });

  test("Sign In opens the authentication dialog with an email/password form", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: /sign in/i }).click();
    // The Supabase Auth UI mounts inside the dialog once opened.
    await expect(page.getByRole("dialog")).toBeVisible();
    await expect(page.locator('input[type="email"]').first()).toBeVisible({ timeout: 15_000 });
    await expect(page.locator('input[type="password"]').first()).toBeVisible();
  });

  test("unknown route renders the 404 page with a way back", async ({ page }) => {
    await page.goto("/this-route-does-not-exist");
    await expect(page.getByText("404")).toBeVisible();
    const back = page.getByRole("link", { name: /back to dashboard/i });
    await expect(back).toBeVisible();
    await expect(back).toHaveAttribute("href", "/");
  });

  test("clicking 'back to dashboard' from 404 returns to the home route", async ({ page }) => {
    await page.goto("/nope");
    await page.getByRole("link", { name: /back to dashboard/i }).click();
    await expect(page).toHaveURL(/\/$/);
  });
});
