import { describe, expect, it, vi } from "vitest";
import { MIN_FILL_MS, createStartHandler } from "../../src/lib/start-handler";

const NOW = 1_800_000_000_000;
const form = {
	needs: ["ux"],
	timing: "asap",
	idea: "Redesign our onboarding flow.",
	name: "Ada",
	email: "ada@example.com",
	startedAt: NOW - 60_000,
};
const configured = {
	RESEND_API_KEY: "re_test",
	RESEND_FROM: "Creative Ambition <start@mail.example.com>",
};

const call = async ({ body = form, method = "POST", env = configured, ...deps } = {}) => {
	const send = deps.send ?? vi.fn(async () => ({ data: { id: "1" }, error: null }));
	const verifyHuman = deps.verifyHuman ?? vi.fn(async () => true);
	const log = { warn: vi.fn(), error: vi.fn() };
	const handler = createStartHandler({
		env,
		to: "hello@example.com",
		send,
		verifyHuman,
		now: () => NOW,
		log,
	});
	const res = {
		statusCode: 0,
		headers: {},
		body: null,
		status(code) {
			this.statusCode = code;
			return this;
		},
		json(data) {
			this.body = data;
			return this;
		},
		setHeader(name, value) {
			this.headers[name] = value;
		},
	};
	await handler({ method, body, headers: {} }, res);
	return { res, send, verifyHuman, log };
};

describe("POST /api/start", () => {
	it("sends a valid submission to the inbox, replying to the sender", async () => {
		const { res, send } = await call();
		expect(res.statusCode).toBe(200);
		expect(res.body).toEqual({ ok: true });
		expect(send).toHaveBeenCalledWith(
			expect.objectContaining({
				from: configured.RESEND_FROM,
				to: "hello@example.com",
				replyTo: "ada@example.com",
				subject: "New project from Ada: UX",
			})
		);
	});

	it("uses CONTACT_TO when it's set", async () => {
		const { send } = await call({ env: { ...configured, CONTACT_TO: "other@example.com" } });
		expect(send.mock.calls[0][0].to).toBe("other@example.com");
	});

	it("only accepts POST", async () => {
		const { res, send } = await call({ method: "GET" });
		expect(res.statusCode).toBe(405);
		expect(res.headers.Allow).toBe("POST");
		expect(send).not.toHaveBeenCalled();
	});

	it("returns each field's error and sends nothing", async () => {
		const { res, send } = await call({ body: { ...form, email: "nope" } });
		expect(res.statusCode).toBe(400);
		expect(Object.keys(res.body.errors)).toEqual(["email"]);
		expect(send).not.toHaveBeenCalled();
	});

	it("quietly drops a filled-in honeypot", async () => {
		const { res, send } = await call({ body: { ...form, website: "spam.biz" } });
		expect(res.statusCode).toBe(200);
		expect(send).not.toHaveBeenCalled();
	});

	it("quietly drops a form filled in too fast, or with no start time", async () => {
		const fast = await call({ body: { ...form, startedAt: NOW - MIN_FILL_MS + 1 } });
		expect(fast.res.statusCode).toBe(200);
		expect(fast.send).not.toHaveBeenCalled();

		const missing = await call({ body: { ...form, startedAt: undefined } });
		expect(missing.res.statusCode).toBe(200);
		expect(missing.send).not.toHaveBeenCalled();
	});

	it("checks Turnstile when a secret is set", async () => {
		const env = { ...configured, TURNSTILE_SECRET_KEY: "secret" };
		const passed = await call({ env, body: { ...form, turnstileToken: "t" } });
		expect(passed.verifyHuman).toHaveBeenCalledWith(
			expect.objectContaining({ secret: "secret", token: "t" })
		);
		expect(passed.res.statusCode).toBe(200);

		const failed = await call({ env, verifyHuman: vi.fn(async () => false) });
		expect(failed.res.statusCode).toBe(400);
		expect(failed.res.body.error).toMatch(/person/);
		expect(failed.send).not.toHaveBeenCalled();
	});

	it("skips Turnstile without a secret", async () => {
		const { verifyHuman, res } = await call();
		expect(verifyHuman).not.toHaveBeenCalled();
		expect(res.statusCode).toBe(200);
	});

	it("says so when Resend isn't set up", async () => {
		const { res, send, log } = await call({ env: {} });
		expect(res.statusCode).toBe(503);
		expect(send).not.toHaveBeenCalled();
		expect(log.error).toHaveBeenCalled();
	});

	it("reports a Resend failure", async () => {
		const send = vi.fn(async () => ({ data: null, error: { message: "bad from" } }));
		const { res, log } = await call({ send });
		expect(res.statusCode).toBe(502);
		expect(log.error).toHaveBeenCalled();
	});
});
