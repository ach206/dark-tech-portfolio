import Link from "next/link";
import { forwardRef } from "react";
import { studio } from "../../data/studio";
import MantraRing from "./MantraRing";
import Mark from "./Mark";

const Finale = forwardRef(function Finale({ onPulse }, slotRef) {
	return (
		<footer className="ca-finale">
			<div className="ca-finale-main">
				<div>
					<h2>Got an idea? Say less.</h2>
					<p>Actually, say a little more. We do need the details.</p>
					<a
						className="ca-button"
						href={studio.contactUrl}
						target="_blank"
						rel="noreferrer"
					>
						Start a project
					</a>
				</div>
				<span className="ca-slot" ref={slotRef} onClick={onPulse}>
					<Mark className="ca-slot-fallback" />
				</span>
			</div>
			<div className="ca-finale-foot">
				<p>
					© {new Date().getFullYear()} {studio.name} LLC
				</p>
				<MantraRing />
				<nav aria-label="Footer">
					{studio.nav.map(({ label, href }) => (
						<Link href={href} key={href}>
							<a>{label}</a>
						</Link>
					))}
					{studio.socials.map(({ label, href }) => (
						<a href={href} key={href} target="_blank" rel="noreferrer">
							{label}
						</a>
					))}
				</nav>
			</div>
		</footer>
	);
});
export default Finale;
