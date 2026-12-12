import { describe, expect, it } from "vitest";
import {
	clamp,
	dayColor,
	dayTotal,
	formatMinutes,
	mainCraft,
	ramps,
} from "../../src/components/landing/shared";
import {
	MAX_WIDTH,
	MIN_WIDTH,
	lineWidth,
	solveStretch,
} from "../../src/components/landing/stretch";
import { crafts, headline, studio } from "../../src/data/studio";

describe("activity colors", () => {
	const day = { date: "2026-12-12", web: 200, ux: 30, ai: 10 };

	it("picks the craft with the most minutes", () => {
		expect(mainCraft(day)).toBe("web");
		expect(dayTotal(day)).toBe(240);
	});

	it("ends each ramp on the craft's own color", () => {
		for (const key of Object.keys(crafts)) {
			expect(ramps[key]).toHaveLength(5);
			expect(ramps[key][4]).toBe(crafts[key].color);
		}
	});

	it("shows an empty day as the empty shade", () => {
		const empty = { date: "2026-12-12", web: 0, ux: 0, ai: 0 };
		expect(dayColor(empty)).toBe(ramps.web[0]);
	});

	it("colors by total unfiltered and by one craft filtered", () => {
		expect(dayColor(day)).toBe(ramps.web[3]); // 240 min
		expect(dayColor(day, "ux")).toBe(ramps.ux[1]); // 30 min
	});
});

describe("formatting", () => {
	it("formats minutes", () => {
		expect(formatMinutes(45)).toBe("45m");
		expect(formatMinutes(125)).toBe("2h 5m");
	});

	it("clamps", () => {
		expect(clamp(-1)).toBe(0);
		expect(clamp(2)).toBe(1);
		expect(clamp(5, 0, 10)).toBe(5);
	});
});

describe("stretchy headline", () => {
	// A fake font: every letter is 0.5em at 50% width and 1em at 150%.
	const table = Array.from({ length: 6 }, () => [0.5, 0.625, 0.75, 0.875, 1]);

	it("fills the target width", () => {
		const target = 4.5;
		const stretches = solveStretch(table, [0, 0, 0, 0, 0, 0], target);
		const width = table.reduce((sum, row, i) => {
			const one = [row];
			return sum + lineWidth(one, stretches[i]);
		}, 0);
		expect(width).toBeCloseTo(target, 2);
	});

	it("never leaves the font's width axis", () => {
		const stretches = solveStretch(table, [1, 0, 0.5, 0, 1, 0], 100);
		for (const s of stretches) {
			expect(s).toBeGreaterThanOrEqual(MIN_WIDTH);
			expect(s).toBeLessThanOrEqual(MAX_WIDTH);
		}
	});
});

describe("studio data", () => {
	it("keeps the logo O in every headline layout", () => {
		expect(headline.lines.join("")).toContain("*");
		expect(headline.portrait.join("")).toContain("*");
		expect(headline.lines.join(" ").replace("*", "O")).toBe(
			headline.portrait.join(" ").replace("*", "O")
		);
	});

	it("links nav items to site pages", () => {
		for (const item of studio.nav) expect(item.href).toMatch(/^\//);
	});

	it("links socials over https", () => {
		for (const item of studio.socials) expect(item.href).toMatch(/^https:\/\//);
	});
});
