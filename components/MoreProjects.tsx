import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowLeft, ArrowUpRight, ExternalLink, Github } from 'lucide-react';
import { MORE_PROJECTS, ArchiveProject } from '../lib/moreProjectsData';

const CATEGORIES = ['All', 'Hackathon', 'AI & ML', 'Full Stack', 'Systems & Tools'] as const;

const CreativeProjectRow: React.FC<{ project: ArchiveProject }> = ({ project }) => {
  const [hovered, setHovered] = useState(false);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="group relative border-b border-black/12 py-8 md:py-10 px-2 md:px-6 transition-colors duration-300 hover:bg-black hover:text-white"
    >
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        {/* Left: Number + Title + Subtitle */}
        <div className="flex items-start gap-5 md:gap-8 lg:w-[44%]">
          <span
            className="text-xs font-black tracking-[0.25em] tabular-nums pt-2 transition-colors duration-300"
            style={{ color: hovered ? project.accentColor : 'rgba(0,0,0,0.35)' }}
          >
            {project.num}
          </span>
          <div>
            <div className="flex flex-wrap items-center gap-2.5 mb-1.5">
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-anton uppercase tracking-tight leading-none">
                {project.title}
              </h2>
              {project.badge && (
                <span
                  className="text-[10px] font-black uppercase tracking-[0.2em] px-2.5 py-0.5 border transition-colors duration-300"
                  style={{
                    borderColor: hovered ? project.accentColor : 'rgba(0,0,0,0.18)',
                    color: hovered ? project.accentColor : 'rgba(0,0,0,0.55)',
                  }}
                >
                  {project.badge}
                </span>
              )}
            </div>
            <p className="text-[11px] uppercase tracking-[0.22em] opacity-45 font-bold">
              {project.subtitle} &middot; {project.category}
            </p>
          </div>
        </div>

        {/* Middle: Description + Tech pills */}
        <div className="lg:w-[36%] space-y-3 pl-0 sm:pl-10 lg:pl-0">
          <p className="text-xs md:text-sm leading-relaxed opacity-65 group-hover:opacity-80">
            {project.description}
          </p>
          <div className="flex flex-wrap gap-1.5">
            {project.tech.map((t) => (
              <span
                key={t}
                className="text-[10px] font-bold uppercase tracking-[0.12em] px-2 py-0.5 border border-black/15 group-hover:border-white/25 transition-colors"
              >
                {t}
              </span>
            ))}
          </div>
        </div>

        {/* Right: Actions */}
        <div className="flex flex-wrap items-center gap-2.5 pl-0 sm:pl-10 lg:pl-0 lg:justify-end shrink-0">
          {project.liveUrl && (
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 text-[10px] font-black uppercase tracking-[0.18em] border border-black bg-black text-white group-hover:bg-white group-hover:text-black group-hover:border-white transition-all"
            >
              Live Demo
              <ExternalLink className="w-3 h-3" />
            </a>
          )}
          <a
            href={project.repoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 text-[10px] font-black uppercase tracking-[0.18em] border border-black/25 group-hover:border-white/40 hover:!bg-white/10 transition-all"
          >
            <Github className="w-3 h-3" />
            GitHub
            <ArrowUpRight className="w-3 h-3" />
          </a>
        </div>
      </div>
    </motion.div>
  );
};

export const CreativeProjectsPage: React.FC = () => {
  const [activeCategory, setActiveCategory] = useState<(typeof CATEGORIES)[number]>('All');

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const filtered =
    activeCategory === 'All'
      ? MORE_PROJECTS
      : MORE_PROJECTS.filter((p) => p.category === activeCategory);

  const handleBackToWorks = () => {
    (window as any).__isInstantNav = true;
    window.history.pushState({}, '', '/#work');
  };

  return (
    <div className="min-h-screen bg-white text-black selection:bg-black selection:text-white">
      {/* Top Bar */}
      <header className="sticky top-0 z-40 flex items-center justify-between gap-3 px-4 sm:px-6 md:px-14 py-4 sm:py-5 bg-white/90 backdrop-blur-md border-b border-black/10">
        <button
          onClick={handleBackToWorks}
          className="group inline-flex items-center gap-2 text-[11px] sm:text-xs font-black uppercase tracking-[0.18em] sm:tracking-[0.22em] hover:opacity-65 transition-opacity cursor-pointer whitespace-nowrap"
        >
          <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" />
          <span>Back<span className="hidden sm:inline"> to Works</span></span>
        </button>
        <span className="text-[10px] sm:text-[11px] font-black uppercase tracking-[0.2em] sm:tracking-[0.25em] opacity-40 whitespace-nowrap">
          {MORE_PROJECTS.length}<span className="hidden sm:inline"> Creative</span> Projects
        </span>
      </header>

      {/* Hero Header (matches Arzen/ProjectCaseStudy editorial vibe) */}
      <section className="p-4 sm:p-8 md:p-10">
        <div className="w-full rounded-2xl bg-[#f4f4f4] relative overflow-hidden px-6 md:px-16 py-20 md:py-28 text-center">
          <div
            className="pointer-events-none absolute inset-0 opacity-[0.035]"
            style={{
              backgroundImage: 'radial-gradient(circle, #000 1px, transparent 1px)',
              backgroundSize: '24px 24px',
            }}
          />
          <p className="relative z-10 text-xs uppercase tracking-[0.35em] text-black/40 font-black mb-5">
            Selected Collection &middot; {MORE_PROJECTS.length} Builds
          </p>
          <h1
            className="relative z-10 select-none font-black leading-[0.9] tracking-[-0.03em] text-[clamp(2.5rem,11vw,9rem)] uppercase mb-6"
            style={{
              background: 'linear-gradient(180deg, #111 0%, #666 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
            }}
          >
            CREATIVE<br />PROJECTS
          </h1>
          <p className="relative z-10 text-base md:text-xl text-black/55 max-w-2xl mx-auto leading-relaxed">
            Explore all my recent creative projects, hackathon prototypes, AI systems, and experimental builds — with live demos and source code.
          </p>
        </div>
      </section>

      {/* Filter & Project Index */}
      <main className="max-w-7xl mx-auto px-6 md:px-14 pb-28 pt-6">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8 pb-6 border-b border-black/12">
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-4 py-2 text-[11px] font-black uppercase tracking-[0.2em] border transition-all cursor-pointer ${
                  activeCategory === cat
                    ? 'bg-black text-white border-black'
                    : 'bg-transparent text-black/60 border-black/15 hover:border-black hover:text-black'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <span className="text-[11px] font-bold uppercase tracking-[0.22em] text-black/35">
            Showing {filtered.length} of {MORE_PROJECTS.length}
          </span>
        </div>

        <div className="border-t border-black/12">
          <AnimatePresence mode="popLayout">
            {filtered.map((project) => (
              <CreativeProjectRow key={project.id} project={project} />
            ))}
          </AnimatePresence>
        </div>

        {/* Footer CTA */}
        <div className="mt-20 pt-14 border-t border-black/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div>
            <p className="text-[11px] font-black uppercase tracking-[0.3em] text-black/35 mb-2">
              Want to explore featured deep dives?
            </p>
            <h3 className="text-3xl md:text-4xl font-anton uppercase tracking-tight">
              Return to the 3D Gallery
            </h3>
          </div>
          <button
            onClick={handleBackToWorks}
            className="group inline-flex items-center gap-3 px-7 py-4 bg-black text-white text-xs font-black uppercase tracking-[0.2em] hover:bg-black/85 transition-all cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" />
            Back to Portfolio
          </button>
        </div>
      </main>
    </div>
  );
};
