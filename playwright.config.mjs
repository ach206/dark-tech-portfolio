import { defineConfig, devices } from "@playwright/test";

const port = 3100;

// Runs against the production build: `npm run build` first, then `npm run test:e2e`.
export default defineConfig({
	testDir: "tests/e2e",
	fullyParallel: true,
	forbidOnly: !!process.env.CI,
	retries: process.env.CI ? 1 : 0,
	reporter: process.env.CI ? [["github"], ["html", { open: "never" }]] : "list",
	use: {
		baseURL: `http://localhost:${port}`,
		trace: "retain-on-failure",
	},
	projects: [
		{ name: "desktop", use: { ...devices["Desktop Chrome"] } },
		{ name: "mobile", use: { ...devices["Pixel 7"] } },
	],
	webServer: {
		command: `npm run start -- -p ${port}`,
		port,
		reuseExistingServer: !process.env.CI,
		timeout: 60_000,
	},
});
