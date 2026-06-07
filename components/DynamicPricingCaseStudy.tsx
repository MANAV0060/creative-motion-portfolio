import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Cinema3D } from './Cinema3D';
import { useLenis } from '../App';
import { Projects } from './Projects';

gsap.registerPlugin(ScrollTrigger);

const ACCENT_COLOR = '#06b6d4'

const stats = [
  { value: '15.4%', label: 'Revenue Lift' },
  { value: '85%', label: 'Avg Occupancy' },
  { value: '120+', label: 'Cinemas Managed' },
  { value: '2.4M', label: 'Tickets Priced' },
];

const platforms = [
  { icon: 'Web', name: 'Online Booking', sub: 'Ticketing API', desc: 'Real-time price updates for web and mobile booking platforms. Ensures consistency across all sales channels.' },
  { icon: 'Counter', name: 'Box Office', sub: 'POS Integration', desc: 'Direct integration with physical point-of-sale systems. Counter staff always see the most current demand-based price.' },
  { icon: 'App', name: 'Mobile App', sub: 'Native SDK', desc: 'Optimized pricing delivery for native iOS and Android apps. Supports push notifications for price drops or high-demand alerts.' },
  { icon: 'Kiosk', name: 'Self-Service', sub: 'Embedded Web', desc: 'Lightweight integration for cinema kiosks. Minimal latency ensures no lag during the ticket selection process.' },
];

const flowSteps = [
  { num: '01', title: 'Connect Ticketing System', desc: 'Sync your existing POS or online ticketing system with our pricing engine via a secure API. Historical data is ingested to build a baseline.' },
  { num: '02', title: 'Define Pricing Rules', desc: 'Set your base prices, maximum increments, and occupancy thresholds. Rules can be specific to blockbuster titles or holiday periods.' },
  { num: '03', title: 'Algorithm Activation', desc: 'The engine starts monitoring occupancy in real-time. As seats are booked, the algorithm calculates the optimal price for the next transaction.' },
  { num: '04', title: 'Real-time Revenue Lift', desc: 'Prices update instantly across all platforms. Detailed impact reports show exactly how much extra revenue is being captured per show.' },
];

const journeySteps = [
  {
    img: 'images/dp/dp1.png',
    step: '01',
    title: 'Data Ingestion',
    desc: 'The system syncs with the cinema ticketing database, pulling live occupancy data and historical sales patterns to establish a demand baseline.',
  },
  {
    img: 'images/dp/dp2.png',
    step: '02',
    title: 'Demand Analysis',
    desc: 'Real-time tracking of booking velocity. The engine identifies if a show is filling up faster than expected for its time slot and genre.',
  },
  {
    img: 'images/dp/dp3.png',
    step: '03',
    title: 'Price Calculation',
    desc: 'The core algorithm executes, factoring in occupancy thresholds. If 30% is reached, the first price tier is activated automatically.',
  },
  {
    img: 'images/dp/dp6.png',
    step: '04',
    title: 'Real-time Update',
    desc: 'The new price is pushed to all booking platforms — web, app, and box office — within milliseconds, ensuring no revenue leakage.',
  },
  {
    img: 'images/dp/dp5.png',
    step: '05',
    title: 'Impact Monitoring',
    desc: 'Every transaction is logged and compared against the fixed-price baseline. The dashboard shows the cumulative revenue lift in real-time.',
  },
  {
    img: 'images/dp/dp4.png',
    step: '06',
    title: 'Detailed Reporting',
    desc: 'Deep dives into cinema-specific and movie-specific performance. Identify which titles respond best to dynamic pricing strategies.',
  },
  {
    img: '/images/dp/dp7.png',
    step: '07',
    title: 'Real Time Logging & Auditing',
    desc: 'All actions and transactions are logged in real-time, providing a comprehensive audit trail for compliance and performance analysis.',
  },
];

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
    <section ref={outerRef} className="bg-white border-b border-black/8 relative py-32 overflow-hidden">
      <div className="relative z-20 mx-auto px-6 md:px-20 mb-10 text-center max-w-2xl">
        <p className="text-xs uppercase tracking-[0.3em] text-black/35 mb-2">The Journey</p>
        <h2 className="text-3xl md:text-4xl font-black tracking-tight uppercase leading-tight text-black">
          The Intelligence behind the ticket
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


