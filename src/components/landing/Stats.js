import { useEffect, useRef, useState } from "react";
import { stats } from "../../data/studio";
import { prefersReducedMotion, useSeen } from "./shared";
import { Toggle, ToggleGroup } from "../ui/Toggles";

const UNITS = [
	{ id: "minutes", label: "Minutes", per: 1, text: "minutes of programming" },
	{ id: "hours", label: "Hours", per: 60, text: "hours of programming" },
	{
		id: "episodes",
		label: "Sitcom episodes",
		per: 22,
		text: "sitcom episodes we missed",
	},
];

// Counts from the number on screen to the next one.
const useCount = (value, running) => {
	const [shown, setShown] = useState(value);
	const current = useRef(0);
	useEffect(() => {
		if (!running) return;
		if (prefersReducedMotion()) {
			setShown(value);
			return;
		}
		const from = current.current;
		const start = performance.now();
		let frame = requestAnimationFrame(function step(now) {
			const t = Math.min(1, Math.max(0, (now - start) / 1100));
			current.current = Math.round(from + (value - from) * (1 - (1 - t) ** 4));
			setShown(current.current);
			if (t < 1) frame = requestAnimationFrame(step);
		});
		return () => cancelAnimationFrame(frame);
	}, [value, running]);
	return shown;
};

// Widest a number can get in the big type, in em, so it always fits its column.
const widthInEm = (number) =>
	[...number.toLocaleString("en-US")].reduce(
		(sum, character) => sum + (character === "," ? 0.37 : 0.79),
		0
	);

const Projects = ({ count, seen }) => (
	<div className="ca-stones" data-seen={seen} aria-hidden="true">
		{Array.from({ length: count }, (_, i) => (
			<svg key={i} viewBox="0 0 20 18" style={{ "--i": i }}>
				<path d="M10 0 20 18H0Z" />
			</svg>
		))}
	</div>
);

const Years = ({ count, seen }) => (
	<svg
		className="ca-years"
		data-seen={seen}
		viewBox="-100 -100 200 200"
		aria-hidden="true"
	>
		{Array.from({ length: count }, (_, i) => {
			const step = 80 / count;
			return (
				<circle
					key={i}
					r={18 + step * i}
					strokeWidth={step * 0.5}
					pathLength="1"
					style={{ "--i": i }}
				/>
			);
		})}
	</svg>
);

const Stats = ({ years, year, minutes }) => {
	const section = useRef(null);
	const seen = useSeen(section, 0.2);
	const [unit, setUnit] = useState(UNITS[0]);
	const time = useCount(Math.round(minutes / unit.per), seen);
	const projects = useCount(stats.projects, seen);
	const yearsShown = useCount(years, seen);

	return (
		<section className="ca-stats" ref={section} aria-labelledby="stats-title">
			<div className="ca-wrap">
				<h2 id="stats-title">Do the math.</h2>
				<div
					className="ca-stat-time"
					style={{ "--em": widthInEm(minutes).toFixed(2) }}
				>
					<strong>{time.toLocaleString("en-US")}</strong>
					<div className="ca-stat-line">
						<p>
							{unit.text} in {year}
						</p>
						<ToggleGroup label="Show time as" className="ca-units">
							{UNITS.map((option) => (
								<Toggle
									key={option.id}
									pressed={unit === option}
									onClick={() => setUnit(option)}
								>
									{option.label}
								</Toggle>
							))}
						</ToggleGroup>
					</div>
				</div>
				<div className="ca-stat-pair">
					<div className="ca-stat">
						<div>
							<strong>{projects}</strong>
							<p>projects worked on. At least one has a file called final_v2_REAL.</p>
						</div>
						<Projects count={stats.projects} seen={seen} />
					</div>
					<div className="ca-stat">
						<div>
							<strong>{yearsShown}</strong>
							<p>years as a software engineer. Still googles how to center a div.</p>
						</div>
						<Years count={years} seen={seen} />
					</div>
				</div>
			</div>
		</section>
	);
};
export default Stats;
