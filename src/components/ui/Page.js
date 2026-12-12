import Head from "next/head";
import Footer from "./Footer";
import Nav from "./Nav";

// The frame for every redesigned page: nav, the page itself, footer.
const Page = ({ title, className = "", children }) => (
	<>
		<Head>
			<title>{title}</title>
		</Head>
		<div className={`ca ca-page ${className}`.trim()}>
			<Nav />
			<main className="ca-page-main">{children}</main>
			<Footer />
		</div>
	</>
);
export default Page;
