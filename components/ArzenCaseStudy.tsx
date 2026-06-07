import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MotionPathPlugin } from 'gsap/MotionPathPlugin';
import { ProjectShowcase } from './ProjectShowcase';
import { useLenis } from '../App';

gsap.registerPlugin(ScrollTrigger, MotionPathPlugin);

const ACCENT_COLOR = '#3b82f6'

const stats = [
  { value: '30K+', label: 'Devices Deployed' },
  { value: '10+', label: 'Cinema Chains' },
  { value: '4', label: 'Device Platforms' },
  { value: '99.9%', label: 'Uptime SLA' },
];

const platforms = [
  { icon: 'python', icon2: 'linux', name: 'Arzen Linux Box', sub: 'Python Firmware', desc: 'Custom-built hardware running our Python firmware. Plugs into any TV via HDMI. The physical brain behind every cinema screen.' },
  { icon: 'electron', icon2: '', name: 'Windows Agent', sub: 'Electron EXE', desc: 'Drop-in EXE for existing Windows machines. Installs silently, registers automatically and starts streaming within minutes.' },
  { icon: 'flutter', icon2: 'android', name: 'Android App', sub: 'Flutter APK', desc: 'Flutter APK turns any Android TV box into a fully managed signage display. Live scheduling, priority overrides and remote reboot.' },
  { icon: 'html5', name: 'Web / Smart TV', sub: 'HTML + WebSockets', desc: 'For Smart TVs and web-enabled displays. Open a URL, connect over WebSockets — zero installation, full remote control.' },
];

const flowSteps = [
  { num: '01', title: 'Install & Register', desc: 'Deploy any runtime — Linux firmware, Windows EXE, Flutter APK, or open a URL on a Smart TV. The device auto-registers with a unique Device ID visible in the dashboard immediately.' },
  { num: '02', title: 'Assign Cinema & Location', desc: 'Map the device to its cinema and physical location — Box Office, Audi 3, Lobby. Every screen gets spatial context across the entire multiplex.' },
  { num: '03', title: 'Assign a Catalogue', desc: 'Pick ordered playlists of videos, images and HTML templates. Catalogues can be cinema-specific or global. Multiple catalogues can run on one location.' },
  { num: '04', title: 'Content Plays Live', desc: 'The device downloads the catalogue and starts playing on schedule. Any dashboard change — sync, restart, catalogue swap — reflects on-screen within one second via Redis.' },
];

const journeySteps = [
  {
    img: 'images/arzen/a1.png',
    step: '01',
    title: 'Device Registration',
    desc: 'The moment a device boots with any Arzen runtime, it auto-registers in the dashboard — assigned a unique Device ID, heartbeat starts, and it appears as online within seconds.',
  },
  {
    img: 'images/arzen/a2.png',
    step: '02',
    title: 'Location Mapping',
    desc: 'Operators assign the device to its physical spot — Box Office, Audi 3, Lobby Pillar. From here the dashboard knows exactly which screen is where across every multiplex.',
  },
  {
    img: 'images/a-i3.png',
    step: '03',
    title: 'Catalogue Assignment',
    desc: 'An ordered playlist of videos, images and HTML templates is pushed to the location. Multiple catalogues can stack — priority mode suppresses everything else for emergency messaging.',
  },
  {
    img: 'images/a-i2.png',
    step: '04',
    title: 'Content Uploadation',
    desc: 'Content plays on schedule. Any change — sync, catalogue swap, restart — is written to Redis and the device picks it up within one second. 30 000+ screens, always in sync.',
  },
  {
    img: 'images/a-i4.png',
    step: '05',
    title: 'Content Assignment & Catalogue Control',
    desc: 'Operators can assign content to specific screens, reorder playlists, set priority overrides and trigger instant syncs across any subset of devices — all from the dashboard, all in real time.',
  },
  {
    img: 'images/arzen/a5.png',
    step: '06',
    title: 'Device Controls and Auditing',
    desc: 'Operators can remotely reboot devices, trigger instant syncs, capture screenshots of whats actually playing in that device/screen, and audit play logs in real time. Every action is logged and traceable for compliance.',
  },
  {
    img: 'arzen.png',
    step: '07',
    title: 'Insights & Analytics',
    desc: 'The backend continuously tracks heartbeat status, ping times, uptime metrics, and firmware version. Issues are proactively detected before a screen even goes dark.',
  },
];

