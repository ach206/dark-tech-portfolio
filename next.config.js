/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    // 90 is for photos of people, where artifacts show most (the /studio portrait)
    qualities: [75, 90],
  },
  redirects() {
    return [
      // Old pages, replaced in the redesign
      { source: "/portfolio", destination: "/work", permanent: true },
      { source: "/about", destination: "/studio", permanent: true },
      { source: "/founder", destination: "/studio", permanent: true },
    ]
  },
}

module.exports = nextConfig
