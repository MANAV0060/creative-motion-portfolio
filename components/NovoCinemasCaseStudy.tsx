import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MessageSquare, Smartphone, QrCode, Utensils, Mic, CheckCircle2, ArrowRight } from 'lucide-react';
import { NovoSeat3D } from './NovoSeat3D';
import { useLenis } from '../App';

gsap.registerPlugin(ScrollTrigger);

const ACCENT_COLOR = '#d4af37'; // Gold for Novo Luxury

const stats = [
  { value: '10M+', label: 'App Downloads' },
  { value: '4.8', label: 'App Store Rating' },
  { value: '15+', label: 'Cinemas Managed' },
  { value: '2M+', label: 'F&B Orders' },
];

const platforms = [
  { 
    icon: <Smartphone className="w-5 h-5" />, 
    name: 'Flutter Mobile App', 
    sub: 'iOS & Android', 
    desc: 'A unified experience built on Flutter, providing high-performance UI and seamless transitions for movie discovery and booking.' 
  },
  { 
    icon: <QrCode className="w-5 h-5" />, 
    name: 'SevenStar In-Seat', 
    sub: 'QR Integration', 
    desc: 'Scan-to-order system that links physical seat locations to the digital menu, enabling direct-to-seat delivery without leaving the movie.' 
  },
  { 
    icon: <MessageSquare className="w-5 h-5" />, 
    name: 'AI Chatbot', 
    sub: 'NLP Engine', 
    desc: 'Advanced conversational AI supporting text and voice commands. Handles everything from ticket booking to raising support tickets.' 
  },
  { 
    icon: <Utensils className="w-5 h-5" />, 
    name: 'Kitchen POS', 
    sub: 'Real-time Sync', 
    desc: 'Direct integration with kitchen display systems, ensuring orders are prioritized and delivered to the correct seat within minutes.' 
  },
];

