import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

// Add each page here as it's redesigned.
const pages = ["/", "/start", "/work", "/studio", "/this-page-does-not-exist"];

for (const path of pages) {
	test(`${path} has no accessibility violations`, async ({ page }) => {
		await page.goto(path);
		await page.waitForLoadState("networkidle");

		const { violations } = await new AxeBuilder({ page })
			.withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
			.analyze();

		const summary = violations.map(({ id, impact, help, nodes }) => ({
			id,
			impact,
			help,
			targets: nodes.slice(0, 5).map((node) => node.target.join(" ")),
		}));
		expect(summary).toEqual([]);
	});
}
