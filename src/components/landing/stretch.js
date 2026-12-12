// Fits a line of variable-width type to an exact pixel width by solving for the
// font's width axis, instead of scaling it. `weights` (0..1 per letter) decides
// which letters take more of the room; the line always stays full.

export const MIN_WIDTH = 50;
export const MAX_WIDTH = 150;
const STOPS = [50, 75, 100, 125, 150];

// Letter widths in em at each stop of the width axis.
export const measureLetters = (letters, host) => {
	const probe = document.createElement("span");
	probe.style.cssText =
		"position:absolute;visibility:hidden;white-space:pre;font-size:200px;letter-spacing:0";
	host.appendChild(probe);
	const table = letters.map((letter) => {
		probe.textContent = letter;
		return STOPS.map((stop) => {
			probe.style.fontStretch = `${stop}%`;
			return probe.getBoundingClientRect().width / 200;
		});
	});
	probe.remove();
	return table;
};

const widthAt = (row, stretch) => {
	const position = (stretch - MIN_WIDTH) / 25;
	const i = Math.min(STOPS.length - 2, Math.floor(position));
	return row[i] + (row[i + 1] - row[i]) * (position - i);
};

export const lineWidth = (table, stretch) =>
	table.reduce((sum, row) => sum + widthAt(row, stretch), 0);

export const solveStretch = (table, weights, targetEm, strength = 70) => {
	const at = (base) =>
		weights.map((w) =>
			Math.min(MAX_WIDTH, Math.max(MIN_WIDTH, base + w * strength))
		);
	let low = MIN_WIDTH - strength;
	let high = MAX_WIDTH;
	for (let i = 0; i < 14; i++) {
		const middle = (low + high) / 2;
		const width = at(middle).reduce(
			(sum, stretch, j) => sum + widthAt(table[j], stretch),
			0
		);
		if (width > targetEm) high = middle;
		else low = middle;
	}
	return at(low);
};
