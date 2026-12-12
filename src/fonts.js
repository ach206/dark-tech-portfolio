import { Anybody, Instrument_Sans, Roboto } from "next/font/google";

// next/font downloads these at build time and serves them from this site.
// _app exposes each one as a CSS variable.

// Display type. The headline stretches along the width axis (wdth 50–150).
export const display = Anybody({
	subsets: ["latin"],
	axes: ["wdth"],
	display: "swap",
});

// Body text.
export const body = Instrument_Sans({
	subsets: ["latin"],
	display: "swap",
});

// The previous theme, until About, Portfolio and Founder are redesigned.
export const legacy = Roboto({
	subsets: ["latin", "cyrillic"],
	style: ["normal", "italic"],
	display: "swap",
});
