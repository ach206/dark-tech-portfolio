import { expect, test } from "@playwright/test";
import { talks } from "../../src/data/credits";

test.describe("/studio", () => {
	test("loads without errors", async ({ page }) => {
		const errors = [];
		page.on("pageerror", (error) => errors.push(error.message));
		page.on("console", (message) => {
			if (message.type() === "error") errors.push(message.text());
		});

		const response = await page.goto("/studio");
		expect(response.status()).toBe(200);
		await expect(page).toHaveTitle("Studio | Creative Ambition");
		await expect(
			page.getByRole("heading", { level: 1, name: "Who deploys on Fridays?" })
		).toBeVisible();
		await page.waitForLoadState("networkidle");
		expect(errors).toEqual([]);
	});

	test("introduces the person, the AI rule and the values", async ({ page }) => {
		await page.goto("/studio");
		await expect(page.getByRole("heading", { name: "Hi, I'm Camille." })).toBeVisible();
		await expect(page.getByRole("img", { name: /Camille Hall/ })).toBeVisible();
		// The years come from stats.careerStart, written out as a word.
		await expect(page.locator(".ca-studio-bio-copy")).toContainText(
			/software engineer for [a-z]+ years/
		);
		await expect(page.getByRole("heading", { name: "AI helps. I sign off." })).toBeVisible();
		for (const value of ["Build", "Educate", "Motivate", "Repeat"]) {
			await expect(page.getByRole("term").filter({ hasText: value })).toBeVisible();
		}
		await expect(page.getByText(/Unshackle AI gives survivors/)).toBeVisible();
	});

	test("lists every talk, linking the ones with a recording", async ({ page }) => {
		await page.goto("/studio");
		for (const talk of talks) {
			await expect(page.getByText(talk.title, { exact: false }).first()).toBeAttached();
			if (talk.url) {
				await expect(
					page.getByRole("link", { name: new RegExp(talk.title.slice(0, 20)) })
				).toHaveAttribute("href", talk.url);
			}
		}
	});
});

for (const path of ["/about", "/founder"]) {
	test(`${path} redirects to /studio`, async ({ request }) => {
		const response = await request.get(path, { maxRedirects: 0 });
		expect(response.status()).toBe(308);
		expect(response.headers().location).toBe("/studio");
	});
}
