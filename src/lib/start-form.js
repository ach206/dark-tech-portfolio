// The /start form: its options, its rules and the email it becomes. Shared by
// the page (to check as you type) and the API route (to check again).

export const NEEDS = [
	{ value: "web", label: "Web" },
	{ value: "ux", label: "UX" },
	{ value: "ai", label: "AI" },
	{ value: "unsure", label: "Not sure yet" },
];

export const TIMINGS = [
	{ value: "asap", label: "As soon as possible" },
	{ value: "soon", label: "In the next 1–3 months" },
	{ value: "later", label: "Later this year" },
	{ value: "exploring", label: "Just exploring" },
];

// The fields in the order they're filled in. Each completed one draws a ring.
export const FIELDS = ["needs", "timing", "idea", "name", "email"];

export const LIMITS = { idea: 5000, name: 100, email: 254 };
const MIN_IDEA = 10;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const labelOf = (list, value) => list.find((o) => o.value === value)?.label;

const text = (value) => (typeof value === "string" ? value.trim() : "");

// Cleans up what was sent and says what's wrong with it, field by field.
export const validate = (input = {}) => {
	const needs = Array.isArray(input.needs)
		? [...new Set(input.needs)].filter((v) => labelOf(NEEDS, v))
		: [];
	const values = {
		needs,
		timing: labelOf(TIMINGS, input.timing) ? input.timing : "",
		idea: text(input.idea),
		name: text(input.name),
		email: text(input.email),
	};

	const errors = {};
	if (!values.needs.length) errors.needs = "Pick at least one. “Not sure yet” counts.";
	if (!values.timing) errors.timing = "Pick a rough timeline.";
	if (values.idea.length < MIN_IDEA)
		errors.idea = "Give us at least a sentence about the idea.";
	else if (values.idea.length > LIMITS.idea)
		errors.idea = `Keep it under ${LIMITS.idea.toLocaleString("en-US")} characters. We'll get the rest on a call.`;
	if (!values.name) errors.name = "What should we call you?";
	else if (values.name.length > LIMITS.name) errors.name = "That name is too long for us.";
	if (!EMAIL.test(values.email) || values.email.length > LIMITS.email)
		errors.email = "We need a working email to reply to.";

	return { values, errors, ok: Object.keys(errors).length === 0 };
};

// How many fields are done, for the rings. Uses the same rules as `validate`.
export const completed = (input) => {
	const { errors } = validate(input);
	return FIELDS.filter((field) => !errors[field]).length;
};

// The email that lands in the inbox. Replying goes straight to the sender.
export const buildEmail = ({ needs, timing, idea, name, email }) => {
	const needLabels = needs.map((v) => labelOf(NEEDS, v));
	return {
		subject: `New project from ${name}: ${needLabels.join(", ")}`,
		replyTo: email,
		text: [
			`Name: ${name}`,
			`Email: ${email}`,
			`Needs: ${needLabels.join(", ")}`,
			`When: ${labelOf(TIMINGS, timing)}`,
			"",
			"The idea:",
			idea,
		].join("\n"),
	};
};