export const DynamicPricingCaseStudy: React.FC = () => {
  const rootRef = useRef<HTMLDivElement>(null);
  const [scrollProgress, setScrollProgress] = useState(0);
  const lenis = useLenis();

  useLayoutEffect(() => {
    let timeoutId: ReturnType<typeof setTimeout>;
    const ctx = gsap.context(() => {
      // Small delay to ensure DOM is ready and previous ScrollTriggers are killed
      timeoutId = setTimeout(() => {
        ctx.add(() => {
          gsap.from('.dp-h-line', { y: 60, opacity: 0, duration: 1.0, stagger: 0.05, ease: 'expo.out' });
          gsap.from('.dp-h-sub', { y: 15, opacity: 0, duration: 0.8, delay: 0.2, ease: 'power3.out' });

          gsap.utils.toArray<HTMLElement>('.dp-reveal').forEach((el) => {
            gsap.fromTo(el, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.5, scrollTrigger: { trigger: el, start: 'top 98%', once: true } });
          });
          gsap.utils.toArray<HTMLElement>('.dp-flow-card').forEach((card, i) => {
            gsap.fromTo(card, { opacity: 0, x: i % 2 === 0 ? -15 : 15 }, { opacity: 1, x: 0, duration: 0.5, scrollTrigger: { trigger: card, start: 'top 98%', once: true } });
          });

          ScrollTrigger.create({
            trigger: '#interactive-3d-section',
            start: 'top top',
            end: 'bottom bottom',
            scrub: 0.5,
            onUpdate: (self) => {
              setScrollProgress(self.progress);
            }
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
      <button onClick={() => { (window as any).__isInstantNav = true; window.history.pushState({}, '', '/#work'); }} className="fixed top-3 left-12 z-50 flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-black/35 hover:text-black transition-colors group">
        <span className="transition-transform group-hover:-translate-x-1">&larr;</span> Back
      </button>

      <section className="p-10 min-h-screen">
        <div className="w-full min-h-[calc(100vh-5rem)] rounded-2xl bg-[#f4f4f4] flex flex-col items-center overflow-hidden relative">
          <div className="pointer-events-none absolute inset-0 opacity-[0.035]" style={{ backgroundImage: 'radial-gradient(circle, #000 1px, transparent 1px)', backgroundSize: '24px 24px' }} />
          <div className="relative z-10 flex text-center justify-center mb-6 overflow-hidden px-4 mt-40">
            <h1 className="dp-h-line select-none font-black leading-none tracking-[-0.03em] text-[clamp(4rem,15vw,10rem)] uppercase" style={{ background: `linear-gradient(180deg, ${ACCENT_COLOR} 0%, #333 100%)`, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
              DYNAMIC <br />PRICING
            </h1>
          </div>
          <p className="dp-h-sub relative z-10 text-center text-[clamp(1rem,1.8vw,1.2rem)] text-black/45 font-light leading-relaxed max-w-lg mx-auto mb-3 px-6">
            Real-time revenue optimization for modern cinema.
          </p>
          <p className="dp-h-sub relative z-10 text-center text-sm text-black/35 max-w-md mx-auto leading-relaxed mb-10 px-6">
            An intelligent pricing engine that adjusts movie ticket prices in real-time based on occupancy, demand trends, and historical data.
          </p>
          <div className="relative z-10 w-full px-8 md:px-16">
            <div className="rounded-t-xl overflow-hidden border border-black/10 shadow-2xl bg-white">
              <img 
                src="/images/dp/dp2.png" 
                alt="Pricing Dashboard" 
                className="w-full h-auto object-cover block opacity-80" 
                loading="eager" 
                decoding="sync"
              />
            </div>
          </div>
        </div>
        <p className="dp-h-sub mt-5 text-xs text-black/30 tracking-widest uppercase text-center">
          Yield Analysis View &mdash; Global Multiplex Chain &nbsp;&middot;&nbsp; 120+ cinemas live &nbsp;&middot;&nbsp; Last update 1s ago
        </p>
      </section>

      <section className="border-t border-b border-black/8">
        <div className="max-w-7xl mx-auto grid grid-cols-2 md:grid-cols-4 divide-x divide-y md:divide-y-0 divide-black/8">
          {stats.map((s, i) => (
            <StatCard key={s.label} value={s.value} label={s.label} delay={i * 0.07} />
          ))}
        </div>
      </section>

      <ScrollJourney />

      <section id="interactive-3d-section" className="h-[400vh] relative border-b border-black/8">
        <div className="sticky top-0 h-screen w-full overflow-hidden">
          <Cinema3D scrollProgress={scrollProgress} />
        </div>
      </section>

      <section className="py-28 px-6 md:px-20 border-b border-black/8">
        <div className="max-w-7xl mx-auto grid md:grid-cols-2 gap-20 items-start">
          <div>
            <p className="dp-reveal text-xs uppercase tracking-[0.3em] text-black/35 mb-5">What is it</p>
            <h2 className="dp-reveal text-4xl md:text-5xl font-black tracking-tight leading-tight uppercase">
              The intelligence<br />behind the ticket
            </h2>
          </div>
          <div className="space-y-5 leading-relaxed">
            <p className="dp-reveal text-lg text-black/55">
              Dynamic Pricing is a full-stack revenue optimization engine built for the cinema industry. 
              It eliminates the "one-price-fits-all" model, allowing multiplexes to capture maximum value during peak demand.
            </p>
            <p className="dp-reveal text-black/40">
              By monitoring occupancy in real-time, the system automatically triggers price increments as showtimes approach capacity, 
              ensuring that the final seats are sold at their true market value.
            </p>
          </div>
        </div>
      </section>

      <section className="py-24 px-6 md:px-20 bg-[#f7f7f7] border-b border-black/8 overflow-hidden">
        <div className="max-w-7xl mx-auto">
          <p className="dp-reveal text-xs uppercase tracking-[0.3em] text-black/35 mb-3">The Pricing Engine</p>
          <h2 className="dp-reveal text-4xl md:text-5xl font-black tracking-tight uppercase mb-5 leading-tight">
            Optimized,<br />one seat at a time
          </h2>
          <p className="dp-reveal text-black/45 max-w-2xl mb-14 leading-relaxed">
            Mission control for your revenue strategy. Monitor live occupancy, set pricing thresholds, and track the cumulative impact of dynamic adjustments across your entire chain.
          </p>
          <div className="grid grid-cols-2 md:grid-cols-4 divide-x divide-y md:divide-y-0 divide-black/8 border border-black/8 mb-10">
            {[
              { label: 'Live Occupancy', desc: 'Real-time tracking of every booking' },
              { label: 'Auto-Adjust', desc: 'Algorithm-driven price increments' },
              { label: 'Cinema Analytics', desc: 'Performance deep-dives per location' },
              { label: 'Impact Reports', desc: 'Isolate extra revenue generated' },
            ].map(f => (
              <div key={f.label} className="dp-reveal px-6 py-6 bg-white">
                <p className="text-xs font-black uppercase tracking-widest mb-1 text-black">{f.label}</p>
                <p className="text-xs text-black/40 leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-28 px-6 md:px-20 border-b border-black/8">
        <div className="max-w-7xl mx-auto">
          <p className="dp-reveal text-xs uppercase tracking-[0.3em] text-black/35 mb-3">The Complete Flow</p>
          <h2 className="dp-reveal text-4xl md:text-5xl font-black tracking-tight uppercase mb-5 leading-tight">
            From setup<br />to revenue lift
          </h2>
          <p className="dp-reveal text-black/45 max-w-xl mb-20 leading-relaxed">
            Integrating dynamic pricing into your multiplex chain is a streamlined process designed for zero downtime and immediate results.
          </p>
          <div className="grid md:grid-cols-2 gap-px bg-black/8 mb-10">
            {flowSteps.map((s) => (
              <div key={s.num} className="dp-flow-card opacity-0 bg-white p-10 flex gap-7">
                <span className="text-5xl font-black text-black/5 leading-none shrink-0 select-none tabular-nums">{s.num}</span>
                <div>
                  <h3 className="text-xl font-black uppercase tracking-tight mb-3 text-black">{s.title}</h3>
                  <p className="text-black/45 text-sm leading-relaxed">{s.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-28 px-6 md:px-20 bg-[#f7f7f7] border-b border-black/8">
        <div className="max-w-7xl mx-auto">
          <p className="dp-reveal text-xs uppercase tracking-[0.3em] text-black/35 mb-3">Multi-Channel</p>
          <h2 className="dp-reveal text-4xl md:text-5xl font-black tracking-tight uppercase mb-5 leading-tight">
            Consistent pricing,<br />everywhere
          </h2>
          <p className="dp-reveal text-black/45 max-w-xl mb-20 leading-relaxed">
            Our pricing engine pushes updates to all your sales channels simultaneously, ensuring a unified customer experience.
          </p>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-px bg-black/8">
            {platforms.map((p) => (
              <div key={p.name} className="dp-reveal bg-white p-8 flex flex-col gap-5">
                <div className="text-xs font-black uppercase tracking-widest text-black border border-black/15 rounded px-2 py-1 w-fit">{p.icon}</div>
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

      <section className="py-28 px-6 md:px-20 border-b border-black/8">
        <div className="max-w-7xl mx-auto">
          <p className="dp-reveal text-xs uppercase tracking-[0.3em] text-black/35 mb-3">Under the Hood</p>
          <h2 className="dp-reveal text-4xl md:text-5xl font-black tracking-tight uppercase mb-20 leading-tight">
            Architecture
          </h2>
          <div className="divide-y divide-black/8 border border-black/8">
            {[
              {
                layer: '01', title: 'Data Pipeline',
                chain: ['Ticketing DB', 'PostgreSQL', 'Pricing Engine'],
                body: 'Live booking data is streamed from the cinema ticketing database into our PostgreSQL instance and then processed by the Pricing Engine and shown in real-time.',
              },
              {
                layer: '02', title: 'Pricing Engine',
                chain: ['Node.js', 'Rule Engine', 'Threshold Logic', 'API Gateway'],
                body: 'The Node.js backend processes incoming booking events against pre-defined pricing rules. When a threshold is hit, the engine calculates the new price and broadcasts it via the API Gateway.',
              },
              {
                layer: '03', title: 'Reporting Layer',
                chain: ['Impact Calculator', 'Yield Analysis', 'Dashboard UI'],
                body: 'A dedicated service compares every dynamic transaction against the fixed-price baseline. These metrics are aggregated into the dashboard, providing irrefutable proof of revenue lift.',
              },
            ].map((l) => (
              <div key={l.layer} className="grid md:grid-cols-3">
                <div className="dp-reveal p-10 bg-[#f7f7f7]">
                  <p className="text-xs uppercase tracking-widest text-black/30 mb-3">Layer {l.layer}</p>
                  <h3 className="text-2xl font-black uppercase tracking-tight text-black">{l.title}</h3>
                </div>
                <div className="dp-reveal md:col-span-2 p-10">
                  <div className="flex flex-wrap gap-1.5 items-center text-[11px] uppercase tracking-widest text-black/30 mb-5">
                    {l.chain.map((n, i, a) => (
                      <React.Fragment key={n}>
                        <span>{n}</span>
                        {i < a.length - 1 && <span className="text-black/15">&rarr;</span>}
                      </React.Fragment>
                    ))}
                  </div>
                  <p className="text-black/50 text-sm leading-relaxed">{l.body}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-28 px-6 md:px-20 bg-[#f7f7f7] border-b border-black/8">
        <div className="max-w-7xl mx-auto">
          <p className="dp-reveal text-xs uppercase tracking-[0.3em] text-black/35 mb-3">Core Model</p>
          <h2 className="dp-reveal text-4xl md:text-5xl font-black tracking-tight uppercase mb-20 leading-tight">
            Key concepts
          </h2>
          <div className="grid md:grid-cols-3 gap-px bg-black/8">
            {[
              { term: 'Occupancy Threshold', def: 'The percentage of seats filled that triggers a price tier change (e.g., 30%, 60%, 90%).' },
              { term: 'Price Increment', def: 'The fixed or percentage-based amount added to the base price when a threshold is crossed.' },
              { term: 'Fixed Price Baseline', def: 'The original static price used as a control to measure the effectiveness of dynamic adjustments.' },
              { term: 'Yield Analysis', def: 'The study of total revenue relative to total capacity, used to evaluate pricing strategy success.' },
              { term: 'Blockbuster Multiplier', def: 'A weighting factor applied to high-anticipation titles to accelerate price tiers.' },
              { term: 'Time-of-Day Weighting', def: 'Adjusting the sensitivity of the algorithm based on peak vs. off-peak showtimes.' },
            ].map(({ term, def }) => (
              <div key={term} className="dp-reveal bg-white p-10">
                <h3 className="text-xl font-black uppercase tracking-tight mb-4 text-black">{term}</h3>
                <p className="text-black/45 text-sm leading-relaxed">{def}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-28 px-6 md:px-20 border-t border-black/8">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-start md:items-end justify-between gap-10">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-black/30 mb-4">Built &amp; Shipped</p>
            <h2 className="text-7xl md:text-9xl font-black tracking-tight uppercase leading-none select-none" style={{ background: `linear-gradient(180deg, ${ACCENT_COLOR} 0%, #333 100%)`, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
              DP Engine
            </h2>
          </div>
          <button onClick={() => {
            if (lenis) {
              lenis.scrollTo(0, { duration: 1 });
            } else {
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }
          }} className="group flex items-center gap-3 text-sm uppercase tracking-[0.2em] border border-black/20 px-8 py-4 text-black/50 hover:bg-black hover:text-white transition-all duration-300">
            Back to Top
            <span className="transition-transform group-hover:translate-x-1">&rarr;</span>
          </button>
        </div>
      </section>
    </div>
  );
};
