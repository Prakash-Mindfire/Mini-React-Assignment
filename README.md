# ✈️ Flight Tracker — Flight Status Dashboard

A production-grade React + TypeScript single-page application that tracks real-time flight statuses, built as a Mini React Assignment. The app fetches live data from the [AviationStack API](https://aviationstack.com), displays interactive charts, supports favourites, per-flight comments, dark mode, and i18n — with a full Jest test suite.

---

## 📸 Preview

> Dashboard · Favorites · Flight Detail page · Interactive charts (Airline Bar, Status Pie, Timeline)

---

## 🚀 Features

| Feature                 | Details                                                                            |
| ----------------------- | ---------------------------------------------------------------------------------- |
| **Live Flight Data**    | Fetches from AviationStack API with pagination (100 flights/page)                  |
| **Mock Mode**           | Offline development with bundled mock data via `VITE_USE_MOCK=true`                |
| **Search & Filter**     | Filter by flight/airline, departure airport, arrival airport, date, and status     |
| **Flight Cards**        | Airline logo, route, status badge, departure/arrival times, delay indicator        |
| **Flight Detail Page**  | Full breakdown — departure, arrival, aircraft, airline, and status timeline        |
| **Favourites**          | Add/remove flights from favourites; persisted in `localStorage`                    |
| **Comments**            | Per-flight Markdown-enabled comments with edit, delete, and undo-delete            |
| **Interactive Charts**  | Airline bar chart, status pie chart, and hourly flight timeline (Recharts)         |
| **Dark Mode**           | Full dark/light theme toggle via CSS variables; preference saved to `localStorage` |
| **i18n**                | English and French translations via `react-i18next`                                |
| **Toast Notifications** | Add/remove favourites and comments trigger animated toast messages                 |
| **Unit Tests**          | Jest + React Testing Library — hooks, context, and component tests                 |
| **Pre-commit Hooks**    | Husky + lint-staged runs ESLint and Prettier before every commit                   |

---

## 🛠️ Tech Stack

- **React 19** with React Compiler (`babel-plugin-react-compiler`)
- **TypeScript 5.9**
- **Vite 7** — dev server and bundler
- **React Router v7** — client-side routing
- **Recharts** — bar, pie, and line charts
- **Axios** — HTTP client with a shared `apiClient` instance
- **react-i18next / i18next** — internationalisation
- **react-markdown** — Markdown rendering in comments
- **Jest 29 + ts-jest** — unit testing
- **React Testing Library** — component and hook testing
- **ESLint 9 + Prettier** — linting and formatting
- **Husky + lint-staged** — pre-commit quality gates

---

## 📁 Project Structure

```
src/
├── app/
│   ├── app.tsx               # Root component
│   ├── providers.tsx         # Context provider tree
│   └── routes.tsx            # React Router route definitions
│
├── assets/
│   ├── css/
│   │   ├── globals.css       # Layout, spacing, typography tokens
│   │   ├── colors.css        # Color tokens + dark theme overrides
│   │   ├── app.css           # Main stylesheet (imports globals + colors)
│   │   ├── modal.css         # Flight details modal
│   │   ├── FlightDetails.css
│   │   ├── InfoCard.css
│   │   ├── Chart.css
│   │   └── toast.css
│   └── images/
│
├── constants/                # PAGE_SIZE, status colors, chart fills
│
├── features/
│   ├── charts/
│   │   ├── components/       # AirlineBarChart, StatusPieChart, FlightsTimeline
│   │   └── hooks/            # useFlightTimelineData, useFilteredFlights (chart)
│   │
│   ├── comments/
│   │   ├── components/       # CommentBox, CommentItem, CommentsList
│   │   ├── context/          # CommentsContext + CommentsProvider
│   │   └── hooks/            # useAddComment, useCommentItem, useEditComment
│   │
│   ├── favourite/
│   │   ├── context/          # FavoritesContext + FavoritesProvider
│   │   └── pages/            # Favorites page
│   │
│   └── flights/
│       ├── component/        # FlightCard, FlightList, FlightSearchFilter, FlightDetailsModal
│       ├── hooks/            # useFlights, useFilteredFlights, useAirportLists
│       ├── pages/            # FlightDetails
│       ├── services/         # fetchFlightsService (AviationStack API)
│       └── utils/            # flightMapper, statusColor
│
├── i18n/
│   └── locales/
│       ├── en/translation.json
│       └── fr/translation.json
│
├── mocks/                    # mock_flights.tsx (offline mock data)
│
├── shared/
│   ├── api/                  # Axios apiClient instance
│   ├── components/           # AirlineLogo, StatusBadge, StatusTimeline, Pagination, InfoCard, MapPlaceholder, FlightTimeline
│   ├── context/              # ThemeContext, ToastContext
│   ├── hooks/                # Shared custom hooks
│   ├── layout/               # Header, Footer, AppLayout
│   ├── pages/                # Dashboard
│   └── utils/                # date.tsx, env.ts
│
├── types/                    # All TypeScript types and interfaces
└── typings/                  # Module declarations (images, CSS)

tests/
├── helpers/                  # createRawFlight, shared test utilities
└── features/
    ├── charts/               # AirlineBarChart, StatusPieChart, FlightsTimeline tests
    ├── comments/             # CommentsContext, CommentBox, CommentItem tests + hooks
    ├── favourite/            # FavoritesContext, Favorites page tests
    └── flights/              # FlightCard, FlightList, FlightDetails, FlightSearchFilter tests + hooks
```

---

## ⚙️ Getting Started

### Prerequisites

- **Node.js** `>=20.19.0`
- **npm** `>=10`
- An [AviationStack API key](https://aviationstack.com/signup/free) _(free tier available — or use mock mode)_

---

### 1. Clone the repository

```bash
git clone https://github.com/your-username/mini-react-assignment.git
cd mini-react-assignment
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Copy the example env file and fill in your values:

```bash
cp .env.example .env
```

```env
# .env

# AviationStack API key — get one free at https://aviationstack.com/dashboard
VITE_AVIATIONSTACK_API_KEY=your_api_key_here

# Set to "true" to use bundled mock data instead of the live API
# Useful for offline development or when you don't have an API key yet
VITE_USE_MOCK=true
```

> **No API key?** Set `VITE_USE_MOCK=true` — the app will run entirely on bundled mock flight data.

### 4. Start the development server

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

---

## 📜 Available Scripts

| Command                | Description                                  |
| ---------------------- | -------------------------------------------- |
| `npm run dev`          | Start Vite development server with HMR       |
| `npm run build`        | Type-check and build for production          |
| `npm run preview`      | Preview the production build locally         |
| `npm run lint`         | Run ESLint across all `.ts` and `.tsx` files |
| `npm run format:check` | Check formatting with Prettier               |
| `npm run format:fix`   | Auto-fix formatting with Prettier            |
| `npm test`             | Run the full Jest test suite                 |
| `npm run test:silent`  | Run tests — failures only, no stack traces   |
| `npm run test:debug`   | Run tests with verbose output                |

---

## 🗺️ Pages & Routes

| Route                 | Component       | Description                                    |
| --------------------- | --------------- | ---------------------------------------------- |
| `/`                   | `Dashboard`     | Main view — flight list, search/filter, charts |
| `/favorites`          | `Favorites`     | Saved favourite flights                        |
| `/flight/:iata/:date` | `FlightDetails` | Full detail view for a single flight           |

---

## 🌐 API Integration

The app uses the [AviationStack REST API](https://aviationstack.com/documentation).

**Base URL:** `http://api.aviationstack.com/v1`

**Endpoint used:** `GET /flights`

**Query parameters supported:**

| Parameter       | Description                                                               |
| --------------- | ------------------------------------------------------------------------- |
| `flight_status` | Filter by status: `scheduled`, `active`, `landed`, `delayed`, `cancelled` |
| `flight_date`   | Filter by date (`YYYY-MM-DD`)                                             |
| `dep_iata`      | Filter by departure airport IATA code                                     |
| `arr_iata`      | Filter by arrival airport IATA code                                       |
| `airline_name`  | Filter by airline name                                                    |
| `limit`         | Results per page (default: `100`)                                         |
| `offset`        | Pagination offset                                                         |

The API client lives in `src/shared/api/client.ts`. All environment variable access is centralised in `src/shared/utils/env.ts`.

### Mock Mode

When `VITE_USE_MOCK=true`, `loadMockFlights()` in `src/features/flights/utils/flightMapper.tsx` returns bundled data from `src/mocks/mock_flights.tsx` — no network calls are made.

---

## 🔌 Context Providers

The app wraps its component tree in three context providers (see `src/app/providers.tsx`):

| Provider            | Purpose                                                 |
| ------------------- | ------------------------------------------------------- |
| `ToastProvider`     | Global toast notification system                        |
| `FavoritesProvider` | Favourite flights state — persisted to `localStorage`   |
| `CommentsProvider`  | Per-flight comments state — persisted to `localStorage` |

`ThemeProvider` wraps the entire app in `src/main.tsx` for dark/light mode.

---

## 🎨 Theming

Dark and light themes are implemented with CSS custom properties.

- Toggle via the button in the header
- Preference stored in `localStorage` as `theme: "dark"` or `"light"`
- Theme applied via `data-theme="dark"` on `<html>` element
- All colour values live in `src/assets/css/colors.css`

```css
/* Light theme (default) */
:root {
    --color-bg-page: #f9fafb;
    --color-text-primary: #111827;
}

/* Dark theme */
[data-theme='dark'] {
    --color-bg-page: #111827;
    --color-text-primary: #f9fafb;
}
```

---

## 🌍 Internationalisation (i18n)

Translation files live in `src/i18n/locales/`:

```
en/translation.json   ← English (default)
fr/translation.json   ← French
```

Switch language via the `<LanguageToggle />` dropdown in the header. Adding a new language requires creating a new locale file and registering it in `src/i18n/index.ts`.

---

## 🧪 Testing

Tests use **Jest 29** + **React Testing Library** with **ts-jest** for TypeScript support.

```bash
# Run all tests
npm test

# Run a specific test file
npx jest FlightCard

# Run with coverage
npx jest --coverage
```

### Test setup

| File                    | Purpose                                                                           |
| ----------------------- | --------------------------------------------------------------------------------- |
| `jest.setup.js`         | `@testing-library/jest-dom`, `TextEncoder` polyfill, `crypto.randomUUID` polyfill |
| `jest.config.ts`        | Module aliases, CSS/image mocks, `ts-jest` transform config                       |
| `tsconfig.jest.json`    | TypeScript config for Jest (CommonJS modules)                                     |
| `__mocks__/fileMock.ts` | Stubs image imports                                                               |
| `__mocks__/envMock.ts`  | Stubs `VITE_USE_MOCK` and `VITE_AVIATION_API_KEY`                                 |
| `tests/helpers/`        | `createRawFlight()` factory for test data                                         |

### What's tested

- **Context** — `CommentsContext`, `FavoritesContext` (CRUD, localStorage, toast calls)
- **Hooks** — `useFlights`, `useAddComment`, `useCommentItem`, `useEditComment`, `useFilteredFlights`, `useFlightTimelineData`
- **Components** — `FlightCard`, `FlightList`, `FlightSearchFilter`, `FlightDetailsModal`, `FlightDetails`, `AirlineBarChart`, `StatusPieChart`, `FlightsTimeline`, `CommentBox`, `CommentItem`, `Favorites`

---

## ✅ Code Quality

### ESLint

```bash
npm run lint
```

Rules include `eslint-plugin-react-hooks` and `eslint-plugin-react-refresh`. Context hook exports require:

```ts
// eslint-disable-next-line react-refresh/only-export-components
export const useMyContext = () => useContext(MyContext);
```

### Prettier

```bash
npm run format:check   # check
npm run format:fix     # auto-fix
```

### Pre-commit hooks (Husky + lint-staged)

Every `git commit` automatically runs ESLint and Prettier on staged files. To bypass in an emergency:

```bash
git commit --no-verify -m "message"
```

---

## 🏗️ Path Aliases

The `@/` alias maps to `src/`:

```ts
import { useFlights } from '@/features';
import { formatFlightDate } from '@/shared';
import type { AviationStackFlight } from '@/types';
                            style={{
                                background: 'none',
                                border: 'none',
                                cursor: 'pointer',
                                fontSize: 16,
                                color: fav ? 'crimson' : '#555',
                            }}
                            aria-label="Toggle favorite"
                        >
                            {fav ? <MdFavorite /> : <MdFavoriteBorder />}
                        </button>
                    </span>
                </div>

```

Configured in `tsconfig.app.json` and `vite.config.ts`.

---

## 📦 Building for Production

```bash
npm run build
```

Output goes to `dist/`. Preview the build locally:

```bash
npm run preview
```

---

## 📄 License

MIT
