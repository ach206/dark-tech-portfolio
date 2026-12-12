import Page from "../src/components/ui/Page";
import StretchHeadline from "../src/components/ui/StretchHeadline";
import Work from "../src/components/work/Work";
import { projects } from "../src/data/work";

const WorkPage = () => (
	<Page title="Work | Creative Ambition" className="ca-work">
		<StretchHeadline
			label="Proof of work."
			lines={["PROOF OF WORK."]}
			portraitLines={["PROOF", "OF WORK."]}
		/>
		<p className="ca-work-lede">All of it shipped. Some of it on a Friday.</p>
		<Work projects={projects} />
	</Page>
);
export default WorkPage;
