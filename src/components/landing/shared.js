import { useEffect, useState } from "react";
import { craftKeys, crafts } from "../../data/studio";

export const clamp = (v, min = 0, max = 1) => Math.min(max, Math.max(min, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (t) => t * t * (3 - 2 * t);

export const prefersReducedMotion = () =>
	window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- Activity colors ---------- */

const EMPTY = "#1b1e1e";
const mix = (from, to, t) => {
	const channel = (hex, i) => parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16);
	return (
		"#" +
		[0, 1, 2]
			.map((i) =>
				Math.round(lerp(channel(from, i), channel(to, i), t))
					.toString(16)
					.padStart(2, "0")
			)
			.join("")
	);
};

// Index 0 is an empty day, 4 is a full-send day.
export const ramps = Object.fromEntries(
	craftKeys.map((key) => [
		key,
		[0, 0.26, 0.48, 0.74, 1].map((t) => mix(EMPTY, crafts[key].color, t)),
	])
);

export const dayTotal = (day) => day.web + day.ux + day.ai;
export const mainCraft = (day) =>
	craftKeys.reduce((best, key) => (day[key] > day[best] ? key : best));

const level = (minutes) =>
	minutes === 0 ? 0 : 1 + [120, 240, 360].filter((t) => minutes >= t).length;

// With no filter a day takes the hue of its main craft. Filtered, it shows
// only the minutes spent on that craft.
export const dayColor = (day, filter) =>
	filter
		? ramps[filter][level(day[filter])]
		: ramps[mainCraft(day)][level(dayTotal(day))];

export const formatMinutes = (minutes) => {
	const h = Math.floor(minutes / 60);
	const m = minutes % 60;
	return h ? `${h}h ${m}m` : `${m}m`;
};

export const formatDate = (date, options) =>
	new Date(date).toLocaleDateString("en-US", { timeZone: "UTC", ...options });

/* ---------- Hooks ---------- */

// True once the element has been scrolled into view.
export const useSeen = (ref, threshold = 0.3) => {
	const [seen, setSeen] = useState(false);
	useEffect(() => {
		const observer = new IntersectionObserver(
			([entry]) => {
				if (!entry.isIntersecting) return;
				setSeen(true);
				observer.disconnect();
			},
			{ threshold }
		);
		observer.observe(ref.current);
		return () => observer.disconnect();
	}, [ref, threshold]);
	return seen;
};
