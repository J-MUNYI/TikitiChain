/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com" },
      { protocol: "https", hostname: "*.ipfs.nftstorage.link" },
    ],
  },
  webpack: (config, { webpack }) => {
    // RainbowKit's bundled Coinbase Base Account connector references an
    // entire x402 micropayments module family (@x402/evm/*) that isn't
    // installed and isn't used anywhere in this app. Ignore all of it.
    config.plugins.push(
      new webpack.IgnorePlugin({
        resourceRegExp: /^@x402\//,
      })
    );
    return config;
  },
};

export default nextConfig;