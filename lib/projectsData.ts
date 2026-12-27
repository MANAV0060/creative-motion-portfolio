export interface ProjectFeature {
  num: string;
  title: string;
  desc: string;
}

export interface ProjectStat {
  value: string;
  label: string;
}

export interface ProjectJourneyStep {
  step: string;
  title: string;
  desc: string;
  img: string;
}

export interface ProjectPlatform {
  icon: string;
  icon2?: string;
  name: string;
  sub: string;
  desc: string;
}

export interface ProjectArchLayer {
  layer: string;
  title: string;
  chain: string[];
  body: string;
  code?: string;
  bodyAfter?: string;
}

export interface ProjectConcept {
  term: string;
  def: string;
}

export interface ProjectData {
  slug: string;
  title: string;
  heroTitle: string;
  galleryTitle: string;
  category: string;
  year: string;
  galleryDesc: string;
  tagline: string;
  subTagline: string;
  heroImage: string;
  heroCaption: string;
  coverImage: string;
  repoUrl: string;
  liveUrl?: string;
  accentColor: string;
  stats: ProjectStat[];
  journeyHeading: string;
  journeySub: string;
  journeySteps: ProjectJourneyStep[];
  whatIsEyebrow: string;
  whatIsHeading: string;
  whatIsLead: string;
  whatIsBody: string;
  commandEyebrow: string;
  commandHeading: string;
  commandDesc: string;
  commandCards: { label: string; desc: string }[];
  flowHeading: string;
  flowDesc: string;
  features: ProjectFeature[];
  flowChain: string[];
  platformsEyebrow: string;
  platformsHeading: string;
  platformsDesc: string;
  platforms: ProjectPlatform[];
  architecture: ProjectArchLayer[];
  conceptsHeading: string;
  concepts: ProjectConcept[];
  techStack: string[];
  role: string;
}

