// The Creative Ambition mark: the philosopher's stone, traced from the logo.
export const RINGS = [
	[96, 6],
	[84, 2],
	[78, 2.6],
	[72, 3],
	[66, 4],
	[59, 7],
];

const Rings = ({ drawn }) =>
	RINGS.map(([r, width], i) => (
		<circle
			key={r}
			r={r}
			strokeWidth={width}
			// Drawn rings trace themselves in, outermost first.
			{...(drawn === undefined
				? {}
				: {
						pathLength: 1,
						strokeDasharray: 1,
						strokeDashoffset: i < drawn ? 0 : 1,
						// Hides the sliver an undrawn ring leaves where its stroke starts
						opacity: i < drawn ? 1 : 0,
						transform: "rotate(-90)",
					})}
		/>
	));

/**
 * The logo mark. Pass `drawn` (0 to 6) to draw only that many rings over a
 * faint outline of the rest; the stone fills in once all six are there.
 */
const Mark = ({ className, drawn }) => {
	const partial = drawn !== undefined;
	const whole = !partial || drawn >= RINGS.length;
	return (
		<svg
			className={className}
			viewBox="-100 -100 200 200"
			aria-hidden="true"
			data-drawn={partial ? drawn : undefined}
		>
			{partial && (
				<g className="ca-mark-ghost" fill="none" stroke="currentColor">
					<Rings />
					<path d="M0-30 64 70H-64Z" />
				</g>
			)}
			<g className="ca-mark-rings" fill="none" stroke="currentColor">
				<Rings drawn={drawn} />
			</g>
			<path
				className="ca-mark-stone"
				d="M0-30 64 70H-64Z"
				fill="currentColor"
				opacity={whole ? 1 : 0}
			/>
		</svg>
	);
};
export default Mark;
