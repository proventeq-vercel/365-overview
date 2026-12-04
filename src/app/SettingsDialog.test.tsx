import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, screen } from '@testing-library/react'
import { render } from '@/test/render'
import userEvent from '@testing-library/user-event'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import type { ReactNode } from 'react'
import { DataSourceContext } from '@/data/useDataSource'
import type { MockScenario } from '@/config/mockScenarioNames'
import { createMockDataSource, type DataSource } from '@/data/fixtures'
import { DEFAULT_SETTINGS, SETTINGS_STORAGE_KEY, type ReportSettings } from '@/lib/settings'
import { SettingsDialog } from './SettingsDialog'
import { SettingsProvider } from './SettingsProvider'
import { useSettings } from './useSettings'

const GB = 1_073_741_824

function Probe({ onChange }: { onChange: (settings: ReportSettings) => void }) {
  const { settings } = useSettings()
  onChange(settings)
  return null
}

function renderDialog(
  initial?: Partial<ReportSettings>,
  open = true,
  scenario: MockScenario = 'healthy',
  overrides: Partial<DataSource> = {},
) {
  if (initial) localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(initial))
  const onChange = vi.fn()
  const onOpenChange = vi.fn()
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  function Wrapper({ children }: { children: ReactNode }) {
    return (
      <QueryClientProvider client={queryClient}>
        <DataSourceContext value={{ ...createMockDataSource(scenario), ...overrides }}>
          <SettingsProvider>{children}</SettingsProvider>
        </DataSourceContext>
      </QueryClientProvider>
    )
  }
  render(
    <>
      <SettingsDialog open={open} onOpenChange={onOpenChange} />
      <Probe onChange={onChange} />
    </>,
    { wrapper: Wrapper },
  )
  return { onChange, onOpenChange }
}

afterEach(() => {
  cleanup()
  localStorage.clear()
})

