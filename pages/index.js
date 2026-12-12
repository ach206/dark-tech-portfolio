import Head from "next/head";
import Landing from "../src/components/landing/Landing";
import { stats } from "../src/data/studio";
import { getActivity, yearsSince } from "../src/lib/activity";

const Index = ({ activity, years }) => (
	<>
		<Head>
			<title>Creative Ambition | Independent software studio</title>
		</Head>
		<Landing activity={activity} years={years} />
	</>
);
export default Index;

// Rebuilt at most once an hour, so the chart and the year count stay current.
export const getStaticProps = async () => ({
	props: {
		activity: await getActivity(),
		years: yearsSince(stats.careerStart),
	},
	revalidate: 3600,
});