/* ── Scroll Journey Section ─────────────────────────────── */
// 5 wavy lines (like Gemini effect) drawn via GSAP scroll scrub
// Each journeyStep image + text fades in as scroll reaches its zone

/* ── Scroll Journey ──────────────────────────────────────
   Layout (matches sketch):
   • White background, dark text
   • Tall outer div (pinned) — sticky inner holds until scroll done
   • Single tall SVG drawn behind everything, full section height
   • Path is one continuous S-curve connecting all 4 image boxes
     (exits right of img1 → curves down → enters top of img2,
      exits left of img2 → curves down → enters top of img3, etc.)
   • Grey base path always visible; blue glow line draws on scroll
   • Each image+text panel fades in when the path reaches it
──────────────────────────────────────────────────────── */

const SJ_VB_W = 1200;
const SJ_ROW = 500;

const buildConnectorPath = (n: number, isMobile: boolean) => {
  const pts = Array.from({ length: n }, (_, i) => ({
    x: isMobile ? 40 : (i % 2 === 0 ? 150 : 1050),
    y: i * SJ_ROW + (SJ_ROW / 2),
  }));

  let d = `M ${pts[0].x} ${pts[0].y}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const cur = pts[i];
    const next = pts[i + 1];
    if (isMobile) {
      d += ` L ${next.x} ${next.y}`;
    } else {
      const tension = SJ_ROW * 0.5;
      d += ` C ${cur.x} ${cur.y + tension}, ${next.x} ${next.y - tension}, ${next.x} ${next.y}`;
    }
  }
  return d;
};

const ScrollJourney: React.FC = () => {
  const outerRef = useRef<HTMLDivElement>(null);
  const glowRef = useRef<SVGPathElement>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const n = journeySteps.length;
  // Make sure PATH updates if isMobile changes
  const PATH = useMemo(() => buildConnectorPath(n, isMobile), [n, isMobile]);
  const svgH = SJ_ROW * n;

  useEffect(() => {
    const glow = glowRef.current;
    if (!glow) return;

    // Initialize path length
    const len = glow.getTotalLength();
    gsap.set(glow, { strokeDasharray: len, strokeDashoffset: len });
    
    // Set initial card state
    cardRefs.current.forEach(el => {
      if (el) gsap.set(el, { opacity: 0, y: 40 });
    });

    const pathScroll = ScrollTrigger.create({
      trigger: outerRef.current,
      start: 'top 50%',
      end: 'bottom 80%',
      scrub: 1.2,
      animation: gsap.to(glow, { strokeDashoffset: 0, ease: 'none' })
    });

    const cardTriggers: any[] = [];
    cardRefs.current.forEach((el, index) => {
      if (!el) return;
      const t = ScrollTrigger.create({
        trigger: el,
        start: 'top 60%', 
        end: 'bottom 20%',
        toggleActions: 'play none none reverse', // Disappear only on back scroll past trigger
        animation: gsap.to(el, { opacity: 1, y: 0, duration: 0.6, ease: 'power3.out' })
      });
      cardTriggers.push(t);
    });

    return () => {
      pathScroll.kill();
      cardTriggers.forEach(t => t.kill());
    };
  }, [PATH]);

  return (
    <section ref={outerRef} className="bg-white relative py-32 overflow-hidden">
      <div className="relative z-20 mx-auto px-6 md:px-20 mb-10 text-center max-w-2xl">
        <p className="text-xs uppercase tracking-[0.3em] text-black/35 mb-2">The Journey</p>
        <h2 className="text-3xl md:text-4xl font-black tracking-tight uppercase leading-tight text-black">
          From zero to live display
        </h2>
        <p className="text-black/45 text-sm mt-3 leading-relaxed mx-auto max-w-sm">
          The Journey2
        </p>
      </div>
      <div className="relative mx-auto w-full max-w-7xl px-4 md:px-10" style={{ height: `${svgH}px` }}>
        <div className="absolute inset-0 pointer-events-none px-4 md:px-10" aria-hidden="true">
          <svg
            viewBox={`0 0 ${SJ_VB_W} ${svgH}`}
            preserveAspectRatio={isMobile ? "xMinYMin slice" : "none"}
            className="w-full h-full"
          >
            <defs>
              <filter id="sj-glow" filterUnits="userSpaceOnUse" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur in="SourceGraphic" stdDeviation="5" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>
            <path d={PATH} fill="none" stroke="#d1d5db" strokeWidth="3" vectorEffect="non-scaling-stroke" />
            <path
              ref={glowRef}
              d={PATH}
              fill="none"
              stroke={ACCENT_COLOR}
              strokeWidth="5"
              vectorEffect="non-scaling-stroke"
              filter="url(#sj-glow)"
            />
          </svg>
        </div>

        {journeySteps.map((step, i) => {
          const isRight = isMobile ? false : (i % 2 === 1);
          const topPct = ((i * SJ_ROW + SJ_ROW / 2) / svgH) * 100;
          return (
            <div
              key={step.step}
              ref={el => { cardRefs.current[i] = el; }}
              className={`absolute w-full flex items-center gap-6 md:gap-24 z-10 ${isMobile ? 'pl-20 pr-6' : ''}`}
              style={{
                top: `${topPct}%`,
                transform: 'translateY(-50%)',
                flexDirection: isMobile ? 'column' : (isRight ? 'row-reverse' : 'row'),
                alignItems: isMobile ? 'flex-start' : 'center'
              }}
            >
              <div className={`shrink-0 rounded-2xl overflow-hidden border border-black/10 shadow-2xl ${isMobile ? 'w-full' : 'w-[48%]'}`}>
                 <img src={step.img} alt={step.title} className="w-full h-auto object-cover block" />
              </div>
              <div className={`flex-1 ${isMobile ? 'text-left w-full mt-4' : (isRight ? 'text-right' : 'text-left')}`}>
                 <span
                  className="inline-block text-[10px] font-black uppercase tracking-[0.25em] px-2.5 py-1 rounded border mb-3"
                   style={{ color: ACCENT_COLOR, borderColor: `${ACCENT_COLOR}4d`, background: `${ACCENT_COLOR}12` }}
                >
                   Step {step.step}
                 </span>
                 <h3 className="text-xl font-black uppercase tracking-tight text-black mb-3 leading-tight">
                   {step.title}
                </h3>
                 <p
                  className="text-black/50 text-sm leading-relaxed max-w-xs"
                  style={{ marginLeft: (isRight && !isMobile) ? 'auto' : 0 }}
                >
                  {step.desc}
                </p>
              </div>
            </div>
           );
         })}
      </div>
    </section>
  );
};

const StatCard: React.FC<{ value: string; label: string; delay: number }> = ({ value, label, delay }) => {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(el, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.7, delay, scrollTrigger: { trigger: el, start: 'top 88%' } });
    }, ref);
    return () => ctx.revert();
  }, [delay]);
  return (
    <div ref={ref} className="opacity-0 text-center px-6 py-8">
      <div className="text-4xl font-black tracking-tight text-black mb-1">{value}</div>
      <div className="text-[11px] uppercase tracking-[0.2em] text-black/40">{label}</div>
    </div>
  );
};


export const ArzenCaseStudy: React.FC = () => {
  const rootRef = useRef<HTMLDivElement>(null);
  const dashImgRef = useRef<HTMLImageElement>(null);
  const lenis = useLenis();

  useLayoutEffect(() => {
    let timeoutId: ReturnType<typeof setTimeout>;
    const ctx = gsap.context(() => {
      // Small delay to ensure DOM is ready and layout is stable
      timeoutId = setTimeout(() => {
        ctx.add(() => {
          gsap.from('.az-h-line', { y: 80, opacity: 0, duration: 1.2, stagger: 0.08, ease: 'expo.out' });
          gsap.from('.az-h-sub', { y: 20, opacity: 0, duration: 1.0, delay: 0.5, ease: 'power3.out' });

          gsap.utils.toArray<HTMLElement>('.az-reveal').forEach((el) => {
            gsap.fromTo(el, { opacity: 0, y: 28 }, {
              opacity: 1,
              y: 0,
              duration: 0.8,
              scrollTrigger: {
                trigger: el,
                start: 'top 88%',
                markers: false
              }
            });
          });

          gsap.utils.toArray<HTMLElement>('.az-flow-card').forEach((card, i) => {
            gsap.fromTo(card, { opacity: 0, x: i % 2 === 0 ? -24 : 24 }, {
              opacity: 1,
              x: 0,
              duration: 0.7,
              scrollTrigger: {
                trigger: card,
                start: 'top 86%',
                markers: false
              }
            });
          });

          ScrollTrigger.refresh(true);
        });
      }, 200);
    }, rootRef);
    return () => {
      clearTimeout(timeoutId);
      ctx.revert();
    };
  }, []);

  return (
    <div ref={rootRef} className="bg-white min-h-screen text-black font-sans" style={{ overflowX: 'clip' }}>

      {/* Fixed back button */}
      <button
        onClick={() => { (window as any).__isInstantNav = true; window.history.pushState({}, '', '/#work'); }}
        className="fixed top-3 left-12 z-50 flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-black/35 hover:text-black transition-colors group"
      >
        <span className="transition-transform group-hover:-translate-x-1">&larr;</span> Back
      </button>

      {/* =============================================
          HERO — p-10 outer, full inner container
      ============================================= */}
      <section className="p-10 min-h-screen">
        {/* Inner container: full width/height, subtle grey tint, rounded */}
        <div className="w-full min-h-[calc(100vh-5rem)] rounded-2xl bg-[#f4f4f4] flex flex-col items-center overflow-hidden relative">

          {/* Dot grid texture */}
          <div className="pointer-events-none absolute inset-0 opacity-[0.035]"
            style={{ backgroundImage: 'radial-gradient(circle, #000 1px, transparent 1px)', backgroundSize: '24px 24px' }} />

          {/* ARZEN — metallic gradient text */}
          <div className="relative z-10 flex justify-center mb-6 overflow-hidden px-4 mt-40">
            <h1
              className="az-h-line select-none font-black leading-none tracking-[-0.03em] text-[clamp(5rem,18vw,13rem)] uppercase"
              style={{
                background: `linear-gradient(180deg, ${ACCENT_COLOR} 0%, #333 100%)`,
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
              }}
            >
              ARZEN
            </h1>
          </div>

          {/* Tagline */}
          <p className="az-h-sub relative z-10 text-center text-[clamp(1rem,1.8vw,1.2rem)] text-black/45 font-light leading-relaxed max-w-lg mx-auto mb-3 px-6">
            30&thinsp;000 screens. 10+ cinema chains. One dashboard.
          </p>

          {/* Sub */}
          <p className="az-h-sub relative z-10 text-center text-sm text-black/35 max-w-md mx-auto leading-relaxed mb-10 px-6">
            The fastest way to deploy and manage every digital screen in your cinema &mdash;
            from a single dashboard, across every platform, in real time.
          </p>

          {/* Dashboard screenshot — flush bottom of inner container */}
          <div className="relative z-10 w-full px-8 md:px-16">
            {/* Browser chrome */}
            <div className="rounded-t-xl overflow-hidden border border-black/10 shadow-2xl" style={{ boxShadow: '0 -8px 40px rgba(0,0,0,0.10)' }}>
              <img
                ref={dashImgRef}
                src="/arzen.png"
                alt="Arzen Dashboard"
                className="w-full h-auto object-cover block"
              />
            </div>
          </div>

        </div>

        {/* Caption below inner container */}
        <p className="az-h-sub mt-5 text-xs text-black/30 tracking-widest uppercase text-center">
          Now Playing view &mdash; Cin&eacute;polis Seawoods &nbsp;&middot;&nbsp; 12 devices live &nbsp;&middot;&nbsp; Last sync 2s ago
        </p>
      </section>

      {/* =============================================
          STATS
      ============================================= */}
      <section>
        <div className="max-w-7xl mx-auto grid grid-cols-2 md:grid-cols-4 divide-x divide-y md:divide-y-0 divide-black/8">
          {stats.map((s, i) => (
            <StatCard key={s.label} value={s.value} label={s.label} delay={i * 0.07} />
          ))}
        </div>
      </section>

      {/* =============================================
          SCROLL JOURNEY
      ============================================= */}
      <ScrollJourney />

            {/* =============================================
          3D INTERACTIVE
      ============================================= */}
      <section>
        <div className="px-6 md:px-8 pt-28 pb-10 max-w-7xl mx-auto">
          <p className="az-reveal text-xs uppercase tracking-[0.3em] text-black/35 mb-3">Interactive 3D</p>
          <h2 className="az-reveal text-4xl md:text-5xl font-black tracking-tight uppercase mb-5 leading-tight">
            The Linux device<br />meets the screen
          </h2>
          <p className="az-reveal text-black/45 max-w-2xl leading-relaxed">
            The 3D model on the left represents the Arzen Linux hardware device &mdash; compact,
            purpose-built, plugs into any TV via HDMI. On the right is the screen it drives.
            Scroll inside the interactive view to explore the signal chain.
          </p>
        </div>
        <ProjectShowcase />
      </section>

      {/* =============================================
          WHAT IS IT
      ============================================= */}
      <section className="py-28 px-6 md:px-20 border-b border-black/8">
        <div className="max-w-7xl mx-auto grid md:grid-cols-2 gap-20 items-start">
          <div>
            <p className="az-reveal text-xs uppercase tracking-[0.3em] text-black/35 mb-5">What is Arzen</p>
            <h2 className="az-reveal text-4xl md:text-5xl font-black tracking-tight leading-tight uppercase">
              The operating system<br />for cinema screens
            </h2>
          </div>
          <div className="space-y-5 leading-relaxed">
            <p className="az-reveal text-lg text-black/55">
              Arzen is a full-stack digital signage platform built exclusively for the cinema industry.
              A single dashboard to manage every screen in every multiplex &mdash; from the box-office counter
              to the audi display outside Screen 9.
            </p>
            <p className="az-reveal text-black/40">
              Connect any device and within minutes it&apos;s registered, assigned a location,
              loaded with a catalogue and playing the right content completely hands-off.
              Any change you push from the dashboard appears on-screen in under a second.
            </p>
          </div>
        </div>
      </section>

      {/* =============================================
          DASHBOARD DEEP-DIVE
      ============================================= */}
      <section id="az-dashboard" className="py-24 px-6 md:px-20 bg-[#f7f7f7] border-b border-black/8 overflow-hidden">
        <div className="max-w-7xl mx-auto">
          <p className="az-reveal text-xs uppercase tracking-[0.3em] text-black/35 mb-3">The Command Centre</p>
          <h2 className="az-reveal text-4xl md:text-5xl font-black tracking-tight uppercase mb-5 leading-tight">
            Everything,<br />one dashboard
          </h2>
          <p className="az-reveal text-black/45 max-w-2xl mb-14 leading-relaxed">
            Mission control for every deployed screen. See live playback, manage catalogues, push syncs and
            monitor device health &mdash; all without leaving the browser.
          </p>

          <div className="grid grid-cols-2 md:grid-cols-4 divide-x divide-y md:divide-y-0 divide-black/8 border border-black/8 mb-10">
            {[
              { label: 'Now Playing', desc: 'Live playback status on every device' },
              { label: 'One-click Sync', desc: 'Push catalogue updates to any screen instantly' },
              { label: 'Location Mapping', desc: 'Box Office, Audi, Lobby — all tracked' },
              { label: 'Catalogue Control', desc: 'Assign, reorder, prioritise on the fly' },
            ].map(f => (
              <div key={f.label} className="az-reveal px-6 py-6 bg-white">
                <p className="text-xs font-black uppercase tracking-widest mb-1 text-black">{f.label}</p>
                <p className="text-xs text-black/40 leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =============================================
          THE COMPLETE FLOW
      ============================================= */}
      <section id="az-flow" className="py-28 px-6 md:px-20 border-b border-black/8">
        <div className="max-w-7xl mx-auto">
          <p className="az-reveal text-xs uppercase tracking-[0.3em] text-black/35 mb-3">The Complete Flow</p>
          <h2 className="az-reveal text-4xl md:text-5xl font-black tracking-tight uppercase mb-5 leading-tight">
            From device<br />to live screen
          </h2>
          <p className="az-reveal text-black/45 max-w-xl mb-20 leading-relaxed">
            Regardless of platform &mdash; Linux box, Windows PC, Android stick or Smart TV &mdash;
            the journey from hardware to a live display follows the same four steps.
          </p>

          <div className="grid md:grid-cols-2 gap-px bg-black/8 mb-10">
            {flowSteps.map((s) => (
              <div key={s.num} className="az-flow-card opacity-0 bg-white p-10 flex gap-7">
                <span className="text-5xl font-black text-black/[0.06] leading-none shrink-0 select-none tabular-nums">{s.num}</span>
                <div>
                  <h3 className="text-xl font-black uppercase tracking-tight mb-3 text-black">{s.title}</h3>
                  <p className="text-black/45 text-sm leading-relaxed">{s.desc}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center border border-black/8 overflow-hidden">
            {['Install Runtime', 'Auto-Register', 'Assign Location', 'Assign Catalogue', 'Live Display'].map((step, i, arr) => (
              <React.Fragment key={step}>
                <div className="az-reveal flex-1 min-w-[100px] px-4 py-5 text-center bg-white">
                  <p className="text-[11px] font-black uppercase tracking-widest text-black/45">{step}</p>
                </div>
                {i < arr.length - 1 && <div className="bg-white text-black/20 text-base px-1 py-5 shrink-0">&rarr;</div>}
              </React.Fragment>
            ))}
          </div>
        </div>
      </section>

      {/* =============================================
          DEVICE PLATFORMS
      ============================================= */}
      <section className="py-28 px-6 md:px-20 bg-[#f7f7f7] border-b border-black/8">
        <div className="max-w-7xl mx-auto">
          <p className="az-reveal text-xs uppercase tracking-[0.3em] text-black/35 mb-3">Multi-Platform</p>
          <h2 className="az-reveal text-4xl md:text-5xl font-black tracking-tight uppercase mb-5 leading-tight">
            Any screen,<br />any hardware
          </h2>
          <p className="az-reveal text-black/45 max-w-xl mb-20 leading-relaxed">
            One backend. Four device runtimes. The same dashboard and the same commands regardless of hardware.
          </p>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-px bg-black/8">
            {platforms.map((p) => (
              <div key={p.name} className="az-reveal bg-white p-8 flex flex-col gap-5">
                <div className="flex gap-2">
                  <div className="flex items-center justify-center border border-black/15 rounded px-2.5 py-2 w-fit bg-[#fcfcfc]">
                    <img src={`https://cdn.simpleicons.org/${p.icon}`} alt={p.icon} className="w-5 h-5 object-contain" />
                  </div>
                  {p.icon2 && (
                    <div className="flex items-center justify-center border border-black/15 rounded px-2.5 py-2 w-fit bg-[#fcfcfc]">
                      <img src={`https://cdn.simpleicons.org/${p.icon2}`} alt={p.icon2} className="w-5 h-5 object-contain" />
                    </div>
                  )}
                </div>
                <div>
                  <h3 className="font-black text-base uppercase tracking-tight text-black">{p.name}</h3>
                  <p className="text-xs uppercase tracking-widest text-black/35 mt-1">{p.sub}</p>
                </div>
                <p className="text-black/45 text-sm leading-relaxed">{p.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =============================================
          ARCHITECTURE
      ============================================= */}
      <section className="py-28 px-6 md:px-20 border-b border-black/8">
        <div className="max-w-7xl mx-auto">
          <p className="az-reveal text-xs uppercase tracking-[0.3em] text-black/35 mb-3">Under the Hood</p>
          <h2 className="az-reveal text-4xl md:text-5xl font-black tracking-tight uppercase mb-20 leading-tight">
            Architecture
          </h2>
          <div className="divide-y divide-black/8 border border-black/8">
            {[
              {
                layer: '01', title: 'Content Upload',
                chain: ['Browser', 'Backend', 'S3 Presigned URL', 'FFMPEG Layer', 'Device'],
                body: 'Operators upload media via the dashboard. The backend issues an S3 presigned URL — files land in the bucket without touching the server. The FFMPEG microservice transcodes each asset to the exact resolution of the target screen.',
              },
              {
                layer: '02', title: 'Command & Control',
                chain: ['Dashboard', 'API -> Redis', 'Device Polls (1s)', 'Executes', 'Clears Key'],
                body: 'Every command — sync, restart, volume, catalogue swap — is written to Redis under',
                code: 'command:ops::<deviceId>',
                bodyAfter: '. Each device polls every second, executes the handler, and clears the key. Near-real-time control across 30 000+ devices.',
              },
              {
                layer: '03', title: 'Schedule Intelligence',
                chain: ['Cinema DB', 'Stored Procedure', 'Cinepolis API', 'Data-Internal-Fetch', 'Template'],
                body: 'Audi screens show live schedules. A microservice reads per-cinema config, runs a stored procedure with the screen ID, then merges that raw schedule with movie poster images from the Cinepolis API — returning one enriched payload to the display template.',
              },
            ].map((l) => (
              <div key={l.layer} className="grid md:grid-cols-3">
                <div className="az-reveal p-10 bg-[#f7f7f7]">
                  <p className="text-xs uppercase tracking-widest text-black/30 mb-3">Layer {l.layer}</p>
                  <h3 className="text-2xl font-black uppercase tracking-tight text-black">{l.title}</h3>
                </div>
                <div className="az-reveal md:col-span-2 p-10">
                  <div className="flex flex-wrap gap-1.5 items-center text-[11px] uppercase tracking-widest text-black/30 mb-5">
                    {l.chain.map((n, i, a) => (
                      <React.Fragment key={n}>
                        <span>{n}</span>
                        {i < a.length - 1 && <span className="text-black/15">&rarr;</span>}
                      </React.Fragment>
                    ))}
                  </div>
                  <p className="text-black/50 text-sm leading-relaxed">
                    {l.body}
                    {l.code && (
                      <code className="bg-black/6 border border-black/10 px-1.5 py-0.5 rounded font-mono text-xs text-black/70 mx-1">{l.code}</code>
                    )}
                    {l.bodyAfter}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =============================================
          KEY CONCEPTS
      ============================================= */}
      <section className="py-28 px-6 md:px-20 bg-[#f7f7f7] border-b border-black/8">
        <div className="max-w-7xl mx-auto">
          <p className="az-reveal text-xs uppercase tracking-[0.3em] text-black/35 mb-3">Core Model</p>
          <h2 className="az-reveal text-4xl md:text-5xl font-black tracking-tight uppercase mb-20 leading-tight">
            Key concepts
          </h2>
          <div className="grid md:grid-cols-3 gap-px bg-black/8">
            {[
              { term: 'Cinema', def: 'The client entity — a franchise like PJP Jamshedpur or a branch like Cinepolis Pune. Owns locations and all their devices.' },
              { term: 'Location', def: 'A physical mounting point — Box Office, Audi 3, Lobby Pillar. The unit to which catalogues are directly assigned.' },
              { term: 'Device', def: 'The screen running any Arzen runtime. Identified by a unique Device ID, registered once, managed forever.' },
              { term: 'Content', def: 'Individual media assets — video, image, HTML template. Uploaded once, reusable across any number of catalogues.' },
              { term: 'Catalogue', def: 'An ordered playlist assigned to one or many locations. Cinema-scoped or fully global. Multiple catalogues can run on one location.' },
              { term: 'Priority Mode', def: 'Flag a catalogue as priority and all other scheduled content is suppressed — designed for emergency messaging.' },
            ].map(({ term, def }) => (
              <div key={term} className="az-reveal bg-white p-10">
                <h3 className="text-xl font-black uppercase tracking-tight mb-4 text-black">{term}</h3>
                <p className="text-black/45 text-sm leading-relaxed">{def}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =============================================
          FOOTER
      ============================================= */}
      <section className="py-28 px-6 md:px-20 border-t border-black/8">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-start md:items-end justify-between gap-10">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-black/30 mb-4">Built &amp; Shipped</p>
            <h2
              className="text-7xl md:text-9xl font-black tracking-tight uppercase leading-none select-none"
              style={{
                background: `linear-gradient(180deg, ${ACCENT_COLOR} 0%, #333 100%)`,
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
              }}
            >
              Arzen
            </h2>
          </div>
          <button
            onClick={() => { (window as any).__isInstantNav = true; window.history.pushState({}, '', '/#work'); }}
            className="group flex items-center gap-3 text-sm uppercase tracking-[0.2em] border border-black/20 px-8 py-4 text-black/50 hover:bg-black hover:text-white transition-all duration-300"
          >
            Back to Portfolio
            <span className="transition-transform group-hover:translate-x-1">&rarr;</span>
          </button>
        </div>
      </section>

    </div>
  );
};