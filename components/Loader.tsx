
import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { audioManager } from '../lib/audioManager';

interface LoaderProps {
  onComplete: () => void;
  isLoading?: boolean;
}

interface RingProps {
  text: string;
  radius: number;
  yOffset: number;
  fontSize: string;
  fontWeight: number | string;
  opacity?: number;
  rotationSpeed?: number;
}

const TextRing: React.FC<RingProps> = ({ text, radius, yOffset, fontSize, fontWeight, opacity = 1 }) => {
  const chars = [...text];
  const spacing = fontSize === "42px" ? 32 : 12; 
  
  return (
    <div 
      className="absolute inset-0 pointer-events-none"
      style={{ 
        transform: `translateY(${yOffset}px)`,
        transformStyle: 'preserve-3d'
      }}
    >
      {chars.map((char, i) => {
        const angle = (360 / chars.length) * i;
        const initialX = (i - chars.length / 2) * spacing;
        
        return (
          <div
            key={i}
            className="absolute top-1/2 left-1/2 char-unit text-black"
            data-angle={angle}
            data-radius={radius}
            data-x={initialX}
            style={{
              fontSize,
              fontWeight,
              opacity,
              transformStyle: 'preserve-3d',
              transformOrigin: 'center center',
              transform: `translate(-50%, -50%) rotateY(${angle}deg) translateZ(${radius}px)`,
              whiteSpace: 'pre',
              display: 'inline-block'
            }}
          >
            {char}
          </div>
        );
      })}
    </div>
  );
};

