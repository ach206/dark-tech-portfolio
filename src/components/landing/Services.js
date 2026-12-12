import { useState } from "react";
import { AiDemo, UxDemo, WebDemo } from "./ServiceDemos";

const SERVICES = [
	{
		id: "web",
		name: "Web development",
		title: "Even works on your uncle’s phone.",
		text: "Marketing sites, web apps and everything behind the login. Fast, accessible, zero excuses.",
		Demo: WebDemo,
	},
	{
		id: "ux",
		name: "Product UX",
		title: "Less thinking. More doing.",
		text: "We find the mess between your users and what they came for. Then we delete it.",
		Demo: UxDemo,
	},
	{
		id: "ai",
		name: "AI development",
		title: "AI with an actual job.",
		text: "We build AI into your product to handle the busywork nobody wants to own.",
		Demo: AiDemo,
	},
];

const Services = () => {
	const [active, setActive] = useState("web");
	return (
		<section className="ca-services" aria-labelledby="services-title">
			<div className="ca-wrap">
				<div className="ca-section-head">
					<h2 id="services-title">Three things. On purpose.</h2>
					<p>Please touch the merchandise.</p>
				</div>
				<div className="ca-deck-size">
					<div className="ca-deck">
						{SERVICES.map(({ id, name, title, text, Demo }) => (
							<article
								key={id}
								className="ca-card"
								data-craft={id}
								data-active={active === id}
								onPointerEnter={(event) =>
									event.pointerType === "mouse" &&
									event.buttons === 0 &&
									setActive(id)
								}
							>
								<button
									type="button"
									className="ca-card-tab"
									aria-expanded={active === id}
									aria-controls={`service-${id}`}
									onClick={() => setActive(id)}
								>
									{name}
								</button>
								<div className="ca-card-body" id={`service-${id}`}>
									<div className="ca-card-copy">
										<p className="ca-card-name">{name}</p>
										<h3>{title}</h3>
										<p>{text}</p>
									</div>
									<div className="ca-card-demo">
										<Demo />
									</div>
								</div>
							</article>
						))}
					</div>
				</div>
			</div>
		</section>
	);
};
export default Services;