describe('SettingsDialog', () => {
  it('renders nothing while closed', () => {
    renderDialog(undefined, false)
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(screen.queryByLabelText('SharePoint entitlement')).not.toBeInTheDocument()
  })

  it('is a titled dialog with a close button', async () => {
    const user = userEvent.setup()
    const { onOpenChange } = renderDialog()
    expect(screen.getByRole('dialog', { name: 'Report settings' })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Close' }))
    expect(onOpenChange).toHaveBeenLastCalledWith(false, expect.anything())
  })

  it('lifts an entitlement override in bytes, converted from TB', async () => {
    const user = userEvent.setup()
    const { onChange } = renderDialog()
    await user.type(screen.getByLabelText('SharePoint entitlement'), '5')
    expect(onChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ entitlementOverrideBytes: 5 * 1024 * GB }),
    )
  })

  it('clears the override when the field is emptied, rather than reading it as zero', async () => {
    const user = userEvent.setup()
    const { onChange } = renderDialog({ entitlementOverrideBytes: 5 * 1024 * GB })
    expect(screen.getByLabelText('SharePoint entitlement')).toHaveValue(5)
    await user.clear(screen.getByLabelText('SharePoint entitlement'))
    expect(onChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ entitlementOverrideBytes: null }),
    )
  })

  it('lifts a OneDrive per-user storage override in bytes, converted from GB', async () => {
    const user = userEvent.setup()
    const { onChange } = renderDialog()
    await user.type(screen.getByLabelText('OneDrive storage per user'), '2')
    expect(onChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ oneDriveEntitlementOverrideBytes: 2 * GB }),
    )
  })

  it('clears the OneDrive per-user override when emptied, going back to the licence estimate', async () => {
    const user = userEvent.setup()
    const { onChange } = renderDialog({ oneDriveEntitlementOverrideBytes: 2048 * GB })
    expect(screen.getByLabelText('OneDrive storage per user')).toHaveValue(2048)
    await user.clear(screen.getByLabelText('OneDrive storage per user'))
    expect(onChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ oneDriveEntitlementOverrideBytes: null }),
    )
  })

  it('tells the admin the OneDrive storage per user the licences give, so they know what they are replacing', async () => {
    renderDialog()
    expect(await screen.findByText(/^From licences: 5120 GB — /)).toBeInTheDocument()
    expect(screen.getByLabelText('OneDrive storage per user')).toHaveAttribute('placeholder', 'From licences')
  })

  it('says an empty OneDrive storage per user falls back to the commonest OneDrive limit when the licences give none', async () => {
    renderDialog(undefined, true, 'no-licences')
    expect(await screen.findByText(/Left empty, drives are measured against the commonest OneDrive limit\.$/)).toBeInTheDocument()
    expect(screen.getByLabelText('OneDrive storage per user')).toHaveAttribute('placeholder', 'Commonest OneDrive limit')
  })

  it('says an empty OneDrive storage per user leaves the section out when neither licences nor OneDrives give a limit', async () => {
    const drives = (await createMockDataSource().getDrives()).map((drive) => ({ ...drive, allocatedBytes: undefined }))
    renderDialog(undefined, true, 'no-licences', { getDrives: async () => drives })
    expect(await screen.findByText(/Left empty, no OneDrive is measured against a limit: neither the licences nor the OneDrives give one\.$/)).toBeInTheDocument()
  })

  it('says the OneDrives are not measured while their usage report is missing, even with licences read', async () => {
    renderDialog(undefined, true, 'no-onedrive-report')
    expect(
      await screen.findByText(/The OneDrive usage report did not come back this time, so no OneDrive is measured until it does\.$/),
    ).toBeInTheDocument()
  })

  it('says the OneDrives were not read, not that they give no limit, when the OneDrive usage report did not come back', async () => {
    renderDialog(undefined, true, 'no-onedrive-report', { getLicenses: async () => null })
    expect(
      await screen.findByText(/The OneDrive usage report did not come back this time, so no OneDrive is measured until it does\.$/),
    ).toBeInTheDocument()
    expect(screen.getByLabelText('OneDrive storage per user')).toHaveAttribute('placeholder', 'Not set')
  })

  it('keeps a half-typed 0 on the way to 0.5 rather than clearing the field', async () => {
    const user = userEvent.setup()
    const { onChange } = renderDialog()
    const field = screen.getByLabelText('OneDrive storage per user')
    await user.type(field, '0')
    expect(field).toHaveValue(0)
    await user.type(field, '.5')
    expect(field).toHaveValue(0.5)
    expect(onChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ oneDriveEntitlementOverrideBytes: GB / 2 }),
    )
  })

  it('puts the saved value back when the field is left holding one the report ignores', async () => {
    const user = userEvent.setup()
    renderDialog()
    const field = screen.getByLabelText('OneDrive storage per user')
    await user.type(field, '0')
    expect(field).toHaveValue(0)
    await user.tab()
    expect(field).toHaveValue(null)
  })

  it('tells the admin what the licence estimate is, so they know what they are replacing', async () => {
    renderDialog()
    expect(await screen.findByText(/estimated from licences: 7\.8 TB/i)).toBeInTheDocument()
  })

  it('lifts a changed rate', async () => {
    const user = userEvent.setup()
    const { onChange } = renderDialog()
    const rate = screen.getByLabelText('Cost per GB per month')
    await user.clear(rate)
    await user.type(rate, '0.35')
    expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({ ratePerGb: 0.35 }))
  })

  it('never lifts a negative rate', async () => {
    const { onChange } = renderDialog()
    fireEvent.change(screen.getByLabelText('Cost per GB per month'), { target: { value: '-2' } })
    expect(onChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ ratePerGb: DEFAULT_SETTINGS.ratePerGb }),
    )
  })

  it('prefixes the rate with the symbol of the chosen currency', async () => {
    renderDialog({ currency: 'EUR' })
    const rate = screen.getByLabelText('Cost per GB per month')
    expect(rate.parentElement).toHaveTextContent('€')
    expect(rate.parentElement).toHaveTextContent('/ GB / month')
  })

  it('offers currencies by code and name and lifts the one picked', async () => {
    const user = userEvent.setup()
    const { onChange } = renderDialog()
    const currency = screen.getByRole('combobox', { name: 'Currency' })
    expect(currency).toHaveTextContent('GBP')
    expect(currency).toHaveTextContent('British Pound')

    await user.click(currency)
    await user.click(await screen.findByRole('option', { name: /CZK.*Czech Koruna/ }))
    expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({ currency: 'CZK' }))
  })

  it('keeps a stored currency that is not in the list selectable rather than dropping it', async () => {
    renderDialog({ currency: 'BRL' })
    expect(screen.getByRole('combobox', { name: 'Currency' })).toHaveTextContent('BRL')
  })
})
