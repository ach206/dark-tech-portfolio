import { useRouter } from "next/router";
import StartForm from "../src/components/start/StartForm";
import Page from "../src/components/ui/Page";
import StretchHeadline from "../src/components/ui/StretchHeadline";

const Start = () => {
	const router = useRouter();
	return (
		<Page title="Start a project | Creative Ambition" className="ca-start">
			<StretchHeadline
				label="Okay, say more."
				lines={["OKAY, SAY MORE."]}
				portraitLines={["OKAY,", "SAY MORE."]}
			/>
			<p className="ca-start-lede">
				Five quick questions. The person who reads this is the person who
				builds it.
			</p>
			{/* Remounts once the URL is read, so a prefilled link fills the form */}
			<StartForm
				key={router.isReady ? "ready" : "waiting"}
				query={router.isReady ? router.query : undefined}
			/>
		</Page>
	);
};
export default Start;
