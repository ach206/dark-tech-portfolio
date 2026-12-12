// The studio's email address, for /start. It's served from here, after the
// page loads, so it never appears in the HTML or the JavaScript that address
// scrapers read. Set CONTACT_EMAIL in .env.local and in Vercel.
export default function handler(req, res) {
	if (req.method !== "GET") {
		res.setHeader("Allow", "GET");
		return res.status(405).json({ error: "Use GET." });
	}
	res.setHeader("Cache-Control", "no-store");
	res.setHeader("X-Robots-Tag", "noindex");
	return res.status(200).json({ email: process.env.CONTACT_EMAIL || null });
}
