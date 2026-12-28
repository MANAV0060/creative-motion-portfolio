import React, { useState, useEffect, useRef, createContext, useContext } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { Loader } from './components/Loader';
import { Hero } from './components/Hero';
import { Projects } from './components/Projects';
import { About } from './components/About';
import { Experience } from './components/Experience';
import { Header } from './components/Header';
import { IdeologyAndContact } from './components/Contact';
import { ProjectShowcase } from './components/ProjectShowcase';
import { Cursor } from './components/Cursor';
import { CoreExpertise }  from './components/CoreExpertise';
import { AboutMe } from './components/AboutMe';
import { ArzenCaseStudy } from './components/ArzenCaseStudy';
import { DynamicPricingCaseStudy } from './components/DynamicPricingCaseStudy';
import { NovoCinemasCaseStudy } from './components/NovoCinemasCaseStudy';
import { NovoUsherCaseStudy } from './components/NovoUsherCaseStudy';
import { Volume2, VolumeX } from 'lucide-react';
import { ProjectCaseStudy } from './components/ProjectCaseStudy';
import { CreativeProjectsPage } from './components/MoreProjects';
import { getProjectBySlug, PROJECTS } from './lib/projectsData';
import { audioManager } from './lib/audioManager';

gsap.registerPlugin(ScrollTrigger);

// Create context for Lenis instance
const LenisContext = createContext<Lenis | null>(null);
export const useLenis = () => useContext(LenisContext);

