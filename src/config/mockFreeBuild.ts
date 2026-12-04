import type { Plugin } from 'vite'

export const MOCK_ONLY_MARKERS: readonly string[] = [
  'Featherstonehaugh',
  'Global Procurement and Vendor Management',
  'Alice Marketing',
]

export interface BuiltChunk {
  fileName: string
  code: string
}

export function mockLeaks(chunks: readonly BuiltChunk[]): string[] {
  return chunks.flatMap((chunk) =>
    MOCK_ONLY_MARKERS.filter((marker) => chunk.code.includes(marker)).map((marker) => `${chunk.fileName}: ${marker}`),
  )
}

export const mockFreeBuild = (): Plugin => ({
  name: 'mock-free-build',
  apply: 'build',
  generateBundle(_options, bundle) {
    const leaks = mockLeaks(Object.values(bundle).flatMap((file) => (file.type === 'chunk' ? [file] : [])))
    if (leaks.length > 0) this.error(`Mock-only code reached the production build: ${leaks.join(', ')}`)
  },
})
