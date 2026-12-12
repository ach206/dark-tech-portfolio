import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Activity from "./Activity";
import Finale from "./Finale";
import Hero from "./Hero";
import Nav from "../ui/Nav";
import Services from "./Services";
import { dayColor, prefersReducedMotion } from "./shared";
import Stats from "./Stats";

const Landing = ({ activity, years }) => {
	const { days } = activity;
	const canvas = useRef(null);
	const heroSlot = useRef(null);
	const footerSlot = useRef(null);
	const grid = useRef(null);
	const scene = useRef(null);
	const [filter, setFilter] = useState(null);
	const [live, setLive] = useState(false); // is the 3D scene running?

	const colors = useMemo(
		() => days.map((day) => dayColor(day, filter)),
		[days, filter]
	);
	const latestColors = useRef(colors);
	useEffect(() => {
		latestColors.current = colors;
		scene.current?.setColors(colors);
	}, [colors]);

	// three.js loads after the page is readable. If WebGL is missing or dies,
	// the flat SVG logo and the plain chart are already there underneath.
	useEffect(() => {
		let cancelled = false;
		const element = canvas.current;
		const stop = () => {
			scene.current?.destroy();
			scene.current = null;
			setLive(false);
		};
		import("./scene")
			.then(({ createScene }) => {
				if (cancelled) return;
				scene.current = createScene({
					canvas: element,
					heroSlot,
					footerSlot: footerSlot.current,
					grid: grid.current,
					days,
					colors: latestColors.current,
					reducedMotion: prefersReducedMotion(),
				});
				setLive(true);
			})
			.catch((error) => console.warn("3D scene unavailable:", error));
		element.addEventListener("webglcontextlost", stop);
		return () => {
			cancelled = true;
			element.removeEventListener("webglcontextlost", stop);
			stop();
		};
	}, [days]);

	const pulse = useCallback(() => scene.current?.pulse(), []);

	return (
		<div className="ca" data-live={live}>
			<Nav />
			<canvas className="ca-canvas" ref={canvas} aria-hidden="true" />
			<main>
				<Hero ref={heroSlot} onPulse={pulse} />
				<Activity
					ref={grid}
					activity={activity}
					colors={colors}
					filter={filter}
					onFilter={setFilter}
				/>
				<Services />
				<Stats
					years={years}
					year={activity.year}
					minutes={activity.minutesThisYear}
				/>
			</main>
			<Finale ref={footerSlot} onPulse={pulse} />
		</div>
	);
};
export default Landing;
