import Link from "next/link";
import { studio } from "../../data/studio";
import MantraRing from "./MantraRing";

// Copyright, the mantra ring and links. Renders a <footer> unless it sits
// inside one already (the landing page's finale), then pass as="div".
const Footer = ({ as: Tag = "footer", className = "" }) => (
	<Tag className={`ca-footer ${className}`.trim()}>
		<p>
			© {new Date().getFullYear()} {studio.name} LLC
		</p>
		<MantraRing />
		<nav aria-label="Footer">
			{studio.nav.map(({ label, href }) => (
				<Link href={href} key={href}>
					{label}
				</Link>
			))}
			{studio.socials.map(({ label, href }) => (
				<a href={href} key={href} target="_blank" rel="noreferrer">
					{label}
				</a>
			))}
		</nav>
	</Tag>
);
export default Footer;
