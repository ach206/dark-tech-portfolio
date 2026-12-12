import { expect, test } from "@playwright/test";

// Pages still on the previous theme. Each one moves to its own spec when it's
// redesigned (About → /studio, Portfolio → /work, Founder → /studio).
const pages = [
	{ path: "/about", heading: "About" },
	{ path: "/portfolio", heading: "Portfolio" },
	{ path: "/founder", heading: "Meet Camille" },
];

for (const { path, heading } of pages) {
	test(`${path} still loads`, async ({ page }) => {
		const errors = [];
		page.on("pageerror", (error) => errors.push(error.message));

		const response = await page.goto(path);
		expect(response.status()).toBe(200);
		// .first(): /founder renders its banner twice. /studio replaces it.
		await expect(
			page.getByRole("heading", { level: 1, name: heading }).first()
		).toBeAttached();
		await page.waitForLoadState("networkidle");
		expect(errors).toEqual([]);
	});
}
