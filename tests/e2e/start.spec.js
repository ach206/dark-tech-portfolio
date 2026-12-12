import { expect, test } from "@playwright/test";

const valid = {
	needs: ["web"],
	timing: "asap",
	idea: "A new site for our bakery, with online preorders.",
	name: "Test Person",
	email: "test@example.com",
};

const mark = (page) => page.locator(".ca-start-mark");

const fillIn = async (page) => {
	await page.getByText("Web", { exact: true }).click();
	await page.getByText("As soon as possible", { exact: true }).click();
	await page.getByLabel("What's the idea?").fill(valid.idea);
	await page.getByLabel("Your name").fill(valid.name);
	await page.getByLabel("Your email").fill(valid.email);
};

test.describe("/start", () => {
	test("loads without errors", async ({ page }) => {
		const errors = [];
		page.on("pageerror", (error) => errors.push(error.message));
		page.on("console", (message) => {
			if (message.type() === "error") errors.push(message.text());
		});

		const response = await page.goto("/start");
		expect(response.status()).toBe(200);
		await expect(page).toHaveTitle("Start a project | Creative Ambition");
		await expect(
			page.getByRole("heading", { level: 1, name: "Okay, say more." })
		).toBeVisible();
		await page.waitForLoadState("networkidle");
		expect(errors).toEqual([]);
	});

	test("keeps the email address out of the HTML", async ({ page, request }) => {
		const html = await (await request.get("/start")).text();
		expect(html).not.toContain("mailto:");
		expect(html).not.toMatch(/[\w.+-]+@[\w-]+\.[\w.]+/);

		// CI serves a stand-in address; locally it's whatever .env.local says.
		test.skip(!process.env.CI, "CI only: needs a known CONTACT_EMAIL");
		await page.goto("/start");
		await expect(
			page.getByRole("link", { name: "hello@example.com" })
		).toHaveAttribute("href", "mailto:hello@example.com");
	});

	test("explains what's missing on an empty submit", async ({ page }) => {
		await page.goto("/start");
		await page.getByRole("button", { name: "Deploy it" }).click();
		await expect(page.locator(".ca-error")).toHaveCount(5);
		await expect(page.getByRole("checkbox", { name: "Web" })).toBeFocused();
		await expect(page.getByLabel("Your email")).toHaveAttribute(
			"aria-invalid",
			"true"
		);
	});

	test("draws a ring as each field is done", async ({ page }) => {
		await page.goto("/start");
		await expect(mark(page)).toHaveAttribute("data-drawn", "0");
		await page.getByText("Web", { exact: true }).click();
		await expect(mark(page)).toHaveAttribute("data-drawn", "1");
		await page.getByText("Web", { exact: true }).click();
		await expect(mark(page)).toHaveAttribute("data-drawn", "0");
		await fillIn(page);
		await expect(mark(page)).toHaveAttribute("data-drawn", "6");
		await expect(page.getByText("5 of 5")).toBeVisible();
	});

	test("starts from the query string", async ({ page }) => {
		await page.goto("/start?need=ai&idea=An%20assistant%20for%20our%20team");
		await expect(page.getByRole("checkbox", { name: "AI" })).toBeChecked();
		await expect(page.getByLabel("What's the idea?")).toHaveValue(
			"An assistant for our team"
		);
	});

	test("says it's deployed when the inbox takes it", async ({ page }) => {
		let sent;
		await page.route("/api/start", async (route) => {
			sent = route.request().postDataJSON();
			await route.fulfill({ json: { ok: true } });
		});
		await page.goto("/start");
		await fillIn(page);
		await page.getByRole("button", { name: "Deploy it" }).click();

		const done = page.getByRole("heading", { name: "Deployed to our inbox." });
		await expect(done).toBeVisible();
		await expect(done).toBeFocused();
		await expect(page.getByText(valid.email)).toBeVisible();
		expect(sent).toMatchObject({ ...valid, website: "" });
	});

	test("keeps everything typed when sending fails", async ({ page }) => {
		await page.route("/api/start", (route) =>
			route.fulfill({ status: 502, json: { error: "Our inbox didn't pick up." } })
		);
		await page.goto("/start");
		await fillIn(page);
		await page.getByRole("button", { name: "Deploy it" }).click();

		await expect(page.locator(".ca-alert")).toContainText(
			"Our inbox didn't pick up. Everything you typed is still here."
		);
		await expect(page.getByLabel("What's the idea?")).toHaveValue(valid.idea);
		await expect(page.getByLabel("Your email")).toHaveValue(valid.email);
		await expect(page.getByRole("checkbox", { name: "Web" })).toBeChecked();
	});
});

test.describe("/api/start", () => {
	const startedAt = () => Date.now() - 60_000;

	test("only takes POST", async ({ request }) => {
		const response = await request.get("/api/start");
		expect(response.status()).toBe(405);
	});

	test("sends back field errors", async ({ request }) => {
		const response = await request.post("/api/start", {
			data: { ...valid, email: "nope", startedAt: startedAt() },
		});
		expect(response.status()).toBe(400);
		expect((await response.json()).errors).toHaveProperty("email");
	});

	test("quietly drops a filled honeypot", async ({ request }) => {
		const response = await request.post("/api/start", {
			data: { ...valid, website: "spam.example", startedAt: startedAt() },
		});
		expect(response.status()).toBe(200);
		expect(await response.json()).toEqual({ ok: true });
	});

	// Locally the server may have real keys in .env.local, so this only runs in
	// CI, where it has none.
	test("says so when email isn't set up", async ({ request }) => {
		test.skip(!process.env.CI, "CI only: needs a server without Resend keys");
		const response = await request.post("/api/start", {
			data: { ...valid, startedAt: startedAt() },
		});
		expect(response.status()).toBe(503);
	});
});
