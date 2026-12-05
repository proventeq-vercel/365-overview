---
title: Report settings
description: The cost rate, currency, SharePoint entitlement, OneDrive storage per user and inactivity window, and what each one changes.
section: reference
order: 10
---

Open **Options (⋯) → Report settings**, at the top right of the report. Settings are saved in
this browser only, and they are not shared with anyone else who opens the report. A change
updates the figures straight away and never reloads data from Microsoft.

## Currency

The currency every cost is shown in. The default is **GBP**. Changing it changes the symbol only.
It does not convert the rate, so enter the rate in the currency you pick.

## Cost per GB per month

The price of one GB of storage for one month. The default is **0.02** a GB a month, the same
default as Proventeq 365.

::: feature optimization.storage.report.overview
It prices:

- the [potential saving per year](../reports/storage-optimisation/tenant-capacity.md#potential-saving-per-year),
- the [cost of doing nothing](../reports/storage-optimisation/tenant-capacity.md#cost-of-doing-nothing-next-3-years),
- the [projected cost](../reports/storage-optimisation/growth-forecast.md#projected-cost-if-nothing-changes).
:::

The rate does not change a card's colour, except a rate of 0: with nothing to pay, the cost of
doing nothing is green.

## SharePoint entitlement

The tenant's pooled SharePoint storage, in TB. By default it is
[estimated from your licences](calculations.md#sharepoint-entitlement), and the setting shows
that estimate as a hint. To replace it, enter the tenant's total storage from the **SharePoint
admin centre**. Clear the field to go back to the estimate.

With no estimate and no figure entered, nothing is measured against a guessed entitlement: the
forecast projects used storage with no exhaustion date, the *Forecast exhaustion* card is left
out, and the *SharePoint storage used* card reads *No entitlement entered · Enter it in Report
settings*.

## OneDrive storage per user

What each user's licence includes, in GB. By default it is the
[most generous plan in the tenant](calculations.md#onedrive-storage-per-user). Enter a figure to
replace it, for example when you have raised every drive to a set quota. Clear it to go back to
the estimate. It decides which drives count as over licensed storage. With no estimate and no
figure entered, drives are measured against the commonest OneDrive limit; if no OneDrive reports a
limit either, the over-licence figures are left out.

::: feature optimization.storage.report.onedrive
The [OneDrives over licence](../reports/onedrive-usage/over-licence.md) page lists them.
:::

## Archive sites inactive for

How long a site must go without activity to count as ready to archive, and a OneDrive to count
as inactive. You can pick 1 to 10 years. The default is 3 years.

::: feature optimization.storage.report.overview
It decides [Inactive sites to archive](../reports/storage-optimisation/tenant-capacity.md#inactive-sites-to-archive)
and the sites that [Removable today](../reports/storage-optimisation/growth-forecast.md#removable-today)
lets you pick to archive (a site you picked leaves the pick for good when the window no longer lists it).
:::

::: feature optimization.storage.report.onedrive
It also decides the [inactive OneDrives](../reports/onedrive-usage/inactive.md) and their bands.
:::

## Other options in the menu

| Option | What it does |
| --- | --- |
| Refresh data | Reloads every usage report from Microsoft Graph (the same as the button in the note that names a report that [did not come back](../getting-started/troubleshooting.md#a-microsoft-report-did-not-come-back); if a refresh fails to bring back a report on screen, the page stays as it was), except the daily reports behind the fastest-growing panel once every one has loaded for the report date (if some did not come back, the whole window is read again once the report itself reloads and ten minutes have passed since it was read; if measuring did not finish, at once). It is disabled while a refresh runs. |
| Report settings | Opens these settings. |
| Help | Opens this help in a new tab. |
| Switch account | Signs in with a different Microsoft account. |
| Sign out | Ends the session. |

## Link options

These query options are added to the report's address:

| Option | Effect |
| --- | --- |
| `?hideNames=true` | Blurs site names and owners for the rest of the tab ([Site names](site-names.md#hidden-names)). `?hideNames=` shows them again, unless the site itself is set up to hide names. |
