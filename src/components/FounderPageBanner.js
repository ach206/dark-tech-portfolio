import { Fragment, useEffect, useRef } from "react";
import Typed from "typed.js";

const AnimationText = ({ typingData, extraClass }) => {
	// Create Ref element.
	const el = useRef(null);

	useEffect(() => {
		setTimeout(() => {
			if (!el.current) return; // already left the page
			const typed = new Typed(el.current, {
				strings: typingData
					? typingData
					: [
							"We build software using <strong>AI</strong>.",
							"We turn ideas into <strong>reality</strong>.",
							"<strong>Program</strong> your life.",
					  ], // Strings to display
				typeSpeed: 100,
				backSpeed: 100,
				backDelay: 100,
				smartBackspace: true,
				loop: false,
				showCursor: false,
			});

			// Destropying
			return () => {
				typed.destroy();
			};
		}, 2000);
	}, []);
	return (
		<div className="h-subtitles ready">
			<span className={extraClass} ref={el}></span>
		</div>
	);
};

const BannerContent = ({ pageName, pageTitle, typingData, extraClass }) => {
	return (
		<Fragment>
			<div className="centrize full-width">
				<div className="vertical-center">
					<div className="started-content">
						<h1 className="h-title">
							{pageTitle ? pageTitle : pageName}
						</h1>
						<AnimationText
							typingData={typingData}
							extraClass={extraClass}
						/>
					</div>
				</div>
			</div>
			{/* mosue button */}
			<a href="#next_section" className="mouse_btn">
				<span className="icon fas fa-chevron-down" />
			</a>
		</Fragment>
	);
};

export const FounderPageBanner = ({ pageName, pageTitle, typingData, extraClass }) => (
	<div className="section started section-title" id="section-started">
		<div className="video-bg">
			<div className="video-bg-mask founder-bg-mask" />
			<div className="video-bg-texture" id="grained_container" />
		</div>
		{/* started content */}
		<BannerContent
			typingData={typingData}
			pageName={pageName}
			pageTitle={pageTitle}
		/>
		<Fragment>
			<div className="centrize full-width">
				<div className="vertical-center">
					<div className="started-content">
						<h1 className="h-title">
							{pageTitle ? pageTitle : pageName}
						</h1>
						<AnimationText
							typingData={typingData}
							extraClass={extraClass}
						/>
					</div>
				</div>
			</div>
			{/* mosue button */}
			<a href="#next_section" className="mouse_btn">
				<span className="icon fas fa-chevron-down" />
			</a>
		</Fragment>
	</div>
);
