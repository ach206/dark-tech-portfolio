import Image from "next/image";
import { useState } from "react";
import { crafts, craftKeys, studio } from "../../data/studio";
import { KINDS } from "../../data/work";
import { byCraft, canFilter, kindsIn, split, startHref } from "../../lib/work";
import Button from "../ui/Button";
import { Toggle, ToggleGroup } from "../ui/Toggles";

const Crafts = ({ list }) => (
	<ul className="ca-work-crafts" aria-label="Crafts">
		{list.map((craft) => (
			<li key={craft} style={{ "--c": crafts[craft].color }}>
				{crafts[craft].label}
			</li>
		))}
	</ul>
);

// Long names get a smaller size in the big rows, so they don't stack 4 deep.
const LONG_TITLE = 18;

// The title links to the live project when there is one.
const Title = ({ project, as: Tag }) => (
	<Tag
		className="ca-work-title"
		data-long={project.title.length > LONG_TITLE || undefined}
	>
		{project.url ? (
			<a href={project.url} target="_blank" rel="noreferrer">
				{project.title}
				<span aria-hidden="true"> ↗</span>
				<span className="ca-sr"> (opens in a new tab)</span>
			</a>
		) : (
			project.title
		)}
	</Tag>
);

const Meta = ({ project }) => (
	<p className="ca-work-meta">
		<span className="ca-work-kind" data-kind={project.kind}>
			{KINDS[project.kind].label}
		</span>
		<span>{project.year}</span>
		{project.placeholder && <span className="ca-work-sample">Sample</span>}
	</p>
);

const StartWith = ({ project }) =>
	project.kind === "prototype" ? (
		<Button href={startHref(project)} className="ca-work-start">
			Start with this one<span className="ca-sr"> for {project.title}</span>
		</Button>
	) : null;

// The best 5 or 6 get a big row each.
const Row = ({ project, index, preload }) => (
	<li className="ca-work-row" data-slug={project.slug}>
		<div className="ca-work-row-copy">
			<span className="ca-work-index" aria-hidden="true">
				{String(index + 1).padStart(2, "0")}
			</span>
			<Title project={project} as="h3" />
			<p className="ca-work-line">{project.line}</p>
			<Meta project={project} />
			<Crafts list={project.crafts} />
			<StartWith project={project} />
		</div>
		<div className="ca-work-image">
			<Image
				src={project.image}
				alt={project.alt}
				fill
				sizes="(max-width: 900px) 100vw, 50vw"
				preload={preload}
			/>
		</div>
	</li>
);

// Everything else, one line each.
const Item = ({ project }) => (
	<li className="ca-work-item" data-slug={project.slug}>
		<Title project={project} as="h3" />
		<p className="ca-work-line">{project.line}</p>
		<Meta project={project} />
		<Crafts list={project.crafts} />
		<StartWith project={project} />
	</li>
);

const Work = ({ projects }) => {
	const [craft, setCraft] = useState(null);
	const shown = byCraft(projects, craft);
	const { featured, rest } = split(shown);
	const kinds = kindsIn(projects);
	const hasSister = projects.some((project) => project.kind === "sister");

	return (
		<>
			{canFilter(projects) && (
				<ToggleGroup label="Filter by craft" className="ca-work-filters">
					<Toggle pressed={craft === null} onClick={() => setCraft(null)}>
						Everything
					</Toggle>
					{craftKeys.map((key) => (
						<Toggle
							key={key}
							pressed={craft === key}
							onClick={() => setCraft(key)}
						>
							<span className="ca-work-dot" style={{ "--c": crafts[key].color }} />
							{crafts[key].label}
						</Toggle>
					))}
				</ToggleGroup>
			)}
			<p className="ca-sr" aria-live="polite">
				{craft
					? `Showing ${shown.length} ${crafts[craft].label} projects`
					: ""}
			</p>

			{featured.length > 0 && (
				<section className="ca-work-featured" aria-labelledby="work-featured">
					<h2 id="work-featured" className="ca-sr">
						Selected work
					</h2>
					<ol className="ca-work-rows">
						{featured.map((project, i) => (
							<Row
								key={project.slug}
								project={project}
								index={i}
								preload={i === 0 && craft === null}
							/>
						))}
					</ol>
				</section>
			)}

			{hasSister && (
				<p className="ca-work-trust">
					We trust this studio with our own companies. Yours will be fine.
				</p>
			)}

			{rest.length > 0 && (
				<section className="ca-work-rest" aria-labelledby="work-rest">
					<h2 id="work-rest">Everything else</h2>
					<ul className="ca-work-list">
						{rest.map((project) => (
							<Item key={project.slug} project={project} />
						))}
					</ul>
				</section>
			)}

			{shown.length === 0 && (
				<p className="ca-work-empty">
					Nothing with that label yet. Give it a few Fridays.
				</p>
			)}

			<section className="ca-work-key" aria-labelledby="work-key">
				<h2 id="work-key">The key</h2>
				<dl>
					{kinds.map((kind) => (
						<div key={kind}>
							<dt>
								<span className="ca-work-kind" data-kind={kind}>
									{KINDS[kind].label}
								</span>
							</dt>
							<dd>{KINDS[kind].line}</dd>
						</div>
					))}
				</dl>
			</section>

			<section className="ca-work-next" aria-labelledby="work-next">
				<h2 id="work-next">This page has room for one more.</h2>
				<Button href={studio.contactUrl}>Start a project</Button>
			</section>
		</>
	);
};
export default Work;
