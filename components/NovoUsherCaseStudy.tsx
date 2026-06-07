import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Bell, Tablet, ClipboardList, Utensils, MapPin, Zap, CheckCircle2, ArrowRight } from 'lucide-react';
import { NovoTablet3D } from './NovoTablet3D.tsx';
import { useLenis } from '../App';

gsap.registerPlugin(ScrollTrigger);

const ACCENT_COLOR = '#d4af37'; // Gold for Novo Luxury

const stats = [
  { value: '10M+', label: 'App Downloads' },
  { value: '4.8', label: 'App Store Rating' },
  { value: '15+', label: 'Cinemas Active' },
  { value: '50K+', label: 'Daily Orders' },
];

const platforms = [
  {
    icon: <Bell className="w-5 h-5" />,
    name: 'Real-Time Alerts',
    sub: 'Instant Notifications',
    desc: 'Staff receive instant push notifications when new orders are placed from any seat, with complete order details and seat location.'
  },
  {
    icon: <Tablet className="w-5 h-5" />,
    name: 'Kitchen Tablets',
    sub: 'Handheld Display',
    desc: 'Dedicated tablets for kitchen staff and floor managers showing live order feeds, priority levels, and exact seat numbers for seamless delivery.'
  },
  {
    icon: <ClipboardList className="w-5 h-5" />,
    name: 'Order Dashboard',
    sub: 'Real-time Sync',
    desc: 'Comprehensive order management interface displaying pending, in-progress, and completed orders with detailed item lists and special instructions.'
  },
  {
    icon: <MapPin className="w-5 h-5" />,
    name: 'Seat Navigation',
    sub: 'Wayfinding System',
    desc: 'Built-in cinema map with seat locations, aisle guidance, and delivery route optimization for staff to complete orders faster.'
  },
];

