import { Fragment, useEffect, useMemo, useRef, useState } from "react";
import { clamp, lerp, prefersReducedMotion } from "./motion";
import { lineWidth, measureLetters, solveStretch } from "./stretch";

// Long lines are sized to fit at this letter width, not the narrowest one, so
// there is always slack for the cursor to push around.
const RESTING_WIDTH = 74;
const LOGO = "*"; // marks where renderLogo draws, if it's given
const CAP_SAMPLE = 200;

const capHeight = (element) => {
	const context = document.createElement("canvas").getContext("2d");
	const { fontFamily, fontWeight } = getComputedStyle(element);
	context.font = `${fontWeight} ${CAP_SAMPLE}px ${fontFamily}`;
	return context.measureText("H").actualBoundingBoxAscent / CAP_SAMPLE;
};

/**
 * A headline whose lines are stretched along the font's width axis to fill the
 * box exactly. Letters near the cursor widen; with no cursor a slow wave rolls
 * through. Screen readers get `label`; the letters are hidden from them.
 *
 * - lines / portraitLines: one string per line, and the breaks for tall screens
 * - fit: "width" fills the width; "box" also fills the height the box is given
 * - renderLogo(style): drawn wherever a line has "*", sized by --ring
 * - pointerArea: ref to the element whose pointer moves bend the letters
 * - parallax: letters slide apart as the page scrolls away
 */
const StretchHeadline = ({
	as: Tag = "h1",
	label,
	lines,
	portraitLines = lines,
	fit = "width",
	renderLogo,
	pointerArea,
	parallax = false,
	className = "",
}) => {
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
	const text = (portrait ? portraitLines : lines).join("\n");
	const lineup = useMemo(() => text.split("\n"), [text]);
	const hasLogo = Boolean(renderLogo);

	useEffect(() => {
		// Where the logo sits in each line, or -1
		const logoAt = lineup.map((line) => (hasLogo ? line.indexOf(LOGO) : -1));
		const texts = lineup.map((line) => (hasLogo ? line.replace(LOGO, "") : line));
		const heading = title.current;
		const lines = [...heading.querySelectorAll(".ca-stretch-line")];
		const letters = lines.map((line) => [
			...line.querySelectorAll(".ca-letter"),
		]);
		const still = prefersReducedMotion();
		const pointer = { x: 0, y: 0, active: 0, target: 0 };
		let tables = null;
		let size = 0;
		let targets = [];
		let frame = 0;
		let visible = true;
		let cancelled = false;

		const layout = () => {
			// Measured on every resize: the weight changes on narrow screens.
			tables = texts.map((text) => measureLetters([...text], heading));
			const width = heading.clientWidth;
			const cap = capHeight(heading);
			const height = fit === "box" ? heading.clientHeight : Infinity;
			let lineGap = fit === "box" ? Math.max(12, height * 0.035) : 0;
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
			if (fit !== "box") lineGap = Math.max(8, cap * size * 0.12);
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
			const shift =
				still || !parallax ? 0 : scrolled * scrolled * window.innerWidth * 0.5;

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
					if (!parallax) return;
					// Letters part around the logo; other lines go as one.
					const left = logo >= 0 ? j < logo : i % 2 === 0;
					style.transform = `translate3d(${left ? -shift : shift}px,0,0)`;
				});
			});
		};

		const loop = (now) => {
			frame = requestAnimationFrame(loop);
			if (tables && visible) draw(now);
		};

		const onMove = (event) => {
			if (event.pointerType === "touch") return;
			pointer.x = event.clientX;
			pointer.y = event.clientY;
			pointer.target = 1;
		};
		const onLeave = () => (pointer.target = 0);

		// Only animate while the headline is on screen.
		const seen = new IntersectionObserver(([entry]) => {
			visible = entry.isIntersecting;
		});
		seen.observe(heading);

		const resized = new ResizeObserver(layout);
		const area = pointerArea?.current ?? heading;
		const { fontFamily } = getComputedStyle(heading);
		document.fonts
			.load(`900 100px ${fontFamily}`, texts.join(""))
			.catch(() => {})
			.then(() => {
				if (cancelled) return;
				resized.observe(heading);
				layout();
				if (!still) frame = requestAnimationFrame(loop);
			});
		area.addEventListener("pointermove", onMove, { passive: true });
		area.addEventListener("pointerleave", onLeave);

		return () => {
			cancelled = true;
			cancelAnimationFrame(frame);
			seen.disconnect();
			resized.disconnect();
			area.removeEventListener("pointermove", onMove);
			area.removeEventListener("pointerleave", onLeave);
		};
	}, [lineup, hasLogo, fit, parallax, pointerArea]);

	return (
		<Tag
			className={`ca-stretch ${className}`.trim()}
			ref={title}
			aria-label={label}
		>
			{lineup.map((line) => (
				<span className="ca-stretch-line" key={line} aria-hidden="true">
					{[...line].map((letter, i) => (
						<Fragment key={i}>
							{hasLogo && letter === LOGO ? (
								renderLogo({
									marginLeft: i > 0 ? "var(--ring-gap)" : 0,
									marginRight: i < line.length - 1 ? "var(--ring-gap)" : 0,
								})
							) : (
								<span className="ca-letter">{letter}</span>
							)}
						</Fragment>
					))}
				</span>
			))}
		</Tag>
	);
};
export default StretchHeadline;
