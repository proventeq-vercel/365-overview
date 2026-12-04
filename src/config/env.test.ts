import { afterEach, describe, it, expect, vi } from 'vitest'
import { readEnv } from './env'

describe('readEnv', () => {
  it("parses VITE_USE_MOCK 'true' as useMock=true", () => {
    const env = readEnv({ VITE_USE_MOCK: 'true' })
    expect(env.useMock).toBe(true)
  })

  it('treats any non-true value as useMock=false', () => {
    expect(readEnv({ VITE_USE_MOCK: 'false' }).useMock).toBe(false)
    expect(readEnv({ VITE_USE_MOCK: '1' }).useMock).toBe(false)
    expect(readEnv({}).useMock).toBe(false)
  })

  it('enables only the storage overview report unless VITE_FEATURES says otherwise', () => {
    expect([...readEnv({}).features]).toEqual(['optimization.storage.report.overview'])
    expect([
      ...readEnv({
        VITE_FEATURES: 'optimization.storage.report.overview, optimization.storage.report.onedrive',
      }).features,
    ]).toEqual(['optimization.storage.report.overview', 'optimization.storage.report.onedrive'])
  })
})

describe('readEnv admin', () => {
  it('turns admin on from an override, and never on a locked build', () => {
    expect(readEnv({}, { admin: 'true' }).admin).toBe(true)
    expect(readEnv({}, {}).admin).toBe(false)
    expect(readEnv({ VITE_MODES_LOCKED: 'true' }, { admin: 'true' }).admin).toBe(false)
  })
})

describe('readEnv hideNames', () => {
  it('shows names unless the env or the URL asks to hide them', () => {
    expect(readEnv({}).hideNames).toBe(false)
    expect(readEnv({ VITE_HIDE_NAMES: 'true' }).hideNames).toBe(true)
    expect(readEnv({}, { hideNames: 'true' }).hideNames).toBe(true)
  })

  it('lets the URL hide names on a locked build, but never show what the env hides', () => {
    expect(readEnv({ VITE_MODES_LOCKED: 'true' }, { hideNames: 'true' }).hideNames).toBe(true)
    expect(readEnv({ VITE_HIDE_NAMES: 'true' }, { hideNames: 'false' }).hideNames).toBe(true)
  })
})

describe('readEnv mock scenario', () => {
  it('defaults to the healthy tenant', () => {
    expect(readEnv({}).mockScenario).toBe('healthy')
  })

  it('reads each supported scenario', () => {
    expect(readEnv({ VITE_MOCK_SCENARIO: 'over-entitlement' }).mockScenario).toBe(
      'over-entitlement',
    )
    expect(readEnv({ VITE_MOCK_SCENARIO: 'concealed' }).mockScenario).toBe('concealed')
    expect(readEnv({ VITE_MOCK_SCENARIO: 'short-history' }).mockScenario).toBe(
      'short-history',
    )
    expect(readEnv({ VITE_MOCK_SCENARIO: 'onedrive-over-licence' }).mockScenario).toBe(
      'onedrive-over-licence',
    )
  })

  it('falls back to healthy for an unknown scenario rather than failing to boot', () => {
    expect(readEnv({ VITE_MOCK_SCENARIO: 'nonsense' }).mockScenario).toBe('healthy')
  })
})

describe('readEnv with mode overrides', () => {
  const BOTH = 'optimization.storage.report.overview,optimization.storage.report.onedrive'

  it('lets an override replace each env value', () => {
    const env = readEnv(
      { VITE_USE_MOCK: 'true', VITE_MOCK_SCENARIO: 'healthy', VITE_FEATURES: 'optimization.storage.report.overview' },
      { useMock: 'false', mockScenario: 'concealed', features: BOTH },
    )
    expect(env.useMock).toBe(false)
    expect(env.mockScenario).toBe('concealed')
    expect([...env.features]).toEqual(BOTH.split(','))
    expect(env.modesLocked).toBe(false)
    expect(env.overrides).toEqual({ useMock: 'false', mockScenario: 'concealed', features: BOTH })
  })

  it('never turns mock on in a build without the mock', () => {
    expect(readEnv({}, { useMock: 'true' }).useMock).toBe(false)
    expect(readEnv({ VITE_USE_MOCK: 'false' }, { useMock: 'true' }).useMock).toBe(false)
    expect(readEnv({ VITE_USE_MOCK: 'false' }, { useMock: 'true' }, true).usesMsal).toBe(true)
  })

  it('turns mock back on from an override in a build with the mock', () => {
    expect(readEnv({ VITE_USE_MOCK: 'true' }, { useMock: 'true' }).useMock).toBe(true)
  })

  it('reports no overrides when none were given', () => {
    expect(readEnv({ VITE_USE_MOCK: 'true' }).overrides).toEqual({})
  })

  it('falls back to the env for whatever the overrides leave out', () => {
    const env = readEnv({ VITE_USE_MOCK: 'true', VITE_FEATURES: BOTH }, { mockScenario: 'short-history' })
    expect(env.useMock).toBe(true)
    expect([...env.features]).toEqual(BOTH.split(','))
    expect(env.mockScenario).toBe('short-history')
  })

  it('ignores every override when VITE_MODES_LOCKED is true', () => {
    const env = readEnv(
      { VITE_MODES_LOCKED: 'true', VITE_USE_MOCK: 'false', VITE_FEATURES: 'optimization.storage.report.overview' },
      { useMock: 'true', mockScenario: 'concealed', features: BOTH },
    )
    expect(env.useMock).toBe(false)
    expect(env.mockScenario).toBe('healthy')
    expect([...env.features]).toEqual(['optimization.storage.report.overview'])
    expect(env.modesLocked).toBe(true)
    expect(env.overrides).toEqual({})
  })
})

