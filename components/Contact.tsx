import React, { Suspense, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Canvas } from '@react-three/fiber';
import { Float, Environment, Center } from '@react-three/drei';
import { motion, useScroll, useTransform } from 'motion/react';
import { useInView } from 'react-intersection-observer';
import { AnimatedCirclesModel } from './models/AnimatedCircles';
import WaveyImage from './WaveyImage';

gsap.registerPlugin(ScrollTrigger);

const FooterSvg = ({ src }: { src: string }) => (
  <img
    src={src}
    alt="Decorative Footer SVG"
    className="w-full h-auto block"
    referrerPolicy="no-referrer"
  />
);

export const IdeologyAndContact: React.FC = () => {
  const [isMobile, setIsMobile] = useState(false);
  const { ref: modelInViewRef, inView: modelInView } = useInView({ rootMargin: '250px' });
  const sectionRef = useRef<HTMLDivElement>(null);
  const modelContainerRef = useRef<HTMLDivElement>(null);
  const contactRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Scroll progress for the entire section
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],

  });

  // Model movement: from ideology section to contact section
  // Start at 0% (ideology section right side), end at specific position in contact section
  // const modelX = useTransform(scrollYProgress, [0, 0.45], isMobile ? ["50%", "0%"] : ["0%", "-50%"]); // Stays horizontally centered
  // const modelY = useTransform(scrollYProgress, [0, 0.45], isMobile ? ["-55%", "120%"] : ["0%", "110%"]); // Moves down to contact section
  // const modelScale = useTransform(scrollYProgress, [0, 0.45], [1, 1]); // No scale change, stays same size

  const modelX = useTransform(
    scrollYProgress,
    [0, 0.25, 0.5, 0.75, 1],
    isMobile
      ? ["50%", "0%", "-50%", "0%", "0%"]
      : ["0%", "-50%", "-90%", "-120%", "-60%"]
  );
  const modelY = useTransform(
    scrollYProgress,
    [0, 0.25, 0.5, 0.75, 1],
    isMobile
      ? ["-55%", "90%", "240%", "390%", "550%"]
      : ["0%", "90%", "140%", "220%", "305%"]
  );
  const modelScale = useTransform(scrollYProgress, [0, 0.45], [1, 1]);

  useEffect(() => {
    // Small timeout to ensure DOM is ready
    const timer = setTimeout(() => {
      const leftEl = document.querySelector(".footer-svg-left");
      const rightEl = document.querySelector(".footer-svg-right");
      const triggerEl = document.getElementById("contact");

      if (!leftEl || !rightEl || !triggerEl) return;

      const t1 = ScrollTrigger.create({
        trigger: triggerEl,
        start: "top 40%",  // adjust this value
        end: "top 0%",
        scrub: 1,
        // markers: true,  // uncomment to debug
        onUpdate: (self) => {
          const progress = self.progress;
          const leftClip = 100 - progress * 100;
          const rightClip = 100 - progress * 100;
          (leftEl as HTMLElement).style.clipPath = `inset(0 0 0 ${leftClip}%)`;
          (rightEl as HTMLElement).style.clipPath = `inset(0 ${rightClip}% 0 0)`;
        }
      });

      return () => t1.kill();
    }, 500);

    return () => clearTimeout(timer);
  }, []); // empty deps - run once after mount

  // Ideology content
  const ideologyText = {
    title: "My Ideology & Beliefs",
    paragraphs: [
      "I believe in the power of thoughtful design to bridge the gap between human emotion and digital experience. Every line of code, every pixel, is an opportunity to create something meaningful.",
      "My approach is rooted in minimalism with purpose. I strive to strip away the unnecessary, leaving only what truly matters—creating interfaces that feel intuitive, immersive, and timeless.",
      "Technology should serve creativity, not constrain it. I embrace emerging tools and techniques to push boundaries, always keeping the end-user's experience at the forefront of my process.",
      "Collaboration, curiosity, and continuous learning are the pillars of my work. I'm driven by projects that challenge conventions and leave a lasting impact."
    ]
  };

  return (
    <section id="ideology-and-contact" ref={sectionRef} className="relative overflow-hidden bg-white">
      {/* NEW 100vh IDEOLOGY SECTION */}
      <div className="relative min-h-screen w-full flex flex-col md:flex-row items-stretch">
        {/* Left Side: Thoughts/Ideology */}
        <div className="w-full md:w-[55%] z-10 bg-white flex flex-col justify-center py-12 md:py-20 px-6 sm:px-10 md:px-12 lg:px-20 xl:px-32">
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
            className="max-w-3xl"
          >
            <div className="flex items-center gap-4 mb-6 md:mb-8 opacity-40">
              <span className="w-10 h-[1px] bg-black"></span>
              <span className="text-[11px] uppercase tracking-[0.4em] font-bold">Philosophy</span>
            </div>
            <h2 className="text-5xl sm:text-6xl md:text-8xl lg:text-[9rem] font-anton tracking-tighter leading-[0.95] mb-6 md:mb-8">
              IDEOLOGY
            </h2>
            <div className="space-y-6">
              {ideologyText.paragraphs.map((para, idx) => (
                <motion.p
                  key={idx}
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: idx * 0.2, duration: 0.6 }}
                  className="text-lg md:text-xl  max-w-full md:max-w-[70vw] leading-relaxed opacity-60 font-medium !z-50"
                >
                  {para}
                </motion.p>
              ))}
            </div>
          </motion.div>
        </div>

        {/* Right Side: 3D Model that will move with scroll */}
        <div className="w-full md:w-1/2 relative flex items-center justify-center z-10 pointer-events-none">
          <motion.div
            ref={modelContainerRef}
            style={{
              x: modelX,
              y: modelY,
              scale: modelScale,
            }}
            className="absolute md:relative w-full md:h-full flex items-center justify-center"
          >
            <div ref={modelInViewRef} className="w-full h-[50vh] md:w-[90%] md:h-[90%] relative">
              <Canvas
                dpr={[1, 1.5]}
                frameloop={modelInView ? 'always' : 'demand'}
                gl={{ antialias: false, powerPreference: 'high-performance' }}
                camera={{ position: [0, 0, 80], fov: 45 }}
                style={{ touchAction: 'pan-y' }}
              >
                <Suspense fallback={null}>
                  <Environment preset="night" />
                  <ambientLight intensity={0.01} />
                  <pointLight position={[10, 10, 10]} intensity={5} />
                  <pointLight position={[-10, -10, -10]} intensity={2} />
                  <Float speed={2} rotationIntensity={0.5} floatIntensity={0.5}>
                    <Center>
                      <AnimatedCirclesModel scale={0.06} />
                    </Center>
                  </Float>
                </Suspense>
              </Canvas>
            </div>
          </motion.div>
        </div>
      </div>

      <div id="experience-section" className="relative min-h-[100vh] w-full flex flex-col items-center bg-white py-20 overflow-hidden">
        {/* Main Title Background Ghost */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 1.6 }}
          className="absolute top-20 left-1/2 -translate-x-1/2 font-anton text-[25vw] leading-none tracking-tighter text-black/[0.02] select-none pointer-events-none whitespace-nowrap z-0"
        >
          EXPERIENCE
        </motion.div>

        {/* Header Area */}
        <div className="w-full max-w-[1400px] px-5 sm:px-8 md:px-14 lg:px-20 z-10 flex flex-col lg:flex-row justify-between items-start lg:items-end mb-12 md:mb-24 gap-4">
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          >
            <h2 className="text-5xl sm:text-6xl md:text-8xl lg:text-[10rem] font-anton tracking-tighter leading-[0.88] mb-4">
              EXPERIENCE
            </h2>
            <div className="flex items-center gap-4 opacity-40">
              <span className="w-12 h-[1px] bg-black"></span>
              <span className="text-[12px] uppercase tracking-[0.5em] font-bold">The Journey So Far</span>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="hidden lg:block text-right max-w-xs"
          >
            <p className="text-xs uppercase tracking-[0.3em] font-black opacity-30 leading-relaxed">
              Computer Engineering undergraduate building full-stack, real-time &amp; AI systems.
            </p>
          </motion.div>
        </div>

        {/* Content Grid */}
        <div className="w-full max-w-[1400px] px-5 sm:px-8 md:px-14 lg:px-20 z-10 grid grid-cols-1 md:grid-cols-12 gap-10 md:gap-12 items-start">

          {/* Left Column: Education & Core Stack */}
          <div className="md:col-span-5 space-y-10">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7 }}
              className="space-y-8"
            >
              <div>
                <span className="text-[11px] font-black uppercase tracking-[0.35em] text-black/35 block mb-3">
                  Education
                </span>
                <h3 className="text-3xl md:text-5xl font-anton tracking-tight leading-[0.95] uppercase">
                  TCET Mumbai
                </h3>
                <p className="mt-2 text-lg md:text-xl font-bold text-black/85">
                  B.E. in Computer Engineering
                </p>
                <p className="text-xs uppercase tracking-[0.25em] font-bold text-black/40 mt-1">
                  Jul 2023 &ndash; Jun 2027 &middot; Mumbai, India
                </p>
              </div>

              <div className="h-[1px] w-16 bg-black/15" />

              <div>
                <span className="text-[11px] font-black uppercase tracking-[0.35em] text-black/35 block mb-2">
                  Previous
                </span>
                <p className="text-base md:text-lg font-bold text-black/80">
                  SanskarDham Vidyalaya Jr. College
                </p>
                <p className="text-xs uppercase tracking-[0.25em] font-bold text-black/40 mt-0.5">
                  Higher Secondary (HSC) &middot; 2022 &ndash; 2023
                </p>
              </div>

              <div className="h-[1px] w-16 bg-black/15" />

              <div>
                <span className="text-[11px] font-black uppercase tracking-[0.35em] text-black/35 block mb-3">
                  Core Stack
                </span>
                <div className="flex flex-wrap gap-2">
                  {['Java', 'Spring Boot', 'Python', 'TypeScript', 'React', 'Angular', 'PostgreSQL', 'SQLite', 'Gemini API', 'Docker'].map((skill) => (
                    <span
                      key={skill}
                      className="px-3 py-1 border border-black/15 text-[10px] font-black uppercase tracking-[0.18em] text-black/70 bg-black/[0.02]"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            </motion.div>
          </div>

          {/* Right Column: Internship, Training & Extracurriculars */}
          <div className="md:col-start-6 md:col-span-7 space-y-14 mt-4 md:mt-0 flex flex-col items-end">
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, delay: 0.25 }}
              className="space-y-12 w-full"
            >
              <div className="relative flex flex-col items-end text-right">
                <span className="text-[10px] font-black uppercase tracking-[0.35em] text-black/35 mb-2">
                  01 &middot; Internship &middot; Apr 2026 &ndash; May 2026
                </span>
                <h4 className="text-3xl md:text-5xl font-anton tracking-tight leading-tight uppercase">
                  UI/UX Design Intern<br />Singh Classes
                </h4>
                <p className="mt-3 text-base md:text-lg opacity-55 max-w-lg leading-relaxed font-medium">
                  Collaborated with full-stack developers to design responsive educational web interfaces and shipped wireframes, interactive prototypes, and production-ready Figma UI.
                </p>
              </div>

              <div className="relative flex flex-col items-end text-right">
                <span className="text-[10px] font-black uppercase tracking-[0.35em] text-black/35 mb-2">
                  02 &middot; Training &amp; Foundations
                </span>
                <h4 className="text-3xl md:text-5xl font-anton tracking-tight leading-tight uppercase">
                  Full-Stack Engineering &amp;<br />Generative AI Systems
                </h4>
                <p className="mt-3 text-base md:text-lg opacity-55 max-w-lg leading-relaxed font-medium">
                  Trained via ISG Full Stack Development (FSD) course alongside DSA, DBMS, OS, Computer Networks, REST APIs, RAG, and AI Agent workflows.
                </p>
              </div>

              <div className="relative flex flex-col items-end text-right">
                <span className="text-[10px] font-black uppercase tracking-[0.35em] text-black/35 mb-2">
                  03 &middot; Creative &amp; Community &middot; Jul 2025 &ndash; Present
                </span>
                <h4 className="text-3xl md:text-5xl font-anton tracking-tight leading-tight uppercase">
                  Freelance Designer &amp;<br />Street Cause Mumbai
                </h4>
                <p className="mt-3 text-base md:text-lg opacity-55 max-w-lg leading-relaxed font-medium">
                  Delivering video editing, thumbnails, posters, and digital designs for clients while contributing to youth-led social campaigns and community drives.
                </p>
              </div>
            </motion.div>
          </div>
        </div>
      </div>

      <div id="section-3" className="relative min-h-screen w-full bg-white overflow-hidden">

        {/* "DESIGN" vertical label — far left */}
        <motion.span
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, delay: 0.3 }}
          className="absolute left-5 top-1/2 -translate-y-1/2 -rotate-90 text-[9px] uppercase tracking-[0.5em] font-black opacity-20 whitespace-nowrap z-10"
        >
          Pixels with purpose
        </motion.span>

        {/* TOP ROW — tagline top left + small label top center */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          className="absolute top-10 left-14 md:left-20 z-10"
        >
        </motion.div>

        {/* "Design" — top area, large but not full bleed */}
        <motion.h2
          initial={{ opacity: 0, x: -30 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
          className="absolute top-[10%] md:top-[12%] left-[6%] md:left-[8%] font-anton text-[15vw] md:text-[9vw] tracking-tighter leading-none text-black z-10"
        >
          Design
        </motion.h2>
        <motion.h2
          initial={{ opacity: 0, x: -30 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
          className="absolute top-[42%] md:top-[40%] left-[8%] md:left-[37%] font-anton text-[15vw] md:text-[9vw] tracking-tighter leading-none text-black z-10"
        >
          Develop
        </motion.h2>

        {/* IMAGE — center-right, anchored to golden ratio point */}
        <motion.div
          initial={{ opacity: 0, y: 40, rotate: 0 }}
          whileInView={{ opacity: 1, y: 0, rotate: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1], delay: 0.1 }}
          className="absolute top-[16%] md:top-[18%] right-[6%] md:right-[12%] w-[48vw] sm:w-[38vw] md:w-[20vw] aspect-[3/4] z-20"
          style={{ transformOrigin: "top right" }}
        >
          <WaveyImage imageUrl="/images/image.png" />
        </motion.div>

        {/* Body copy — mid left, clearly readable */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, delay: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className="absolute top-[74%] md:top-[82%] left-[6%] md:left-[12%] max-w-[240px] sm:max-w-[280px] z-10"
        >
          <p className="text-sm md:text-base leading-relaxed opacity-55 font-medium">
            I build things that live at the intersection of design and engineering.
          </p>
        </motion.div>

        {/* "Deliver" — bottom right, full visible, large */}
        <motion.h2
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.9, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
          className="absolute bottom-[8%] md:bottom-[5%] right-[6%] md:right-[10%] font-anton text-[15vw] md:text-[9vw] tracking-tighter leading-none text-black z-10"
        >
          Deliver
        </motion.h2>

        {/* "DESIGN" ghost — bottom left bleed */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 1.6, delay: 0.3, ease: "easeOut" }}
          className="absolute top-[28%] left-[20vw] font-anton text-[14vw] rotate-[90deg] leading-none tracking-tighter text-black/[0.04] select-none pointer-events-none whitespace-nowrap z-0"
        >
          CREATIVE
        </motion.div>
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 1.6, delay: 0.3, ease: "easeOut" }}
          className="absolute bottom-[2%] left-[36vw] font-anton text-[14vw] rotate-[90deg] leading-none tracking-tighter text-black/[0.04] select-none pointer-events-none whitespace-nowrap z-0"
        >
          DEVELOPER
        </motion.div>

        {/* Thin rule + year — bottom left anchor */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, delay: 0.5 }}
          className="absolute bottom-10 left-[8%] md:left-[12%] z-10 flex items-center gap-4"
        >
          <span className="w-10 h-[1px] bg-black opacity-20" />
          <span className="text-[10px] uppercase tracking-[0.4em] font-bold opacity-20">2026</span>
        </motion.div>

      </div>

      {/* ORIGINAL CONTACT SECTION - NO MODEL HERE ANYMORE */}
      <div id="contact" ref={contactRef} className="relative py-12 md:py-20 px-5 sm:px-8 md:px-14 lg:px-20 overflow-hidden bg-white min-h-screen flex flex-col justify-between">
        {/* Top Bar: Navigation & Contact */}
        <div className="relative z-20 flex flex-col md:flex-row justify-between items-start mt-4 w-full gap-8 md:gap-0">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
            className="space-y-4"
          >
            <div className="text-[11px] md:text-[14px] mt-2 uppercase tracking-[0.4em] font-black text-black/20">Navigation</div>
            <nav className="flex flex-row md:flex-col flex-wrap gap-4 md:gap-2 text-xs md:text-[11px] font-black uppercase tracking-[0.2em] text-black">
              <a href="#ideology-and-contact" className="py-1 hover:opacity-50 transition-opacity">About</a>
              <a href="#services" className="py-1 hover:opacity-50 transition-opacity">Services</a>
              <a href="#work" className="py-1 hover:opacity-50 transition-opacity">Works</a>
            </nav>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="text-left md:text-right space-y-5 w-full md:w-auto"
          >
            <div className="space-y-1 min-w-0 max-w-full">
              <div className="text-xl sm:text-4xl md:text-6xl font-black tracking-tighter text-black">+91 99679 48185</div>
              <div className="text-sm sm:text-xl md:text-3xl font-black tracking-tight text-black/90 break-all sm:break-words">manavsingh060@gmail.com</div>
            </div>
            <div className="flex justify-start md:justify-end flex-wrap gap-x-4 sm:gap-x-5 gap-y-2.5 text-[11px] sm:text-sm md:text-lg font-black uppercase tracking-[0.14em] sm:tracking-[0.2em] md:tracking-[0.25em]">
              <a href="https://github.com/MANAV0060" target="_blank" rel="noopener noreferrer" className="hover:opacity-50 transition-opacity"><span className='flex items-center justify-end'>GitHub <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 21 21" fill="none"><path d="M1.81213 19.1203L19.4395 1.43779M5.76584 1.24781L19.6484 1.2279L19.6922 15.1104" stroke="#101010" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"></path></svg></span></a>
              <a href="https://www.linkedin.com/in/manav-singh-196a27399/" target="_blank" rel="noopener noreferrer" className="hover:opacity-50 transition-opacity"><span className='flex items-center justify-end'>LinkedIn <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 21 21" fill="none"><path d="M1.81213 19.1203L19.4395 1.43779M5.76584 1.24781L19.6484 1.2279L19.6922 15.1104" stroke="#101010" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"></path></svg></span></a>
              <a href="https://www.hackerrank.com/profile/manavsingh060" target="_blank" rel="noopener noreferrer" className="hover:opacity-50 transition-opacity"><span className='flex items-center justify-end'>HackerRank <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 21 21" fill="none"><path d="M1.81213 19.1203L19.4395 1.43779M5.76584 1.24781L19.6484 1.2279L19.6922 15.1104" stroke="#101010" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"></path></svg></span></a>
              <a href="https://www.instagram.com/manav_singh_060?igsh=MWNiYTZwdnAwaXQwcg==" target="_blank" rel="noopener noreferrer" className="hover:opacity-50 transition-opacity"><span className='flex items-center justify-end'>Instagram <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 21 21" fill="none"><path d="M1.81213 19.1203L19.4395 1.43779M5.76584 1.24781L19.6484 1.2279L19.6922 15.1104" stroke="#101010" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"></path></svg></span></a>
              <a href="https://t.me/Manav060" target="_blank" rel="noopener noreferrer" className="hover:opacity-50 transition-opacity"><span className='flex items-center justify-end'>Telegram <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 21 21" fill="none"><path d="M1.81213 19.1203L19.4395 1.43779M5.76584 1.24781L19.6484 1.2279L19.6922 15.1104" stroke="#101010" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"></path></svg></span></a>
            </div>
          </motion.div>
        </div>

        {/* Main Content: Staggered Massive Text with Gooey Effect */}
        <div
          className="relative z-10 flex flex-col w-full flex-grow justify-start py-10 pointer-events-none overflow-visible ml-0 md:-ml-3"
          style={{ filter: `url(#${isMobile ? 'goo-mobile' : 'goo'})` }}
          id="gooey-text"
        >
          {/* MANAV - Top Left-ish */}
          <div className="w-full flex justify-start md:pl-10 pl-0">
            <motion.h1
              initial={{ opacity: 0, scale: 0.8, filter: 'blur(20px)' }}
              whileInView={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 1.5, ease: [0.22, 1, 0.36, 1] }}
              className="text-[19vw] md:text-[16vw] font-black leading-[0.82] tracking-[-0.06em] uppercase select-none matte-metallic-text"
              data-text="Manav"
            >
              Manav
            </motion.h1>
          </div>

          {/* SINGH - Bottom Right-ish */}
          <div className="w-full flex justify-end md:pr-10 pr-0 -mt-[1vw]">
            <motion.h1
              initial={{ opacity: 0, scale: 0.8, filter: 'blur(20px)' }}
              whileInView={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 1.5, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="text-[19vw] md:text-[16vw] font-black leading-[0.82] tracking-[-0.028em] uppercase select-none matte-metallic-text mr-0 md:-mr-4"
              data-text="Singh"
            >
              Singh
            </motion.h1>
          </div>
        </div>

        {/* SVG Filter for Gooey Effect */}
        <svg style={{ position: 'absolute', width: 0, height: 0 }}>
          <defs>
            {/* Desktop filter - Stronger effect for large text */}
            <filter id="goo">
              <feGaussianBlur in="SourceGraphic" stdDeviation="12" result="blur" />
              <feColorMatrix in="blur" mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 25 -12" result="goo" />
              <feComposite in="SourceGraphic" in2="goo" operator="atop" />
            </filter>

            {/* Mobile filter - Much softer effect for small text */}
            <filter id="goo-mobile">
              <feGaussianBlur in="SourceGraphic" stdDeviation="3" result="blur" />
              <feColorMatrix in="blur" mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 8 -3" result="goo" />
              <feComposite in="SourceGraphic" in2="goo" operator="atop" />
            </filter>
          </defs>
        </svg>

        {/* Footer Bottom Bar */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 1, delay: 0.5 }}
          className="relative z-20 pt-6 md:pt-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-6 md:gap-4 text-[8px] md:text-[9px] uppercase tracking-[0.3em] md:tracking-[0.4em] font-black text-black/70"
        >
          <div className="flex items-start md:items-center gap-3 md:gap-4 flex-shrink-0">
            <span className="leading-relaxed">Mumbai, Maharashtra, India</span>
          </div>
          <div className="text-left md:text-right leading-relaxed opacity-50 w-full md:w-auto">
            © 2026 Manav Singh. All Rights Reserved.
          </div>
        </motion.div>

        {/* Decorative SVGs with Scroll-based Reveal */}
        {/* Bottom Left SVG */}
        <div className="absolute top-[70%] md:top-[50%] md:-left-45 -left-36 z-5 rotate-90 pointer-events-none w-80 md:w-xl">
          <div className="footer-svg-left" style={{ clipPath: 'inset(0 0 0 100%)' }}>
            <FooterSvg src={'/images/footer/footer svg left part.svg'} />
          </div>
        </div>

        {/* Top Right SVG */}
        <div className="absolute top-1/2 -right-36 md:-right-50 z-5 rotate-90 pointer-events-none w-80 md:w-xl">
          <div className="footer-svg-right" style={{ clipPath: 'inset(0 100% 0 0)' }}>
            <FooterSvg src={'/images/footer/footer svg right part.svg'} />
          </div>
        </div>
      </div>

      <style dangerouslySetInnerHTML={{
        __html: `
        .matte-metallic-text {
          background: linear-gradient(
            170deg,
            #444 0%,
            #222 30%,
            #000 45%,
            #111 55%,
            #333 70%,
            #555 100%
          );
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          position: relative;
          display: inline-block;
          transform-style: preserve-3d;
        }
        
        /* Desktop shadows */
        @media (min-width: 768px) {
          .matte-metallic-text {
            filter: 
              drop-shadow(0 10px 20px rgba(0,0,0,0.5))
              drop-shadow(0 -2px 2px rgba(255,255,255,0.15));
          }
          
          .matte-metallic-text::before {
            content: attr(data-text);
            position: absolute;
            left: 0;
            top: 0;
            z-index: -1;
            background: linear-gradient(
              135deg,
              rgba(255,255,255,0.2) 0%,
              transparent 25%,
              transparent 75%,
              rgba(255,255,255,0.1) 100%
            );
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
            filter: blur(1px);
          }

          .matte-metallic-text::after {
            content: attr(data-text);
            position: absolute;
            left: 4px;
            top: 4px;
            z-index: -2;
            color: rgba(0,0,0,0.4);
            -webkit-text-fill-color: rgba(0,0,0,0.4);
            filter: blur(8px);
          }
        }
        
        /* Mobile adjustments - reduce shadows and effects */
        @media (max-width: 767px) {
          .matte-metallic-text {
            filter: 
              drop-shadow(0 4px 8px rgba(0,0,0,0.3))
              drop-shadow(0 -1px 1px rgba(255,255,255,0.1));
            background: linear-gradient(
              170deg,
              #333 0%,
              #1a1a1a 30%,
              #000 45%,
              #0a0a0a 55%,
              #2a2a2a 70%,
              #444 100%
            );
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
          }
          
          .matte-metallic-text::before {
            content: attr(data-text);
            position: absolute;
            left: 0;
            top: 0;
            z-index: -1;
            background: linear-gradient(
              135deg,
              rgba(255,255,255,0.15) 0%,
              transparent 30%,
              transparent 70%,
              rgba(255,255,255,0.08) 100%
            );
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
            filter: blur(0.5px);
          }

          .matte-metallic-text::after {
            content: attr(data-text);
            position: absolute;
            left: 2px;
            top: 2px;
            z-index: -2;
            color: rgba(0,0,0,0.3);
            -webkit-text-fill-color: rgba(0,0,0,0.3);
            filter: blur(4px);
          }
        }
      `}} />
    </section>
  );
};