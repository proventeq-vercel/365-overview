import { createContext, useContext } from 'react'
import type { MockScenario } from '@/config/mockScenarioNames'
import type { TranslateKey } from '@/hooks/useTranslation'

export interface MockDataState {
  scenario: MockScenario
  delayMs: number
  setScenario: (scenario: MockScenario) => void
  setDelayMs: (delayMs: number) => void
}

export const MockDataContext = createContext<MockDataState | null>(null)

export function useMockData(): MockDataState | null {
  return useContext(MockDataContext)
}

export interface MockScenarioInfo {
  label: TranslateKey
  description: TranslateKey
}

export interface MockKit {
  scenarioInfo: Readonly<Record<MockScenario, MockScenarioInfo>>
  delays: readonly number[]
}

export const MockKitContext = createContext<MockKit | null>(null)

export function useMockKit(): MockKit | null {
  return useContext(MockKitContext)
}
