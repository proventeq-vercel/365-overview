import { MOCK_SCENARIO_INFO } from '@/config/mockScenarios'
import { MOCK_DELAY_STORAGE_KEY } from '@/config/modes'
import type { MockKit } from './mockContext'

const MOCK_DELAYS: readonly number[] = [0, 800, 2000, 5000]

export const MOCK_KIT: MockKit = { scenarioInfo: MOCK_SCENARIO_INFO, delays: MOCK_DELAYS }

export function readMockDelay(): number {
  try {
    const stored = Number(window.sessionStorage.getItem(MOCK_DELAY_STORAGE_KEY))
    return MOCK_DELAYS.find((delay) => delay === stored) ?? 0
  } catch {
    return 0
  }
}

export function rememberMockDelay(delayMs: number) {
  try {
    if (delayMs === 0) window.sessionStorage.removeItem(MOCK_DELAY_STORAGE_KEY)
    else window.sessionStorage.setItem(MOCK_DELAY_STORAGE_KEY, String(delayMs))
  } catch {
    return
  }
}
