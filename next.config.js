/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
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
