// Everything on the landing page you are likely to edit lives here.

export const studio = {
	name: "Creative Ambition",
	// Where every "Start a project" button goes. Swap in a mailto: or booking link.
	contactUrl: "https://linkedin.com/in/ach206",
	// Shown on /start, and where its form sends (unless CONTACT_TO says otherwise).
	email: "hello@creativeambition.net",
	socials: [
		{ label: "Instagram", href: "https://www.instagram.com/camillehall.js" },
		{
			label: "YouTube",
			href: "https://www.youtube.com/channel/UCYLHUs0waQDyZgSPi0tJ9BA",
		},
		{ label: "LinkedIn", href: "https://linkedin.com/in/ach206" },
	],
	nav: [
		{ label: "About", href: "/about" },
		{ label: "Portfolio", href: "/portfolio" },
		{ label: "Founder", href: "/founder" },
	],
};

export const stats = {
	projects: 48, // PLACEHOLDER: replace with the real number before launch
	careerStart: "2019-08-01", // first job as a software engineer
};

// One color per craft, used by the chart, the service cards and the 3D scene.
export const crafts = {
	web: { label: "Web", color: "#4bffa5" },
	ux: { label: "UX", color: "#b79cff" },
	ai: { label: "AI", color: "#ff6a3d" },
};
export const craftKeys = Object.keys(crafts);

// Hero headline and the line under it. `*` is the O that becomes the 3D logo, and
// each string in `lines` is one line on screen (`portrait` is the same headline
// broken up for phones).
export const headline = {
	label: "We deploy on Fridays.",
	lines: ["WE DEPL*Y", "ON FRIDAYS"],
	portrait: ["WE", "DEPL*Y", "ON", "FRIDAYS"],
	intro:
		"Yes, on purpose. This is fine. We’re an independent web, product UX and AI studio, after all.",
};
