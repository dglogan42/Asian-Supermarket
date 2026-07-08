# Asian Market Finder

Asian supermarket locator with multilingual voice search, OpenStreetMap, shopping list upload, ordering, and Hungry Panda delivery integration.

**License:** [MIT](LICENSE)

## Features

- **Store locator** — Find Asian supermarkets on OpenStreetMap with cuisine filters and distance sorting
- **Voice search** — Mandarin, Cantonese, Korean, Japanese, Tagalog, and Hindi (Web Speech API)
- **Shopping list** — Upload CSV/TXT files or paste lists; auto-match products across stores
- **Ordering** — Cart checkout with Hungry Panda delivery or store pickup
- **Delivery tracking** — Driver assignment, ETA, and Hungry Panda tracking links

## Tech stack

| Layer | Technology |
|-------|------------|
| Frontend | React 19, TypeScript, Vite, React Router, TanStack Query, Zustand |
| Maps | Leaflet + OpenStreetMap tiles |
| Backend | Express 5, SQLite (better-sqlite3) |
| Voice | Web Speech API with server-side intent parsing |

## Quick start

### Prerequisites

- Node.js 20+
- npm

### Install and run

```bash
git clone <repo-url>
cd asian-supermarket-locator
npm install
npm run db:seed
npm run dev
```

| Service | URL |
|---------|-----|
| Frontend | http://localhost:5174 |
| API | http://localhost:3002 |

### Production build

```bash
npm run build
npm start
```

## Configuration

Copy `.env.example` to `.env` and set optional values:

```env
PORT=3002
HUNGRY_PANDA_PARTNER_ID=your_partner_id
HUNGRY_PANDA_API_KEY=your_api_key
```

Hungry Panda integration uses deep links and simulated driver assignment by default. Set `HUNGRY_PANDA_API_KEY` for production partner API access.

## Pages

| Route | Description |
|-------|-------------|
| `/` | Store map, voice/text search, cuisine filters, geolocation |
| `/products` | Browse products by store and cuisine |
| `/shopping-list` | Upload, paste, or manually add shopping list items |
| `/cart` | Review cart and checkout |
| `/orders` | Track orders and Hungry Panda delivery status |

## Voice search

Voice search uses the browser Web Speech API. Works best in **Chrome** or **Edge** with microphone permission granted.

| Language | Speech code | Example |
|----------|-------------|---------|
| Mandarin | `zh-CN` | 找附近的韩国超市 |
| Cantonese | `zh-HK` | 搵附近中超 |
| Korean | `ko-KR` | 김치 마트 찾아줘 |
| Japanese | `ja-JP` | 味噌を買えるスーパー |
| Tagalog | `fil-PH` | hanapin ang Korean grocery |
| Hindi | `hi-IN` | भारतीय मसाला की दुकान |

The server parses voice transcripts for intent (search store, search product, add to list, order), cuisine type, location, and product keywords.

## Shopping list upload

Supported formats:

- **CSV** — `name, quantity, unit` per line
- **Plain text** — one item per line

Examples:

```text
kimchi
2x jasmine rice
basmati rice, 3, bag
```

Uploaded items are automatically matched against the product catalogue.

## API endpoints

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/api/health` | Health check |
| `GET` | `/api/maps/config` | OpenStreetMap tile configuration |
| `GET` | `/api/stores` | List stores (filter by cuisine, city, location) |
| `GET` | `/api/products` | List products |
| `GET` | `/api/voice/languages` | Supported voice languages |
| `POST` | `/api/voice/parse` | Parse voice transcript |
| `GET` | `/api/shopping-list` | Get shopping list |
| `POST` | `/api/shopping-list/upload` | Upload list file or text |
| `POST` | `/api/orders` | Place an order |
| `GET` | `/api/orders` | List orders |
| `GET` | `/api/hungry-panda/status` | Hungry Panda integration status |

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start frontend and API in development |
| `npm run dev:client` | Start Vite dev server only |
| `npm run dev:server` | Start API server only |
| `npm run build` | Build frontend and server for production |
| `npm start` | Run production server |
| `npm run db:seed` | Seed SQLite database with stores and products |

## Project structure

```text
asian-supermarket-locator/
├── src/                  # React frontend
│   ├── components/       # UI components (map, voice search, store cards)
│   ├── pages/            # Route pages
│   ├── hooks/            # Voice search, geolocation
│   ├── api/              # API client functions
│   └── stores/           # Zustand cart state
├── server/
│   ├── src/
│   │   ├── routes/       # Express API routes
│   │   ├── services/     # Voice parser, Hungry Panda, OSM helpers
│   │   └── seed/         # Sample store and product data
│   └── data/             # SQLite database (generated)
├── LICENSE
└── README.md
```

## License

This project is licensed under the [MIT License](LICENSE).

## Multi-platform (web · iOS · Android · Windows · Mac · Linux)

This app is a **Progressive Web App (PWA)** — installable from the browser on phones and desktops.

| Platform | How |
|----------|-----|
| **Web** | Any modern browser |
| **iOS** | Safari → Share → **Add to Home Screen** |
| **Android** | Chrome → **Install app** / Add to Home screen |
| **Windows / Mac / Linux** | Chrome or Edge → Install from address bar |

```bash
npm start
# → http://localhost:3480
# Use the Network URL on a phone (same Wi‑Fi)
```

Serve over **HTTPS** (or localhost) for install + offline. Core files are cached by `sw.js`.

