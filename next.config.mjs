// Static export: works on Vercel (as a Next.js project) and on any static host.
// For hosting under a sub-path (e.g. Lovable at /site) build with BASE_PATH=/site
const base = process.env.BASE_PATH || "";
/** @type {import('next').NextConfig} */
const nextConfig = { reactStrictMode: true, devIndicators: false, output: "export", trailingSlash: true, images: { unoptimized: true }, ...(base ? { basePath: base } : {}) };
export default nextConfig;
