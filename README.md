# Sohoj Seva (সহজ সেবা)

> **Independent prototype. Not an official government portal.**

**Tagline:** Making government services easier to access.

**Sohoj Seva (সহজ সেবা)** is an offline-first, Bengali-first Panchayat help-desk assistant prototype designed for Panchayat and Jana Seva Kendra (JSK) operators. Built for demonstration at the Seva First Innovation Challenge (SFIC) 2026, Eastern Region, Track A: Product or Technology (Village & Panchayat Innovation).

## Stage 1 Scope

This repository currently implements **Stage 1: Project Foundation**:
- Responsive civic-tech application shell (desktop sidebar + mobile bottom navigation)
- Centralized English (`en`) and Bengali (`bn`) localization
- Five foundational screens with honest zero/empty states:
  - **Dashboard** (`/`)
  - **New Session** (`/new-session`) + structured workflow placeholder (`/new-session/workflow`)
  - **Sessions** (`/sessions`)
  - **Schemes** (`/schemes` — Annapurna Yojana preview)
  - **Insights** (`/insights`)
- Progressive Web App (PWA) app-shell caching, manifest, and live online/offline status indicator

## Tech Stack

- **Frontend:** React, Vite, JavaScript (ES modules), Tailwind CSS, React Router, Lucide React
- **PWA:** Web App Manifest, Service Worker (app-shell caching)
- **Planned (Future Stages):** IndexedDB (local-first records), Node.js + Express + MongoDB (optional sync & aggregate analytics)

## Local Development

```bash
cd client
npm install
npm run dev
```

### Build & Lint

```bash
cd client
npm run lint
npm run build
npm run preview
```

## Documentation

- [Product Brief](docs/PRODUCT_BRIEF.md)
- [Architecture](docs/ARCHITECTURE.md)
- [Implementation Roadmap](docs/IMPLEMENTATION_ROADMAP.md)
- [Privacy and Safety](docs/PRIVACY_AND_SAFETY.md)
- [Scheme Sources](docs/SCHEME_SOURCES.md)
