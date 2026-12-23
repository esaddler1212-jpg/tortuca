import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  serverExternalPackages: ['@modelcontextprotocol/client'],
  logging: {
    browserToTerminal: true,
  },
  transpilePackages: ['three', '@pascal-app/core', '@pascal-app/nodes', '@pascal-app/viewer'],
  turbopack: {
    resolveAlias: {
      react: './node_modules/react',
      three: './node_modules/three',
      '@react-three/fiber': './node_modules/@react-three/fiber',
      '@react-three/drei': './node_modules/@react-three/drei',
    },
  },
}

export default nextConfig
