import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { craftKeys } from "../../src/data/studio";
import { KINDS, projects } from "../../src/data/work";
import {
	MAX_FEATURED,
	byCraft,
	canFilter,
	kindsIn,
	split,
	startHref,
} from "../../src/lib/work";

const IMAGE = /^\/images\/work\/[a-z0-9-]+\.(jpg|jpeg|png|webp|avif|svg)$/;

// One check per project, so a bad entry fails with its own name.
describe.each(projects.map((project) => [project.slug, project]))(
	"project %s",
	(slug, project) => {
		it("has a slug made of lowercase letters, numbers and dashes", () => {
			expect(slug).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
		});

		it("has a title, a one-liner and a year", () => {
			expect(project.title?.trim()).toBeTruthy();
			expect(project.line?.trim()).toBeTruthy();
			expect(Number.isInteger(project.year)).toBe(true);
			expect(project.year).toBeGreaterThanOrEqual(2015);
		});

		it("uses a known label and crafts", () => {
			expect(Object.keys(KINDS)).toContain(project.kind);
			expect(project.crafts.length).toBeGreaterThan(0);
			for (const craft of project.crafts) expect(craftKeys).toContain(craft);
			expect(new Set(project.crafts).size).toBe(project.crafts.length);
		});

		it("has one image that exists, with alt text", () => {
			expect(project.image).toMatch(IMAGE);
			expect(existsSync(join(process.cwd(), "public", project.image))).toBe(true);
			expect(project.alt?.trim()).toBeTruthy();
		});

		it("links only to a full https address", () => {
			if (project.url !== undefined) expect(project.url).toMatch(/^https:\/\//);
		});

		it("has an idea if it's a prototype, and only then", () => {
			if (project.kind === "prototype") expect(project.idea?.trim()).toBeTruthy();
			else expect(project.idea).toBeUndefined();
		});
	}
);

describe("all projects", () => {
	it("have unique slugs and images", () => {
		const slugs = projects.map((project) => project.slug);
		const images = projects.map((project) => project.image);
		expect(new Set(slugs).size).toBe(slugs.length);
		expect(new Set(images).size).toBe(images.length);
	});

	it(`feature at most ${MAX_FEATURED}`, () => {
		expect(projects.filter((project) => project.featured).length).toBeLessThanOrEqual(
			MAX_FEATURED
		);
	});
});

describe("work helpers", () => {
	const sample = [
		{ slug: "a", crafts: ["web"], kind: "client", featured: true },
		{ slug: "b", crafts: ["ai", "ux"], kind: "prototype", idea: "An idea" },
		{ slug: "c", crafts: ["ai"], kind: "client" },
	];

	it("filters by craft, or not at all", () => {
		expect(byCraft(sample, "ai").map((p) => p.slug)).toEqual(["b", "c"]);
		expect(byCraft(sample, null)).toBe(sample);
	});

	it("splits featured from the rest, keeping order", () => {
		const { featured, rest } = split(sample);
		expect(featured.map((p) => p.slug)).toEqual(["a"]);
		expect(rest.map((p) => p.slug)).toEqual(["b", "c"]);
	});

	it("shows filters only once there are enough projects", () => {
		expect(canFilter(sample)).toBe(false);
		expect(canFilter([...sample, ...sample])).toBe(true);
	});

	it("lists only the labels in use, in key order", () => {
		expect(kindsIn(sample)).toEqual(["client", "prototype"]);
	});

	it("prefills /start with a prototype's crafts and idea", () => {
		const url = new URL(startHref(sample[1]), "https://example.com");
		expect(url.pathname).toBe("/start");
		expect(url.searchParams.getAll("need")).toEqual(["ai", "ux"]);
		expect(url.searchParams.get("idea")).toBe("An idea");
	});
});
