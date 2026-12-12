import { Fragment, forwardRef, useEffect, useRef, useState } from "react";
import { headline, studio } from "../../data/studio";
import { clamp, lerp, prefersReducedMotion } from "./shared";
import Mark from "./Mark";
import { lineWidth, measureLetters, solveStretch } from "./stretch";

// Long lines are sized to fit at this letter width, not the narrowest one, so
// there is always slack for the cursor to push around.
const RESTING_WIDTH = 74;
const LOGO = "*"; // stands for the O that becomes the 3D logo
const CAP_SAMPLE = 200;

const capHeight = (element) => {
	const context = document.createElement("canvas").getContext("2d");
	const { fontFamily, fontWeight } = getComputedStyle(element);
	context.font = `${fontWeight} ${CAP_SAMPLE}px ${fontFamily}`;
	return context.measureText("H").actualBoundingBoxAscent / CAP_SAMPLE;
};

const Hero = forwardRef(function Hero({ onPulse }, slotRef) {
	const section = useRef(null);
	const title = useRef(null);

	// Portrait screens get their own line breaks, so the type can stand tall.
	const [portrait, setPortrait] = useState(false);
	useEffect(() => {
		const query = window.matchMedia("(max-aspect-ratio: 4/5)");
		const update = () => setPortrait(query.matches);
		update();
		query.addEventListener("change", update);
		return () => query.removeEventListener("change", update);
	}, []);
	const lineup = portrait ? headline.portrait : headline.lines;

	useEffect(() => {
		// Where the logo sits in each line, or -1
		const logoAt = lineup.map((line) => line.indexOf(LOGO));
		const texts = lineup.map((line) => line.replace(LOGO, ""));
		const heading = title.current;
		const lines = [...heading.querySelectorAll(".ca-hero-line")];
		const letters = lines.map((line) => [
			...line.querySelectorAll(".ca-letter"),
		]);
		const still = prefersReducedMotion();
		const pointer = { x: 0, y: 0, active: 0, target: 0 };
		let tables = null;
		let size = 0;
		let targets = [];
		let frame = 0;
		let cancelled = false;

		const layout = () => {
			// Measured on every resize: the weight changes on narrow screens.
			tables = texts.map((text) => measureLetters([...text], heading));
			const width = heading.clientWidth;
			const height = heading.clientHeight;
			const cap = capHeight(heading);
			const lineGap = Math.max(12, height * 0.035);
			const tallest = (height - lineGap * (texts.length - 1)) / texts.length;
			const ringGap = width * 0.016;

			// The logo and the letters share a line, so each limits the other:
			// start with a big logo and settle on one a bit taller than the type.
			let ring = Math.min(tallest * 1.04, width * 0.42);
			for (let pass = 0; pass < 8; pass++) {
				targets = texts.map((text, i) => {
					if (logoAt[i] < 0) return width;
					const sides = (logoAt[i] > 0) + (logoAt[i] < text.length);
					return width - ring - ringGap * sides;
				});
				size = Math.min(
					tallest / cap,
					...tables.map((t, i) => targets[i] / lineWidth(t, RESTING_WIDTH))
				);
				ring = Math.min(ring, cap * size * 1.18);
			}
			heading.style.setProperty("--ring-gap", `${ringGap}px`);
			heading.style.fontSize = `${size}px`;
			heading.style.setProperty("--cap", `${cap * size}px`);
			heading.style.setProperty("--ring", `${ring}px`);
			heading.style.setProperty("--gap", `${lineGap}px`);
			draw(performance.now());
			heading.dataset.ready = "true";
		};

		const draw = (now) => {
			pointer.active = lerp(pointer.active, pointer.target, 0.07);
			const box = heading.getBoundingClientRect();
			const drift = 0.5 + 0.5 * Math.sin(now / 1900);
			// Parallax: the letters slide apart on the way out.
			const scrolled = clamp(window.scrollY / (window.innerHeight * 0.6));
			const shift = still ? 0 : scrolled * scrolled * window.innerWidth * 0.5;

			texts.forEach((text, i) => {
				// Follow the cursor; with none, let a slow wave roll through.
				const centerY = (i + 0.5) / texts.length;
				const y = (pointer.y - box.top) / box.height;
				const near = clamp(1.25 - Math.abs(y - centerY) * 1.5);
				const cursor = clamp((pointer.x - box.left) / box.width);
				const wave = i % 2 ? 1 - drift : drift;
				const logo = logoAt[i];
				const logoShare = 1 - targets[i] / box.width;
				const weights = letters[i].map((_, j) => {
					if (still || text[j] === " ") return 0;
					const before = logo >= 0 && j >= logo ? logoShare : 0;
					const x = ((j + 0.5) / text.length) * (1 - logoShare) + before;
					const falloff = (at) => Math.exp(-(((x - at) / 0.2) ** 2));
					return lerp(
						falloff(wave) * 0.6,
						falloff(cursor) * near,
						pointer.active
					);
				});
				const widths = solveStretch(tables[i], weights, targets[i] / size);
				letters[i].forEach(({ style }, j) => {
					const value = `${widths[j].toFixed(1)}%`;
					if (style.fontStretch !== value) style.fontStretch = value;
					// Letters part around the logo; other lines go as one.
					const left = logo >= 0 ? j < logo : i % 2 === 0;
					style.transform = `translate3d(${left ? -shift : shift}px,0,0)`;
				});
			});
		};

		const loop = (now) => {
			frame = requestAnimationFrame(loop);
			if (tables && window.scrollY < window.innerHeight * 1.6) draw(now);
		};

		const onMove = (event) => {
			if (event.pointerType === "touch") return;
			pointer.x = event.clientX;
			pointer.y = event.clientY;
			pointer.target = 1;
		};
		const onLeave = () => (pointer.target = 0);

		const observer = new ResizeObserver(layout);
		const root = section.current;
		document.fonts
			.load('900 100px "Anybody"', texts.join(""))
			.catch(() => {})
			.then(() => {
				if (cancelled) return;
				observer.observe(heading);
				layout();
				if (!still) frame = requestAnimationFrame(loop);
			});
		root.addEventListener("pointermove", onMove, { passive: true });
		root.addEventListener("pointerleave", onLeave);

		return () => {
			cancelled = true;
			cancelAnimationFrame(frame);
			observer.disconnect();
			root.removeEventListener("pointermove", onMove);
			root.removeEventListener("pointerleave", onLeave);
		};
	}, [lineup]);

	return (
		<section className="ca-hero" ref={section}>
			<div className="ca-hero-stage">
				<h1
					className="ca-hero-title"
					ref={title}
					aria-label={headline.label}
				>
					{lineup.map((line) => (
						<span className="ca-hero-line" key={line} aria-hidden="true">
							{[...line].map((letter, i) => (
								<Fragment key={i}>
									{letter === LOGO ? (
										<span
											className="ca-slot ca-hero-slot"
											ref={slotRef}
											onClick={onPulse}
											style={{
												marginLeft: i > 0 ? "var(--ring-gap)" : 0,
												marginRight:
													i < line.length - 1 ? "var(--ring-gap)" : 0,
											}}
										>
											<Mark className="ca-slot-fallback" />
										</span>
									) : (
										<span className="ca-letter">{letter}</span>
									)}
								</Fragment>
							))}
						</span>
					))}
				</h1>
				<div className="ca-hero-foot">
					<p>{headline.intro}</p>
					<a
						className="ca-button"
						href={studio.contactUrl}
						target="_blank"
						rel="noreferrer"
					>
						Start a project
					</a>
				</div>
			</div>
		</section>
	);
});
export default Hero;
