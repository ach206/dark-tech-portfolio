import { expect, test } from "@playwright/test";

test("unknown pages get the 404", async ({ page, isMobile }) => {
	const errors = [];
	page.on("pageerror", (error) => errors.push(error.message));

	const response = await page.goto("/this-page-does-not-exist");
	expect(response.status()).toBe(404);
	await expect(page).toHaveTitle(/Page not found/);

	const headline = page.getByRole("heading", {
		level: 1,
		name: "It worked on our machine.",
	});
	await expect(headline).toBeVisible();
	await expect(headline).toHaveAttribute("data-ready", "true");

	await expect(
		page.getByRole("link", { name: "Back to the homepage" })
	).toHaveAttribute("href", "/");
	await expect(page.getByRole("contentinfo")).toBeVisible();

	if (isMobile) await page.getByRole("button", { name: "Menu" }).click();
	await expect(
		page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Studio" })
	).toBeVisible();

	expect(errors).toEqual([]);
});

test("the 404 headline fills the width without overflowing", async ({ page }) => {
	await page.goto("/this-page-does-not-exist");
	const headline = page.getByRole("heading", { level: 1 });
	await expect(headline).toHaveAttribute("data-ready", "true");
	const { box, widest } = await headline.evaluate((el) => ({
		box: el.getBoundingClientRect().width,
		widest: Math.max(
			...[...el.querySelectorAll(".ca-stretch-line")].map((line) => {
				const letters = line.querySelectorAll(".ca-letter");
				return (
					letters[letters.length - 1].getBoundingClientRect().right -
					letters[0].getBoundingClientRect().left
				);
			})
		),
	}));
	expect(widest).toBeLessThanOrEqual(box + 1);
	expect(widest).toBeGreaterThan(box * 0.9);
});
