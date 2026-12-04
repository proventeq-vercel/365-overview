import type { Plugin } from 'vite'

export const MOCK_ONLY_MODULES: readonly string[] = [
  'src/data/fixtures.ts',
  'src/data/mockData.ts',
  'src/data/MockDataProvider.tsx',
  'src/config/mockScenarios.ts',
]

export const MOCK_ONLY_MARKERS: readonly string[] = [
  'Featherstonehaugh',
  'Global Procurement and Vendor Management',
  'Alice Marketing',
]

interface BuiltChunk {
  fileName: string
  code: string
  moduleIds: readonly string[]
}

const isMockModule = (moduleId: string) => {
  const path = moduleId.replaceAll('\\', '/')
  return MOCK_ONLY_MODULES.some((mockModule) => path.endsWith(`/${mockModule}`))
}

export function mockLeaks(chunks: readonly BuiltChunk[]): string[] {
  return chunks.flatMap((chunk) => [
    ...chunk.moduleIds.filter(isMockModule).map((moduleId) => `${chunk.fileName}: ${moduleId}`),
    ...MOCK_ONLY_MARKERS.filter((marker) => chunk.code.includes(marker)).map((marker) => `${chunk.fileName}: ${marker}`),
  ])
}

export const mockFreeBuild = (): Plugin => ({
  name: 'mock-free-build',
  apply: 'build',
  generateBundle(_options, bundle) {
    const leaks = mockLeaks(Object.values(bundle).flatMap((file) => (file.type === 'chunk' ? [file] : [])))
    if (leaks.length > 0) this.error(`Mock-only code reached the production build: ${leaks.join(', ')}`)
  },
})
