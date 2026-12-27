# Creative Motion Portfolio

**Live Portfolio:** [https://singhmanav.vercel.app/](https://singhmanav.vercel.app/)

An interactive 3D creative portfolio built with **React 19**, **Three.js / React Three Fiber**, **GSAP ScrollTrigger**, **Lenis** smooth scrolling, **Tailwind CSS v4**, and **Vite**.

## Featured Projects

### 1. Smart AI Trading Journal
- **Repository:** [github.com/MANAV0060/Smart-AI-Trading-Journal-](https://github.com/MANAV0060/Smart-AI-Trading-Journal-)
- **Live Demo:** [deltalytix.vercel.app](https://deltalytix.vercel.app/)
- **Category:** Next.js 15 & AI Analytics
- **Stack:** Next.js 15, React 19, TypeScript, Tailwind CSS, Prisma, PostgreSQL, Supabase, OpenAI API, Stripe, Zustand, TipTap, next-international (EN/FR)
- **Highlights:** Open-source futures trading journal featuring multi-broker sync (Tradovate, Rithmic, FTMO, ProjectX, ATAS, IBKR), AI CSV field mapping, TipTap journaling, drag-and-drop dashboards, and Docker/Bun self-hosting.

### 2. Smart Restaurant (GourmetVerse AI)
- **Repository:** [github.com/MANAV0060/Smart-Restaurant](https://github.com/MANAV0060/Smart-Restaurant)
- **Live Demo:** [smart-restaurant-tan.vercel.app](https://smart-restaurant-tan.vercel.app/)
- **Category:** 3D / AR & AI Web App
- **Stack:** React 18, TypeScript, Vite, Three.js, React Three Fiber, Drei, Tailwind CSS
- **Highlights:** No-app QR restaurant ordering platform with procedural 3D food models (`MeshPhysicalMaterial`), AR table previews with Exploded View, AI Chef recommendations, voice ordering, split-bill basket, Kitchen Display System (KDS), and admin revenue analytics.

### 3. DepthFlow
- **Repository:** [github.com/MANAV0060/depthflow](https://github.com/MANAV0060/depthflow)
- **Category:** Real-Time Order Flow
- **Stack:** JavaScript (ES6), HTML5 Canvas, CSS3, Python 3.10+, WebSockets, asyncio, MetaTrader 5 (MT5), MQL5, SQLite WAL, Lightweight Charts v4.2.1
- **Highlights:** 60 FPS institutional order flow and footprint workstation featuring Bid × Ask / Net Delta / Cluster modes, 300%+ diagonal imbalance & absorption detection, Big Trades whale radar, 3-tier dynamic LOD, resizable split-screen, Session CVD, and TPO profiles.

### 4. Enterprise Employee Management System
- **Repository:** [github.com/MANAV0060/Employee-management](https://github.com/MANAV0060/Employee-management)
- **Category:** Spring Boot & Angular
- **Stack:** Java, Spring Boot 3.5, Spring Security, JWT, BCrypt, JPA, H2 / PostgreSQL 17, Angular 19, TypeScript, Swagger UI, PowerShell
- **Highlights:** Unified full-stack HR platform with a 23-entity schema, automated schema & BCrypt seeding, Swagger UI API docs, embedded H2 console, optional PostgreSQL 17 profile, and one-command local launch (`./start.ps1`).

## Tech Stack

- **UI & Framework:** React 19, TypeScript, Vite 6, Tailwind CSS v4
- **3D & Graphics:** Three.js, `@react-three/fiber`, `@react-three/drei`
- **Motion & Scroll:** GSAP (ScrollTrigger), Lenis, Motion
- **Audio & Icons:** Howler.js, Lucide React

## Asset Optimization

All project and repository images have been losslessly optimized (PNG lossless deflate recompression at maximum level and JPEG non-essential metadata stripping without touching scan/DCT bytes) to keep visual quality 100% intact while reducing payload size.

## Local Development

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
npm run preview
```

Type-check:

```bash
npm run lint
```

## Project Structure

```text
├── components/
│   ├── ProjectGallery3D.tsx   # Interactive 3D hallway showcasing the 3 featured projects
│   ├── Hero.tsx               # Landing hero section
│   ├── CoreExpertise.tsx      # Capabilities & expertise showcase
│   ├── AboutMe.tsx            # Personal profile section
│   ├── Contact.tsx            # Ideology & contact section
│   ├── Header.tsx / Loader.tsx / Cursor.tsx
│   └── models/                # 3D models and scene helpers
├── public/
│   ├── images/projects/       # Featured project preview images
│   ├── audios/                # Ambient & interaction audio
│   └── *.glb                  # 3D assets
├── lib/                       # Audio manager & utility helpers
├── App.tsx                    # App entry, routing & Lenis/GSAP setup
└── vite.config.ts             # Vite build configuration
```