export const PROJECTS: ProjectData[] = [
  {
    slug: 'smart-ai-trading-journal',
    title: 'Smart AI Trading Journal',
    heroTitle: 'TRADING AI',
    galleryTitle: 'SMART AI\nTRADING JOURNAL',
    category: 'NEXT.JS 15 & AI ANALYTICS',
    year: '2025',
    galleryDesc: 'Open-source futures trading journal with multi-broker sync & AI coaching.',
    tagline: 'Track every trade. Sync every broker. Surface real edge with AI analytics.',
    subTagline:
      'Built on Next.js 15, React 19, TypeScript, Prisma, Supabase, and OpenAI — deployed live at deltalytix.vercel.app.',
    heroImage: '/images/projects/trading-journal/hero.png',
    heroCaption: 'Live Trading Dashboard  ·  Next.js 15  ·  React 19  ·  deltalytix.vercel.app',
    coverImage: '/images/projects/smart-ai-trading-journal-cover.jpg',
    repoUrl: 'https://github.com/MANAV0060/Smart-AI-Trading-Journal-',
    liveUrl: 'https://deltalytix.vercel.app/',
    accentColor: '#14b8a6',
    role: 'Full Stack Developer',
    stats: [
      { value: 'Next 15', label: 'App Router' },
      { value: 'React 19', label: 'UI Runtime' },
      { value: '6+', label: 'Broker Syncs' },
      { value: 'EN / FR', label: 'Full i18n' },
    ],
    journeyHeading: 'From raw executions to disciplined edge',
    journeySub: 'Real screenshots captured directly from the live Smart AI Trading Journal application.',
    journeySteps: [
      {
        step: '01',
        title: 'Performance Dashboard & Equity Curve',
        desc: 'Real-time PnL tracking, winning streaks, average position duration, trade performance donuts, and cumulative equity curves in a dark-mode command center.',
        img: '/images/projects/trading-journal/dashboard.webp',
      },
      {
        step: '02',
        title: 'Calendar View & Multi-Broker Imports',
        desc: 'Daily and weekly PnL calendar with news-importance filtering paired with automated sync and CSV imports for Tradovate, Rithmic, FTMO, ProjectX, ATAS, and IBKR.',
        img: '/images/projects/trading-journal/calendar.png',
      },
      {
        step: '03',
        title: 'AI Trading Coach & Decile Analytics',
        desc: 'OpenAI-powered pattern recognition and emotional intelligence analysis flag revenge-trading habits alongside per-contract Net P/L visualizations.',
        img: '/images/projects/trading-journal/ai-coach.png',
      },
      {
        step: '04',
        title: 'Open-Source Product Experience',
        desc: 'Responsive Next.js 15 landing and workspace with drag-and-drop widget layouts, TipTap rich-text journaling, Stripe billing webhooks, and self-hosting docs.',
        img: '/images/projects/trading-journal/hero.png',
      },
    ],
    whatIsEyebrow: 'Problem & Solution',
    whatIsHeading: 'Built to fix messy\ntrading spreadsheets',
    whatIsLead:
      'Active futures traders scatter executions across brokers, CSV exports, and notes. Smart AI Trading Journal unifies broker sync, journaling, and quantitative feedback into one open-source platform.',
    whatIsBody:
      'Powered by Next.js 15 App Router, React 19, Prisma ORM over PostgreSQL (Supabase), Zustand stores, and OpenAI field mapping — traders can either use the live Vercel deployment or self-host via Docker/Bun with deterministic demo seeding.',
    commandEyebrow: 'Core Capabilities',
    commandHeading: 'Every trade,\nfully quantified',
    commandDesc:
      'Designed around real-time visibility, multi-broker interoperability, and structured self-review.',
    commandCards: [
      { label: 'Broker Sync', desc: 'Tradovate, Rithmic, FTMO, ProjectX, ATAS & IBKR support' },
      { label: 'AI Field Mapping', desc: 'OpenAI parses arbitrary CSV formats when no native sync exists' },
      { label: 'Rich Journaling', desc: 'TipTap editor with image resizing and structured trade tables' },
      { label: 'Supabase + Stripe', desc: 'Discord OAuth, RLS policies, file storage & subscription webhooks' },
    ],
    flowHeading: 'From broker fill\nto behavioral insight',
    flowDesc: 'Four stages transform raw execution logs into clear, actionable performance feedback.',
    features: [
      {
        num: '01',
        title: 'Real-Time PnL & Custom Widget Grid',
        desc: 'Interactive dashboards with drag-and-drop widget layouts, decile statistics, multi-timeframe charts, and cumulative equity curves.',
      },
      {
        num: '02',
        title: 'Multi-Broker Sync & AI CSV Parser',
        desc: 'Native synchronization for Tradovate and Rithmic plus built-in integrations for FTMO, ProjectX, ATAS, IBKR, and AI-assisted CSV field mapping.',
      },
      {
        num: '03',
        title: 'AI Insights & Structured Journaling',
        desc: 'Sentiment analysis, pattern recognition, and automated trade journal summaries built alongside a TipTap rich-text editor.',
      },
      {
        num: '04',
        title: 'i18n, Auth & Self-Hosting',
        desc: 'Full English and French localization via next-international, Supabase Auth (Discord OAuth & Email), RLS, Stripe webhooks, and Docker/Bun deployment.',
      },
    ],
    flowChain: ['Broker / CSV', 'AI Field Map', 'Prisma + Postgres', 'Analytics Engine', 'Widget Dashboard'],
    platformsEyebrow: 'Tech Stack',
    platformsHeading: 'Full-stack TypeScript\n& Supabase core',
    platformsDesc: 'Strict TypeScript architecture with Next.js App Router, Zustand state, and edge-ready Vercel deployment.',
    platforms: [
      {
        icon: 'nextdotjs',
        name: 'Next.js 15',
        sub: 'App Router & API',
        desc: 'Powers internationalized routes (/dashboard, /admin, /business), API routes, and Server Actions.',
      },
      {
        icon: 'react',
        name: 'React 19',
        sub: 'Zustand + Radix UI',
        desc: 'Concurrent UI rendering with Tailwind CSS, Framer Motion, Radix primitives, and TipTap editor.',
      },
      {
        icon: 'supabase',
        name: 'Supabase & Prisma',
        sub: 'Auth, RLS & DB',
        desc: 'PostgreSQL database via Prisma ORM paired with Supabase Auth (Discord OAuth), Storage, and real-time feeds.',
      },
      {
        icon: 'stripe',
        name: 'OpenAI & Stripe',
        sub: 'AI & Billing',
        desc: 'AI-driven trade pattern insights and CSV mapping alongside Stripe subscription webhooks.',
      },
    ],
    architecture: [
      {
        layer: '01',
        title: 'Data Ingestion & Broker Sync',
        chain: ['Tradovate / Rithmic', 'CSV Upload', 'OpenAI Field Map', 'Prisma ORM', 'PostgreSQL'],
        body: 'Normalizes heterogeneous broker exports and live sync feeds into a strict, type-safe PostgreSQL schema managed via Prisma migrations.',
      },
      {
        layer: '02',
        title: 'Auth, Security & Storage',
        chain: ['Browser', 'Discord OAuth / Email', 'Supabase Auth', 'RLS Policies', 'Supabase Storage'],
        body: 'Protects every trader workspace with Row Level Security policies and supports local dashboard-only auth bypass via',
        code: 'SELF_HOSTING.md',
        bodyAfter: ' for frictionless self-hosting.',
      },
      {
        layer: '03',
        title: 'UI State & Internationalization',
        chain: ['app/[locale]/', 'next-international', 'Zustand Stores', 'Server Actions', 'Vercel Edge'],
        body: 'Separates public cacheable API routes from private Server Actions while delivering full EN/FR locale-aware dates, currencies, and layouts.',
      },
    ],
    conceptsHeading: 'Technical highlights',
    concepts: [
      { term: 'Multi-Broker Sync', def: 'Unifies Tradovate, Rithmic, FTMO, ProjectX, ATAS, and Interactive Brokers into one trade ledger.' },
      { term: 'AI Field Mapping', def: 'Uses OpenAI to infer column schemas from unknown CSV formats without writing manual parsers.' },
      { term: 'TipTap Journal', def: 'Rich-text editor supporting resizable chart screenshots and structured trade review tables.' },
      { term: 'Zustand + Context', def: 'Lightweight client state paired with React Context providers for complex dashboard mutations.' },
      { term: 'EN / FR i18n', def: 'Complete next-international translation layer with RTL-ready formatting for global traders.' },
      { term: 'Docker & Bun Ready', def: 'Ships with Dockerfile.bun, docker-compose, and deterministic demo seeding for instant local setup.' },
    ],
    techStack: ['Next.js 15', 'React 19', 'TypeScript', 'Tailwind CSS', 'Prisma', 'PostgreSQL', 'Supabase', 'OpenAI API', 'Stripe', 'Zustand', 'TipTap', 'next-international'],
  },
  {
    slug: 'smart-restaurant',
    title: 'Smart Restaurant',
    heroTitle: 'SMART\nRESTAURANT',
    galleryTitle: 'SMART\nRESTAURANT',
    category: '3D / AR & AI WEB APP',
    year: '2025',
    galleryDesc: 'No-app QR dining with 3D/AR food previews, AI chef & live KDS.',
    tagline: 'Scan a table QR. Preview dishes in 3D & AR. Sync orders live to the kitchen.',
    subTagline:
      'Built with React 18, TypeScript, Vite, Three.js, React Three Fiber, and Tailwind CSS — live at smart-restaurant-tan.vercel.app.',
    heroImage: '/images/projects/smart-restaurant/menu.png',
    heroCaption: 'Interactive 3D & AR Digital Menu  ·  Voice Search  ·  AI Sommelier  ·  smart-restaurant-tan.vercel.app',
    coverImage: '/images/projects/smart-restaurant-cover.jpg',
    repoUrl: 'https://github.com/MANAV0060/Smart-Restaurant',
    liveUrl: 'https://smart-restaurant-tan.vercel.app/',
    accentColor: '#ea7c49',
    role: 'Full Stack & 3D Developer',
    stats: [
      { value: '3D + AR', label: 'Table Preview' },
      { value: 'No App', label: 'Instant QR' },
      { value: 'KDS', label: 'Parallel Queue' },
      { value: 'Voice', label: 'Hands-Free UI' },
    ],
    journeyHeading: 'From QR scan to served plate',
    journeySub: 'Real screenshots captured directly from the live Smart Restaurant application.',
    journeySteps: [
      {
        step: '01',
        title: 'Interactive 3D / AR Digital Menu',
        desc: 'Guests browse categories instantly via table QR with 3D GLTF viewer buttons, AR table placement, AI Sommelier assistance, and voice search.',
        img: '/images/projects/smart-restaurant/menu.png',
      },
      {
        step: '02',
        title: 'Live Mobile AR Table Preview',
        desc: 'Real-device Augmented Reality placement in mobile Chrome lets diners inspect dish proportions, ingredients, and presentation right in their real-world environment before ordering.',
        img: '/images/projects/smart-restaurant/ar-demo.jpg',
      },
      {
        step: '03',
        title: 'Smart Dining Basket & Split Bill',
        desc: 'Slide-over checkout supports per-dish kitchen notes, promo codes, GST tax calculation, and splitting totals evenly across up to 6 guests.',
        img: '/images/projects/smart-restaurant/basket.png',
      },
      {
        step: '04',
        title: 'Kitchen Display System (KDS)',
        desc: 'Live line-ticket dashboard with an AI Kitchen Parallel Scheduler supporting FIFO, Priority, and SJF firing queues plus prominent allergy alerts.',
        img: '/images/projects/smart-restaurant/kds.png',
      },
      {
        step: '05',
        title: 'Admin & Operations Console',
        desc: 'Tracks sales revenue, completed orders, average order value, top-performing dishes, 3D preview engagement, and dynamic table QR codes.',
        img: '/images/projects/smart-restaurant/admin.png',
      },
    ],
    whatIsEyebrow: 'Problem & Solution',
    whatIsHeading: 'Reimagining static\npaper menus',
    whatIsLead:
      'Static menus leave diners guessing about portion size, ingredients, and allergens while kitchens juggle paper tickets. Smart Restaurant unifies QR ordering, procedural 3D/AR previews, and kitchen dispatch in one web app.',
    whatIsBody:
      'Complex food items render natively in the browser using Three.js MeshPhysicalMaterial (clearcoat, transmission, roughness) and steam particles — with an interactive Exploded Layer View breaking dishes down into individual ingredients.',
    commandEyebrow: 'Platform Modes',
    commandHeading: 'One app for guests,\nchefs & managers',
    commandDesc:
      'Role-specific views secured by a PIN-based staff portal connect every table directly to kitchen execution.',
    commandCards: [
      { label: 'No-App QR Entry', desc: 'Scan a table QR code to open the live menu instantly' },
      { label: '3D Exploded View', desc: 'Inspect individual dish layers in both 3D & AR modes' },
      { label: 'AI Recommendations', desc: 'Suggests dishes by preference, diet, and allergy filters' },
      { label: 'Voice Ordering', desc: 'Integrated voice-to-text search for hands-free browsing' },
    ],
    flowHeading: 'From guest scan\nto table delivery',
    flowDesc: 'Every action synchronizes customer discovery, kitchen prep, and management analytics.',
    features: [
      {
        num: '01',
        title: 'Procedural 3D Food Viewer & AR',
        desc: 'High-fidelity Three.js models using MeshPhysicalMaterial clearcoat, transmission, environment reflections, steam particles, and AR Exploded Layer View.',
      },
      {
        num: '02',
        title: 'AI Chef & Voice Ordering',
        desc: 'Personalized recommendations tailored to taste preferences, dietary needs, and allergens paired with hands-free voice-to-text menu search.',
      },
      {
        num: '03',
        title: 'Kitchen Display System (KDS)',
        desc: 'Large-screen dashboard with three-state tracking (Cooking, Ready, Served), parallel workstation scheduling, and critical allergy alerts.',
      },
      {
        num: '04',
        title: 'Admin Console & PIN Staff Portal',
        desc: 'Secure PIN-based access for waiters, chefs, and admins to manage dynamic table QR codes, trending dishes, revenue, and seasonal demand.',
      },
    ],
    flowChain: ['Scan Table QR', 'Explore 3D / AR', 'Customize & Split', 'KDS Dispatch', 'Serve & Track'],
    platformsEyebrow: 'Tech Stack',
    platformsHeading: 'Native 3D web\nwithout installs',
    platformsDesc: 'Fast Vite + React 18 architecture powered by React Three Fiber and React Three Drei.',
    platforms: [
      {
        icon: 'react',
        name: 'React 18 & Vite',
        sub: 'Frontend Core',
        desc: 'Responsive ordering interface using TypeScript and React Hooks Context for live order state.',
      },
      {
        icon: 'threedotjs',
        name: 'Three.js & R3F',
        sub: '3D / AR Engine',
        desc: 'Procedural food geometry rendered with MeshPhysicalMaterials, reflections, and steam particles.',
      },
      {
        icon: 'tailwindcss',
        name: 'Tailwind CSS',
        sub: 'Design System',
        desc: 'Warm boutique bistro aesthetic scaled from mobile QR screens up to large kitchen KDS displays.',
      },
      {
        icon: 'typescript',
        name: 'TypeScript',
        sub: 'Type Safety',
        desc: 'Strongly typed dishes, allergens, table QR payloads, order queues, and role permissions.',
      },
    ],
    architecture: [
      {
        layer: '01',
        title: '3D & AR Rendering Engine',
        chain: ['Table QR', 'Dish Select', 'R3F Scene', 'MeshPhysicalMaterial', 'AR Shadow + Explode'],
        body: 'Renders complex food items natively in the browser without external asset downloads, utilizing clearcoat, transmission, and roughness shaders.',
      },
      {
        layer: '02',
        title: 'Order & AI Filtering Layer',
        chain: ['Preferences', 'Allergy Filter', 'Basket Context', 'Split Bill & GST', 'Order Dispatch'],
        body: 'Tracks customizations, allergen warnings, promo codes, and guest bill splits in real time using',
        code: 'React Context',
        bodyAfter: ' synchronized across guest and staff views.',
      },
      {
        layer: '03',
        title: 'Kitchen & Analytics Ops',
        chain: ['Live Ticket', 'KDS Scheduler', 'Cooking / Ready / Served', 'Admin Revenue Console'],
        body: 'Prioritizes kitchen stations with FIFO, Priority, or SJF queues while feeding conversion and 3D engagement metrics to management.',
      },
    ],
    conceptsHeading: 'Technical highlights',
    concepts: [
      { term: 'Exploded View', def: 'Deconstructs dishes into individual layers (bun, lettuce, patty, cheese) inside both 3D and AR modes.' },
      { term: 'Physical Shaders', def: 'MeshPhysicalMaterial clearcoat and transmission recreate glossy sauces, liquids, and glassware.' },
      { term: 'Parallel KDS', def: 'AI Kitchen Scheduler optimizes line timing and workstation firing across FIFO, Priority, and SJF modes.' },
      { term: 'Allergy Safeguards', def: 'Propagates guest allergen alerts straight from the menu selection to kitchen prep cards.' },
      { term: 'Split-Bill Basket', def: 'Automatically divides subtotals and 5% GST evenly across up to 6 dining guests.' },
      { term: 'Staff PIN Portal', def: 'Role-gated access separating waiter service, executive chef touch stations, and admin analytics.' },
    ],
    techStack: ['React 18', 'TypeScript', 'Vite', 'Three.js', 'React Three Fiber', 'React Three Drei', 'Tailwind CSS', 'Lucide React'],
  },
  {
    slug: 'depthflow',
    title: 'DepthFlow',
    heroTitle: 'DEPTHFLOW',
    galleryTitle: 'DEPTHFLOW',
    category: 'REAL-TIME ORDER FLOW',
    year: '2025',
    galleryDesc: '60 FPS institutional order flow & footprint workstation with MT5 bridge.',
    tagline: '60 FPS native Canvas. Real-time MetaTrader 5 bridge. Zero subscription paywalls.',
    subTagline:
      'An institutional-grade Bid × Ask footprint, TPO profile, and market depth workstation powered by Python WebSockets and SQLite WAL.',
    heroImage: '/images/projects/depthflow/split.png',
    heroCaption: 'Dual Split-Screen: TPO Profile + Bid × Ask Footprint & CVD  ·  Native 60 FPS Canvas  ·  MT5 Bridge',
    coverImage: '/images/projects/depthflow-cover.jpg',
    repoUrl: 'https://github.com/MANAV0060/depthflow',
    accentColor: '#10b981',
    role: 'Creator & Systems Engineer',
    stats: [
      { value: '60 FPS', label: 'Canvas Engine' },
      { value: '3-Tier', label: 'Dynamic LOD' },
      { value: '300%+', label: 'Imbalance Ratio' },
      { value: 'SQLite', label: 'WAL History' },
    ],
    journeyHeading: 'From raw broker ticks to institutional depth',
    journeySub: 'Genuine screenshots captured from the live DepthFlow workstation connected to MetaTrader 5.',
    journeySteps: [
      {
        step: '01',
        title: 'Dual Split-Screen with Draggable Divider',
        desc: 'View macro TPO Profile on the left alongside detailed Bid × Ask footprint ladders and CVD candles on the right. Drag the divider freely or double-click to reset 50/50.',
        img: '/images/projects/depthflow/split.png',
      },
      {
        step: '02',
        title: 'Native Bid × Ask Footprint & Absorption',
        desc: 'Inspect executed buy/sell volume per tick level across Bid × Ask, Net Delta, and Cluster Volume modes with 300%+ diagonal imbalance and absorption markers.',
        img: '/images/projects/depthflow/footprint.png',
      },
      {
        step: '03',
        title: 'Sierra Chart Summary & Whale Radar',
        desc: 'Aligned tabular footer reporting Delta, Max/Min Delta, Total Vol, Delta %, Session CVD, POC, and HL Range alongside interactive Big Trades execution bubbles.',
        img: '/images/projects/depthflow/summary-delta.png',
      },
      {
        step: '04',
        title: 'TPO Profile & 3-Tier Dynamic LOD',
        desc: 'Session Value Area High (VAH), Value Area Low (VAL), and developing POC paired with 3-tier Level-of-Detail rendering for zero stutter when zooming.',
        img: '/images/projects/depthflow/tpo-split.png',
      },
    ],
    whatIsEyebrow: 'Problem & Solution',
    whatIsHeading: 'Institutional order flow\nwithout paywalls',
    whatIsLead:
      'Professional order flow terminals cost hundreds per month and lock traders into proprietary desktop software. DepthFlow delivers live market depth inside any browser using native HTML5 Canvas and a direct Python MetaTrader 5 bridge.',
    whatIsBody:
      'Built on TradingView Lightweight Charts (v4.2.1), custom Canvas series plugins, asyncio WebSockets, and SQLite WAL persistence (`data/depthflow_history.db`), it maintains 60 FPS even during high-volatility news spikes.',
    commandEyebrow: 'Analytical Suite',
    commandHeading: 'Every tick,\nzero lag',
    commandDesc:
      'Supports EUR/USD, GBP/USD, USD/JPY, XAU/USD, BTC/USD, and ETH/USD across 1m to Daily timeframes.',
    commandCards: [
      { label: '3 Footprint Modes', desc: 'Bid × Ask Profile, Net Delta & Cluster Volume histogram' },
      { label: '3-Tier LOD', desc: 'Switches smoothly from numbers → silhouette → macro candles' },
      { label: 'Session CVD', desc: 'Live Cumulative Volume Delta sub-pane tracking aggression' },
      { label: 'MT5 + SQLite WAL', desc: 'Persistent local tick history streamed on ws://localhost:5555' },
    ],
    flowHeading: 'From MT5 terminal\nto 60 FPS Canvas',
    flowDesc: 'Four engineering layers bridge live broker ticks into fluid real-time order flow visuals.',
    features: [
      {
        num: '01',
        title: 'Native Bid × Ask Footprint Engine',
        desc: 'Micro order flow inside every candle with Bid × Ask diagonal comparison, Net Delta, Cluster Volume histograms, and golden POC bands.',
      },
      {
        num: '02',
        title: 'Diagonal Imbalance & Absorption',
        desc: 'Real-time detection of aggressive volume imbalances (300%+ ratio) and absorption markers where institutional liquidity absorbs momentum.',
      },
      {
        num: '03',
        title: 'Big Trades & Whale Activity Radar',
        desc: 'Dynamic execution bubbles identifying unusually large block orders with interactive hover/click cards showing price, side, volume, and timestamp.',
      },
      {
        num: '04',
        title: '3-Tier LOD & Resizable Split-Screen',
        desc: 'Zoom smoothly from full tick numbers to silhouettes to fast candlesticks alongside a draggable macro/footprint dual-view divider.',
      },
    ],
    flowChain: ['MetaTrader 5', 'tools/mt5_bridge.py', 'SQLite WAL', 'WebSocket :5555', '60 FPS Canvas'],
    platformsEyebrow: 'Architecture & Stack',
    platformsHeading: 'Native speed,\nzero bloat',
    platformsDesc: 'Lean ES6 modules paired with GPU-accelerated Lightweight Charts and a Python asyncio bridge.',
    platforms: [
      {
        icon: 'javascript',
        name: 'ES6 + Canvas',
        sub: 'Custom Series Plugin',
        desc: 'Native HTML5 Canvas plugins render footprint ladders, volume profiles, and whale bubbles at 60 FPS.',
      },
      {
        icon: 'python',
        name: 'Python 3.10+',
        sub: 'asyncio + websockets',
        desc: 'Streams live MT5 broker ticks and handles paginated historical chunk loading on ws://localhost:5555.',
      },
      {
        icon: 'tradingview',
        name: 'Lightweight Charts',
        sub: 'v4.2.1 Chart Core',
        desc: 'Native GPU-accelerated chart camera, price axes, and synchronized multi-pane crosshair logic.',
      },
      {
        icon: 'sqlite',
        name: 'SQLite WAL',
        sub: 'Persistent History',
        desc: 'Write-Ahead Logging stores historical candlesticks and footprints concurrently for instant reloads.',
      },
    ],
    architecture: [
      {
        layer: '01',
        title: 'Broker Gateway & Persistence',
        chain: ['MT5 Desktop', 'MetaTrader5 Python API', 'tools/mt5_bridge.py', 'SQLite WAL DB'],
        body: 'Streams live tick flow from an active MT5 broker terminal and persists history inside',
        code: 'data/depthflow_history.db',
        bodyAfter: ' using WAL mode for concurrent read/write speed.',
      },
      {
        layer: '02',
        title: 'Analytics & Imbalance Engines',
        chain: ['src/analytics/', 'Delta Aggregator', '300%+ Imbalance', 'Absorption & Liquidation'],
        body: 'Computes Session CVD, POC, Value Area High/Low (VAH/VAL), and liquidation sweep heatmaps in real time before painting.',
      },
      {
        layer: '03',
        title: 'Dynamic LOD Canvas Renderer',
        chain: ['src/chart/', 'Zoom Level Check', 'Footprint / Silhouette / Macro', 'Split-Screen Sync'],
        body: 'Eliminates text clutter and frame drops by dynamically adapting rendering density across 3 Level-of-Detail tiers.',
      },
    ],
    conceptsHeading: 'Key concepts',
    concepts: [
      { term: 'Bid × Ask Profile', def: 'Diagonal comparison of executed volume hitting the bid vs. lifting the ask at each price tick.' },
      { term: 'Point of Control', def: 'Golden highlight marking the price level with the highest transacted volume inside each candle.' },
      { term: 'Absorption', def: 'Flags levels where aggressive buying or selling stalls against passive institutional liquidity.' },
      { term: 'Cumulative Delta', def: 'Live CVD sub-pane tracking net aggressive buyer vs. seller commitment across the session.' },
      { term: 'VAH / VAL', def: 'Session Volume Profile Value Area High and Low boundaries paired with developing POC.' },
      { term: 'MQL5 Indicator', def: 'Optional native MetaTrader 5 custom indicator included inside mql5/Odeerflow_Footprint.mq5.' },
    ],
    techStack: ['JavaScript (ES6)', 'HTML5 Canvas', 'CSS3', 'Python 3.10+', 'websockets', 'asyncio', 'MetaTrader 5', 'MQL5', 'SQLite WAL', 'Lightweight Charts v4.2.1'],
  },
  {
    slug: 'employee-management',
    title: 'Enterprise Employee Management System',
    heroTitle: 'EMPLOYEE',
    galleryTitle: 'EMPLOYEE\nMANAGEMENT',
    category: 'SPRING BOOT & ANGULAR',
    year: '2025',
    galleryDesc: 'Unified Spring Boot 3.5, JWT & Angular 19 enterprise HR system.',
    tagline: '23 relational entities. Spring Boot 3.5. Angular 19. One unified server.',
    subTagline:
      'Consolidates backend REST APIs, Swagger docs, JWT security, and an Angular 19 SPA into a single deployable application.',
    heroImage: '/images/projects/ems/employees.png',
    heroCaption: 'Admin Panel — Employees Directory  ·  Spring Boot 3.5  ·  Angular 19  ·  23-Table Schema',
    coverImage: '/images/projects/employee-management-cover.jpg',
    repoUrl: 'https://github.com/MANAV0060/Employee-management',
    accentColor: '#0ea5e9',
    role: 'Full Stack Developer',
    stats: [
      { value: '23', label: 'JPA Entities' },
      { value: 'SB 3.5', label: 'Backend Engine' },
      { value: 'NG 19', label: 'Frontend SPA' },
      { value: 'Swagger', label: 'API Docs UI' },
    ],
    journeyHeading: 'From schema boot to full HR control',
    journeySub: 'Genuine screenshots captured directly from the running Enterprise Employee Management System.',
    journeySteps: [
      {
        step: '01',
        title: 'Centralized Entry & JWT Login',
        desc: 'Dedicated Sign Up and Login portal backed by stateless Spring Security JWT filters and BCrypt-hashed seeded admin/employee accounts.',
        img: '/images/projects/ems/landing.png',
      },
      {
        step: '02',
        title: 'Employees Directory & 18 Modules',
        desc: 'Unified dark sidebar grants instant CRUD access to Employees, Departments, Projects, Shifts, Timesheets, Leaves, Training, and Evaluations.',
        img: '/images/projects/ems/employees.png',
      },
      {
        step: '03',
        title: 'Relational Modal CRUD Workflows',
        desc: 'Clean modal dialogs enforce foreign-key links (such as Head ID assignment) with live search and instant table updates across entities.',
        img: '/images/projects/ems/modal.png',
      },
      {
        step: '04',
        title: 'Salaries & Payroll Ledger',
        desc: 'Tracks Base Salary, Bonus, Deductions, and calculated Net Salary records with full role-gated create, edit, and delete controls.',
        img: '/images/projects/ems/salaries.png',
      },
    ],
    whatIsEyebrow: 'Problem & Solution',
    whatIsHeading: 'One unified full-stack\nHR platform',
    whatIsLead:
      'Managing separate frontend and backend deployments slows local setup and adds CORS friction. This repository merges the Spring Boot 3 backend (FSD-COMPC) and Angular 19 client (FSD-COMPC-Angular) into a single integrated server.',
    whatIsBody:
      'A single ./start.ps1 or npm start command builds the Angular production bundle, copies it into Spring Boot static resources, initializes 23 relational tables via DatabaseSchemaInitializer, BCrypt-hashes seeded users, and serves everything on localhost:8080.',
    commandEyebrow: 'Built-In Tooling',
    commandHeading: 'Ready to run\nin one command',
    commandDesc:
      'Includes Swagger UI API documentation, embedded H2 console, and an optional PostgreSQL 17 production profile.',
    commandCards: [
      { label: '23-Table Schema', desc: 'Auto-created & seeded on first startup from db_schema.sql' },
      { label: 'Swagger UI', desc: 'Interactive REST documentation at /swagger-ui.html' },
      { label: 'H2 Console', desc: 'Embedded DB (PostgreSQL mode) at /h2-console' },
      { label: 'Postgres 17 Profile', desc: 'Switch via --spring.profiles.active=postgres' },
    ],
    flowHeading: 'From clone to\nrunning enterprise app',
    flowDesc: 'Automated build and startup wiring removes manual environment setup.',
    features: [
      {
        num: '01',
        title: 'Unified Single-Server Deployment',
        desc: 'Builds the Angular 19 production bundle into backend resources/static/ with SPA route forwarding so one Spring Boot server hosts everything.',
      },
      {
        num: '02',
        title: 'JWT Auth & BCrypt Password Seeding',
        desc: 'Custom JWT filter, SecurityConfig, and PasswordHashSeeder automatically encrypt seeded admin and employee credentials on boot.',
      },
      {
        num: '03',
        title: '23 JPA Entities & Repositories',
        desc: 'Comprehensive HR domain covering employees, departments, heads, salaries, shifts, timesheets, leaves, training, and performance reviews.',
      },
      {
        num: '04',
        title: 'Dev Hot Reload & Dual DB Profiles',
        desc: 'Supports live Angular dev proxy (port 4200 → 8080) plus seamless toggling between embedded H2 and local PostgreSQL 17.',
      },
    ],
    flowChain: ['Build Angular 19', 'Copy to static/', 'Create 23 Tables', 'BCrypt Seed', 'Serve :8080'],
    platformsEyebrow: 'Tech Stack',
    platformsHeading: 'Enterprise Java &\nAngular 19 core',
    platformsDesc: 'Clean separation across Security, Config, Entity, Repository, and Controller layers.',
    platforms: [
      {
        icon: 'springboot',
        name: 'Spring Boot 3.5',
        sub: 'REST Backend',
        desc: 'Serves /api/* endpoints, Swagger UI docs, static Angular assets, and SPA route forwarding.',
      },
      {
        icon: 'angular',
        name: 'Angular 19',
        sub: 'Frontend Client',
        desc: 'TypeScript SPA with proxy.conf.json routing /api calls to localhost:8080 during development.',
      },
      {
        icon: 'postgresql',
        name: 'PostgreSQL / H2',
        sub: 'Dual DB Support',
        desc: 'Boots zero-config on embedded H2 (PostgreSQL mode) with a ready PostgreSQL 17 profile.',
      },
      {
        icon: 'springsecurity',
        name: 'Spring Security',
        sub: 'JWT + BCrypt',
        desc: 'Stateless token validation with custom JWT filter and automatic BCrypt password seeding.',
      },
    ],
    architecture: [
      {
        layer: '01',
        title: 'Security & API Layer',
        chain: ['Angular SPA', 'JWT Filter', 'SecurityConfig', 'REST Controllers', 'Swagger UI'],
        body: 'Validates stateless JWT bearer tokens on every protected endpoint under /api/* with live OpenAPI docs exposed at /swagger-ui.html.',
      },
      {
        layer: '02',
        title: 'Schema & Seeding Pipeline',
        chain: ['Startup', 'DatabaseSchemaInitializer', 'db_schema.sql', 'PasswordHashSeeder', '23 Tables Ready'],
        body: 'Automatically executes schema creation and seeds demo admin and employee records using',
        code: 'PasswordHashSeeder',
        bodyAfter: ' for BCrypt encryption.',
      },
      {
        layer: '03',
        title: 'Unified Packaging',
        chain: ['frontend/', 'npm run build', 'resources/static/', 'SPA Forwarder', 'localhost:8080'],
        body: 'Bundles the Angular 19 client directly inside the Spring Boot application, eliminating separate server management.',
      },
    ],
    conceptsHeading: 'Key modules',
    concepts: [
      { term: 'Employees & Heads', def: 'Complete org hierarchy mapping employees to departments, positions, and department heads.' },
      { term: 'Salaries & Payroll', def: 'Tracks base salary, bonuses, deductions, and computed net salary entries per employee.' },
      { term: 'Shifts & Timesheets', def: 'Coordinates morning, afternoon, and night schedules alongside attendance and leave requests.' },
      { term: 'Projects & Clients', def: 'Manages enterprise clients, project assignments, responsibilities, and task tracking.' },
      { term: 'Training & Feedback', def: 'Organizes training programs, enrollments, and structured post-program feedback.' },
      { term: 'Perf. Evaluations', def: 'Maintains performance evaluations, review histories, and score-change records.' },
    ],
    techStack: ['Java', 'Spring Boot 3.5', 'Spring Security', 'JWT', 'BCrypt', 'Spring Data JPA', 'H2', 'PostgreSQL 17', 'Angular 19', 'TypeScript', 'Swagger UI', 'PowerShell'],
  },
];

export const getProjectBySlug = (slug: string): ProjectData | undefined =>
  PROJECTS.find((p) => p.slug === slug);
