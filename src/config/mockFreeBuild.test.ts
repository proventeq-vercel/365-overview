import { readFileSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it, vi } from 'vitest'
import { MOCK_ONLY_MARKERS, MOCK_ONLY_MODULES, mockFreeBuild, mockLeaks } from './mockFreeBuild'

const WINDOWS_MOCK_DATA = 'C:\\app\\src\\data\\mockData.ts'

const clean = { fileName: 'index.js', code: 'const site = "Marketing"', moduleIds: ['C:/app/src/main.tsx'] }

describe('mockLeaks', () => {
  it('finds nothing in a chunk without mock modules or fixture data', () => {
    expect(mockLeaks([clean])).toEqual([])
  })

  it('names the chunk and the fixture marker that reached it', () => {
    expect(
      mockLeaks([
        clean,
        { fileName: 'chunk.js', code: 'owner:"Maximiliana Featherstonehaugh-Montgomery-Abernathy"', moduleIds: [] },
      ]),
    ).toEqual(['chunk.js: Featherstonehaugh'])
  })

  it('names a mock module bundled into a chunk, on either path separator', () => {
    expect(
      mockLeaks([
        { ...clean, moduleIds: [WINDOWS_MOCK_DATA, '/app/src/config/mockScenarios.ts'] },
      ]),
    ).toEqual([`index.js: ${WINDOWS_MOCK_DATA}`, 'index.js: /app/src/config/mockScenarios.ts'])
  })

  it('keeps every marker a string the fixtures really hold', () => {
    const fixtures = readFileSync(path.resolve(__dirname, '../data/fixtures.ts'), 'utf8')
    for (const marker of MOCK_ONLY_MARKERS) expect(fixtures, marker).toContain(marker)
  })

  it('lists only modules that exist', () => {
    const root = path.resolve(__dirname, '../..')
    for (const mockModule of MOCK_ONLY_MODULES) expect(() => readFileSync(path.join(root, mockModule))).not.toThrow()
  })
})

describe('mockFreeBuild', () => {
  type GenerateBundle = (this: { error: (message: string) => never }, options: unknown, bundle: unknown) => void

  function runGenerateBundle(bundle: Record<string, unknown>) {
    const error = vi.fn()
    ;(mockFreeBuild().generateBundle as GenerateBundle).call({ error } as never, {}, bundle)
    return error
  }

  it('only runs on a build', () => {
    expect(mockFreeBuild().apply).toBe('build')
  })

  it('fails the build when a chunk carries a fixture', () => {
    const error = runGenerateBundle({
      'index.js': { type: 'chunk', fileName: 'index.js', code: 'name:"Alice Marketing"', moduleIds: [] },
    })
    expect(error).toHaveBeenCalledWith('Mock-only code reached the production build: index.js: Alice Marketing')
  })

  it('passes a build whose chunks carry no fixture, whatever its assets hold', () => {
    const error = runGenerateBundle({
      'index.js': { type: 'chunk', ...clean },
      'notes.txt': { type: 'asset', fileName: 'notes.txt', source: 'Alice Marketing' },
    })
    expect(error).not.toHaveBeenCalled()
  })
})
