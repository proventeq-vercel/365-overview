import { StrictMode, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import { QueryClientProvider } from '@tanstack/react-query'
import { BrowserRouter } from 'react-router-dom'
import { env } from './config/env'
import { accessModeOf } from './config/accessMode'
import { adminConsentUrl, consentClientIdFor } from './config/adminConsent'
import { getConfig } from './config/appConfig'
import { isHelpPath } from './config/helpPath'
import { takeConsentReturn } from './config/consentReturn'
import { MsalAuthProvider } from './auth/MsalAuthProvider'
import { AppIntlProvider } from './app/AppIntlProvider'
import { BootstrapError } from './app/BootstrapError'
import { queryClient } from './app/queryClient'
import { DataProvider } from './data/DataProvider'
import App from './App.tsx'
import './index.css'

function render(tree: ReactNode) {
  createRoot(document.getElementById('root')!).render(
    <StrictMode>{tree}</StrictMode>,
  )
}

type DataProviderComponent = (props: { children: ReactNode }) => ReactNode

async function loadDataProvider(): Promise<DataProviderComponent> {
  if (import.meta.env.VITE_USE_MOCK === 'true') {
    const { MockBuildDataProvider } = await import('./data/MockDataProvider')
    return MockBuildDataProvider
  }
  return DataProvider
}

function appTree(Data: DataProviderComponent) {
  return (
    <QueryClientProvider client={queryClient}>
      <Data>
        <BrowserRouter>
          <App />
        </BrowserRouter>
      </Data>
    </QueryClientProvider>
  )
}

function renderBootstrapError(err: unknown) {
  console.error('Bootstrap failed:', err)
  const message = err instanceof Error ? err.message : String(err)
  const root = document.getElementById('root')
  if (!root) return
  createRoot(root).render(
    <AppIntlProvider>
      <BootstrapError message={message} overridden={Object.keys(env.overrides).length > 0} />
    </AppIntlProvider>,
  )
}

async function bootstrap() {
  const tree = appTree(await loadDataProvider())
  if (!env.usesMsal) {
    render(<AppIntlProvider>{tree}</AppIntlProvider>)
    return
  }

  render(
    <AppIntlProvider>
      <MsalAuthProvider>{tree}</MsalAuthProvider>
    </AppIntlProvider>,
  )
}

async function renderHelp() {
  const { HelpPage } = await import('./app/help/HelpPage')
  render(
    <AppIntlProvider>
      <HelpPage
        mode={accessModeOf(getConfig())}
        consentUrl={adminConsentUrl()}
        clientId={consentClientIdFor(getConfig())}
      />
    </AppIntlProvider>,
  )
}

function settleConsentReturn() {
  const cleaned = takeConsentReturn(window.location.href, Date.now())
  if (cleaned !== null) window.history.replaceState(window.history.state, '', cleaned)
}

try {
  settleConsentReturn()
  if (isHelpPath(window.location.pathname)) renderHelp().catch(renderBootstrapError)
  else bootstrap().catch(renderBootstrapError)
} catch (err) {
  renderBootstrapError(err)
}