export const Loader: React.FC<LoaderProps> = ({ onComplete, isLoading = true }) => {
  const [progress, setProgress] = useState(0);
  const [showAudioPrompt, setShowAudioPrompt] = useState(false);
  const [hasStartedAnimation, setHasStartedAnimation] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const masterRingRef = useRef<HTMLDivElement>(null);
  const tiltRef = useRef<HTMLDivElement>(null);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);

  const startLoaderAnimation = (withAudio: boolean) => {
    audioManager.setMuted(!withAudio);
    setShowAudioPrompt(false);
    setHasStartedAnimation(true);
    // Reset cursor state after interaction
    window.dispatchEvent(new CustomEvent('PROJECT_HOVER_END'));
  };

  useEffect(() => {
    if (!hasStartedAnimation) {
      setShowAudioPrompt(true);
      return;
    }

    const ctx = gsap.context(() => {
      // 1. Initial Setup
      // We override the final state with the initial offscreen state
      gsap.set('.char-unit', {
        opacity: 0,
        transform: (i, target) => {
          const xPos = parseFloat(target.getAttribute('data-x') || '0');
          const isLeft = xPos < 0;
          const startX = isLeft ? xPos - 1800 : xPos + 1800;
          return `translate(-50%, -50%) translateX(${startX}px) rotateY(0deg) translateZ(0px)`;
        }
      });

      const tl = gsap.timeline({
        onComplete: () => {
          gsap.to(masterRingRef.current, {
            rotateY: 360,
            duration: 40,
            ease: 'none',
            repeat: -1,
          });
        }
      });
      timelineRef.current = tl;

      // Initial tilt for perspective and slant
      gsap.set(tiltRef.current, { rotateX: 15, rotateY: -5, rotateZ: -6 });

      // Mouse move listener for tilting
      const handleMouseMove = (e: MouseEvent) => {
        const { clientX, clientY } = e;
        const { innerWidth, innerHeight } = window;
        
        // Normalized coordinates (-1 to 1)
        const x = (clientX / innerWidth - 0.5) * 2;
        const y = (clientY / innerHeight - 0.5) * 2;

        // Animate tilt
        // rotateX: tilting up/down (y-axis movement)
        // rotateY: tilting left/right (x-axis movement)
        gsap.to(tiltRef.current, {
          rotateX: 15 - y * 20, 
          rotateY: -5 + x * 20, 
          duration: 0.8,
          ease: "power2.out"
        });
      };

      window.addEventListener('mousemove', handleMouseMove);

      // 2. Stuttering Fly-in (Rhythmic surges)
      const stutterSteps = [
        { offset: 1200, dur: 0.3 },
        { offset: 800, dur: 0.25 },
        { offset: 500, dur: 0.25 },
        { offset: 250, dur: 0.25 },
        { offset: 0, dur: 0.4 }
      ];

      stutterSteps.forEach((step, index) => {
        tl.to('.char-unit', {
          transform: (i, target) => {
            const xPos = parseFloat(target.getAttribute('data-x') || '0');
            const isLeft = xPos < 0;
            const x = isLeft ? xPos - step.offset : xPos + step.offset;
            return `translate(-50%, -50%) translateX(${x}px) rotateY(0deg) translateZ(0px)`;
          },
          opacity: 1,
          duration: step.dur,
          ease: "power2.out",
        }, index === 0 ? 0 : "+=0.06");
      });

      // 3. Final Morph: Straight Line -> 3D Ring
      tl.to('.char-unit', {
        transform: (i, target) => {
          const angle = target.getAttribute('data-angle');
          const radius = target.getAttribute('data-radius');
          return `translate(-50%, -50%) rotateY(${angle}deg) translateZ(${radius}px)`;
        },
        duration: 3,
        ease: "expo.inOut",
        stagger: {
          amount: 1.8,
          from: "center"
        }
      }, "+=0.4");

      // Progress animation
      // We'll let the progress reach 100% naturally over 5s
      // but wait for isLoading to be false before completing
      gsap.to({}, {
        duration: 5,
        onUpdate: function() {
          const val = Math.round(this.progress() * 99);
          setProgress(val);
        },
        onComplete: () => {
          const checkLoading = () => {
            if (!isLoading) {
              setProgress(100);
              gsap.to(containerRef.current, {
                opacity: 0,
                duration: 1.2,
                ease: 'power4.inOut',
                onComplete: onComplete,
              });
            } else {
              // Wait for assets to load
              gsap.delayedCall(0.5, checkLoading);
            }
          };
          checkLoading();
        }
      });

      return () => {
        window.removeEventListener('mousemove', handleMouseMove);
      };
    }, containerRef);

    return () => ctx.revert();
  }, [onComplete, hasStartedAnimation, isLoading]);

  return (
    <div 
      ref={containerRef}
      className="fixed inset-0 z-[100] flex items-center justify-center bg-[#f8f8f8] overflow-hidden cursor-none"
      style={{ fontFamily: 'Inter, Helvetica, sans-serif' }}
    >
      {showAudioPrompt ? (
        <div className="z-[110] flex flex-col items-center gap-8 p-8 text-center pointer-events-auto cursor-none">
          <h2 className="text-2xl font-black uppercase tracking-tighter">Sound Experience?</h2>
          <div className="flex gap-4">
            <button 
              onClick={() => startLoaderAnimation(true)}
              className="px-8 py-3 bg-black text-white hover:bg-gray-800 transition-colors font-bold uppercase text-sm tracking-widest"
            >
              Enable
            </button>
            <button 
              onClick={() => startLoaderAnimation(false)}
              className="px-8 py-3 border-2 border-black text-black hover:bg-black hover:text-white transition-all font-bold uppercase text-sm tracking-widest"
            >
              Skip
            </button>
          </div>
        </div>
      ) : (
        <div className="relative w-[500px] h-[500px] perspective-[1200px] flex items-center justify-center">
          <div ref={tiltRef} className="relative w-full h-full transform-style-3d flex items-center justify-center">
            <div 
              ref={masterRingRef} 
              className="relative w-full h-full transform-style-3d flex items-center justify-center"
            >
            {/* Top Ring - Lighter/Smaller */}
            <TextRing 
              text="CREATIVE DESIGN · MOTION · EXPERIENCE · " 
              radius={160} 
              yOffset={-60} 
              fontSize="12px" 
              fontWeight={400} 
              opacity={0.4} 
            />

            {/* Middle Ring - Main bold text from image */}
            <TextRing 
              text="DESIGN THAT CHANGES THE WORLD · " 
              radius={180} 
              yOffset={0} 
              fontSize="42px" 
              fontWeight={900} 
            />

            {/* Bottom Ring - Secondary information */}
            <TextRing 
              text="UX/UI DESIGN · FRONTEND · DEVELOPER · " 
              radius={160} 
              yOffset={60} 
              fontSize="14px" 
              fontWeight={500} 
              opacity={0.6} 
            />
          </div>
        </div>

          {/* Centered Progress Percentage at the bottom */}
          <div className="absolute bottom-10 w-full text-center text-black text-2xl font-black tracking-tighter">
            {progress}%
          </div>
        </div>
      )}
    </div>
  );
};
