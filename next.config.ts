import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ['sharp', '@whiskeysockets/baileys', 'whaple'],
  webpack: (config, { isServer }) => {
    // Always exclude these packages from webpack processing
    config.externals = config.externals || [];
    config.externals.push({
      'sharp': 'commonjs sharp',
      '@whiskeysockets/baileys': 'commonjs @whiskeysockets/baileys',
      'whaple': 'commonjs whaple'
    });
    
    // Ignore .node files completely
    config.module.rules.push({
      test: /\.node$/,
      loader: 'null-loader',
    });

    return config;
  },
};

export default nextConfig;
