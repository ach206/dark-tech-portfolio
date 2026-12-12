import { forwardRef } from "react";
import { studio } from "../../data/studio";
import Button from "../ui/Button";
import Footer from "../ui/Footer";
import Mark from "../ui/Mark";

const Finale = forwardRef(function Finale({ onPulse }, slotRef) {
	return (
		<footer className="ca-finale">
			<div className="ca-finale-main">
				<div>
					<h2>Got an idea? Say less.</h2>
					<p>Actually, say a little more. We do need the details.</p>
					<Button href={studio.contactUrl}>Start a project</Button>
				</div>
				<span className="ca-slot" ref={slotRef} onClick={onPulse}>
					<Mark className="ca-slot-fallback" />
				</span>
			</div>
			<Footer as="div" />
		</footer>
	);
});
export default Finale;
