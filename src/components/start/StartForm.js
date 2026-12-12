import Script from "next/script";
import { useEffect, useId, useRef, useState } from "react";
import { FIELDS, NEEDS, TIMINGS, completed, validate } from "../../lib/start-form";
import Button from "../ui/Button";
import Mark, { RINGS } from "../ui/Mark";

const SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
const EMPTY = { needs: [], timing: "", idea: "", name: "", email: "" };

// Five fields draw six rings; the stone lands with the last one.
const ringsFor = (done) => Math.round((done / FIELDS.length) * RINGS.length);

// The studio's address comes from /api/contact once the page has loaded, so
// scrapers reading the HTML never see it. Until then (or if it isn't set) the
// lines that mention it are left out.
const useContactEmail = () => {
	const [email, setEmail] = useState(null);
	useEffect(() => {
		let live = true;
		fetch("/api/contact")
			.then((response) => (response.ok ? response.json() : {}))
			.then((data) => live && setEmail(data.email || null))
			.catch(() => {});
		return () => {
			live = false;
		};
	}, []);
	return email;
};

const EmailLink = ({ email }) => <a href={`mailto:${email}`}>{email}</a>;

// /work's "Start with this one" links to /start?need=ai&idea=..., which
// becomes the form's starting point.
const prefill = ({ need, idea } = {}) => ({
	...EMPTY,
	needs: [need].flat().filter((v) => NEEDS.some((o) => o.value === v)),
	idea: typeof idea === "string" ? idea : "",
});

