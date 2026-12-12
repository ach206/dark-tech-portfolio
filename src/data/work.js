// Every project on /work lives here.
//
// To add a real project:
// 1. Put one image in public/images/work/, named after the slug
//    (e.g. public/images/work/ledgerline.jpg). 1600×1000 (16:10) looks best;
//    jpg, png and webp are resized for each screen automatically.
// 2. Add an entry to `projects` below. Order matters: it's the order on the page.
// 3. Delete the sample entries (the ones with `placeholder: true`) and their
//    images. A unit test (tests/unit/work.test.js) checks every entry.
//
// Fields:
// - slug:     short, lowercase, dashes. Unique.
// - title:    the project's name
// - line:     its one-liner, in the studio's voice
// - kind:     one of the keys in KINDS below
// - crafts:   any of "web", "ux", "ai" (colors and labels from src/data/studio.js)
// - year:     when it shipped
// - image:    path under public/, e.g. "/images/work/ledgerline.jpg"
// - alt:      what the image shows, for screen readers
// - url:      optional. Where to see it live; the title links there.
// - featured: true for the best 5 or 6, which get the big rows
// - idea:     prototypes only. Prefills /start's "What's the idea?" when someone
//             clicks "Start with this one".
// - placeholder: true marks sample data. Shown with a "Sample" tag; remove
//             every one before launch.

// The labels, and the line each one gets in the key.
export const KINDS = {
	client: {
		label: "Client",
		line: "Built for someone else. They have the invoice to prove it.",
	},
	sister: {
		label: "Sister company",
		line: "Same founder. Different company. Still picked us.",
	},
	product: {
		label: "Studio product",
		line: "Our idea. Our code.",
	},
	prototype: {
		label: "Prototype",
		line: "Go ahead, steal this idea. We'll help.",
	},
};

export const projects = [
	{
		slug: "mapping-the-malignant-mind",
		title: "Mapping The Malignant Mind",
		line: "A hackathon build that turns forensic records into a brain map you can explore.",
		kind: "prototype",
		crafts: ["ai", "ux", "web"],
		year: 2026,
		image: "/images/work/mapping-the-malignant-mind.jpg",
		alt: "The app's home screen: the headline “Neural architects of crime.” beside an interactive map of brain regions.",
		// The code, until there's a live link
		url: "https://github.com/ach206/Inside-A-Criminal-s-Mind",
		featured: true,
		idea: "An AI tool that turns dense research and records into an interactive visual map people can explore.",
	},
	{
		slug: "ledgerline",
		title: "Ledgerline",
		line: "A billing dashboard accountants stopped complaining about. Mostly.",
		kind: "client",
		crafts: ["web", "ux"],
		year: 2026,
		image: "/images/work/ledgerline.svg",
		alt: "Sample cover for Ledgerline",
		featured: true,
		placeholder: true,
	},
	{
		slug: "field-notes",
		title: "Field Notes",
		line: "Voice memos in. Tidy site reports out.",
		kind: "prototype",
		crafts: ["ai"],
		year: 2026,
		image: "/images/work/field-notes.svg",
		alt: "Sample cover for Field Notes",
		featured: true,
		idea: "An app that turns a voice memo from a site visit into a written report.",
		placeholder: true,
	},
	{
		slug: "northside-pantry",
		title: "Northside Pantry",
		line: "Online preorders for a bakery that sells out by 9am.",
		kind: "client",
		crafts: ["web"],
		year: 2025,
		image: "/images/work/northside-pantry.svg",
		alt: "Sample cover for Northside Pantry",
		featured: true,
		placeholder: true,
	},
	{
		slug: "halfmoon-goods",
		title: "Halfmoon Goods",
		line: "A shop for a sister company. Family discount not included.",
		kind: "sister",
		crafts: ["web", "ux"],
		year: 2025,
		image: "/images/work/halfmoon-goods.svg",
		alt: "Sample cover for Halfmoon Goods",
		featured: true,
		placeholder: true,
	},
	{
		slug: "standup-bot",
		title: "Standup Bot",
		line: "Reads your tickets so standup takes four minutes.",
		kind: "product",
		crafts: ["ai", "web"],
		year: 2025,
		image: "/images/work/standup-bot.svg",
		alt: "Sample cover for Standup Bot",
		featured: true,
		placeholder: true,
	},
	{
		slug: "onboard",
		title: "Onboard",
		line: "A 14-step signup, now 4 steps.",
		kind: "client",
		crafts: ["ux"],
		year: 2024,
		image: "/images/work/onboard.svg",
		alt: "Sample cover for Onboard",
		placeholder: true,
	},
	{
		slug: "quote-builder",
		title: "Quote Builder",
		line: "Turns a rough scope into a priced quote.",
		kind: "prototype",
		crafts: ["ai", "ux"],
		year: 2026,
		image: "/images/work/quote-builder.svg",
		alt: "Sample cover for Quote Builder",
		idea: "A tool that turns a rough project scope into a priced quote.",
		placeholder: true,
	},
	{
		slug: "studio-kit",
		title: "Studio Kit",
		line: "The starter behind every client site we ship.",
		kind: "product",
		crafts: ["web"],
		year: 2024,
		image: "/images/work/studio-kit.svg",
		alt: "Sample cover for Studio Kit",
		placeholder: true,
	},
	{
		slug: "clinic-finder",
		title: "Clinic Finder",
		line: "An open appointment in two taps.",
		kind: "client",
		crafts: ["web", "ux"],
		year: 2023,
		image: "/images/work/clinic-finder.svg",
		alt: "Sample cover for Clinic Finder",
		placeholder: true,
	},
];
