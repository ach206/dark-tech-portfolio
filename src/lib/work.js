import { KINDS } from "../data/work";

// The craft filters only show up once there's enough work to filter.
export const FILTER_MIN = 6;
export const MAX_FEATURED = 6;

export const canFilter = (projects) => projects.length >= FILTER_MIN;

export const byCraft = (projects, craft) =>
	craft ? projects.filter((project) => project.crafts.includes(craft)) : projects;

// Splits a list into the big rows and the compact list, keeping its order.
export const split = (projects) => ({
	featured: projects.filter((project) => project.featured),
	rest: projects.filter((project) => !project.featured),
});

// Labels in the key, in KINDS order, for only the kinds on the page.
export const kindsIn = (projects) =>
	Object.keys(KINDS).filter((kind) =>
		projects.some((project) => project.kind === kind)
	);

// "Start with this one": /start with the prototype's crafts and idea filled in.
export const startHref = (project) => {
	const query = new URLSearchParams();
	for (const craft of project.crafts) query.append("need", craft);
	if (project.idea) query.set("idea", project.idea);
	return `/start?${query}`;
};
