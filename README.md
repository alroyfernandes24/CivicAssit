# CivicAssist – Government Services Made Simple

CivicAssist is a citizen-focused web application built with TypeScript, Vite, HTML/CSS, and an Express + TypeScript backend that organizes Indian government service workflows, eligibility criteria, document checklists, step-by-step application guides, and official portal links.

## Features

- **7 Single-Page Sections (no page reloads):** Home, Explore Services, Service Details, Application Guide, Document Checklist, Saved Services, and About.
- **12 Indian Government Services:** PAN Card, Aadhaar Services, Passport, Voter ID, Driving Licence, Birth Certificate, Income Certificate, Caste Certificate, Ration Card, Scholarship Information, Ayushman Bharat, and EPFO Services.
- **Live Search & Category Filtering:** Powered by Express REST endpoints (`/api/services`, `/api/services/:id`, `/api/categories`, `/api/services/search`, `/api/services/category/:category`).
- **Browser Persistence (`localStorage`):** Saves bookmarked services, checklist completion percentage, and application guide progress across reloads.
- **Device-Only Document Image Previews:** Uses `<input type="file" accept="image/*">` triggered on button click with MIME/size validation, instant preview, and removal — without uploading sensitive documents to any server.
- **Transparent Verification Badges:** Clearly marks verified official fees versus state-dependent or unverified estimates.

## Project Structure

```text
CivicAssist/
├── frontend/
│   ├── index.html
│   ├── package.json
│   ├── tsconfig.json
│   ├── vite.config.ts
│   ├── vercel.json
│   ├── css/
│   │   ├── style.css
│   │   └── responsive.css
│   └── src/
│       ├── main.ts
│       ├── api.ts
│       ├── navigation.ts
│       ├── services.ts
│       ├── bookmarks.ts
│       ├── checklist.ts
│       └── imageUpload.ts
├── backend/
│   ├── package.json
│   ├── tsconfig.json
│   └── src/
│       ├── server.ts
│       ├── routes/
│       ├── controllers/
│       ├── services/
│       ├── data/
│       └── types/
├── README.md
└── .gitignore
```

## Local Setup & Running

### 1. Install and run the Backend

```bash
cd backend
npm install
npm run dev
```

The backend runs on `http://localhost:5000` by default (configurable via `PORT`).

To build and run compiled JavaScript:

```bash
npm run build
npm start
```

### 2. Install and run the Frontend

Open a second terminal:

```bash
cd frontend
npm install
npm run dev
```

The frontend runs on `http://localhost:5173` and proxies `/api` requests to `http://localhost:5000`.

To build for production:

```bash
npm run build
```

## API Endpoints

- `GET /api/health` – Server health check
- `GET /api/services` – List all 12 government services
- `GET /api/services/:id` – Fetch full details for a service
- `GET /api/categories` – List service categories with counts
- `GET /api/services/search?query=pan` – Search services by keyword
- `GET /api/services/category/:category` – Filter services by category

## Deployment Guide (Render + Vercel)

### Backend on Render (Web Service)
1. Create a new **Web Service** on Render pointing to this repository.
2. Set **Root Directory** to `backend`.
3. Set **Build Command** to `npm install && npm run build`.
4. Set **Start Command** to `npm start`.
5. Optional environment variable: `FRONTEND_URL` set to your Vercel domain (e.g. `https://civicassist.vercel.app`). If omitted, CORS defaults to `*`.

### Frontend on Vercel
1. Import this repository into Vercel.
2. Set **Root Directory** to `frontend`.
3. Vercel automatically detects Vite (`Build Command`: `npm run build`, `Output Directory`: `dist`).
4. Add Environment Variable `VITE_API_BASE_URL` pointing to your Render backend URL (e.g. `https://your-render-service.onrender.com/api`).
5. Deploy. `frontend/vercel.json` is included for clean routing.
