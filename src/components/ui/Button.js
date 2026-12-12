import Link from "next/link";

const isExternal = (href) => /^(https?:|mailto:|tel:)/.test(href);

// The main call to action. Give it an `href` to make it a link: pages on this
// site go through next/link, anything else opens in a new tab. Without one it
// is a plain button.
const Button = ({ href, className = "", children, ...props }) => {
	const classes = `ca-button ${className}`.trim();
	if (!href) {
		return (
			<button type="button" className={classes} {...props}>
				{children}
			</button>
		);
	}
	if (isExternal(href)) {
		return (
			<a
				className={classes}
				href={href}
				target="_blank"
				rel="noreferrer"
				{...props}
			>
				{children}
			</a>
		);
	}
	return (
		<Link className={classes} href={href} {...props}>
			{children}
		</Link>
	);
};
export default Button;
