import { useRef } from "react";

const RADIUS = 78;
const LENGTH = 2 * Math.PI * RADIUS;

// The studio mantra as a slow-turning ring of type. It ends on "repeat", so it
// takes you back to the start of the page.
const MantraRing = () => {
	const ring = useRef(null);
	const setSpeed = (rate) =>
		ring.current
			.getAnimations()
			.forEach((animation) => animation.updatePlaybackRate(rate));

	return (
		<a
			className="ca-ring"
			href="#top"
			aria-label="Build, educate, motivate, repeat. Back to top."
			onPointerEnter={() => setSpeed(5)}
			onPointerLeave={() => setSpeed(1)}
		>
			<svg viewBox="-100 -100 200 200" aria-hidden="true">
				<defs>
					<path
						id="ca-ring-path"
						d={`M0 ${-RADIUS}A${RADIUS} ${RADIUS} 0 1 1 -.01 ${-RADIUS}`}
					/>
				</defs>
				<g className="ca-ring-text" ref={ring}>
					<text textLength={LENGTH - 2} lengthAdjust="spacing">
						<textPath
							href="#ca-ring-path"
							textLength={LENGTH - 2}
							lengthAdjust="spacing"
						>
							{"Build • Educate • Motivate • Repeat •\u00a0"}
						</textPath>
					</text>
				</g>
				<path className="ca-ring-arrow" d="M0 26V-24M-20-5 0-25 20-5" />
			</svg>
		</a>
	);
};
export default MantraRing;
