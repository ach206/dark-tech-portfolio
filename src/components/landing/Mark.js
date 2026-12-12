// The Creative Ambition mark: the philosopher's stone, traced from the logo.
const RINGS = [
	[96, 6],
	[84, 2],
	[78, 2.6],
	[72, 3],
	[66, 4],
	[59, 7],
];

const Mark = ({ className }) => (
	<svg className={className} viewBox="-100 -100 200 200" aria-hidden="true">
		<g fill="none" stroke="currentColor">
			{RINGS.map(([r, width]) => (
				<circle key={r} r={r} strokeWidth={width} />
			))}
		</g>
		<path className="ca-mark-stone" d="M0-30 64 70H-64Z" fill="currentColor" />
	</svg>
);
export default Mark;
