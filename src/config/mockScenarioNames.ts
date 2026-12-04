export const MOCK_SCENARIOS = [
  'healthy',
  'over-entitlement',
  'concealed',
  'short-history',
  'onedrive-over-licence',
  'nothing-to-clean',
  'no-licences',
  'first-day',
  'no-daily-reports',
  'onedrive-gaps',
  'no-site-report',
  'no-onedrive-report',
  'no-trends',
  'no-sharepoint-reports',
] as const

export type MockScenario = (typeof MOCK_SCENARIOS)[number]