const journeySteps = [
  {
    img: '/images/usher/u-i1.png',
    step: '01',
    title: 'Usher Login',
    desc: 'Staff log into the Novo Usher app on their tablets at the start of their shift. The dashboard displays real-time order status and notifications as they come in for that specific usher.',
  },
  {
    img: '/images/usher/u-i2.png',
    step: '02',
    title: 'Usher Login',
    desc: 'Staff log into the Novo Usher app on their tablets at the start of their shift. The dashboard displays real-time order status and notifications as they come in for that specific usher.',
  },
  {
    img: '/images/usher/u-i5.png',
    step: '03',
    title: 'Tablet Notification',
    desc: 'Dedicated kitchen tablets display the new order with high-priority indicators. Assignment happens automatically or manually based on capacity.',
  },
  {
    img: '/images/usher/u-i3.png',
    step: '04',
    title: 'Order Payment Status',
    desc: 'The system updates the order status in real-time, indicating whether the payment has been processed successfully does the usher needs to collect payment from the guest.',
  },
  {
    img: '/images/usher/u-i4.png',
    step: '05',
    title: 'Order Completion & Seat Navigation',
    desc: 'Staff complete the order and navigate to the guest\'s seat using the built-in cinema map and wayfinding system app shows all the completed and uncompleted orders.',
  },
  {
    img: '/images/usher/u-i6.png',
    step: '06',
    title: 'Service Calls',
    desc: 'Guests initiate service calls directly through the Novo app, which are then routed to the appropriate staff member with the request message so the usher can respond promptly and provide that assistance.',
  },
  {
    img: '/images/usher/u-i7.png',
    step: '07',
    title: 'Completion & Feedback',
    desc: 'Guest can rate the service and provide feedback directly through the Novo app for continuous improvement.',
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
        <p className="text-xs uppercase tracking-[0.3em] text-black/35 mb-2">The Experience</p>
        <h2 className="text-3xl md:text-4xl font-black tracking-tight uppercase leading-tight text-black">
          SevenStar Order Flow
        </h2>
        <p className="text-black/45 text-sm mt-3 leading-relaxed mx-auto max-w-sm">
          The Experience2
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


export const NovoUsherCaseStudy: React.FC = () => {
  const rootRef = useRef<HTMLDivElement>(null);
  const [scrollProgress, setScrollProgress] = useState(0);
  const lenis = useLenis();

  useLayoutEffect(() => {
    let timeoutId: ReturnType<typeof setTimeout>;
    const ctx = gsap.context(() => {
      // Small delay to ensure DOM is ready and previous ScrollTriggers are killed
      timeoutId = setTimeout(() => {
        ctx.add(() => {
          gsap.from('.usher-h-line', { y: 80, opacity: 0, duration: 1.2, stagger: 0.08, ease: 'expo.out' });
          gsap.from('.usher-h-sub', { y: 20, opacity: 0, duration: 1.0, delay: 0.5, ease: 'power3.out' });

          gsap.utils.toArray<HTMLElement>('.usher-reveal').forEach((el) => {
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

          ScrollTrigger.create({
            trigger: '#interactive-3d-section',
            start: 'top top',
            end: 'bottom bottom',
            scrub: 1,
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
      {/* Fixed back button */}
      <button
        onClick={() => { (window as any).__isInstantNav = true; window.history.pushState({}, '', '/#work'); }}
        className="fixed top-3 left-12 z-50 flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-black/35 hover:text-black transition-colors group"
      >
        <span className="transition-transform group-hover:-translate-x-1">&larr;</span> Back
      </button>

      {/* Hero Section */}
      <section className="p-10 min-h-screen">
        <div className="w-full min-h-[calc(100vh-5rem)] rounded-2xl bg-[#f4f4f4] flex flex-col items-center overflow-hidden relative">
          <div className="pointer-events-none absolute inset-0 opacity-[0.035]" style={{ backgroundImage: 'radial-gradient(circle, #000 1px, transparent 1px)', backgroundSize: '24px 24px' }} />

          <div className="relative z-10 flex text-center justify-center mb-6 overflow-hidden px-4 mt-40">
            <h1 className="usher-h-line select-none font-black leading-none tracking-[-0.03em] text-[clamp(4rem,15vw,10rem)] uppercase" style={{ background: `linear-gradient(180deg, ${ACCENT_COLOR} 0%, #333 100%)`, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
              NOVO USHER
            </h1>
          </div>

          <p className="usher-h-sub relative z-10 text-center text-[clamp(1rem,1.8vw,1.2rem)] text-black/45 font-light leading-relaxed max-w-lg mx-auto mb-3 px-6">
            Real-Time Order Management for Cinema Staff
          </p>

          <p className="usher-h-sub relative z-10 text-center text-sm text-black/35 max-w-md mx-auto leading-relaxed mb-10 px-6">
            Empower your kitchen and floor staff with instant order alerts, real-time status tracking, and smart seat navigation through dedicated tablet management interface.
          </p>

          <div className="relative z-10 w-full px-8 md:px-16">
            <div className="rounded-3xl overflow-hidden border border-black/10 shadow-2xl bg-white">
              <img src="/images/usher/u-i1.png" alt="Novo Usher Interface" className="w-full h-auto object-cover block opacity-90 scale-[110%]" />
            </div>
          </div>
        </div>
        <p className="usher-h-sub mt-5 text-xs text-black/30 tracking-widest uppercase text-center">
          Real-Time Alerts &nbsp;&middot;&nbsp; Kitchen Tablets &nbsp;&middot;&nbsp; Seat Navigation
        </p>
      </section>

      {/* Stats Section */}
      <section className="border-t border-b border-black/8">
        <div className="max-w-7xl mx-auto grid grid-cols-2 md:grid-cols-4 divide-x divide-y md:divide-y-0 divide-black/8">
          {stats.map((s, i) => (
            <StatCard key={s.label} value={s.value} label={s.label} delay={i * 0.07} />
          ))}
        </div>
      </section>

      {/* Journey Section */}
      <ScrollJourney />

      {/* Interactive 3D Section */}
      <section id="interactive-3d-section" className="h-[400vh] relative border-b border-black/8">
        <div className="sticky top-0 h-screen w-full overflow-hidden">
          <NovoTablet3D scrollProgress={scrollProgress} />

          {/* 3D Section Overlay Text */}
          <div className="absolute top-20 left-10 z-10 max-w-sm">
            <p className="text-xs uppercase tracking-[0.3em] text-white/40 mb-3">Interactive Model</p>
            <h2 className="text-3xl font-black text-white uppercase tracking-tight leading-tight">
              The Usher<br />Tablet Experience
            </h2>
            <p className="text-white/50 text-sm mt-5 leading-relaxed">
              Scroll to explore the kitchen tablet interface: from receiving order alerts to completing deliveries with seat-based guidance.
            </p>
          </div>
        </div>
      </section>

      {/* Core Features Section */}
      <section className="py-28 px-6 md:px-20 border-b border-black/8">
        <div className="max-w-7xl mx-auto grid md:grid-cols-2 gap-20 items-start">
          <div>
            <p className="usher-reveal text-xs uppercase tracking-[0.3em] text-black/35 mb-5">The Innovation</p>
            <h2 className="usher-reveal text-4xl md:text-5xl font-black tracking-tight leading-tight uppercase">
              Order Management<br />& Wayfinding
            </h2>
          </div>
          <div className="space-y-5 leading-relaxed">
            <p className="usher-reveal text-lg text-black/55">
              Novo Usher transforms how cinema staff manages orders and deliveries. Real-time notifications keep the team synchronized,
              ensuring guests receive their orders promptly and seamlessly.
            </p>
            <p className="usher-reveal text-black/40">
              The kitchen tablet interface provides complete order visibility with priority management, item tracking, and smart seat navigation.
              This eliminates confusion, reduces delivery times, and enhances the overall guest experience.
            </p>
          </div>
        </div>
      </section>

      {/* Multi-Channel Platforms */}
      <section className="py-28 px-6 md:px-20 bg-[#f7f7f7] border-b border-black/8">
        <div className="max-w-7xl mx-auto">
          <p className="usher-reveal text-xs uppercase tracking-[0.3em] text-black/35 mb-3">The Ecosystem</p>
          <h2 className="usher-reveal text-4xl md:text-5xl font-black tracking-tight uppercase mb-5 leading-tight">
            Integrated Staff<br />Operations
          </h2>
          <p className="usher-reveal text-black/45 max-w-xl mb-20 leading-relaxed">
            A comprehensive solution that connects customer orders with kitchen operations and floor staff.
          </p>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-px bg-black/8">
            {platforms.map((p, i) => (
              <div key={p.name} className="usher-reveal bg-white p-8 flex flex-col gap-5">
                <div className="text-black border border-black/15 rounded p-2 w-fit">{p.icon}</div>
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

      {/* Real-Time Sync Deep Dive */}
      <section className="py-28 px-6 md:px-20 border-b border-black/8">
        <div className="max-w-7xl mx-auto">
          <p className="usher-reveal text-xs uppercase tracking-[0.3em] text-black/35 mb-3">Technology</p>
          <h2 className="usher-reveal text-4xl md:text-5xl font-black tracking-tight uppercase mb-20 leading-tight">
            Real-Time Operations
          </h2>
          <div className="grid md:grid-cols-3 gap-10">
            {[
              {
                title: 'Instant Alerts',
                icon: <Zap className="w-6 h-6" />,
                desc: 'Push notifications reach kitchen staff and floor managers the moment a guest places an order, with complete order details and seat location.'
              },
              {
                title: 'Smart Assignment',
                icon: <ClipboardList className="w-6 h-6" />,
                desc: 'Automatic or manual assignment of orders to kitchen stations based on workload, ensuring balanced order processing and faster delivery times.'
              },
              {
                title: 'Seat-Based Navigation',
                icon: <MapPin className="w-6 h-6" />,
                desc: 'Interactive cinema maps with precise seat locations, aisle guidance, and optimized delivery routes prevent errors and minimize disturbance to guests.'
              },
            ].map((item) => (
              <div key={item.title} className="usher-reveal space-y-4">
                <div className="text-black">{item.icon}</div>
                <h3 className="text-xl font-black uppercase tracking-tight text-black">{item.title}</h3>
                <p className="text-black/45 text-sm leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer / CTA */}
      <section className="py-28 px-6 md:px-20 border-t border-black/8">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-start md:items-end justify-between gap-10">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-black/30 mb-4">Case Study</p>
            <h2 className="text-7xl md:text-9xl font-black tracking-tight uppercase leading-none select-none" style={{ background: `linear-gradient(180deg, ${ACCENT_COLOR} 0%, #333 100%)`, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
              USHER APP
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
            <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
          </button>
        </div>
      </section>
    </div>
  );
}
