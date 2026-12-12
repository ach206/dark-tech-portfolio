import Page from "../src/components/ui/Page";
import StretchHeadline from "../src/components/ui/StretchHeadline";
import Studio from "../src/components/studio/Studio";
import { stats } from "../src/data/studio";
import { yearsSince } from "../src/lib/activity";

const StudioPage = ({ years }) => (
	<Page title="Studio | Creative Ambition" className="ca-studio">
		<StretchHeadline
			label="Who deploys on Fridays?"
			lines={["WHO DEPLOYS", "ON FRIDAYS?"]}
		/>
		<p className="ca-studio-hi">
			<strong>Hi.</strong> The studio is one human and an AI that never asks
			for Fridays off. The person you talk to is the person who builds it.
		</p>
		<Studio years={years} />
	</Page>
);
export default StudioPage;

// Rebuilt at most once a day, so the years in the bio stay current.
export const getStaticProps = async () => ({
	props: { years: yearsSince(stats.careerStart) },
	revalidate: 86400,
});
