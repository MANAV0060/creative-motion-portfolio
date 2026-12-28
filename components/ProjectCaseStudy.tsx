import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ProjectData, ProjectJourneyStep, PROJECTS } from '../lib/projectsData';

gsap.registerPlugin(ScrollTrigger);

const SJ_VB_W = 1200;
const SJ_ROW = 500;

const buildConnectorPath = (n: number, isMobile: boolean) => {
  const pts = Array.from({ length: n }, (_, i) => ({
    x: isMobile ? 40 : i % 2 === 0 ? 150 : 1050,
    y: i * SJ_ROW + SJ_ROW / 2,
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

interface ScrollJourneyProps {
  steps: ProjectJourneyStep[];
  heading: string;
  sub: string;
  accentColor: string;
  slug: string;
}

const ScrollJourney: React.FC<ScrollJourneyProps> = ({ steps, heading, sub, accentColor, slug }) => {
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

  const n = steps.length;
  const PATH = useMemo(() => buildConnectorPath(n, isMobile), [n, isMobile]);
  const svgH = SJ_ROW * n;

  useEffect(() => {
    const glow = glowRef.current;
    if (!glow) return;

    const len = glow.getTotalLength();
    gsap.set(glow, { strokeDasharray: len, strokeDashoffset: len });

    cardRefs.current.forEach((el) => {
      if (el) gsap.set(el, { opacity: 0, y: 40 });
    });

    const pathScroll = ScrollTrigger.create({
      trigger: outerRef.current,
      start: 'top 50%',
      end: 'bottom 80%',
      scrub: 1.2,
      animation: gsap.to(glow, { strokeDashoffset: 0, ease: 'none' }),
    });

    const cardTriggers: ScrollTrigger[] = [];
    cardRefs.current.forEach((el) => {
      if (!el) return;
      const t = ScrollTrigger.create({
        trigger: el,
        start: 'top 65%',
        end: 'bottom 20%',
        toggleActions: 'play none none reverse',
        animation: gsap.to(el, { opacity: 1, y: 0, duration: 0.6, ease: 'power3.out' }),
      });
      cardTriggers.push(t);
    });

    return () => {
      pathScroll.kill();
      cardTriggers.forEach((t) => t.kill());
    };
  }, [PATH]);

  const glowFilterId = `sj-glow-${slug}`;

  return (
    <section ref={outerRef} className="bg-white relative py-32 overflow-hidden">
      <div className="relative z-20 mx-auto px-6 md:px-20 mb-10 text-center max-w-2xl">
        <p className="text-xs uppercase tracking-[0.3em] text-black/35 mb-2">The Journey</p>
        <h2 className="text-3xl md:text-4xl font-black tracking-tight uppercase leading-tight text-black">
          {heading}
        </h2>
        <p className="text-black/45 text-sm mt-3 leading-relaxed mx-auto max-w-md">{sub}</p>
      </div>
      <div className="relative mx-auto w-full max-w-7xl px-4 md:px-10" style={{ height: `${svgH}px` }}>
        <div className="absolute inset-0 pointer-events-none px-4 md:px-10" aria-hidden="true">
          <svg
            viewBox={`0 0 ${SJ_VB_W} ${svgH}`}
            preserveAspectRatio={isMobile ? 'xMinYMin slice' : 'none'}
            className="w-full h-full"
          >
            <defs>
              <filter id={glowFilterId} filterUnits="userSpaceOnUse" x="-20%" y="-20%" width="140%" height="140%">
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
              stroke={accentColor}
              strokeWidth="5"
              vectorEffect="non-scaling-stroke"
              filter={`url(#${glowFilterId})`}
            />
          </svg>
        </div>

        {steps.map((step, i) => {
          const isRight = isMobile ? false : i % 2 === 1;
          const topPct = ((i * SJ_ROW + SJ_ROW / 2) / svgH) * 100;
          return (
            <div
              key={step.step}
              ref={(el) => {
                cardRefs.current[i] = el;
              }}
              className={`absolute w-full flex items-center gap-5 md:gap-24 z-10 ${isMobile ? 'pl-14 pr-3 sm:pl-20 sm:pr-6' : ''}`}
              style={{
                top: `${topPct}%`,
                transform: 'translateY(-50%)',
                flexDirection: isMobile ? 'column' : isRight ? 'row-reverse' : 'row',
                alignItems: isMobile ? 'flex-start' : 'center',
              }}
            >
              <div
                className={`shrink-0 rounded-2xl overflow-hidden border border-black/10 shadow-2xl bg-[#0e0e10] ${
                  isMobile ? 'w-full' : 'w-[44%]'
                }`}
              >
                <img
                  src={step.img}
                  alt={step.title}
                  className="w-full h-auto max-h-[380px] object-cover block"
                />
              </div>
              <div className={`flex-1 ${isMobile ? 'text-left w-full mt-4' : isRight ? 'text-right' : 'text-left'}`}>
                <span
                  className="inline-block text-[10px] font-black uppercase tracking-[0.25em] px-2.5 py-1 rounded border mb-3"
                  style={{
                    color: accentColor,
                    borderColor: `${accentColor}4d`,
                    background: `${accentColor}12`,
                  }}
                >
                  Step {step.step}
                </span>
                <h3 className="text-xl font-black uppercase tracking-tight text-black mb-3 leading-tight">
                  {step.title}
                </h3>
                <p
                  className="text-black/50 text-sm leading-relaxed max-w-xs"
                  style={{ marginLeft: isRight && !isMobile ? 'auto' : 0 }}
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
      gsap.fromTo(
        el,
        { opacity: 0, y: 20 },
        { opacity: 1, y: 0, duration: 0.7, delay, scrollTrigger: { trigger: el, start: 'top 88%' } }
      );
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

interface ProjectCaseStudyProps {
  project: ProjectData;
}

export const ProjectCaseStudy: React.FC<ProjectCaseStudyProps> = ({ project }) => {
  const rootRef = useRef<HTMLDivElement>(null);
  const currentIdx = PROJECTS.findIndex((p) => p.slug === project.slug);
  const nextProject = PROJECTS[(currentIdx + 1) % PROJECTS.length];

  useLayoutEffect(() => {
    let timeoutId: ReturnType<typeof setTimeout>;
    const ctx = gsap.context(() => {
      timeoutId = setTimeout(() => {
        ctx.add(() => {
          gsap.from('.az-h-line', { y: 80, opacity: 0, duration: 1.2, stagger: 0.08, ease: 'expo.out' });
          gsap.from('.az-h-sub', { y: 20, opacity: 0, duration: 1.0, delay: 0.5, ease: 'power3.out' });

          gsap.utils.toArray<HTMLElement>('.az-reveal').forEach((el) => {
            gsap.fromTo(
              el,
              { opacity: 0, y: 28 },
              {
                opacity: 1,
                y: 0,
                duration: 0.8,
                scrollTrigger: {
                  trigger: el,
                  start: 'top 88%',
                  markers: false,
                },
              }
            );
          });

          gsap.utils.toArray<HTMLElement>('.az-flow-card').forEach((card, i) => {
            gsap.fromTo(
              card,
              { opacity: 0, x: i % 2 === 0 ? -24 : 24 },
              {
                opacity: 1,
                x: 0,
                duration: 0.7,
                scrollTrigger: {
                  trigger: card,
                  start: 'top 86%',
                  markers: false,
                },
              }
            );
          });

          ScrollTrigger.refresh(true);
        });
      }, 200);
    }, rootRef);
    return () => {
      clearTimeout(timeoutId);
      ctx.revert();
    };
  }, [project.slug]);

  return (
    <div ref={rootRef} className="bg-white min-h-screen text-black font-sans" style={{ overflowX: 'clip' }}>
      {/* Fixed top navigation bar — single flex row prevents any collision down to 320px */}
      <div className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between gap-2 px-3 sm:px-6 md:px-12 py-3 pointer-events-none">
        <button
          onClick={() => {
            (window as any).__isInstantNav = true;
            window.history.pushState({}, '', '/#work');
          }}
          className="pointer-events-auto flex items-center gap-1.5 text-[10px] sm:text-xs uppercase tracking-[0.14em] sm:tracking-[0.2em] text-black/65 hover:text-black transition-colors group cursor-pointer bg-white/92 backdrop-blur px-3 py-2 min-h-[36px] rounded-full border border-black/15 shrink-0"
        >
          <span className="transition-transform group-hover:-translate-x-1">&larr;</span>
          <span>Back</span>
        </button>

        <div className="pointer-events-auto flex items-center gap-1.5 sm:gap-2 shrink-0">
          {project.liveUrl && (
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-[10px] sm:text-[11px] uppercase tracking-[0.12em] sm:tracking-[0.18em] text-black/75 hover:text-black transition-colors bg-white/92 backdrop-blur px-2.5 sm:px-3.5 py-2 min-h-[36px] rounded-full border border-black/15 whitespace-nowrap"
            >
              Live<span className="hidden sm:inline"> Demo</span> &#8599;
            </a>
          )}
          <a
            href={project.repoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-[10px] sm:text-[11px] uppercase tracking-[0.12em] sm:tracking-[0.18em] text-white bg-black hover:bg-black/80 transition-colors px-2.5 sm:px-3.5 py-2 min-h-[36px] rounded-full whitespace-nowrap"
          >
            GitHub &#8599;
          </a>
        </div>
      </div>

      {/* =============================================
          HERO — p-10 outer, full inner container (matches ArzenCaseStudy)
      ============================================= */}
      <section className="p-4 sm:p-8 md:p-10 min-h-screen">
        <div className="w-full min-h-[calc(100vh-5rem)] rounded-2xl bg-[#f4f4f4] flex flex-col items-center overflow-hidden relative">
          {/* Dot grid texture */}
          <div
            className="pointer-events-none absolute inset-0 opacity-[0.035]"
            style={{ backgroundImage: 'radial-gradient(circle, #000 1px, transparent 1px)', backgroundSize: '24px 24px' }}
          />

          {/* Metallic gradient title */}
          <div className="relative z-10 flex justify-center mb-6 overflow-hidden px-3 sm:px-6 mt-24 md:mt-32 w-full">
            <h1
              className="az-h-line select-none font-black leading-[0.92] tracking-[-0.03em] text-[clamp(1.9rem,10vw,9.5rem)] uppercase text-center whitespace-pre-line break-words max-w-full"
              style={{
                background: `linear-gradient(180deg, ${project.accentColor} 0%, #333 100%)`,
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
              }}
            >
              {project.heroTitle}
            </h1>
          </div>

          {/* Tagline */}
          <p className="az-h-sub relative z-10 text-center text-[clamp(1rem,1.8vw,1.2rem)] text-black/45 font-light leading-relaxed max-w-xl mx-auto mb-3 px-6">
            {project.tagline}
          </p>

          {/* Sub */}
          <p className="az-h-sub relative z-10 text-center text-sm text-black/35 max-w-lg mx-auto leading-relaxed mb-10 px-6">
            {project.subTagline}
          </p>

          {/* Hero screenshot — wide flush bottom of inner container (matches ArzenCaseStudy) */}
          <div className="relative z-10 w-full max-w-6xl px-6 md:px-14 mt-auto">
            <div
              className="rounded-t-xl overflow-hidden border border-black/10 shadow-2xl bg-[#0e0e10]"
              style={{ boxShadow: '0 -8px 40px rgba(0,0,0,0.10)' }}
            >
              <img
                src={project.heroImage}
                alt={project.title}
                className="w-full h-auto max-h-[620px] object-cover object-top block"
              />
            </div>
          </div>
        </div>

        {/* Caption below inner container */}
        <p className="az-h-sub mt-5 text-xs text-black/30 tracking-widest uppercase text-center">
          {project.heroCaption}
        </p>
      </section>

      {/* =============================================
          STATS
      ============================================= */}
      <section>
        <div className="max-w-7xl mx-auto grid grid-cols-2 md:grid-cols-4 divide-x divide-y md:divide-y-0 divide-black/8">
          {project.stats.map((s, i) => (
            <StatCard key={s.label} value={s.value} label={s.label} delay={i * 0.07} />
          ))}
        </div>
      </section>

      {/* =============================================
          SCROLL JOURNEY (exact S-curve glow from ArzenCaseStudy)
      ============================================= */}
      <ScrollJourney
        steps={project.journeySteps}
        heading={project.journeyHeading}
        sub={project.journeySub}
        accentColor={project.accentColor}
        slug={project.slug}
      />

      {/* =============================================
          WHAT IS IT
      ============================================= */}
      <section className="py-28 px-6 md:px-20 border-b border-black/8">
        <div className="max-w-7xl mx-auto grid md:grid-cols-2 gap-20 items-start">
          <div>
            <p className="az-reveal text-xs uppercase tracking-[0.3em] text-black/35 mb-5">{project.whatIsEyebrow}</p>
            <h2 className="az-reveal text-4xl md:text-5xl font-black tracking-tight leading-tight uppercase whitespace-pre-line">
              {project.whatIsHeading}
            </h2>
          </div>
          <div className="space-y-5 leading-relaxed">
            <p className="az-reveal text-lg text-black/55">{project.whatIsLead}</p>
            <p className="az-reveal text-black/40">{project.whatIsBody}</p>
          </div>
        </div>
      </section>

      {/* =============================================
          DASHBOARD / COMMAND CENTRE DEEP-DIVE
      ============================================= */}
      <section className="py-24 px-6 md:px-20 bg-[#f7f7f7] border-b border-black/8 overflow-hidden">
        <div className="max-w-7xl mx-auto">
          <p className="az-reveal text-xs uppercase tracking-[0.3em] text-black/35 mb-3">{project.commandEyebrow}</p>
          <h2 className="az-reveal text-4xl md:text-5xl font-black tracking-tight uppercase mb-5 leading-tight whitespace-pre-line">
            {project.commandHeading}
          </h2>
          <p className="az-reveal text-black/45 max-w-2xl mb-14 leading-relaxed">{project.commandDesc}</p>

          <div className="grid grid-cols-2 md:grid-cols-4 divide-x divide-y md:divide-y-0 divide-black/8 border border-black/8 mb-10">
            {project.commandCards.map((f) => (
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
      <section className="py-28 px-6 md:px-20 border-b border-black/8">
        <div className="max-w-7xl mx-auto">
          <p className="az-reveal text-xs uppercase tracking-[0.3em] text-black/35 mb-3">The Complete Flow</p>
          <h2 className="az-reveal text-4xl md:text-5xl font-black tracking-tight uppercase mb-5 leading-tight whitespace-pre-line">
            {project.flowHeading}
          </h2>
          <p className="az-reveal text-black/45 max-w-xl mb-20 leading-relaxed">{project.flowDesc}</p>

          <div className="grid md:grid-cols-2 gap-px bg-black/8 mb-10">
            {project.features.map((s) => (
              <div key={s.num} className="az-flow-card opacity-0 bg-white p-6 sm:p-10 flex gap-5 sm:gap-7">
                <span className="text-5xl font-black text-black/[0.06] leading-none shrink-0 select-none tabular-nums">
                  {s.num}
                </span>
                <div>
                  <h3 className="text-xl font-black uppercase tracking-tight mb-3 text-black">{s.title}</h3>
                  <p className="text-black/45 text-sm leading-relaxed">{s.desc}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center border border-black/8 overflow-hidden">
            {project.flowChain.map((step, i, arr) => (
              <React.Fragment key={step}>
                <div className="az-reveal flex-1 min-w-[100px] px-4 py-5 text-center bg-white">
                  <p className="text-[11px] font-black uppercase tracking-widest text-black/45">{step}</p>
                </div>
                {i < arr.length - 1 && (
                  <div className="bg-white text-black/20 text-base px-1 py-5 shrink-0">&rarr;</div>
                )}
              </React.Fragment>
            ))}
          </div>
        </div>
      </section>

      {/* =============================================
          PLATFORMS / TECH STACK
      ============================================= */}
      <section className="py-28 px-6 md:px-20 bg-[#f7f7f7] border-b border-black/8">
        <div className="max-w-7xl mx-auto">
          <p className="az-reveal text-xs uppercase tracking-[0.3em] text-black/35 mb-3">{project.platformsEyebrow}</p>
          <h2 className="az-reveal text-4xl md:text-5xl font-black tracking-tight uppercase mb-5 leading-tight whitespace-pre-line">
            {project.platformsHeading}
          </h2>
          <p className="az-reveal text-black/45 max-w-xl mb-20 leading-relaxed">{project.platformsDesc}</p>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-px bg-black/8">
            {project.platforms.map((p) => (
              <div key={p.name} className="az-reveal bg-white p-6 sm:p-8 flex flex-col gap-5">
                <div className="flex gap-2">
                  <div className="flex items-center justify-center border border-black/15 rounded px-2.5 py-2 w-fit bg-[#fcfcfc]">
                    <img
                      src={`https://cdn.simpleicons.org/${p.icon}`}
                      alt={p.icon}
                      className="w-5 h-5 object-contain"
                      onError={(e) => {
                        (e.currentTarget as HTMLImageElement).style.display = 'none';
                      }}
                    />
                  </div>
                  {p.icon2 && (
                    <div className="flex items-center justify-center border border-black/15 rounded px-2.5 py-2 w-fit bg-[#fcfcfc]">
                      <img
                        src={`https://cdn.simpleicons.org/${p.icon2}`}
                        alt={p.icon2}
                        className="w-5 h-5 object-contain"
                      />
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
            {project.architecture.map((l) => (
              <div key={l.layer} className="grid md:grid-cols-3">
                <div className="az-reveal p-6 sm:p-10 bg-[#f7f7f7]">
                  <p className="text-xs uppercase tracking-widest text-black/30 mb-3">Layer {l.layer}</p>
                  <h3 className="text-xl sm:text-2xl font-black uppercase tracking-tight text-black">{l.title}</h3>
                </div>
                <div className="az-reveal md:col-span-2 p-6 sm:p-10">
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
                      <code className="bg-black/6 border border-black/10 px-1.5 py-0.5 rounded font-mono text-xs text-black/70 mx-1">
                        {l.code}
                      </code>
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
            {project.conceptsHeading}
          </h2>
          <div className="grid md:grid-cols-3 gap-px bg-black/8">
            {project.concepts.map(({ term, def }) => (
              <div key={term} className="az-reveal bg-white p-6 sm:p-10">
                <h3 className="text-xl font-black uppercase tracking-tight mb-4 text-black">{term}</h3>
                <p className="text-black/45 text-sm leading-relaxed">{def}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =============================================
          FOOTER (matches ArzenCaseStudy)
      ============================================= */}
      <section className="py-28 px-6 md:px-20 border-t border-black/8">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-start md:items-end justify-between gap-10">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-black/30 mb-4">Built &amp; Shipped</p>
            <h2
              className="text-4xl sm:text-7xl md:text-8xl font-black tracking-tight uppercase leading-[0.95] select-none whitespace-pre-line break-words"
              style={{
                background: `linear-gradient(180deg, ${project.accentColor} 0%, #333 100%)`,
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
              }}
            >
              {project.heroTitle}
            </h2>
          </div>

          <div className="flex flex-wrap gap-3">
            {project.liveUrl && (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-center gap-3 text-sm uppercase tracking-[0.2em] border border-black bg-white text-black px-7 py-4 hover:bg-black hover:text-white transition-all duration-300"
              >
                Live Demo
                <span className="transition-transform group-hover:translate-x-0.5">&#8599;</span>
              </a>
            )}
            <a
              href={project.repoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center gap-3 text-sm uppercase tracking-[0.2em] border border-black bg-black text-white px-7 py-4 hover:bg-black/85 transition-all duration-300"
            >
              GitHub Repo
              <span className="transition-transform group-hover:translate-x-0.5">&#8599;</span>
            </a>
            <button
              onClick={() => {
                window.history.pushState({}, '', `/projects/${nextProject.slug}`);
              }}
              className="group flex items-center gap-3 text-sm uppercase tracking-[0.2em] border border-black/20 px-7 py-4 text-black/60 hover:bg-black hover:text-white transition-all duration-300 cursor-pointer"
            >
              Next: {nextProject.heroTitle.replace(/\n/g, ' ')}
              <span className="transition-transform group-hover:translate-x-1">&rarr;</span>
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
