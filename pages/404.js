import Button from "../src/components/ui/Button";
import Page from "../src/components/ui/Page";
import StretchHeadline from "../src/components/ui/StretchHeadline";

const NotFound = () => (
	<Page title="Page not found | Creative Ambition" className="ca-not-found">
		<StretchHeadline
			label="It worked on our machine."
			lines={["IT WORKED ON", "OUR MACHINE."]}
			portraitLines={["IT WORKED", "ON OUR", "MACHINE."]}
		/>
		<div className="ca-page-lede">
			<p>
				Error 404. This page never made it to production. The rest of the
				site did.
			</p>
			<Button href="/">Back to the homepage</Button>
		</div>
	</Page>
);
export default NotFound;
