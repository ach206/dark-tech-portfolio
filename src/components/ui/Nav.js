import Link from "next/link";
import { useEffect, useState } from "react";
import { studio } from "../../data/studio";
import Mark from "./Mark";

const Nav = () => {
	const [open, setOpen] = useState(false);

	useEffect(() => {
		if (!open) return;
		const onKey = (event) => event.key === "Escape" && setOpen(false);
		document.body.style.overflow = "hidden";
		window.addEventListener("keydown", onKey);
		return () => {
			document.body.style.overflow = "";
			window.removeEventListener("keydown", onKey);
		};
	}, [open]);

	return (
		<header className="ca-nav" data-open={open}>
			<Link href="/" className="ca-nav-brand">
				<Mark className="ca-nav-mark" />
				{studio.name}
			</Link>
			<button
				type="button"
				className="ca-nav-toggle"
				aria-expanded={open}
				aria-controls="ca-nav-links"
				onClick={() => setOpen(!open)}
			>
				{open ? "Close" : "Menu"}
			</button>
			<nav id="ca-nav-links" className="ca-nav-links" aria-label="Main">
				{studio.nav.map(({ label, href }) => (
					<Link href={href} key={href}>{label}</Link>
				))}
				<a href={studio.contactUrl} target="_blank" rel="noreferrer">
					Start a project
				</a>
			</nav>
		</header>
	);
};
export default Nav;
