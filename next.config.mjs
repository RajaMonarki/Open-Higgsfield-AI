/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: ['studio'],
  images: {
    unoptimized: true,
  },
  trailingSlash: true,
};

export default nextConfig;
