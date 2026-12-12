import { forwardRef, memo, useCallback, useMemo, useRef, useState } from "react";
import { craftKeys, crafts } from "../../data/studio";
import { dayTotal, formatDate, formatMinutes, mainCraft, ramps } from "./shared";

// The year is drawn as two halves: side by side on wide screens, stacked on
// phones, so every square stays visible without sideways scrolling.
const FIRST_HALF = 27 * 7;
const LIFT_RADIUS = 2.6;

const monthLabels = (days) =>
	days.reduce((labels, day, i) => {
		const isFirstWeek = day.date.slice(8) === "01";
		const column = Math.floor(i / 7) + 1;
		if (isFirstWeek) {
			labels.push({ column, text: formatDate(day.date, { month: "short" }) });
		}
		return labels;
	}, []);

const Half = memo(function Half({ days, colors, start, weeks }) {
	return (
		<div className="ca-half" style={{ "--weeks": weeks }}>
			<div className="ca-months" aria-hidden="true">
				{monthLabels(days).map(({ column, text }) => (
					<span key={text} style={{ gridColumnStart: column }}>
						{text}
					</span>
				))}
			</div>
			<div className="ca-cells">
				{days.map((day, i) => (
					<button
						type="button"
						key={day.date}
						className="ca-cell"
						data-cell={start + i}
						tabIndex={-1}
						style={{ "--c": colors[start + i] }}
						aria-label={`${formatDate(day.date, {
							month: "long",
							day: "numeric",
							year: "numeric",
						})}: ${formatMinutes(dayTotal(day))}`}
					/>
				))}
			</div>
		</div>
	);
});

const summarize = (days) => {
	let streak = 0;
	let longest = 0;
	for (const day of days) {
		streak = dayTotal(day) ? streak + 1 : 0;
		longest = Math.max(longest, streak);
	}
	const active = days.filter(dayTotal);
	const total = days.reduce((sum, day) => sum + dayTotal(day), 0);
	return {
		longest,
		average: active.length ? Math.round(total / active.length) : 0,
		biggest: Math.max(0, ...days.map(dayTotal)),
	};
};

const Activity = forwardRef(function Activity(
	{ activity, colors, filter, onFilter },
	gridRef
) {
	const { days } = activity;
	const [selected, setSelected] = useState(() => {
		// Start on the latest day with any work in it.
		for (let i = days.length - 1; i > 0; i--) if (dayTotal(days[i])) return i;
		return 0;
	});
	const lifted = useRef([]);
	const summary = useMemo(() => summarize(days), [days]);
	const halves = useMemo(
		() => [days.slice(0, FIRST_HALF), days.slice(FIRST_HALF)],
		[days]
	);

	const cellAt = (index) =>
		gridRef.current.querySelector(`[data-cell="${index}"]`);

	// Raise the squares around the cursor. Done directly on the elements so
	// moving the mouse never re-renders the whole grid.
	const lift = useCallback(
		(index) => {
			lifted.current.forEach((cell) => cell.style.removeProperty("--lift"));
			lifted.current = [];
			if (index === null) return;
			const column = Math.floor(index / 7);
			const row = index % 7;
			for (let dx = -2; dx <= 2; dx++) {
				for (let dy = -2; dy <= 2; dy++) {
					const [c, r] = [column + dx, row + dy];
					const reach = 1 - Math.hypot(dx, dy) / LIFT_RADIUS;
					if (c < 0 || r < 0 || r > 6 || reach <= 0) continue;
					const cell = cellAt(c * 7 + r);
					if (!cell) continue;
					cell.style.setProperty("--lift", reach.toFixed(2));
					lifted.current.push(cell);
				}
			}
		},
		// eslint-disable-next-line react-hooks/exhaustive-deps
		[]
	);

	const pick = (event) => {
		const index = event.target.dataset.cell;
		if (index === undefined) return;
		setSelected(Number(index));
		lift(Number(index));
	};

	const onKeyDown = (event) => {
		const step = { ArrowLeft: -7, ArrowRight: 7, ArrowUp: -1, ArrowDown: 1 }[
			event.key
		];
		if (!step) return;
		event.preventDefault();
		const next = Math.min(days.length - 1, Math.max(0, selected + step));
		cellAt(next).focus({ preventScroll: true });
	};

	const day = days[selected];
	const total = dayTotal(day);

	return (
		<section className="ca-activity" aria-labelledby="activity-title">
			<div className="ca-wrap">
				<div className="ca-section-head">
					<h2 id="activity-title">Here are the receipts.</h2>
					<p>
						Every square is a day in the editor, colored by what we worked on
						most. The brighter the square, the longer the day and the colder
						the dinner.
					</p>
				</div>

				<div className="ca-filters" role="group" aria-label="Filter by type of work">
					<button
						type="button"
						aria-pressed={filter === null}
						onClick={() => onFilter(null)}
					>
						Everything
					</button>
					{craftKeys.map((key) => (
						<button
							type="button"
							key={key}
							aria-pressed={filter === key}
							onClick={() => onFilter(filter === key ? null : key)}
						>
							{crafts[key].label}
							<span className="ca-ramp" aria-hidden="true">
								{ramps[key].slice(1).map((color) => (
									<i key={color} style={{ background: color }} />
								))}
							</span>
						</button>
					))}
				</div>

				<div
					className="ca-grid"
					ref={gridRef}
					tabIndex={0}
					role="group"
					aria-label="Coding activity, last 12 months. Use the arrow keys to move between days."
					onPointerOver={pick}
					onPointerLeave={() => lift(null)}
					onFocus={(event) =>
						event.target === gridRef.current
							? lift(selected)
							: pick(event)
					}
					onBlur={() => lift(null)}
					onKeyDown={onKeyDown}
				>
					{halves.map((half, i) => (
						<Half
							key={i}
							days={half}
							colors={colors}
							start={i * FIRST_HALF}
							weeks={i ? 26 : 27}
						/>
					))}
				</div>

				<div className="ca-readout">
					<div className="ca-day">
						<p>
							{formatDate(day.date, {
								weekday: "long",
								month: "long",
								day: "numeric",
							})}
						</p>
						<strong>{total ? formatMinutes(total) : "Touched grass"}</strong>
					</div>
					<dl className="ca-split">
						{craftKeys.map((key) => (
							<div key={key} data-main={total > 0 && mainCraft(day) === key}>
								<dt>{crafts[key].label}</dt>
								<dd>
									<span
										className="ca-bar"
										style={{
											"--c": crafts[key].color,
											"--v": summary.biggest ? day[key] / summary.biggest : 0,
										}}
									/>
									{formatMinutes(day[key])}
								</dd>
							</div>
						))}
					</dl>
					<dl className="ca-facts">
						<div>
							<dt>Longest streak</dt>
							<dd>{summary.longest} days</dd>
						</div>
						<div>
							<dt>Average day on</dt>
							<dd>{formatMinutes(summary.average)}</dd>
						</div>
						<div>
							<dt>Biggest day</dt>
							<dd>{formatMinutes(summary.biggest)}</dd>
						</div>
					</dl>
				</div>
			</div>
		</section>
	);
});
export default Activity;
