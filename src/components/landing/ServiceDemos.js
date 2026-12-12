import { useRef, useState } from "react";
import { clamp, smooth } from "./shared";
import { Toggle, ToggleGroup } from "../ui/Toggles";

/* ---------- Web: a tiny site you can resize ---------- */

// What the site is pretending to be at each width, and what we have to say.
const SCREENS = [
	{
		from: 90,
		name: "Laptop",
		headline: "Works on my machine.",
		text: "Drag the edge to shrink the screen.",
	},
	{
		from: 73,
		name: "Tablet",
		headline: "Works on your tablet.",
		text: "Keep going.",
	},
	{
		from: 0,
		name: "Phone",
		headline: "Works on your phone, too.",
		text: "No pinching, no zooming, no squinting.",
	},
];

export const WebDemo = () => {
	const frame = useRef(null);
	const [width, setWidth] = useState(100);
	const screen = SCREENS.find(({ from }) => width >= from);
	const set = (value) => {
		// Never narrower than 150px, so it stays legible on small screens.
		const floor = Math.max(38, (150 / frame.current.clientWidth) * 100);
		setWidth(Math.round(clamp(value, floor, 100)));
	};

	const drag = (event) => {
		if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
		const box = frame.current.getBoundingClientRect();
		set(((event.clientX - box.left) / box.width) * 100);
	};
	const onKeyDown = (event) => {
		const step = { ArrowLeft: -6, ArrowRight: 6 }[event.key];
		if (!step) return;
		event.preventDefault();
		set(width + step);
	};

	return (
		<div className="ca-web" ref={frame}>
			<div className="ca-web-window" style={{ width: `${width}%` }}>
				<div className="ca-web-site" aria-hidden="true">
					<div className="ca-web-bar">
						<b>yoursite.com</b>
						<span>Work</span>
						<span>About</span>
						<em>Sign up</em>
					</div>
					<div className="ca-web-hero">
						<strong>{screen.headline}</strong>
						<i data-device={screen.name} />
					</div>
					<div className="ca-web-tiles">
						<span>Fast</span>
						<span>Accessible</span>
						<span>Online</span>
					</div>
				</div>
				<div
					className="ca-web-handle"
					role="slider"
					tabIndex={0}
					aria-label="Resize the example site"
					aria-valuemin={38}
					aria-valuemax={100}
					aria-valuenow={width}
					aria-valuetext={screen.name}
					onPointerDown={(event) =>
						event.currentTarget.setPointerCapture(event.pointerId)
					}
					onPointerMove={drag}
					onKeyDown={onKeyDown}
				>
					<svg viewBox="0 0 24 24" aria-hidden="true">
						<path d="M9 6 3 12l6 6M15 6l6 6-6 6" />
					</svg>
				</div>
			</div>
			<p className="ca-hint">
				<b>{screen.name}.</b> {screen.text}
			</p>
		</div>
	);
};

/* ---------- UX: drag the mess into a clean checkout ---------- */

// Where each piece sits in the messy version: x%, y%, rotation.
const PIECES = [
	{ id: "title", text: "Checkout", mess: [34, 48, -7] },
	{ id: "item", text: "Desk lamp", aside: "$64", mess: [-14, 96, 5] },
	{ id: "email", text: "Email", mess: [22, -120, 9] },
	{ id: "card", text: "Card", mess: [-12, 60, -11] },
	{ id: "pay", text: "Pay $64", mess: [26, -190, 13] },
];
const CLUTTER = [
	{ text: "Subscribe!!!", at: [4, 8, -9] },
	{ text: "Create an account first", at: [40, 24, 6] },
	{ text: "Are you sure?", at: [8, 52, 4] },
	{ text: "Are you sure you’re sure?", at: [34, 70, -5] },
	{ text: "Rate us", at: [70, 4, 12] },
];

export const UxDemo = () => {
	const [value, setValue] = useState(18);
	const mess = 1 - smooth(value / 100);
	return (
		<div className="ca-ux">
			<div className="ca-ux-stage" aria-hidden="true">
				<div className="ca-ux-form">
					{PIECES.map(({ id, text, aside, mess: [x, y, r] }) => (
						<div
							key={id}
							data-piece={id}
							style={{
								transform: `translate(${x * mess}%, ${y * mess}%) rotate(${
									r * mess
								}deg)`,
							}}
						>
							{text}
							{aside && <span>{aside}</span>}
						</div>
					))}
				</div>
				{CLUTTER.map(({ text, at: [x, y, r] }, i) => {
					// Popups go one at a time as the slider moves.
					const left = clamp(mess * 6 - i * 0.9);
					return (
						<div
							key={text}
							className="ca-ux-clutter"
							style={{
								left: `${x}%`,
								top: `${y}%`,
								opacity: left,
								transform: `rotate(${r}deg) scale(${0.6 + left * 0.4})`,
							}}
						>
							{text}
						</div>
					);
				})}
			</div>
			<label className="ca-hint" htmlFor="ux-slider">
				{value > 92 ? "There it is." : "Slide to fix the UX."}
			</label>
			<input
				id="ux-slider"
				type="range"
				min="0"
				max="100"
				value={value}
				style={{ "--v": `${value}%` }}
				onChange={(event) => setValue(Number(event.target.value))}
			/>
		</div>
	);
};

/* ---------- AI: hand it a chore, get the useful part back ---------- */

const CHORES = [
	{
		name: "Email",
		input:
			"Hi! Per my last email, just circling back to bump this to the top of your inbox. Any updates? Thanks in advance!",
		output: [
			["Wants", "An answer"],
			["Times asked", "Three"],
			["Mood", "“Per my last email”"],
			["Next step", "Reply drafted"],
		],
	},
	{
		name: "Meeting",
		input:
			"Let’s circle back on that. Let’s take this offline. Let’s put a pin in it. Great meeting, everyone!",
		output: [
			["Length", "One hour"],
			["Decided", "Nothing"],
			["Next step", "Another meeting"],
			["Could have been", "An email"],
		],
	},
	{
		name: "Receipt",
		input:
			"BLUE DOOR CAFE  11/03  08:14  OAT LATTE 6.50  OAT LATTE 6.50  OAT LATTE 6.50  TOTAL 19.50  THANK U COME AGAIN",
		output: [
			["Total", "$19.50"],
			["Category", "Meals"],
			["Filed under", "November expenses"],
			["Concern", "Three lattes by 8:14am"],
		],
	},
];

export const AiDemo = () => {
	const [picked, setPicked] = useState(0);
	const { name, input, output } = CHORES[picked];
	return (
		<div className="ca-ai">
			<ToggleGroup label="Pick a chore" className="ca-ai-asks">
				{CHORES.map((chore, i) => (
					<Toggle
						key={chore.name}
						pressed={picked === i}
						onClick={() => setPicked(i)}
					>
						{chore.name}
					</Toggle>
				))}
			</ToggleGroup>
			<div className="ca-ai-panel" aria-live="polite">
				{/* The key restarts the read-through animation for each chore */}
				<div className="ca-ai-run" key={name}>
					<p className="ca-ai-input">
						<span>{input}</span>
					</p>
					<dl>
						{output.map(([label, value], i) => (
							<div key={label} style={{ "--i": i }}>
								<dt>{label}</dt>
								<dd>{value}</dd>
							</div>
						))}
					</dl>
				</div>
			</div>
			<p className="ca-hint">
				Pick a chore. AI reads it so you don’t have to.
			</p>
		</div>
	);
};
