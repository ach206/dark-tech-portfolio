import { afterEach, describe, expect, it, vi } from "vitest";
import { getActivity, yearsSince } from "../../src/lib/activity";

describe("yearsSince", () => {
	it("counts full years", () => {
		expect(yearsSince("2019-08-01", "2026-12-12")).toBe(7);
	});

	it("ticks over on the anniversary, not before", () => {
		expect(yearsSince("2019-08-01", "2026-07-31")).toBe(6);
		expect(yearsSince("2019-08-01", "2026-08-01")).toBe(7);
	});
});

describe("getActivity", () => {
	afterEach(() => vi.useRealTimers());

	const at = async (now) => {
		vi.useFakeTimers({ now: new Date(now) });
		return getActivity();
	};

	it("covers 53 full weeks, Sunday to today", async () => {
		const { days } = await at("2026-12-12T18:00:00Z");
		expect(new Date(days[0].date).getUTCDay()).toBe(0);
		expect(days.at(-1).date).toBe("2026-12-12");
		expect(days.length).toBe(52 * 7 + 7);
	});

	it("gives every day whole, non-negative minutes per craft", async () => {
		const { days } = await at("2026-12-12T18:00:00Z");
		for (const day of days) {
			for (const craft of ["web", "ux", "ai"]) {
				expect(Number.isInteger(day[craft])).toBe(true);
				expect(day[craft]).toBeGreaterThanOrEqual(0);
			}
		}
	});

	it("sums this year's minutes from January 1", async () => {
		const { year, days, minutesThisYear } = await at("2026-12-12T18:00:00Z");
		expect(year).toBe(2026);
		const fromGrid = days
			.filter((d) => d.date >= "2026-01-01")
			.reduce((sum, d) => sum + d.web + d.ux + d.ai, 0);
		expect(minutesThisYear).toBe(fromGrid);
	});

	it("leaves last year out of the yearly total in early January", async () => {
		const { days, minutesThisYear } = await at("2026-01-03T18:00:00Z");
		expect(days[0].date < "2026-01-01").toBe(true);
		const january = days
			.filter((d) => d.date >= "2026-01-01")
			.reduce((sum, d) => sum + d.web + d.ux + d.ai, 0);
		expect(minutesThisYear).toBe(january);
	});

	it("starts a new day in Chicago, not UTC", async () => {
		// 03:00 UTC on Dec 13 is still the evening of Dec 12 in Chicago.
		const { days } = await at("2026-12-13T03:00:00Z");
		expect(days.at(-1).date).toBe("2026-12-12");
	});

	it("returns the same numbers on every rebuild", async () => {
		const first = await at("2026-12-12T18:00:00Z");
		vi.useRealTimers();
		const second = await at("2026-12-12T18:00:00Z");
		expect(second).toEqual(first);
	});
});