const App: React.FC = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [assetsLoaded, setAssetsLoaded] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [view, setView] = useState<'home' | 'project' | 'work' | 'arzen' | 'dp' | 'novo' | 'novousher' | 'case-study' | 'all-projects'>('home');
  const [activeProjectSlug, setActiveProjectSlug] = useState<string | null>(null);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  const mainRef = useRef<HTMLDivElement>(null);
  const lenisRef = useRef<Lenis | null>(null);
  const rafIdRef = useRef<number | null>(null);

  // Always start at the top Hero on full page refresh (prevents restoring scroll to #work / mid-page)
  useEffect(() => {
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }
    if (window.location.pathname === '/' && window.location.hash === '#work') {
      window.history.replaceState({}, '', '/');
    }
    if (window.location.pathname === '/') {
      window.scrollTo(0, 0);
    }
  }, []);

  // Background music: auto-start immediately, unlock on first gesture if browser blocks autoplay
  useEffect(() => {
    const soundPath = '/audios/site-song.mp3';
    const sound = audioManager.getSound(soundPath, {
      loop: true,
      volume: 0.45,
      html5: true,
      preload: true,
    });

    const tryPlay = () => {
      if (!audioManager.isMuted() && !sound.playing()) {
        sound.play();
      }
    };

    tryPlay();

    const unlock = () => {
      tryPlay();
      document.removeEventListener('pointerdown', unlock);
      document.removeEventListener('keydown', unlock);
    };

    document.addEventListener('pointerdown', unlock, { passive: true });
    document.addEventListener('keydown', unlock, { passive: true });

    return () => {
      document.removeEventListener('pointerdown', unlock);
      document.removeEventListener('keydown', unlock);
    };
  }, []);

  const toggleMusic = () => {
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    audioManager.setMuted(nextMuted);
    const sound = audioManager.getSound('/audios/site-song.mp3');
    if (!nextMuted && !sound.playing()) {
      sound.play();
    }
  };

  // Preload critical above-the-fold project cover images (never block entry on large audio!)
  useEffect(() => {
    const imagesToPreload = [
      '/images/6.webp',
      '/images/ms.png',
      ...PROJECTS.map((p) => p.coverImage),
      '/work_in_progress.png'
    ];

    let loadedImages = 0;
    const totalImages = imagesToPreload.length;

    const checkAllLoaded = () => {
      if (loadedImages >= totalImages) {
        setAssetsLoaded(true);
      }
    };

    if (totalImages === 0) {
      setAssetsLoaded(true);
      return;
    }

    imagesToPreload.forEach(src => {
      const img = new Image();
      img.src = src;
      img.onload = () => { loadedImages++; checkAllLoaded(); };
      img.onerror = () => { loadedImages++; checkAllLoaded(); };
    });

    // Safety cap so slow networks never trap users on the loader
    const safetyTimer = setTimeout(() => setAssetsLoaded(true), 2500);
    return () => clearTimeout(safetyTimer);
  }, []);

  // Initialize Lenis once on mount
  useEffect(() => {
    // Kill any existing Lenis instance
    if (lenisRef.current) {
      lenisRef.current.destroy();
    }

    const lenis = new Lenis({
      lerp: 0.1,
      wheelMultiplier: 1,
      smoothWheel: true,
    });

    lenisRef.current = lenis;
    gsap.config({ force3D: true });

    // Sync Lenis with GSAP ScrollTrigger
    lenis.on('scroll', ScrollTrigger.update);

    const updateLenis = (time: number) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(updateLenis);
    gsap.ticker.lagSmoothing(0);

    // Handle tab visibility
    const handleVisibilityChange = () => {
      if (document.hidden) {
        lenis.stop();
      } else {
        lenis.start();
        ScrollTrigger.refresh();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      gsap.ticker.remove(updateLenis);
      lenis.destroy();
    };
  }, []);

  // Handle view changes - properly clean up and reset
  useEffect(() => {
    // Reset cursor to default state when view changes
    const resetCursorEvent = new CustomEvent('CURSOR_RESET');
    window.dispatchEvent(resetCursorEvent);

    // Check if this is an instant navigation (from back button)
    const isInstantNav = (window as any).__isInstantNav === true;
    // Reset the flag after checking
    (window as any).__isInstantNav = false;

    // Check if we're navigating to a specific hash section (like #work)
    const isNavigatingToSection = window.location.hash === '#work';

    if (isInstantNav && isNavigatingToSection) {
      // Don't scroll to 0,0 first if we want an instant jump
      if (lenisRef.current) {
        lenisRef.current.stop();
        const workElement = document.getElementById('work');
        if (workElement) {
          lenisRef.current.scrollTo(workElement, { immediate: true, duration: 0, offset: -100 });
        }
      }
    } else {
      // ALWAYS reset scroll immediately on view change to prevent inheriting scroll offsets from other pages
      window.scrollTo(0, 0);

      // Immediately stop Lenis and reset its state
      if (lenisRef.current) {
        lenisRef.current.stop();
        lenisRef.current.scrollTo(0, { immediate: true, duration: 0 });
      }
    }

    // Resume Lenis and refresh ScrollTrigger after initial render
    const resumeTimeout = setTimeout(() => {
      if (lenisRef.current) {
        lenisRef.current.start();
      }
      // Critical fix for stuck frames: update all scroll triggers and reset position
      ScrollTrigger.refresh(true);
      
      if (!isInstantNav || !isNavigatingToSection) {
        window.scrollTo(0, 0);
      }

      // If navigating to #work, scroll to that section 
      if (isNavigatingToSection) {
        const workElement = document.getElementById('work');
        if (workElement && lenisRef.current) {
          // If it's an instant nav, snap instantly. Otherwise smooth scroll.
          lenisRef.current.scrollTo(workElement, { 
            duration: isInstantNav ? 0 : 1.2, 
            immediate: isInstantNav,
            offset: -100 
          });
        }
      }
    }, 150);

    return () => clearTimeout(resumeTimeout);
  }, [view]);

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768 || window.matchMedia("(pointer:coarse)").matches);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    const handleLocationChange = () => {
      const path = window.location.pathname;
      const hash = window.location.hash;

      // Keep hash routing (/#work) for sections on the home page so scroll still works
      // Move full page navigations to actual paths (/arzen, /dp, etc.)
      
      if (path === '/creative-projects' || path === '/creative-projects/' || path === '/projects' || path === '/projects/') {
        setView('all-projects');
        return;
      }
      if (path.startsWith('/projects/')) {
        const slug = path.replace('/projects/', '').replace(/\/$/, '');
        if (getProjectBySlug(slug)) {
          setActiveProjectSlug(slug);
          setView('case-study');
          return;
        }
      }
      if (path === '/project') {
        setView('project');
      } else if (path === '/arzen') {
        setView('arzen');
      } else if (path === '/dp') {
        setView('dp');
      } else if (path === '/novo') {
        setView('novo');
      } else if (path === '/novousher') {
        setView('novousher');
      } else if (hash === '#work') {
        // Keeps same page section scrolling intact
        setView('home'); 
      } else {
        setView('home');
      }
    };

    window.addEventListener('popstate', handleLocationChange);
    // Also capture navigation events if they use hash, as fallback
    window.addEventListener('hashchange', handleLocationChange);
    
    handleLocationChange(); // Check initial route

    // Monkey-patch history.pushState so we can intercept programmatic changes
    const originalPushState = window.history.pushState;
    window.history.pushState = function (...args) {
      originalPushState.apply(window.history, args);
      handleLocationChange();
    };

    return () => {
      window.removeEventListener('popstate', handleLocationChange);
      window.removeEventListener('hashchange', handleLocationChange);
      window.history.pushState = originalPushState;
    };
  }, []);

  const handleLoadingComplete = () => {
    setIsLoading(false);

    // Page is already rendered & visible behind the fading Loader — do NOT reset opacity to 0
    // (that caused a brief white flash). Just refresh ScrollTrigger cleanly once the overlay exits.
    requestAnimationFrame(() => {
      ScrollTrigger.refresh(true);
    });
  };

  return (
    <LenisContext.Provider value={lenisRef.current}>
      <div className="relative min-h-screen bg-white text-black">
        {/* Render page immediately behind the Loader overlay so 3D canvases, shaders & hero images warm up during the loader instead of freezing on exit */}
        {view === 'project' || view === 'work' ? (
          <ProjectShowcase />
        ) : view === 'arzen' ? (
          <ArzenCaseStudy />
        ) : view === 'dp' ? (
          <DynamicPricingCaseStudy />
        ) : view === 'novo' ? (
          <NovoCinemasCaseStudy />
        ) : view === 'novousher' ? (
          <NovoUsherCaseStudy />
        ) : view === 'all-projects' ? (
          <CreativeProjectsPage />
        ) : view === 'case-study' && activeProjectSlug && getProjectBySlug(activeProjectSlug) ? (
          <ProjectCaseStudy project={getProjectBySlug(activeProjectSlug)!} />
        ) : (
          <div
            ref={mainRef}
            className="relative z-10 w-full"
          >
            <Header />
            <main>
              <Hero isReady={!isLoading} />
              <CoreExpertise />
              <Projects />
              <AboutMe />
              {/* <About /> */}
              <IdeologyAndContact />
            </main>
          </div>
        )}

        {isLoading && (
          <Loader onComplete={handleLoadingComplete} isLoading={!assetsLoaded} />
        )}

        {/* Subtle Noise Texture Overlay */}
        {/* <div className="fixed inset-0 pointer-events-none z-50 opacity-[0.05] bg-[url('https://grainy-gradients.vercel.app/noise.svg')]"></div> */}

        {/* Floating Music Mute / Unmute Toggle (compact circular icon on phones) */}
        <button
          onClick={toggleMusic}
          aria-label={isMuted ? 'Enable music' : 'Mute music'}
          title={isMuted ? 'Enable music' : 'Mute music'}
          className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-[90] flex items-center justify-center gap-2 w-10 h-10 sm:w-auto sm:h-auto sm:px-4 sm:py-2.5 rounded-full bg-black text-white text-[10px] font-black uppercase tracking-[0.18em] shadow-xl border border-white/15 hover:bg-black/80 transition-all cursor-pointer"
        >
          {isMuted ? (
            <>
              <VolumeX className="w-4 h-4 sm:w-3.5 sm:h-3.5" />
              <span className="hidden sm:inline">Sound Off</span>
            </>
          ) : (
            <>
              <Volume2 className="w-4 h-4 sm:w-3.5 sm:h-3.5" />
              <span className="hidden sm:inline">Sound On</span>
            </>
          )}
        </button>

        {!isMobile && <Cursor />}
      </div>
    </LenisContext.Provider>
  );
};

export default App;