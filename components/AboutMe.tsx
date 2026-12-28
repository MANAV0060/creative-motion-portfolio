
import React, { useRef } from 'react';
import { motion, useScroll, useTransform, useSpring } from 'motion/react';
import { LucideArrowDown } from 'lucide-react';

const IMAGES = [
  '/images/1.webp',
  '/images/2.webp',
  '/images/3.webp',
  '/images/4.webp',
  '/images/5.webp',
  '/images/6.webp',
  '/images/7.webp',
  '/images/8.webp',
];

export const AboutMe: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"]
  });

  // Smooth out the scroll progress (settles cleanly without lingering micro-updates)
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 110,
    damping: 34,
    restDelta: 0.01
  });

  return (
    <div id="about-me" className="bg-gradient-to-b from-[#dbdbdb] to-white text-black selection:bg-black selection:text-white px-4 sm:px-8 md:px-20 lg:px-40 overflow-x-clip">
      {/* Scroll Animation Section */}
      <section ref={containerRef} className="relative h-[400vh]">
        <div className="sticky top-0 h-screen w-full overflow-hidden flex items-center justify-center">
          
          {/* Background Text that fades in/out */}
          <motion.div 
            style={{ 
              opacity: useTransform(smoothProgress, [0, 0.2, 0.6, 0.75], [0, 1, 1, 0]),
              scale: useTransform(smoothProgress, [0, 0.75], [0.8, 1.1])
            }}
            className="absolute inset-0 flex items-center justify-center pointer-events-none"
          >
            <h2 className="text-[15vw] font-anton font-bold opacity-[0.03] leading-none text-center select-none uppercase">
              CREATIVE<br />VISION<br />BEYOND
            </h2>
          </motion.div>

          {/* Personal Info Overlay - Appears after animation */}
          <div className="absolute inset-0 z-40 pointer-events-none">
            <motion.div
              style={{ 
                opacity: useTransform(smoothProgress, [0.7, 0.8], [0, 1]),
              }}
              className="w-full h-full relative p-5 sm:p-8 md:p-16 flex flex-col justify-between isolate"
            >
              {/* Top Left: Name */}
              <motion.div
                style={{ 
                  x: useTransform(smoothProgress, [0.7, 0.9], ["-10%", "0%"]),
                }}
                className="text-black mix-blend-difference"
              >
                <h2 className="text-[13vw] sm:text-[14vw] md:text-[9vw] font-anton tracking-tight leading-[0.9] uppercase">
                  LET'S COOK<br />SOMETHING
                </h2>
              </motion.div>

              {/* Bottom Right: Description */}
              <motion.div
                style={{ 
                  x: useTransform(smoothProgress, [0.7, 0.9], ["10%", "0%"]),
                }}
                className="self-end text-right max-w-[92%] sm:max-w-lg md:max-w-2xl text-black mix-blend-difference"
              >
                <div className="space-y-3 sm:space-y-4 md:space-y-6">
                  <div className="h-[1px] w-16 md:w-32 bg-black ml-auto" />
                  <p className="text-xl sm:text-2xl md:text-5xl font-playfair italic leading-[1.15]">
                    "Hii! I'm a Creative Developer building high-end digital experiences with code and motion."
                  </p>
                  <div className="space-y-2">
                    <p className="text-[10px] uppercase tracking-[0.4em] font-bold opacity-60">Expertise</p>
                    <p className="text-[10px] md:text-xs uppercase tracking-[0.25em] leading-relaxed opacity-80">
                      Interactive Storytelling / 3D Web / Immersive Experiences / Creative Engineering / Performance Optimization / Cross-Platform Apps / Solution Architecture
                    </p>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          </div>

          {/* Animated Images Container */}
          <div className="relative w-full h-full">
            {IMAGES.map((src, index) => (
              <ScrollImage 
                key={index} 
                src={src} 
                index={index} 
                total={IMAGES.length} 
                progress={smoothProgress} 
              />
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

interface ScrollImageProps {
  src: string;
  index: number;
  total: number;
  progress: any;
}

function ScrollImage({ src, index, total, progress }: ScrollImageProps) {
  // Unique starting angle for each image to distribute them
  const startAngle = (index / total) * Math.PI * 2;
  
  // Spiral Logic:
  // 1. Angle increases significantly for multiple revolutions
  const angle = useTransform(progress, [0, 0.8], [startAngle, startAngle + Math.PI * 6]);
  
  // 2. Radius starts large and shrinks to zero at the center
  const radius = useTransform(progress, [0, 0.7, 0.8], [200, 0, 0]);

  // Combine angle and radius into X and Y coordinates
  const x = useTransform([angle, radius], ([a, r]) => `${Math.cos(a as number) * (r as number)}%`);
  const y = useTransform([angle, radius], ([a, r]) => `${Math.sin(a as number) * (r as number)}%`);

  const scale = useTransform(progress, 
    [0, 0.2, 0.7, 0.8], 
    [0.4, 0.7, 1, 1.1]
  );

  const opacity = useTransform(progress, 
    [0, 0.1], 
    [0, 1]
  );

  // Stacking effect
  const zIndex = index;

  return (
    <motion.div
      style={{
        x,
        y,
        scale,
        opacity,
        zIndex,
        position: 'absolute',
        top: '50%',
        left: '50%',
        marginTop: 'calc(-1 * min(38vw, 25vh))',
        marginLeft: 'calc(-1 * min(28.5vw, 18.75vh))',
        width: 'min(57vw, 37.5vh)',
        height: 'min(76vw, 50vh)',
      }}
      className="shadow-2xl rounded-sm overflow-hidden border border-black/5 bg-white will-change-transform"
    >
      <img 
        src={src} 
        alt={`About ${index}`} 
        loading="eager"
        decoding="async"
        className="w-full h-full object-cover grayscale hover:grayscale-0 transition-all duration-700"
        referrerPolicy="no-referrer"
      />
      <div className="absolute inset-0 bg-black/5 hover:bg-transparent transition-colors duration-500" />
    </motion.div>
  );
}
