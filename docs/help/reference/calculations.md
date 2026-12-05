---
title: How the figures are calculated
nav: Calculations
description: The exact rules behind the entitlement, growth rate, forecast, costs and archive figures.
section: reference
order: 20
---

Every figure on screen is calculated in one place from the same inputs, so the cards, charts and
tables draw on the same figures. When the usage reports came back, the storage usage lines count
live sites and OneDrives only, so they usually add up to less than the two storage trends, by what
deleted sites and OneDrives still hold.

## SharePoint entitlement

Microsoft does not publish the tenant's storage entitlement through Graph, so the report
estimates it from your licences, the same way Proventeq 365 does:

- **1 TB** for the tenant,
- **plus 10 GB** for each licence whose plans include SharePoint (Plan 1, Plan 2 and the
  equivalent education and government plans) and for each Project Plan 3, Project Plan 5
  or Visio Plan 2 licence,
- **plus 1 GB** for each unit of the Office 365 Extra File Storage add-on,
- **plus 0.5 GB** for each OneDrive-only licence.

A licence counts only through the service plans it carries, never by its name. Free and trial
licences carry no storage plan, so their large seat counts add nothing. Only enabled licences
count.

The estimate can differ from the SharePoint admin centre, for example when storage was bought
another way. Enter the real figure in [Report settings](settings.md#sharepoint-entitlement).

## OneDrive storage per user

The most generous allowance any licence in the tenant gives:

- **5 TB** when the tenant holds five or more licences with a SharePoint/OneDrive Plan 2
  (E3, E5, G3, G5, OneDrive Plan 2),
- otherwise **1 TB** with a standard plan (Business plans, OneDrive Plan 1) or with one to four
  Plan 2 licences,
- otherwise **2 GB** with a frontline plan.

Education, Project, Visio and Dynamics plans give no allowance here. With no allowance from the
licences and none entered in Report settings, OneDrives are measured against the commonest
storage limit among them, as the usage report gives it.

## Growth rate

1. The 180-day SharePoint storage trend is grouped by month, and each month keeps its last
   reported value.
2. The month-to-month changes are taken.
3. The growth rate is the **median** of those changes. One unusual month cannot swing it the way
   it would swing an average.

Under six months of history, the rate comes from the **daily** storage instead: the straight line
that fits every reported day best (least squares), per average month. The forecast then says how
many days it was measured over. From a single reported day there is no rate yet, and the report
shows the storage used.

When the median and the start-to-end average disagree by more than half, the series is
**uneven**, and the report says the projection is only indicative. This applies to the monthly
rate; a daily rate is always labelled indicative. A day reported as zero while other days have
storage is a gap in the report: it is left out everywhere, so it never reads as storage falling to
zero (the storage used, the chart, the rate and the window all skip it). When a storage trend lists
no day at all, or only zeros while the usage report's rows hold storage, the storage used is the
total of the matching usage report's rows.

## Forecast

- **Months to exhaustion** = headroom ÷ growth rate, rounded down.
- At or over the entitlement, the forecast is **already exceeded**: zero months and no date.
- No growth, or shrinking storage: no exhaustion.
- Under six months of history: forecast from the daily rate, labelled with its window.
- A single reported day: no forecast; the storage used is shown.
- No entitlement: the forecast projects used storage six months ahead, with no exhaustion date.
- Status: **Critical** under 12 months, **At risk** under 36, otherwise **Healthy**.
- **Forecast after clean-up** = forecast − deleted site storage still billing, never below zero.
  Inactive sites are not counted unless you pick them. Deleted OneDrives are not counted. With
  nothing removable no line is drawn.
- **Forecast after clean-up and archiving** = forecast after clean-up − the storage of the sites
  you picked to archive (the forecast itself when nothing else is removable), never below zero.
- Both stay under the entitlement when every month from today to the end of the forecast is
  below it, today after the pick included.

## Costs

- **Annual growth** = growth rate × 12.
- **Billable growth** is only the part of that growth above the entitlement. It is all of the
  growth when the tenant is already over the entitlement or the entitlement is unknown.
- **Next 12 months** = billable growth × rate × 12.
- **The monthly cost chart** prices each line above the entitlement, but never what the line
  already holds today: a month costs the storage over the larger of the entitlement and the
  line's value today, × rate. Growth inside the entitlement costs nothing, and a tenant already
  over the entitlement is charged only for the growth, so the chart is the extra monthly spend
  from growth. A line that still starts above the entitlement costs the same as the forecast,
  so the lines run together while each stays above it: removing storage that stays above it does
  not change growth spend. The deleted storage card prices the clean-up saving and Inactive sites
  to archive the archiving saving. When the forecast stays inside the
  entitlement, or the entitlement is unknown, the chart is the list-price value of the storage
  added instead, with no clean-up or archiving lines.
- **Cost of doing nothing, next 3 years** adds up years 1 to 3. Each year's billable growth is
  worked out on the volume grown by mid-year (0.5, 1.5 and 2.5 years of growth) and priced at
  billable growth × rate × 12. Its colour is graded on this figure: green at zero, orange above
  zero, red once the billable growth up to the middle of the third year is more than a tenth of the entitlement. With
  no entitlement it is orange, never red.
- **Archiving saving per year** = the smaller of inactive site storage and the storage over the
  entitlement × rate × 12, or all the inactive storage when no entitlement is entered. It joins the
  *Inactive sites to archive* card's description; it is not a card of its own.

## Archive

- **Cutoff** = the report date minus the inactivity window, in whole years.
- A live site counts when its last activity is **before** the cutoff. A site with no recorded
  activity never counts.
- **Share** = inactive storage ÷ storage of all live sites.
- Status: over **50%** needs attention (red), over **5%** needs watching (orange), otherwise
  healthy (green).

## Units

Sizes use binary units: 1 GB is 1,024 MB and 1 TB is 1,024 GB, as in the SharePoint admin centre.
