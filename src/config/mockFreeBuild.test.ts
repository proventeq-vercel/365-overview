import { describe, expect, it, vi } from 'vitest'
import { mockFreeBuild, mockLeaks } from './mockFreeBuild'

describe('mockLeaks', () => {
  it('finds nothing in a chunk without mock data', () => {
    expect(mockLeaks([{ fileName: 'index.js', code: 'const site = "Marketing"' }])).toEqual([])
  })

  it('names the chunk and the fixture marker that reached it', () => {
    expect(
      mockLeaks([
        { fileName: 'index.js', code: 'const site = "Marketing"' },
        { fileName: 'chunk.js', code: 'owner:"Maximiliana Featherstonehaugh-Montgomery-Abernathy"' },
      ]),
    ).toEqual(['chunk.js: Featherstonehaugh'])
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
      'index.js': { type: 'chunk', fileName: 'index.js', code: 'name:"Alice Marketing"' },
    })
    expect(error).toHaveBeenCalledWith('Mock-only code reached the production build: index.js: Alice Marketing')
  })

  it('passes a build whose chunks carry no fixture, whatever its assets hold', () => {
    const error = runGenerateBundle({
      'index.js': { type: 'chunk', fileName: 'index.js', code: 'name:"Marketing"' },
      'notes.txt': { type: 'asset', fileName: 'notes.txt', source: 'Alice Marketing' },
    })
    expect(error).not.toHaveBeenCalled()
  })
})
