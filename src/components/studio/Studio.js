import Image from "next/image";
import Link from "next/link";
import { community, press, recognition, talks } from "../../data/credits";
import { crafts, studio } from "../../data/studio";
import Button from "../ui/Button";

const WORDS = [
	"zero", "one", "two", "three", "four", "five", "six", "seven", "eight",
	"nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen",
];
const inWords = (n) => WORDS[n] ?? String(n);

const SERVICES = [
	{
		craft: "web",
		name: "Web development",
		text: "Marketing sites, web apps and everything behind the login.",
	},
	{
		craft: "ux",
		name: "Product UX",
		text: "Fewer steps, fewer support tickets, more people finishing what they came to do.",
	},
	{
		craft: "ai",
		name: "AI development",
		text: "AI built into your product, evaluated, and trained to do an actual job.",
	},
];

const VALUES = [
	{ name: "Build", text: "Ship real things, not slide decks." },
	{ name: "Educate", text: "Teach what we learn, on stage and in the handoff docs." },
	{ name: "Motivate", text: "Bring more people into tech, the way others did for me." },
	{ name: "Repeat", text: "Then do it again. Probably on a Friday." },
];

const External = ({ url, children }) =>
	url ? (
		<a href={url} target="_blank" rel="noreferrer">
			{children}
			<span aria-hidden="true"> ↗</span>
			<span className="ca-sr"> (opens in a new tab)</span>
		</a>
	) : (
		children
	);

const Studio = ({ years }) => (
	<>
		<section className="ca-studio-what" aria-labelledby="studio-what">
			<div className="ca-section-head">
				<h2 id="studio-what">A software studio. Small on purpose.</h2>
				<p>
					Creative Ambition designs and builds web apps, untangles product
					UX, and puts AI to work inside real products. One person runs your
					project from the first call to the last deploy, so nothing gets lost
					in a handoff.
				</p>
			</div>
			<ul className="ca-studio-services">
				{SERVICES.map(({ craft, name, text }) => (
					<li key={craft} style={{ "--c": crafts[craft].color }}>
						<h3>{name}</h3>
						<p>{text}</p>
					</li>
				))}
			</ul>
			<Link href="/work" className="ca-studio-more">
				See the work <span aria-hidden="true">→</span>
			</Link>
		</section>

		<section className="ca-studio-bio" aria-labelledby="studio-bio">
			<div className="ca-studio-portrait-wrap">
				<div className="ca-studio-portrait">
					<Image
						// Cropped to the frame's 4:5, so no pixels are wasted on a crop
						src="/images/camille-portrait.jpg"
						alt="Camille Hall, founder of Creative Ambition"
						fill
						quality={90}
						sizes="(max-width: 900px) min(100vw, 480px), 40vw"
					/>
				</div>
			</div>
			<div className="ca-studio-bio-copy">
				<h2 id="studio-bio">Hi, I&apos;m Camille.</h2>
				<p>
					I&apos;ve been a software engineer for {inWords(years)} years,
					working across the full stack, product UX and AI. On the AI side I
					do the whole job: building it into products, evaluating how well it
					works, and training models.
				</p>
				<p>
					I started at Senseye, a military-backed tech company building safety
					and early-detection systems. Before a mission-critical launch under
					US Army and Air Force contracts, I found and fixed a bias problem in
					the facial recognition pipeline, which helped lead to a successful
					demo and a $1.2M investment from Wavemaker. I also led the
					company&apos;s first mobile app and first design system, and shipped a
					UI library with over 2,000 downloads on npm.
				</p>
				<p>
					At Chief, a unicorn startup, I scaled features for more than 10,000
					of America&apos;s most influential women executives, and took my turn
					on the 24/7 on-call rotation for customer-facing production code.
				</p>
				<p>
					I&apos;ve also founded two companies: Creative Ambition LLC and
					Unshackle AI, Inc. At Unshackle I architected and shipped an
					end-to-end abuse detection platform built on multi-agent AI and
					retrieval-augmented generation, and recruited its engineering team.
				</p>
				<p>
					I like teaching what I learn, too. I&apos;ve given talks and
					workshops at SXSW, the 200OK Web Developer Conference and GitHub
					Universe, and I spend a lot of time bringing more people into tech.
				</p>
			</div>
		</section>

		<section className="ca-studio-ai" aria-labelledby="studio-ai">
			<h2 id="studio-ai">AI helps. I sign off.</h2>
			<p>
				AI makes this studio faster. It doesn&apos;t get the final say. I review
				everything it helps make, from the code to the copy to the designs,
				before any of it reaches you.
			</p>
		</section>

		<section className="ca-studio-values" aria-labelledby="studio-values">
			<h2 id="studio-values">Build, educate, motivate, repeat.</h2>
			<dl>
				{VALUES.map(({ name, text }) => (
					<div key={name}>
						<dt>{name}</dt>
						<dd>{text}</dd>
					</div>
				))}
			</dl>
		</section>

		<p className="ca-studio-unshackle">
			Some of what I build isn&apos;t for clients. I also founded Unshackle AI,
			which gives survivors of abuse a safe, anonymous place to document what
			happened and plan a way out.
		</p>

		<section className="ca-studio-credits" aria-labelledby="studio-credits">
			<h2 id="studio-credits">On the record</h2>
			<div className="ca-studio-credits-grid">
				<div>
					<h3>Talks</h3>
					<ul>
						{talks.map((talk) => (
							<li key={talk.title}>
								<span className="ca-studio-year">{talk.year}</span>
								<span>
									<strong>
										<External url={talk.url}>{talk.title}</External>
									</strong>
									<span className="ca-studio-detail">
										{talk.event} · {talk.format}
									</span>
								</span>
							</li>
						))}
					</ul>
				</div>
				<div>
					<h3>Recognition</h3>
					<ul>
						{recognition.map((item) => (
							<li key={item.name}>
								<span className="ca-studio-year">{item.year}</span>
								<span>
									<strong>{item.name}</strong>
									<span className="ca-studio-detail">{item.detail}</span>
								</span>
							</li>
						))}
					</ul>
					<h3>Featured in</h3>
					<ul>
						{press.map((item) => (
							<li key={item.name}>
								<span className="ca-studio-year">{item.year}</span>
								<strong>{item.name}</strong>
							</li>
						))}
					</ul>
				</div>
				<div>
					<h3>Community</h3>
					<ul>
						{community.map((item) => (
							<li key={item.name}>
								<span>
									<strong>{item.name}</strong>
									<span className="ca-studio-detail">{item.role}</span>
								</span>
							</li>
						))}
					</ul>
				</div>
			</div>
		</section>

		<section className="ca-studio-next" aria-labelledby="studio-next">
			<h2 id="studio-next">Now you know who builds it.</h2>
			<Button href={studio.contactUrl}>Start a project</Button>
		</section>
	</>
);
export default Studio;
