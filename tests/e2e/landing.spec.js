import { expect, test } from "@playwright/test";

test.describe("landing page", () => {
	test("loads without errors", async ({ page }) => {
		const errors = [];
		page.on("pageerror", (error) => errors.push(error.message));
		page.on("console", (message) => {
			if (message.type() === "error") errors.push(message.text());
		});

		const response = await page.goto("/");
		expect(response.status()).toBe(200);
		await expect(page).toHaveTitle(/Creative Ambition/);
		await expect(
			page.getByRole("heading", { level: 1, name: "We deploy on Fridays." })
		).toBeVisible();
		await page.waitForLoadState("networkidle");
		expect(errors).toEqual([]);
	});

	test("shows every section", async ({ page }) => {
		await page.goto("/");
		for (const name of [
			"Here are the receipts.",
			"Three things. On purpose.",
			"Got an idea? Say less.",
		]) {
			await expect(page.getByRole("heading", { level: 2, name })).toBeAttached();
		}
	});

	test("links to the other pages", async ({ page, isMobile }) => {
		await page.goto("/");
		if (isMobile) await page.getByRole("button", { name: "Menu" }).click();
		const nav = page.getByRole("navigation", { name: "Main" });
		for (const [name, href] of [
			["About", "/about"],
			["Portfolio", "/portfolio"],
			["Founder", "/founder"],
		]) {
			await expect(nav.getByRole("link", { name, exact: true })).toHaveAttribute(
				"href",
				href
			);
		}
		const starts = page.getByRole("link", { name: "Start a project" });
		await expect(starts).not.toHaveCount(0);
		for (const link of await starts.all()) {
			await expect(link).toHaveAttribute("href", "/start");
		}
	});

	test("filters the activity chart", async ({ page }) => {
		await page.goto("/");
		const filters = page.getByRole("group", { name: "Filter by type of work" });
		const everything = filters.getByRole("button", { name: "Everything" });
		const ai = filters.getByRole("button", { name: "AI" });

		await expect(everything).toHaveAttribute("aria-pressed", "true");
		await ai.click();
		await expect(ai).toHaveAttribute("aria-pressed", "true");
		await expect(everything).toHaveAttribute("aria-pressed", "false");
		await ai.click();
		await expect(everything).toHaveAttribute("aria-pressed", "true");
	});
});

test("mobile menu opens and closes with Escape", async ({ page, isMobile }) => {
	test.skip(!isMobile, "The menu button only shows on small screens");
	await page.goto("/");
	const toggle = page.getByRole("button", { name: "Menu" });
	await toggle.click();
	await expect(page.getByRole("button", { name: "Close" })).toHaveAttribute(
		"aria-expanded",
		"true"
	);
	const nav = page.getByRole("navigation", { name: "Main" });
	await expect(nav.getByRole("link", { name: "About", exact: true })).toBeVisible();
	await page.keyboard.press("Escape");
	await expect(page.getByRole("button", { name: "Menu" })).toHaveAttribute(
		"aria-expanded",
		"false"
	);
});
