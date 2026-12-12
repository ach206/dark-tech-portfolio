import { forwardRef, useRef } from "react";
import { headline, studio } from "../../data/studio";
import Button from "../ui/Button";
import Mark from "../ui/Mark";
import StretchHeadline from "../ui/StretchHeadline";

// The headline fills the first screen. Its "O" is a slot the 3D logo flies
// into; until that loads, the flat mark sits there instead.
const Hero = forwardRef(function Hero({ onPulse }, slotRef) {
	const section = useRef(null);

	return (
		<section className="ca-hero" ref={section}>
			<div className="ca-hero-stage">
				<StretchHeadline
					className="ca-hero-title"
					label={headline.label}
					lines={headline.lines}
					portraitLines={headline.portrait}
					fit="box"
					pointerArea={section}
					parallax
					renderLogo={(style) => (
						<span
							className="ca-slot ca-hero-slot"
							ref={slotRef}
							onClick={onPulse}
							style={style}
						>
							<Mark className="ca-slot-fallback" />
						</span>
					)}
				/>
				<div className="ca-hero-foot">
					<p>{headline.intro}</p>
					<Button href={studio.contactUrl}>Start a project</Button>
				</div>
			</div>
		</section>
	);
});
export default Hero;