const StartForm = ({ query }) => {
	const id = useId();
	const [values, setValues] = useState(() => prefill(query));
	const [touched, setTouched] = useState({});
	const [showAll, setShowAll] = useState(false);
	const [serverErrors, setServerErrors] = useState({});
	const [failure, setFailure] = useState("");
	const [status, setStatus] = useState("idle"); // idle | sending | sent
	const [token, setToken] = useState("");
	const startedAt = useRef(0);
	const trap = useRef(null);
	const widget = useRef(null);
	const widgetId = useRef(null);
	const sentHeading = useRef(null);
	const fields = useRef({});
	const contact = useContactEmail();

	useEffect(() => {
		startedAt.current = Date.now();
	}, []);

	useEffect(() => {
		if (status === "sent") sentHeading.current?.focus();
	}, [status]);

	const { errors: liveErrors } = validate(values);
	const errorFor = (field) =>
		serverErrors[field] || ((showAll || touched[field]) && liveErrors[field]);
	const done = completed(values);

	const set = (field, value) => {
		setValues((current) => ({ ...current, [field]: value }));
		setServerErrors((current) => ({ ...current, [field]: undefined }));
	};
	const toggleNeed = (value) =>
		set(
			"needs",
			values.needs.includes(value)
				? values.needs.filter((v) => v !== value)
				: [...values.needs, value]
		);
	const touch = (field) => setTouched((current) => ({ ...current, [field]: true }));

	const resetTurnstile = () => {
		if (widgetId.current !== null) window.turnstile?.reset(widgetId.current);
		setToken("");
	};

	const onSubmit = async (event) => {
		event.preventDefault();
		setFailure("");
		const { ok, errors } = validate(values);
		if (!ok) {
			setShowAll(true);
			fields.current[FIELDS.find((field) => errors[field])]?.focus();
			return;
		}

		setStatus("sending");
		try {
			const response = await fetch("/api/start", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					...values,
					startedAt: startedAt.current,
					website: trap.current?.value ?? "",
					turnstileToken: token,
				}),
			});
			const result = await response.json().catch(() => ({}));
			if (response.ok) {
				setStatus("sent");
				return;
			}
			if (result.errors) {
				setServerErrors(result.errors);
				setShowAll(true);
				fields.current[FIELDS.find((field) => result.errors[field])]?.focus();
			} else {
				setFailure(result.error || "Something went wrong on our end.");
			}
		} catch {
			setFailure("We couldn't reach our server. Check your connection.");
		}
		resetTurnstile();
		setStatus("idle");
	};

	const described = (field, hint) =>
		[hint && `${id}-${field}-hint`, errorFor(field) && `${id}-${field}-error`]
			.filter(Boolean)
			.join(" ") || undefined;
	const fieldError = (field) =>
		errorFor(field) ? (
			<p className="ca-error" id={`${id}-${field}-error`}>
				{errorFor(field)}
			</p>
		) : null;

	return (
		<div className="ca-start-body">
			<div className="ca-start-progress" aria-hidden="true">
				<Mark className="ca-start-mark" drawn={ringsFor(status === "sent" ? FIELDS.length : done)} />
				<p>
					{status === "sent" ? "Done." : `${done} of ${FIELDS.length}`}
				</p>
			</div>

			{status === "sent" ? (
				<section className="ca-start-sent" aria-labelledby={`${id}-sent`}>
					<h2 id={`${id}-sent`} ref={sentHeading} tabIndex={-1}>
						Deployed to our inbox.
					</h2>
					<p>
						We&apos;ll reply to <strong>{values.email}</strong>.
						{contact && (
							<>
								{" "}
								If it&apos;s been a couple of days, nudge us at{" "}
								<EmailLink email={contact} />.
							</>
						)}
					</p>
				</section>
			) : (
				<form className="ca-start-form" onSubmit={onSubmit} noValidate>
					<fieldset
						className="ca-field"
						data-invalid={Boolean(errorFor("needs"))}
						aria-describedby={described("needs", true)}
						onBlur={(event) => {
							if (!event.currentTarget.contains(event.relatedTarget)) touch("needs");
						}}
					>
						<legend>What do you need?</legend>
						<p className="ca-hint-text" id={`${id}-needs-hint`}>
							Pick any.
						</p>
						<div className="ca-chips">
							{NEEDS.map((option, i) => (
								<label className="ca-chip" key={option.value}>
									<input
										type="checkbox"
										name="needs"
										value={option.value}
										checked={values.needs.includes(option.value)}
										onChange={() => toggleNeed(option.value)}
										ref={i === 0 ? (el) => (fields.current.needs = el) : undefined}
									/>
									{option.label}
								</label>
							))}
						</div>
						{fieldError("needs")}
					</fieldset>

					<fieldset
						className="ca-field"
						data-invalid={Boolean(errorFor("timing"))}
						aria-describedby={described("timing")}
						onBlur={(event) => {
							if (!event.currentTarget.contains(event.relatedTarget)) touch("timing");
						}}
					>
						<legend>When?</legend>
						<div className="ca-chips">
							{TIMINGS.map((option, i) => (
								<label className="ca-chip" key={option.value}>
									<input
										type="radio"
										name="timing"
										value={option.value}
										checked={values.timing === option.value}
										onChange={() => set("timing", option.value)}
										ref={i === 0 ? (el) => (fields.current.timing = el) : undefined}
									/>
									{option.label}
								</label>
							))}
						</div>
						{fieldError("timing")}
					</fieldset>

					<div className="ca-field">
						<label className="ca-label" htmlFor={`${id}-idea`}>
							What&apos;s the idea?
						</label>
						<p className="ca-hint-text" id={`${id}-idea-hint`}>
							A sentence is plenty. A paragraph is better.
						</p>
						<textarea
							className="ca-input"
							id={`${id}-idea`}
							name="idea"
							value={values.idea}
							onChange={(event) => set("idea", event.target.value)}
							onBlur={() => touch("idea")}
							aria-invalid={Boolean(errorFor("idea"))}
							aria-describedby={described("idea", true)}
							ref={(el) => (fields.current.idea = el)}
						/>
						{fieldError("idea")}
					</div>

					<div className="ca-start-pair">
						<div className="ca-field">
							<label className="ca-label" htmlFor={`${id}-name`}>
								Your name
							</label>
							<input
								className="ca-input"
								id={`${id}-name`}
								name="name"
								autoComplete="name"
								value={values.name}
								onChange={(event) => set("name", event.target.value)}
								onBlur={() => touch("name")}
								aria-invalid={Boolean(errorFor("name"))}
								aria-describedby={described("name")}
								ref={(el) => (fields.current.name = el)}
							/>
							{fieldError("name")}
						</div>
						<div className="ca-field">
							<label className="ca-label" htmlFor={`${id}-email`}>
								Your email
							</label>
							<input
								className="ca-input"
								id={`${id}-email`}
								name="email"
								type="email"
								autoComplete="email"
								inputMode="email"
								value={values.email}
								onChange={(event) => set("email", event.target.value)}
								onBlur={() => touch("email")}
								aria-invalid={Boolean(errorFor("email"))}
								aria-describedby={described("email")}
								ref={(el) => (fields.current.email = el)}
							/>
							{fieldError("email")}
						</div>
					</div>

					<div className="ca-trap" aria-hidden="true">
						<label htmlFor={`${id}-website`}>Leave this empty</label>
						<input
							id={`${id}-website`}
							name="website"
							tabIndex={-1}
							autoComplete="off"
							ref={trap}
						/>
					</div>

					{SITE_KEY && (
						<>
							<Script
								src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
								strategy="afterInteractive"
								onReady={() => {
									if (!widget.current || widgetId.current !== null) return;
									widgetId.current = window.turnstile.render(widget.current, {
										sitekey: SITE_KEY,
										theme: "dark",
										callback: setToken,
										"expired-callback": () => setToken(""),
									});
								}}
							/>
							<div ref={widget} />
						</>
					)}

					{failure && (
						<div className="ca-alert" role="alert">
							<p>
								{failure} Everything you typed is still here.{" "}
								{contact ? (
									<>
										Try again, or email us at <EmailLink email={contact} />.
									</>
								) : (
									"Try again in a bit."
								)}
							</p>
						</div>
					)}

					<div className="ca-start-submit">
						<Button type="submit" disabled={status === "sending"}>
							{status === "sending" ? "Deploying…" : "Deploy it"}
						</Button>
						{contact && (
							<p>
								Rather email? <EmailLink email={contact} />
							</p>
						)}
					</div>
				</form>
			)}
		</div>
	);
};
export default StartForm;
