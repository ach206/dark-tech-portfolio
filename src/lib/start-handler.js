import { buildEmail, validate } from "./start-form";

// Anyone filling in the whole form faster than this is a bot.
export const MIN_FILL_MS = 3000;

const TURNSTILE_URL = "https://challenges.cloudflare.com/turnstile/v0/siteverify";

// Asks Cloudflare whether the Turnstile token came from a person.
export const verifyTurnstile = async ({ secret, token, ip }) => {
	if (!token) return false;
	const body = new URLSearchParams({ secret, response: token });
	if (ip) body.set("remoteip", ip);
	try {
		const response = await fetch(TURNSTILE_URL, { method: "POST", body });
		const result = await response.json();
		return result.success === true;
	} catch {
		return false;
	}
};

/**
 * Handles POST /api/start. Everything it talks to is passed in, so tests can
 * stand in for Resend, Cloudflare and the clock.
 *
 * env: RESEND_API_KEY, RESEND_FROM and CONTACT_EMAIL (the inbox) are all
 * needed to send. TURNSTILE_SECRET_KEY is optional; without it Turnstile is
 * skipped.
 */
export const createStartHandler = ({
	env,
	send,
	verifyHuman = verifyTurnstile,
	now = Date.now,
	log = console,
}) =>
	async function handler(req, res) {
		if (req.method !== "POST") {
			res.setHeader("Allow", "POST");
			return res.status(405).json({ error: "Use POST." });
		}
		const body = req.body && typeof req.body === "object" ? req.body : {};

		// Bots fill in the hidden field, or the whole form at once. Tell them it
		// worked so they don't try again, and send nothing.
		const startedAt = Number(body.startedAt);
		if (body.website || !startedAt || now() - startedAt < MIN_FILL_MS) {
			log.warn("start: dropped a likely bot submission");
			return res.status(200).json({ ok: true });
		}

		const { values, errors, ok } = validate(body);
		if (!ok) return res.status(400).json({ errors });

		if (env.TURNSTILE_SECRET_KEY) {
			const human = await verifyHuman({
				secret: env.TURNSTILE_SECRET_KEY,
				token: body.turnstileToken,
				ip: req.headers["x-forwarded-for"]?.split(",")[0]?.trim(),
			});
			if (!human) {
				return res.status(400).json({
					error: "We couldn't confirm you're a person. Give it another go.",
				});
			}
		}

		if (!env.RESEND_API_KEY || !env.RESEND_FROM || !env.CONTACT_EMAIL) {
			log.error("start: RESEND_API_KEY, RESEND_FROM or CONTACT_EMAIL is not set");
			return res.status(503).json({
				error: "Our form isn't plugged in yet.",
			});
		}

		const mail = buildEmail(values);
		const { error } = await send({
			from: env.RESEND_FROM,
			to: env.CONTACT_EMAIL,
			subject: mail.subject,
			text: mail.text,
			replyTo: mail.replyTo,
		});
		if (error) {
			log.error("start: Resend refused the email", error);
			return res.status(502).json({
				error: "Our inbox didn't pick up.",
			});
		}
		return res.status(200).json({ ok: true });
	};
