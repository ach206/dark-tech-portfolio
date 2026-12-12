// Server-side source for the activity chart and the "minutes this year" stat.
//
// Today this returns generated sample data. To go live with WakaTime, replace
// `loadMinutes` with a call to its summaries endpoint (from getStaticProps, so
// the API key never reaches the browser), sort each day's projects into
// web / ux / ai. Nothing in the UI has to change.
//
// BEFORE LAUNCH: the page presents these numbers as real. Wire this up first.

const DAY = 86400000;
const WEEKS = 53;
const TIME_ZONE = "America/Chicago"; // decides when a new day starts
const iso = (time) => new Date(time).toISOString().slice(0, 10);

// Stable pseudo-random number in [0, 1) for a string, so a date always gets
// the same value no matter when the page is rebuilt.
const rand = (text) => {
	let h = 2166136261;
	for (let i = 0; i < text.length; i++) {
		h = Math.imul(h ^ text.charCodeAt(i), 16777619);
	}
	h = Math.imul(h ^ (h >>> 15), 2246822507);
	h = Math.imul(h ^ (h >>> 13), 3266489909);
	return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};

const sampleDay = (time) => {
	const date = iso(time);
	const dayNumber = Math.floor(time / DAY);
	const week = Math.floor((dayNumber + 4) / 7);
	const weekday = new Date(time).getUTCDay();
	const weekend = weekday === 0 || weekday === 6;

	const onBreak = rand(`break${week}`) < 0.06;
	const dayOff = rand(`off${date}`) < (weekend ? 0.55 : 0.05);
	if (onBreak || dayOff) return { date, web: 0, ux: 0, ai: 0 };

	const sprint = 0.65 + 0.35 * Math.sin(dayNumber / 13);
	const total =
		(weekend ? 150 : 410) * (0.35 + 0.65 * sprint) * (0.5 + rand(date) * 0.8);

	// Each stretch of two weeks leans towards one kind of work.
	const lean = Math.floor(rand(`lean${Math.floor(week / 2)}`) * 3);
	const parts = ["web", "ux", "ai"].map(
		(craft, i) => rand(craft + date) * (i === lean ? 2.4 : 0.9) + 0.05
	);
	const sum = parts[0] + parts[1] + parts[2];
	const [web, ux, ai] = parts.map((p) => Math.round((p / sum) * total));
	return { date, web, ux, ai };
};

const loadMinutes = async (from, to) => {
	const days = [];
	for (let t = from; t <= to; t += DAY) days.push(sampleDay(t));
	return days;
};

const todayIso = () =>
	new Intl.DateTimeFormat("en-CA", { timeZone: TIME_ZONE }).format(new Date());

// Full years since an ISO date. Ticks over on the anniversary.
export const yearsSince = (start, now = todayIso()) =>
	Number(now.slice(0, 4)) -
	Number(start.slice(0, 4)) -
	(now.slice(5) < start.slice(5) ? 1 : 0);

export const getActivity = async () => {
	const today = Date.parse(todayIso());
	const yearStart = Date.UTC(new Date(today).getUTCFullYear(), 0, 1);
	const thisSunday = today - new Date(today).getUTCDay() * DAY;
	const gridStart = thisSunday - (WEEKS - 1) * 7 * DAY;

	const all = await loadMinutes(Math.min(gridStart, yearStart), today);
	const total = (d) => d.web + d.ux + d.ai;

	return {
		days: all.filter((d) => d.date >= iso(gridStart)),
		year: new Date(today).getUTCFullYear(),
		minutesThisYear: all
			.filter((d) => d.date >= iso(yearStart))
			.reduce((sum, d) => sum + total(d), 0),
	};
};