const journeySteps = [
  {
    img: 'images/novo/j/i1.png',
    step: '01',
    title: 'QR Scan',
    desc: 'The user scans a unique QR code located on their luxury recliner armrest. This instantly identifies their exact location (Cinema, Audi, Row, Seat).',
  },
  {
    img: 'images/novo/j/i1.png',
    step: '02',
    title: 'App Deep-Link',
    desc: 'The Flutter app opens directly to the SevenStar menu. No searching required — the system knows exactly which show the user is watching.',
  },
  {
    img: 'images/novo/j/i2.png',
    step: '03',
    title: 'F&B Selection',
    desc: 'A premium digital menu featuring gourmet snacks, meals, and beverages. Users can customize their orders and add special instructions.',
  },
   {
    img: 'images/novo/j/i4.png',
    step: '04',
    title: 'Order Customization',
    desc: 'Users can modify their orders at any time before confirmation, ensuring a perfect fit for their preferences.',
  },
  {
    img: 'images/novo/j/i3.png',
    step: '05',
    title: 'Order Confirmation',
    desc: 'A sleek order summary screen confirms the details and estimated delivery time. Users can track their order status in real-time as it moves through the kitchen queue.',
  },
  {
    img: 'images/novo/j/i5.png',
    step: '06',
     title: 'Secure Checkout',
    desc: 'Integrated payment gateways allow for one-tap checkout via Apple Pay, Google Pay, or saved credit cards, minimizing distraction.',
  },
  {
    img: 'images/novo/j/i6.png',
    step: '07',
    title: 'Order Delivery',
    desc: 'Novo staff delivers the order directly to the user\'s seat. The entire process is silent and non-intrusive to the movie experience.',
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
          SevenStar Luxury Flow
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


export const NovoCinemasCaseStudy: React.FC = () => {
  const rootRef = useRef<HTMLDivElement>(null);
  const [scrollProgress, setScrollProgress] = useState(0);
  const lenis = useLenis();

  useLayoutEffect(() => {
    let timeoutId: ReturnType<typeof setTimeout>;
    const ctx = gsap.context(() => {
      // Small delay to ensure DOM is ready and previous ScrollTriggers are killed
      timeoutId = setTimeout(() => {
        ctx.add(() => {
          gsap.from('.novo-h-line', { y: 80, opacity: 0, duration: 1.2, stagger: 0.08, ease: 'expo.out' });
          gsap.from('.novo-h-sub', { y: 20, opacity: 0, duration: 1.0, delay: 0.5, ease: 'power3.out' });

          gsap.utils.toArray<HTMLElement>('.novo-reveal').forEach((el) => {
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
            <h1 className="novo-h-line select-none font-black leading-none tracking-[-0.03em] text-[clamp(4rem,15vw,10rem)] uppercase" style={{ background: `linear-gradient(180deg, ${ACCENT_COLOR} 0%, #333 100%)`, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
              NOVO CINEMAS
            </h1>
          </div>
          
          <p className="novo-h-sub relative z-10 text-center text-[clamp(1rem,1.8vw,1.2rem)] text-black/45 font-light leading-relaxed max-w-lg mx-auto mb-3 px-6">
            Elevating the cinematic experience through AI & Flutter.
          </p>
          
          <p className="novo-h-sub relative z-10 text-center text-sm text-black/35 max-w-md mx-auto leading-relaxed mb-10 px-6">
            A comprehensive digital transformation featuring a high-performance Flutter app, SevenStar in-seat service, and an advanced AI chatbot.
          </p>
          
          <div className="relative z-10 w-full px-8 md:px-16">
            <div className="rounded-3xl overflow-hidden border border-black/10 shadow-2xl bg-white">
              <img src="/images/usher/u-i1.png" alt="Novo App Interface" className="w-full h-auto object-cover block opacity-90 scale-[110%]" />
            </div>
          </div>
        </div>
        <p className="novo-h-sub mt-5 text-xs text-black/30 tracking-widest uppercase text-center">
          SevenStar Experience &nbsp;&middot;&nbsp; AI Chatbot Integration &nbsp;&middot;&nbsp; Flutter Native Performance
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
          <NovoSeat3D scrollProgress={scrollProgress} />
          
          {/* 3D Section Overlay Text */}
          <div className="absolute top-20 left-10 z-10 max-w-sm">
            <p className="text-xs uppercase tracking-[0.3em] text-white/40 mb-3">Interactive Model</p>
            <h2 className="text-3xl font-black text-white uppercase tracking-tight leading-tight">
              The SevenStar<br />Seat Experience
            </h2>
            <p className="text-white/50 text-sm mt-5 leading-relaxed">
              Scroll to simulate the user journey: from scanning the QR code to receiving a gourmet order directly at the seat.
            </p>
          </div>
        </div>
      </section>

      {/* Core Features Section */}
      <section className="py-28 px-6 md:px-20 border-b border-black/8">
        <div className="max-w-7xl mx-auto grid md:grid-cols-2 gap-20 items-start">
          <div>
            <p className="novo-reveal text-xs uppercase tracking-[0.3em] text-black/35 mb-5">The Innovation</p>
            <h2 className="novo-reveal text-4xl md:text-5xl font-black tracking-tight leading-tight uppercase">
              SevenStar &<br />AI Chatbot
            </h2>
          </div>
          <div className="space-y-5 leading-relaxed">
            <p className="novo-reveal text-lg text-black/55">
              We reimagined the cinema experience by bridging the gap between physical comfort and digital convenience. 
              The SevenStar service allows guests to enjoy gourmet dining without ever leaving their seat.
            </p>
            <p className="novo-reveal text-black/40">
              Complementing this is our advanced AI Chatbot, which handles the entire booking lifecycle — from movie discovery via voice commands to raising support tickets and opening seat layouts directly.
            </p>
          </div>
        </div>
      </section>

      {/* Multi-Channel Platforms */}
      <section className="py-28 px-6 md:px-20 bg-[#f7f7f7] border-b border-black/8">
        <div className="max-w-7xl mx-auto">
          <p className="novo-reveal text-xs uppercase tracking-[0.3em] text-black/35 mb-3">The Ecosystem</p>
          <h2 className="novo-reveal text-4xl md:text-5xl font-black tracking-tight uppercase mb-5 leading-tight">
            Unified Digital<br />Infrastructure
          </h2>
          <p className="novo-reveal text-black/45 max-w-xl mb-20 leading-relaxed">
            A robust set of platforms working in harmony to deliver the ultimate cinema experience.
          </p>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-px bg-black/8">
            {platforms.map((p, i) => (
              <div key={p.name} className="novo-reveal bg-white p-8 flex flex-col gap-5">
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

      {/* Chatbot Deep Dive */}
      <section className="py-28 px-6 md:px-20 border-b border-black/8">
        <div className="max-w-7xl mx-auto">
          <p className="novo-reveal text-xs uppercase tracking-[0.3em] text-black/35 mb-3">AI Integration</p>
          <h2 className="novo-reveal text-4xl md:text-5xl font-black tracking-tight uppercase mb-20 leading-tight">
            The Intelligent Assistant
          </h2>
          <div className="grid md:grid-cols-3 gap-10">
            {[
              { 
                title: 'Voice & Text Control', 
                icon: <Mic className="w-6 h-6" />, 
                desc: 'Users can command the chatbot using natural language. "Book me a ticket for Batman at 7 PM" instantly triggers the booking flow.' 
              },
              { 
                title: 'Smart Booking', 
                icon: <CheckCircle2 className="w-6 h-6" />, 
                desc: 'The bot asks for preferences and opens the seat booking layout directly within the chat interface, reducing friction.' 
              },
              { 
                title: 'Support Automation', 
                icon: <MessageSquare className="w-6 h-6" />, 
                desc: 'Automated ticket raising for complaints or inquiries, integrated directly with Novo\'s customer support CRM.' 
              },
            ].map((item) => (
              <div key={item.title} className="novo-reveal space-y-4">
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
              NOVO APP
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
};
