import { randomBytes } from 'node:crypto'
import { writeFileSync } from 'node:fs'
import { resolve } from 'node:path'

/** @type {import('next').NextConfig} */
const nextConfig = {
  devIndicators: false,
  typescript: {
    ignoreBuildErrors: true,
  },
  turbopack: {
    root: process.cwd(),
  },
  images: {
    unoptimized: true,
  },
}

export default function configure(phase) {
  if (phase === 'phase-development-server' || phase === 'phase-production-build') {
    // Bundle one private signing key into the server build for all instances.
    try {
      writeFileSync(
        resolve('lib/playground/.preview-signing-key.json'),
        JSON.stringify({ key: randomBytes(32).toString('base64url') }),
        { flag: 'wx', mode: 0o600 },
      )
    } catch (error) {
      if (error.code !== 'EEXIST') throw error
    }
  }
  return nextConfig
}
