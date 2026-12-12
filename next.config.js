/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  redirects() {
    return [
      // Old pages, replaced in the redesign
      { source: "/portfolio", destination: "/work", permanent: true },
    ]
  },
}

module.exports = nextConfig
