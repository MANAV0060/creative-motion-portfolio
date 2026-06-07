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
import { audioManager } from './lib/audioManager';

gsap.registerPlugin(ScrollTrigger);

// Create context for Lenis instance
const LenisContext = createContext<Lenis | null>(null);
export const useLenis = () => useContext(LenisContext);

const App: React.FC = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [assetsLoaded, setAssetsLoaded] = useState(false);
  const [view, setView] = useState<'home' | 'project' | 'work' | 'arzen' | 'dp' | 'novo' | 'novousher'>('home');
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  const mainRef = useRef<HTMLDivElement>(null);
  const lenisRef = useRef<Lenis | null>(null);
  const rafIdRef = useRef<number | null>(null);

  // Preload assets
  useEffect(() => {
    const imagesToPreload = [
      '/images/arzen.png',
      '/images/dp.png',
      '/images/novo.png',
      '/work_in_progress.png'
    ];

    const audiosToPreload = [
      '/audios/site-song.mp3',
      '/audios/particle-morph-4.mp3'
    ];

    let loadedImages = 0;
    let loadedAudios = 0;
    const totalImages = imagesToPreload.length;
    const totalAudios = audiosToPreload.length;

    const checkAllLoaded = () => {
      if (loadedImages === totalImages && loadedAudios === totalAudios) {
        setAssetsLoaded(true);
      }
    };

    if (totalImages === 0 && totalAudios === 0) {
      setAssetsLoaded(true);
      return;
    }

    imagesToPreload.forEach(src => {
      const img = new Image();
      img.src = src;
      img.onload = () => { loadedImages++; checkAllLoaded(); };
      img.onerror = () => { loadedImages++; checkAllLoaded(); };
    });

    audiosToPreload.forEach(src => {
      const sound = audioManager.getSound(src);
      if (sound.state() === 'loaded') {
        loadedAudios++;
        checkAllLoaded();
      } else {
        sound.once('load', () => {
          loadedAudios++;
          checkAllLoaded();
        });
        sound.once('loaderror', () => {
          loadedAudios++;
          checkAllLoaded();
        });
      }
    });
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
    gsap.config({ force3D: false });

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
    
    // Entry animation for main content
    requestAnimationFrame(() => {
      gsap.fromTo(
        mainRef.current,
        { opacity: 0, y: 30 },
        { 
          opacity: 1, 
          y: 0, 
          duration: 1.2, 
          ease: 'power3.out',
          clearProps: 'transform,willChange',
          onComplete: () => {
             // CRITICAL: Ensure all scroll triggers are measured after initial load
             // This solves the issue where refreshing on a case study works, but navigating doesn't.
             setTimeout(() => {
                 ScrollTrigger.refresh(true);
             }, 300);
          }
        }
      );
    });
  };

  return (
    <LenisContext.Provider value={lenisRef.current}>
      <div className="relative min-h-screen bg-white text-black">
        {isLoading ? (
          <Loader onComplete={handleLoadingComplete} isLoading={!assetsLoaded} />
        ) : view === 'project' || view === 'work' ? (
          <ProjectShowcase />
        ) : view === 'arzen' ? (
          <ArzenCaseStudy />
        ) : view === 'dp' ? (
          <DynamicPricingCaseStudy />
        ) : view === 'novo' ? (
          <NovoCinemasCaseStudy />
        ) : view === 'novousher' ? (
          <NovoUsherCaseStudy />
        ): (
          <div
            ref={mainRef}
            className="relative z-10 w-full"
          >
            <Header />
            <main>
              <Hero />
              <CoreExpertise />
              <Projects />
              <AboutMe />
              {/* <About /> */}
              <IdeologyAndContact />
            </main>
          </div>
        )}

        {/* Subtle Noise Texture Overlay */}
        {/* <div className="fixed inset-0 pointer-events-none z-50 opacity-[0.05] bg-[url('https://grainy-gradients.vercel.app/noise.svg')]"></div> */}

        {!isMobile && <Cursor />}
      </div>
    </LenisContext.Provider>
  );
};

export default App;