import { useQueryClient } from '@tanstack/react-query'
import { Fragment, useMemo, useState, type ReactNode } from 'react'
import { adminHref, appliedChoice } from '../config/adminHref'
import { env, type AppEnv } from '../config/env'
import type { MockScenario } from '../config/mockScenarioNames'
import { tabStorage, writeModeOverrides } from '../config/modes'
import { DataProvider } from './DataProvider'
import { createMockDataSource, type DataSource } from './fixtures'
import { MockDataContext, MockKitContext, type MockDataState } from './mockContext'
import { MOCK_KIT, readMockDelay, rememberMockDelay } from './mockData'
import { DataSourceContext } from './useDataSource'

export type MockEnv = Pick<AppEnv, 'mockScenario' | 'hideNames' | 'features' | 'admin'>

function rememberMockScenario(mockEnv: MockEnv, scenario: MockScenario) {
  writeModeOverrides(tabStorage(), { mockScenario: scenario })
  window.history.replaceState(
    window.history.state,
    '',
    adminHref(window.location.pathname, appliedChoice(mockEnv, scenario)),
  )
}

export function MockDataProvider({ mockEnv, children }: { mockEnv: MockEnv; children: ReactNode }) {
  const queryClient = useQueryClient()
  const [{ scenario, generation }, setLoaded] = useState({ scenario: mockEnv.mockScenario, generation: 0 })
  const [delayMs, setDelayMs] = useState(() => (mockEnv.admin ? readMockDelay() : 0))
  const dataSource = useMemo<DataSource>(
    () => createMockDataSource(scenario, { hideNames: mockEnv.hideNames, delayMs }),
    [scenario, delayMs, mockEnv.hideNames],
  )
  const mockData = useMemo<MockDataState>(
    () => ({
      scenario,
      delayMs,
      setScenario: (next) => {
        rememberMockScenario(mockEnv, next)
        queryClient.clear()
        setLoaded((loaded) => ({ scenario: next, generation: loaded.generation + 1 }))
      },
      setDelayMs: (next) => {
        rememberMockDelay(next)
        setDelayMs(next)
      },
    }),
    [scenario, delayMs, mockEnv, queryClient],
  )
  return (
    <MockDataContext value={mockData}>
      <DataSourceContext value={dataSource}>
        <Fragment key={generation}>{children}</Fragment>
      </DataSourceContext>
    </MockDataContext>
  )
}

export function MockBuildDataProvider({ children }: { children: ReactNode }) {
  return (
    <MockKitContext value={MOCK_KIT}>
      {env.useMock ? (
        <MockDataProvider mockEnv={env}>{children}</MockDataProvider>
      ) : (
        <DataProvider>{children}</DataProvider>
      )}
    </MockKitContext>
  )
}
