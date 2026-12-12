import { Resend } from "resend";
import { studio } from "../../src/data/studio";
import { createStartHandler } from "../../src/lib/start-handler";

// Created on the first request, so builds and previews without a key still work.
let resend;
const send = (email) => {
	resend ??= new Resend(process.env.RESEND_API_KEY);
	return resend.emails.send(email);
};

export default createStartHandler({ env: process.env, to: studio.email, send });
