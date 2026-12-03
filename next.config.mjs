// Normal Next.js build (not a static export) so the /api routes (consultation email, AI chat) work on Vercel.
/** @type {import('next').NextConfig} */
const nextConfig = { reactStrictMode: true, devIndicators: false, trailingSlash: true, images: { unoptimized: true } };
export default nextConfig;
