
import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useLenis } from '../App';

export const Header: React.FC = () => {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const lenis = useLenis();

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Prevent scrolling when menu is open
  useEffect(() => {
    if (menuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [menuOpen]);

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, sectionId: string) => {
    e.preventDefault();
    const element = document.getElementById(sectionId);
    if (element && lenis) {
      lenis.scrollTo(element, { duration: 1.4, offset: -80 });
    } else if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
    setMenuOpen(false);
  };

  return (
    <>
      <header className={`fixed top-0 left-0 w-full z-50 transition-all duration-500 px-4 md:px-8 pt-6 md:pt-4 ${scrolled ? 'bg-white/60 backdrop-blur-xs md:bg-transparent md:backdrop-blur-none' : ''}`}>
        <nav className="max-w-[1500px] mx-auto flex justify-between items-center">
          {/* <a href="#" className="font-playfair text-2xl md:text-3xl font-black tracking-tighter text-black">
            MS
          </a> */}

          <img src="/images/ms.png" alt="MS Logo" className="w-12 h-12 md:w-16 md:h-16 object-contain" />

          <ul className="hidden md:flex gap-12 text-[10px] uppercase tracking-[0.3em] font-bold text-black/60">
            <li><a href="#work" onClick={(e) => handleNavClick(e, 'work')} className="hover:text-black transition-colors">Work</a></li>
            <li><a href="#ideology-and-contact" onClick={(e) => handleNavClick(e, 'ideology-and-contact')} className="hover:text-black transition-colors">About</a></li>
            <li><a href="#contact" onClick={(e) => handleNavClick(e, 'contact')} className="hover:text-black transition-colors">Contact</a></li>
          </ul>

          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="md:hidden p-3 min-w-[44px] min-h-[44px] flex items-center justify-center hover:opacity-60 transition-opacity relative z-50 cursor-pointer"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
          >
            {menuOpen ? (
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" className="text-black">
                <path d="M5 5l14 14M19 5L5 19" strokeLinecap="round" />
              </svg>
            ) : (
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" className="text-black">
                <path d="M4 8h16M4 16h16" strokeLinecap="round" />
              </svg>
            )}
          </button>
        </nav>
      </header>

      {/* Full Screen Mobile Menu Overlay */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
            className="md:hidden fixed inset-0 bg-white/95 backdrop-blur-sm z-40"
            onClick={() => setMenuOpen(false)}
          >
            <motion.div
              initial={{ y: -50, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -50, opacity: 0 }}
              transition={{ duration: 0.4, ease: "easeInOut" }}
              className="flex flex-col items-center justify-center h-screen gap-12"
              onClick={(e) => e.stopPropagation()}
            >
              <ul className="space-y-8 text-center">
                <li>
                  <a
                    href="#work"
                    onClick={(e) => handleNavClick(e, 'work')}
                    className="inline-block py-2 text-3xl font-black uppercase tracking-tight text-black hover:opacity-60 transition-opacity"
                  >
                    Work
                  </a>
                </li>
                <li>
                  <a
                    href="/creative-projects"
                    onClick={(e) => {
                      e.preventDefault();
                      setMenuOpen(false);
                      window.history.pushState({}, '', '/creative-projects');
                    }}
                    className="inline-block py-2 text-3xl font-black uppercase tracking-tight text-black hover:opacity-60 transition-opacity"
                  >
                    Creative
                  </a>
                </li>
                <li>
                  <a
                    href="#ideology-and-contact"
                    onClick={(e) => handleNavClick(e, 'ideology-and-contact')}
                    className="inline-block py-2 text-3xl font-black uppercase tracking-tight text-black hover:opacity-60 transition-opacity"
                  >
                    About
                  </a>
                </li>
                <li>
                  <a
                    href="#contact"
                    onClick={(e) => handleNavClick(e, 'contact')}
                    className="inline-block py-2 text-3xl font-black uppercase tracking-tight text-black hover:opacity-60 transition-opacity"
                  >
                    Contact
                  </a>
                </li>
              </ul>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
