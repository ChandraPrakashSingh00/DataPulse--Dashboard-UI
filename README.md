# DataPulse — Analytics Dashboard

> 🇬🇧 English version: [README.en.md](README.en.md)

**DataPulse** ek production-style SaaS analytics dashboard hai, jo **React 19, TypeScript, Vite, Tailwind CSS aur Recharts** se bana hai.
Ye [DummyJSON Users API](https://dummyjson.com/docs/users) se real users load karta hai. Usi data par search, sort aur pagination wali tables, interactive charts, CSV export aur pura responsive layout bana hai.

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
- **KPI cards:** Total Users, Active Users, Total Revenue aur Sign-up Growth. Har card mein trend (upar/neeche), pichhle period se comparison aur ek chhota sparkline chart hai.
- **Date range selector** (7 din, 30 din, 90 din, 12 mahine). Range badalte hi saare KPIs aur comparisons dobara calculate hote hain.
- **User Growth** area chart: pichhle 12 mahine ke total aur active users (cumulative).
- **Revenue** bar chart, Monthly/Weekly toggle ke saath. Chal raha (adhoora) period halke rang mein dikhta hai, taaki adhoora mahina "drop" jaisa na lage.
- **User Distribution** donut chart: users ko status, role ya gender ke hisaab se group karta hai.
- **Recent Users** table, **Quick Filters** (department, status, search), sortable columns aur pagination ke saath.
- **Export** menu: saare users, KPI snapshot ya 12 mahine ki revenue report CSV mein download hoti hai.

### Users management
- Live data `https://dummyjson.com/users?limit=100` se, Axios aur `async/await` ke through fetch hota hai.
- Naam ya email se **search** (debounced), aur **department**, **status** aur **role** filters.
- **Ascending aur descending sorting:** column header pe click karke ya "Sort by" menu se.
- **Pagination:** har page pe 10 rows, ellipsis (…) wale page links ke saath.
- Status summary cards, jo ek click mein status filter ka kaam bhi karte hain.
- Jo result filter aur sort ho chuka hai, uska **CSV export**.
- User details window: contact, company, location aur baaki details.
- Row actions: details dekhna, email copy karna, email bhejna.

### Analytics
- Traffic KPIs: sessions, average session time, bounce rate aur conversion rate.
- Traffic overview chart, traffic sources, conversion funnel aur device breakdown.
- **Audience section live API data se bana hai:** department ke hisaab se users, age distribution, top locations aur audience snapshot.

### Reports
- Paanch ready-made reports: user directory, department summary, sign-up trends, revenue aur traffic.
- Har report ka **preview** table aur **CSV download**.
- **Export history** `localStorage` mein save hoti hai. Isme har page se kiye gaye exports record hote hain.

### Settings
- **Profile** form: validation, unsaved changes ka pata lagana, aur Discard/Save buttons. Save karte hi naam sidebar aur account menu mein turant update hota hai.
- **Preferences**, jo apne aap save hoti hain:
  - default date range;
  - background **auto-refresh** har 5 minute mein;
  - chart animations, jo operating system ki reduced-motion setting ko bhi follow karti hain.
- Notification switches, plan card, aur ek "danger zone" jisme settings reset karne se pehle confirmation dialog aata hai.

### App shell
- Dark sidebar, jisme active page highlight hota hai. Phone aur tablet par ye slide-out drawer ban jaata hai.
- **Global search** (<kbd>Ctrl</kbd>/<kbd>⌘</kbd> + <kbd>K</kbd> ya <kbd>/</kbd>): pages, live users aur reports mein search karta hai. Arrow keys aur Enter se result chun sakte hain. "Search all users" option Users page ko search ke saath kholta hai (`/users?q=…`).
- Notifications menu (unread count aur mark-as-read ke saath), account menu, aur upgrade-plan dialog.
- Poore app mein toast messages, aur **loading, error, empty aur success states**.

---

## Data kahan se aata hai

Users API mein revenue, traffic, sign-up date ya account status nahi hota. Isliye app saaf batata hai ki kaunse numbers real hain:

| Data | Source |
| --- | --- |
| Users, naam, email, department, role, age, gender, location, avatar | **Live:** DummyJSON API |
| User ka `status` (Active, Inactive, Pending) aur `joinedAt` date | **Derived:** har user ki ID se seeded random function se banta hai, isliye refresh karne par bhi same rehta hai |
| Revenue, orders, sessions, bounce rate, conversions, devices, traffic sources | **Mock:** `src/data/mockAnalytics.ts` mein do saal ki daily series, jo calendar date se seeded hai |

Har chart aur KPI runtime par inhi datasets se calculate hota hai. UI mein koi bhi number hard-code nahi kiya gaya hai.

---

## Tech stack

| Area | Tools |
| --- | --- |
| Framework | React 19 + TypeScript 7 (strict) |
| Build | Vite 8 (Rolldown) |
| Styling | Tailwind CSS 4, design tokens `@theme` mein define hain |
| Charts | Recharts 3 |
| Icons | Lucide React |
| HTTP | Axios |
| Routing | React Router 7 |
| Linting | oxlint |

---

## Project kaise chalayein

**Zaroori cheezein:** Node.js `20.19+` ya `22.12+` (Vite 8 ko chahiye) aur npm.

```bash
npm install
npm run dev
```

Phir wo URL kholein jo Vite terminal mein print karta hai (default: http://localhost:5173).

### Scripts

| Command | Kya karta hai |
| --- | --- |
| `npm run dev` | Hot reload ke saath dev server start karta hai |
| `npm run build` | Type-check (`tsc -b`) karke production build `dist/` mein banata hai |
| `npm run preview` | Production build ko locally chalata hai |
| `npm run typecheck` | Sirf TypeScript check chalata hai |
| `npm run lint` | oxlint se code check karta hai |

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
│   ├── ui/            # Reusable UI parts: Button, Card, Select, Modal, DropdownMenu, Pagination, Toaster…
│   └── users/         # Users table, filter bar, row actions, details dialog
├── constants/         # Navigation, date ranges, chart theme (colours)
├── context/           # Providers: users data, settings, toasts, export history
├── data/              # Mock analytics generator, default settings, notifications
├── hooks/             # useUsers, useUserTable, useDebounce, useLocalStorage, useCsvExport, useMetrics…
├── layouts/           # DashboardLayout (sidebar + navbar + page content)
├── pages/             # Dashboard, Users, Analytics, Reports, Settings, 404
├── services/          # Axios client + error handling, user service, analytics aur report builders
├── types/             # API data aur app models ke TypeScript interfaces
└── utils/             # Formatting (₹, en-IN), dates, CSV, seeded random, pagination
```

---

## Architecture notes

- **Users data ka ek hi source.** `UsersProvider` data ek baar fetch karta hai aur har page ke saath share karta hai. Loading state ek reducer se control hoti hai (`idle → loading → success/error`). Refresh ke dauraan purana data screen par dikhta rehta hai. Agar refresh fail ho, toh page khali nahi hota, sirf toast message aata hai. Naya request aane par purana request `AbortController` se cancel ho jaata hai, jisse React StrictMode ka double mount bhi handle ho jaata hai.
- **Typed service layer.** `services/userService.ts` API response ka shape check karta hai, `ApiUser` ko app ke `User` model mein badalta hai, aur sensitive fields (password, SSN, bank details) hata deta hai. `apiClient.ts` Axios errors (timeout, network, 404, 429, 5xx) ko aasaan bhasha ke messages mein badalta hai.
- **Pure analytics functions.** `services/analyticsService.ts` mein bina React ke plain functions hain, jaise cumulative count ke liye sorted join times par binary search. Hooks bas inhe `useMemo` mein wrap karte hain.
- **Bekaar re-renders kam kiye gaye hain:**
  - Context values memoised hain, aur toast context sirf stable callbacks deta hai.
  - Rows, charts aur cards par `React.memo` laga hai.
  - Search, filter, sort aur pagination alag-alag memoised steps hain, isliye page badalne par list dobara filter nahi hoti.
  - Search input debounced hai.
- **Code splitting.** Har page lazy load hota hai. Vendor code alag stable chunks (`react-vendor`, `charts`) mein hai taaki browser use cache kar sake. Chart library sirf un pages par load hoti hai jahan charts hain.
- **CSV export** RFC 4180 escaping follow karta hai aur UTF‑8 BOM lagata hai, taaki Excel mein ₹ sahi dikhe. Ye spreadsheet formula injection se bhi bachata hai.
- **Accessibility:**
  - Menus aur dialogs keyboard se chalte hain. Dialog khulne par focus usi ke andar rehta hai aur band hone par wapas lautta hai.
  - Table headers par `aria-sort`, toggles par `role="switch"`, aur toasts va result counts ke liye live regions.
  - "Skip to content" link.
  - Status sirf rang se nahi dikhaya jaata; har status ke saath icon aur text label hota hai.
- **Chart colours** mein sabse pehle brand blue `#086FFD` hai. Palette ko colour-blind users ke liye check kiya gaya hai, aur har chart mein values ke saath legend hai.

---

## Keyboard shortcuts

| Shortcut | Kaam |
| --- | --- |
| <kbd>Ctrl</kbd>/<kbd>⌘</kbd> + <kbd>K</kbd> ya <kbd>/</kbd> | Global search par focus |
| <kbd>↑</kbd> / <kbd>↓</kbd>, <kbd>Enter</kbd> | Search results mein upar-neeche jaana aur kholna |
| <kbd>Esc</kbd> | Menus, dialogs aur mobile drawer band karna |

---

## Aage kya kar sakte hain
- Bade datasets ke liye server-side pagination aur search (`/users/search?q=` aur `skip`/`limit` ke saath).
- `analyticsService`, `csv` aur `useUserTable` ke liye unit tests (ye pehle se pure functions ya self-contained hooks hain), aur Playwright end-to-end tests.
- Dark mode, ek alag se check kiye gaye dark chart palette ke saath.
