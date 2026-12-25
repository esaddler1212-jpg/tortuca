import path from 'node:path'
import { fileURLToPath } from 'node:url'
import type { NextConfig } from 'next'

const toolRoot = path.dirname(fileURLToPath(import.meta.url))

const nextConfig: NextConfig = {
  serverExternalPackages: ['@modelcontextprotocol/client'],
  logging: {
    browserToTerminal: true,
  },
  transpilePackages: ['three', '@pascal-app/core', '@pascal-app/nodes', '@pascal-app/viewer'],
  turbopack: {
    root: toolRoot,
    resolveAlias: {
      react: './node_modules/react',
      three: './node_modules/three',
      '@react-three/fiber': './node_modules/@react-three/fiber',
      '@react-three/drei': './node_modules/@react-three/drei',
    },
  },
}

export default nextConfig
