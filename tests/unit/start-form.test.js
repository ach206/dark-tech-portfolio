import { describe, expect, it } from "vitest";
import { buildEmail, completed, validate } from "../../src/lib/start-form";

const good = {
	needs: ["web", "ai"],
	timing: "soon",
	idea: "A booking site for my bakery.",
	name: "Sam",
	email: "sam@example.com",
};

describe("validate", () => {
	it("accepts a complete form", () => {
		const { ok, errors, values } = validate(good);
		expect(ok).toBe(true);
		expect(errors).toEqual({});
		expect(values).toEqual(good);
	});

	it("explains every missing field", () => {
		const { ok, errors } = validate({});
		expect(ok).toBe(false);
		expect(Object.keys(errors).sort()).toEqual(
			["email", "idea", "name", "needs", "timing"].sort()
		);
	});

	it("trims text and drops unknown or repeated options", () => {
		const { values } = validate({
			...good,
			needs: ["web", "web", "blockchain"],
			timing: "yesterday",
			name: "  Sam  ",
		});
		expect(values.needs).toEqual(["web"]);
		expect(values.timing).toBe("");
		expect(values.name).toBe("Sam");
	});

	it("rejects a bad email and a too-short idea", () => {
		const { errors } = validate({ ...good, email: "sam@", idea: "hi" });
		expect(errors.email).toBeTruthy();
		expect(errors.idea).toBeTruthy();
	});

	it("rejects text past the limits", () => {
		const { errors } = validate({
			...good,
			idea: "x".repeat(5001),
			name: "x".repeat(101),
		});
		expect(errors.idea).toMatch(/under 5,000/);
		expect(errors.name).toBeTruthy();
	});

	it("ignores values of the wrong type", () => {
		const { errors } = validate({ ...good, needs: "web", name: 42 });
		expect(errors.needs).toBeTruthy();
		expect(errors.name).toBeTruthy();
	});
});

describe("completed", () => {
	it("counts finished fields", () => {
		expect(completed({})).toBe(0);
		expect(completed({ needs: ["ux"] })).toBe(1);
		expect(completed(good)).toBe(5);
	});
});

describe("buildEmail", () => {
	it("puts the sender in reply-to and spells out the choices", () => {
		const mail = buildEmail(validate(good).values);
		expect(mail.replyTo).toBe("sam@example.com");
		expect(mail.subject).toBe("New project from Sam: Web, AI");
		expect(mail.text).toContain("When: In the next 1–3 months");
		expect(mail.text).toContain("A booking site for my bakery.");
	});
});