describe('readEnv local auth', () => {
  const LOCAL = 'http://127.0.0.1:7080/'

  it('runs on MSAL in live mode and on nothing in mock mode', () => {
    expect(readEnv({})).toMatchObject({ localAuthUrl: null, usesMsal: true })
    expect(readEnv({ VITE_USE_MOCK: 'true' })).toMatchObject({ localAuthUrl: null, usesMsal: false })
  })

  it('takes VITE_LOCAL_AUTH_URL only from the dev server, never from a build', () => {
    expect(readEnv({ VITE_LOCAL_AUTH_URL: LOCAL }, {}, true)).toMatchObject({
      localAuthUrl: 'http://127.0.0.1:7080',
      usesMsal: false,
    })
    expect(readEnv({ VITE_LOCAL_AUTH_URL: LOCAL }, {}, false)).toMatchObject({ localAuthUrl: null, usesMsal: true })
    expect(readEnv({ VITE_LOCAL_AUTH_URL: LOCAL })).toMatchObject({ localAuthUrl: null, usesMsal: true })
  })

  it('lets mock mode win over local auth', () => {
    expect(readEnv({ VITE_USE_MOCK: 'true', VITE_LOCAL_AUTH_URL: LOCAL }, {}, true)).toMatchObject({
      useMock: true,
      localAuthUrl: null,
      usesMsal: false,
    })
  })

  it('treats an empty local auth URL as unset', () => {
    expect(readEnv({ VITE_LOCAL_AUTH_URL: '  ' }, {}, true).usesMsal).toBe(true)
  })
})

describe('env at module load', () => {
  const descriptor = Object.getOwnPropertyDescriptor(window, 'sessionStorage')
  afterEach(() => {
    if (descriptor) Object.defineProperty(window, 'sessionStorage', descriptor)
    vi.resetModules()
  })

  it('boots when the browser blocks sessionStorage, still reading the URL', async () => {
    Object.defineProperty(window, 'sessionStorage', {
      configurable: true,
      get() {
        throw new DOMException('blocked', 'SecurityError')
      },
    })
    window.history.replaceState(null, '', '/?scenario=concealed')
    vi.resetModules()
    const { env } = await import('./env')
    window.history.replaceState(null, '', '/')
    expect(env.mockScenario).toBe('concealed')
  })

  it('ignores ?mock=true in a build without the mock', async () => {
    vi.stubEnv('VITE_USE_MOCK', '')
    window.history.replaceState(null, '', '/?mock=true')
    vi.resetModules()
    const { env } = await import('./env')
    window.history.replaceState(null, '', '/')
    vi.unstubAllEnvs()
    sessionStorage.clear()
    expect(env.useMock).toBe(false)
    expect(env.usesMsal).toBe(true)
  })

  it('turns the admin bar on from the URL, and never on a locked build', async () => {
    window.history.replaceState(null, '', '/?admin=true')
    vi.resetModules()
    const open = (await import('./env')).env
    sessionStorage.clear()
    vi.stubEnv('VITE_MODES_LOCKED', 'true')
    vi.resetModules()
    const locked = (await import('./env')).env
    window.history.replaceState(null, '', '/')
    vi.unstubAllEnvs()
    sessionStorage.clear()
    expect(open.admin).toBe(true)
    expect(locked.admin).toBe(false)
  })

  it('lets ?hideNames through a locked build while every other override stays locked', async () => {
    vi.stubEnv('VITE_MODES_LOCKED', 'true')
    window.history.replaceState(null, '', '/?hideNames=true&scenario=concealed')
    vi.resetModules()
    const { env } = await import('./env')
    window.history.replaceState(null, '', '/')
    vi.unstubAllEnvs()
    expect(env.hideNames).toBe(true)
    expect(env.mockScenario).toBe('healthy')
  })
})
