import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';

export const Cursor: React.FC = () => {
  const cursorRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLDivElement>(null);
  const pos = useRef({ x: 0, y: 0 });
  const mouse = useRef({ x: 0, y: 0 });
  const baseScale = useRef(0.12); // Base scale for 12px (100 * 0.12 = 12)
  const isProjectHover = useRef(false);
  const speed = 0.15; // Inertia speed

  useEffect(() => {
    // Set initial position
    pos.current.x = window.innerWidth / 2;
    pos.current.y = window.innerHeight / 2;
    mouse.current.x = pos.current.x;
    mouse.current.y = pos.current.y;

    const handleMouseMove = (e: MouseEvent) => {
      mouse.current.x = e.clientX;
      mouse.current.y = e.clientY;
      if (cursorRef.current) {
        cursorRef.current.style.opacity = "1";
      }
    };

    window.addEventListener('mousemove', handleMouseMove);

    const xSet = gsap.quickSetter(cursorRef.current, "x", "px");
    const ySet = gsap.quickSetter(cursorRef.current, "y", "px");
    const skewSet = gsap.quickSetter(cursorRef.current, "skewX", "deg");

    gsap.set(cursorRef.current, { opacity: 1, x: window.innerWidth / 2, y: window.innerHeight / 2 });

    const ticker = () => {
      const dt = 1.0 - Math.pow(1.0 - speed, gsap.ticker.deltaRatio());
      
      const currentSpeed = isProjectHover.current ? 0.1 : speed;
      const effectiveDt = 1.0 - Math.pow(1.0 - currentSpeed, gsap.ticker.deltaRatio());

      pos.current.x += (mouse.current.x - pos.current.x) * effectiveDt;
      pos.current.y += (mouse.current.y - pos.current.y) * effectiveDt;
      
      xSet(pos.current.x);
      ySet(pos.current.y);

      const vx = (mouse.current.x - pos.current.x) * 0.15;
      const vy = (mouse.current.y - pos.current.y) * 0.15;
      const velocity = Math.sqrt(vx * vx + vy * vy);
      
      skewSet(gsap.utils.clamp(-15, 15, vx));
      
      const stretchX = 1 + gsap.utils.clamp(0, 0.5, velocity * 0.05);
      const stretchY = 1 - gsap.utils.clamp(0, 0.3, velocity * 0.05);
      
      const rotation = isProjectHover.current ? 0 : Math.atan2(vy, vx) * (180 / Math.PI);

      gsap.set(cursorRef.current, {
        scaleX: baseScale.current * stretchX,
        scaleY: baseScale.current * stretchY,
        rotation: rotation
      });
    };

    gsap.ticker.add(ticker);

    const handleLinkEnter = () => {
      gsap.to(baseScale, {
        current: 0.3, // 100 * 0.3 = 30px
        duration: 0.3,
        overwrite: "auto"
      });
      gsap.to(cursorRef.current, {
        backgroundColor: "white",
        mixBlendMode: "difference",
        duration: 0.3,
        overwrite: "auto"
      });
    };

    const handleProjectEnter = () => {
      isProjectHover.current = true;
      gsap.to(baseScale, {
        current: 0.8, // 100 * 0.8 = 80px
        duration: 0.4,
        ease: "power3.out",
        overwrite: "auto"
      });
      gsap.to(cursorRef.current, {
        backgroundColor: "black",
        mixBlendMode: "normal",
        duration: 0.4,
        overwrite: "auto"
      });
      gsap.to(labelRef.current, {
        opacity: 1,
        scale: 1,
        duration: 0.3
      });
    };

    const handleLeave = () => {
      isProjectHover.current = false;
      gsap.to(baseScale, {
        current: 0.12,
        duration: 0.3,
        overwrite: "auto"
      });
      gsap.to(cursorRef.current, {
        backgroundColor: "black",
        mixBlendMode: "normal",
        duration: 0.3,
        overwrite: "auto"
      });
      gsap.to(labelRef.current, {
        opacity: 0,
        scale: 0, // Reset scale to 0 to ensure it disappears
        duration: 0.2,
        overwrite: "auto"
      });
    };

    const handleCursorReset = () => {
      // Immediately reset cursor state without animation
      isProjectHover.current = false;
      baseScale.current = 0.12;
      gsap.set(baseScale, { current: 0.12 });
      gsap.set(cursorRef.current, {
        backgroundColor: "black",
        mixBlendMode: "normal",
        scaleX: 0.12,
        scaleY: 0.12,
        rotation: 0
      });
      gsap.set(labelRef.current, {
        opacity: 0,
        scale: 0
      });
    };

    const handleOver = (e: MouseEvent) => {
      const target = (e.target as HTMLElement)?.closest('a, button, .cursor-pointer');
      const related = (e.relatedTarget as HTMLElement)?.closest('a, button, .cursor-pointer');
      if (target && target !== related) handleLinkEnter();
    };

    const handleOut = (e: MouseEvent) => {
      const target = (e.target as HTMLElement)?.closest('a, button, .cursor-pointer');
      const related = (e.relatedTarget as HTMLElement)?.closest('a, button, .cursor-pointer');
      if (target && target !== related) handleLeave();
    };

    window.addEventListener('PROJECT_HOVER_START', handleProjectEnter);
    window.addEventListener('PROJECT_HOVER_END', handleLeave);
    window.addEventListener('CURSOR_RESET', handleCursorReset);

    document.addEventListener('mouseover', handleOver);
    document.addEventListener('mouseout', handleOut);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('PROJECT_HOVER_START', handleProjectEnter);
      window.removeEventListener('PROJECT_HOVER_END', handleLeave);
      window.removeEventListener('CURSOR_RESET', handleCursorReset);
      document.removeEventListener('mouseover', handleOver);
      document.removeEventListener('mouseout', handleOut);
      gsap.ticker.remove(ticker);
    };
  }, []);

  return (
    <div
      ref={cursorRef}
      className="fixed top-0 left-0 w-25 h-25 bg-black rounded-full pointer-events-none z-9999 border-8 border-white flex items-center justify-center"
      style={{
        transform: 'translate(-50%, -50%)',
        backfaceVisibility: 'hidden',
        opacity: 1
      }}
    >
      <div 
        ref={labelRef}
        className="text-[10px] font-black uppercase tracking-[0.2em] opacity-0 scale-50 text-white leading-none"
      >
        View
      </div>
    </div>
  );
};
