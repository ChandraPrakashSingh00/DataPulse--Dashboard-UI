# DataPulse — Analytics Dashboard

A production-style SaaS analytics dashboard built with **React 19, TypeScript, Vite, Tailwind CSS and Recharts**.
It loads real users from the [DummyJSON Users API](https://dummyjson.com/docs/users). On top of that data it provides searchable, sortable, paginated tables, interactive charts, CSV exports and a fully responsive layout.

![DataPulse dashboard](docs/screenshots/dashboard.png)

<table>
  <tr>
    <td width="62%"><img src="docs/screenshots/users.png" alt="Users management page" /></td>
    <td width="38%"><img src="docs/screenshots/mobile.png" alt="Mobile layout" /></td>
  </tr>
  <tr>
    <td colspan="2"><img src="docs/screenshots/analytics.png" alt="Analytics page" /></td>
  </tr>
</table>

---

## Features

### Dashboard overview
- **KPI cards** for Total Users, Active Users, Total Revenue and Sign-up Growth. Each card shows the trend direction, a comparison with the previous period and a sparkline.
- **Date range selector** (7 days, 30 days, 90 days, 12 months). It recalculates every KPI and comparison.
- **User Growth** area chart showing cumulative total and active users over 12 months.
- **Revenue** bar chart with a Monthly/Weekly toggle. The current, incomplete period is shaded lighter so a partial month doesn't look like a drop.
- **User Distribution** donut chart that can group users by status, role or gender.
- **Recent Users** table with **Quick Filters** (department, status, search), sortable columns and pagination.
- **Export** menu that downloads all users, a KPI snapshot or a 12-month revenue report as CSV.

### Users management
- Live data from `https://dummyjson.com/users?limit=100`, fetched with Axios and `async/await`.
- **Search** by name or email (debounced), plus **department**, **status** and **role** filters.
- **Ascending and descending sorting** by clicking a column header or using the "Sort by" menu.
- **Pagination** with 10 rows per page and ellipsis page links.
- Status summary cards that also work as one-click status filters.
- **CSV export** of the current filtered and sorted result set.
- A user details window with contact, company, location and other details.
- Row actions: view details, copy email, send email.

### Analytics
- Traffic KPIs: sessions, average session length, bounce rate and conversion rate.
- Traffic overview chart, traffic sources, a conversion funnel, and a device breakdown.
- **Audience section built from live API data**: users by department, age distribution, top locations and an audience snapshot.

### Reports
- Five ready-made reports (user directory, department summary, sign-up trends, revenue, and traffic).
- Each report has a **preview** table and a **CSV download**.
- **Export history** is saved in `localStorage`. It records exports from every page.

### Settings
- **Profile** form with validation, unsaved-change detection, and discard and save buttons. Changes appear in the sidebar and account menu right away.
- **Preferences** that save automatically:
  - default date range;
  - background **auto-refresh** every 5 minutes;
  - chart animations, which also follow the operating system's reduced-motion setting.
- Notification switches, a plan card, and a "danger zone" with a confirmation dialog for resetting settings.

### App shell
- A dark sidebar with active-link styling. On phones and tablets it becomes a slide-out drawer.
- **Global search** (<kbd>Ctrl</kbd>/<kbd>⌘</kbd> + <kbd>K</kbd> or <kbd>/</kbd>) across pages, live users and reports. It supports arrow-key navigation and Enter, and the "Search all users" option opens the Users page with the search applied (`/users?q=…`).
- A notifications menu with unread count and mark-as-read actions, an account menu, and an upgrade-plan dialog.
- Toast messages and **loading, error, empty and success states** throughout the app.

---

## Data sources

The users API has no revenue, traffic, sign-up dates or account status, so the app is explicit about which numbers are real:

| Data | Source |
| --- | --- |
| Users, names, emails, departments, roles, ages, gender, locations, avatars | **Live:** DummyJSON API |
| User `status` (Active, Inactive, Pending) and `joinedAt` date | **Derived:** generated from each user's ID with a seeded random function, so values stay the same across refreshes |
| Revenue, orders, sessions, bounce rate, conversions, devices, traffic sources | **Mock:** a two-year daily series in `src/data/mockAnalytics.ts`, seeded by calendar date |

Every chart and KPI is calculated from these datasets at runtime. No numbers are hard-coded into the UI.

---

## Tech stack

| Area | Tools |
| --- | --- |
| Framework | React 19 + TypeScript 7 (strict) |
| Build | Vite 8 (Rolldown) |
| Styling | Tailwind CSS 4 with design tokens defined in `@theme` |
| Charts | Recharts 3 |
| Icons | Lucide React |
| HTTP | Axios |
| Routing | React Router 7 |
| Linting | oxlint |

---

## Getting started

**Prerequisites:** Node.js `20.19+` or `22.12+` (required by Vite 8), plus npm.

```bash
npm install
npm run dev
```

Open the URL Vite prints (by default http://localhost:5173).

### Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the dev server with hot reload |
| `npm run build` | Type-check (`tsc -b`) and build for production into `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run typecheck` | Run the TypeScript project build only |
| `npm run lint` | Lint with oxlint |

---

## Project structure

```
src/
├── components/
│   ├── charts/        # Recharts wrappers: growth, revenue, distribution, traffic, bars, sparkline, HTML share bars
│   ├── dashboard/     # KPI cards, chart cards, recent users + quick filters, export menu, insights card
│   ├── layout/        # Sidebar, navbar, global search, notifications, user menu, upgrade dialog
│   ├── reports/       # Report preview dialog
│   ├── settings/      # Profile form
│   ├── ui/            # Design-system primitives: Button, Card, Select, Modal, DropdownMenu, Pagination, Toaster…
│   └── users/         # Users table, filter bar, row actions, details dialog
├── constants/         # Navigation, date ranges, chart theme (colours)
├── context/           # Providers: users data, settings, toasts, export history
├── data/              # Mock analytics generator, default settings, notifications
├── hooks/             # useUsers, useUserTable, useDebounce, useLocalStorage, useCsvExport, useMetrics…
├── layouts/           # DashboardLayout (sidebar + navbar + routed outlet)
├── pages/             # Dashboard, Users, Analytics, Reports, Settings, 404
├── services/          # Axios client + error normalisation, user service, analytics & report builders
├── types/             # TypeScript interfaces for API payloads and app models
└── utils/             # Formatting (₹, en-IN), dates/bucketing, CSV, seeded random, pagination
```

---

## Architecture notes

- **Single source of truth for users.** `UsersProvider` fetches once, shares the result with every page, and controls loading state with a reducer (`idle → loading → success/error`). A refresh keeps the current data on screen while the new request runs. A failed refresh shows a toast instead of clearing the page. A new request cancels any earlier one with `AbortController`, which also covers React StrictMode's double mount.
- **Typed service layer.** `services/userService.ts` checks the shape of the response, converts `ApiUser` into the app's `User` model, and drops sensitive fields such as password, SSN and bank details. `apiClient.ts` turns Axios errors (timeout, network, 404, 429, 5xx) into readable messages.
- **Pure analytics functions.** `services/analyticsService.ts` contains framework-free functions, for example sorted join times with binary search for cumulative counts. Hooks only wrap them in `useMemo`.
- **Fewer unnecessary re-renders:**
  - Memoised context values, and a toast context that exposes only stable callbacks.
  - `React.memo` on rows, charts and cards.
  - Search, filtering, sorting and pagination are memoised as separate steps, so changing pages doesn't re-filter the list.
  - Search input is debounced.
- **Code splitting.** Each page is loaded lazily. Vendor code is split into stable chunks (`react-vendor`, `charts`) so the browser can cache it, and the charting library only loads on pages that show charts.
- **CSV export** follows RFC 4180 escaping and adds a UTF‑8 BOM so Excel shows ₹ correctly. It also guards against spreadsheet formula injection.
- **Accessibility:**
  - Keyboard-navigable menus and dialogs, with focus kept inside the dialog and returned afterwards.
  - `aria-sort` on table headers, `role="switch"` on toggles, and live regions for toasts and result counts.
  - A skip-to-content link.
  - Status is never shown by colour alone; every status has an icon and a text label.
- **Chart colours** use the brand blue `#086FFD` first. The palette was checked for colour-blind separation, and every chart includes a legend with values.

---

## Keyboard shortcuts

| Shortcut | Action |
| --- | --- |
| <kbd>Ctrl</kbd>/<kbd>⌘</kbd> + <kbd>K</kbd> or <kbd>/</kbd> | Focus global search |
| <kbd>↑</kbd> / <kbd>↓</kbd>, <kbd>Enter</kbd> | Move through search results and open one |
| <kbd>Esc</kbd> | Close menus, dialogs and the mobile drawer |

---

## Possible next steps
- Server-side pagination and search with `/users/search?q=` and `skip`/`limit` for larger datasets.
- Unit tests for `analyticsService`, `csv` and `useUserTable` (they are already pure functions or self-contained hooks), and Playwright end-to-end tests.
- Dark mode, using a separately validated dark chart palette.
