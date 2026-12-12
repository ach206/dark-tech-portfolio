import { expect, test } from "@playwright/test";
import { projects } from "../../src/data/work";

const featured = projects.filter((project) => project.featured);
const escape = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const prototype = projects.find((project) => project.kind === "prototype");

test.describe("/work", () => {
	test("loads without errors", async ({ page }) => {
		const errors = [];
		page.on("pageerror", (error) => errors.push(error.message));
		page.on("console", (message) => {
			if (message.type() === "error") errors.push(message.text());
		});

		const response = await page.goto("/work");
		expect(response.status()).toBe(200);
		await expect(page).toHaveTitle("Work | Creative Ambition");
		await expect(
			page.getByRole("heading", { level: 1, name: "Proof of work." })
		).toBeVisible();
		await page.waitForLoadState("networkidle");
		expect(errors).toEqual([]);
	});

	test("shows every project, the best ones as big rows", async ({ page }) => {
		await page.goto("/work");
		await expect(page.locator(".ca-work-row")).toHaveCount(featured.length);
		await expect(page.locator(".ca-work-row, .ca-work-item")).toHaveCount(
			projects.length
		);
		for (const project of projects) {
			// Linked titles also say they open in a new tab.
			const name = new RegExp(`^${escape(project.title)}( \\(opens in a new tab\\))?$`);
			await expect(page.getByRole("heading", { level: 3, name })).toBeAttached();
		}
	});

	test("filters by craft", async ({ page }) => {
		await page.goto("/work");
		const filters = page.getByRole("group", { name: "Filter by craft" });
		await filters.getByRole("button", { name: "AI" }).click();
		await expect(filters.getByRole("button", { name: "AI" })).toHaveAttribute(
			"aria-pressed",
			"true"
		);
		const ai = projects.filter((project) => project.crafts.includes("ai"));
		await expect(page.locator(".ca-work-row, .ca-work-item")).toHaveCount(ai.length);

		await filters.getByRole("button", { name: "Everything" }).click();
		await expect(page.locator(".ca-work-row, .ca-work-item")).toHaveCount(
			projects.length
		);
	});

	test("starts a project from a prototype", async ({ page }) => {
		test.skip(!prototype, "No prototypes yet");
		await page.goto("/work");
		await page
			.getByRole("link", { name: `Start with this one for ${prototype.title}` })
			.click();
		await expect(page).toHaveURL(/\/start\?/);
		await expect(page.getByLabel("What's the idea?")).toHaveValue(prototype.idea);
		for (const craft of prototype.crafts) {
			await expect(page.locator(`input[name=needs][value=${craft}]`)).toBeChecked();
		}
	});

	test("explains every label in use", async ({ page }) => {
		await page.goto("/work");
		const key = page.locator(".ca-work-key dl");
		for (const kind of new Set(projects.map((project) => project.kind))) {
			await expect(key.locator(`[data-kind=${kind}]`)).toHaveCount(1);
		}
	});
});

test("/portfolio redirects to /work", async ({ request }) => {
	const response = await request.get("/portfolio", { maxRedirects: 0 });
	expect(response.status()).toBe(308);
	expect(response.headers().location).toBe("/work");
});
