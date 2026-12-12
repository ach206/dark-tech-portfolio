import { describe, expect, it } from "vitest";
import { community, press, recognition, talks } from "../../src/data/credits";

const thisYear = new Date().getFullYear();

describe.each([
	["talks", talks, ["year", "event", "title", "format"]],
	["recognition", recognition, ["year", "name", "detail"]],
	["press", press, ["year", "name"]],
	["community", community, ["name", "role"]],
])("%s", (_, list, fields) => {
	it("fills in every field", () => {
		for (const item of list) {
			for (const field of fields) expect(String(item[field] ?? "").trim()).toBeTruthy();
		}
	});

	it("uses sensible years, newest first", () => {
		const years = list.map((item) => item.year).filter(Boolean);
		for (const year of years) {
			expect(year).toBeGreaterThanOrEqual(2010);
			expect(year).toBeLessThanOrEqual(thisYear);
		}
		expect(years).toEqual([...years].sort((a, b) => b - a));
	});

	it("links only to https addresses", () => {
		for (const item of list) {
			if (item.url !== undefined) expect(item.url).toMatch(/^https:\/\//);
		}
	});
});
