"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

interface GooeyTextProps {
  texts: string[];
  morphTime?: number;
  cooldownTime?: number;
  className?: string;
  textClassName?: string;
}

export function GooeyText({
  texts,
  morphTime = 1,
  cooldownTime = 0.25,
  className,
  textClassName
}: GooeyTextProps) {
  const text1Ref = React.useRef<HTMLSpanElement>(null);
  const text2Ref = React.useRef<HTMLSpanElement>(null);
  const [hasMorphed, setHasMorphed] = React.useState(false);

  React.useEffect(() => {
    let textIndex = 0;
    let time = new Date();
    let morph = 0;
    let cooldown = cooldownTime;
    let animationFrameID: number;

    const setMorph = (fraction: number) => {
      if (text1Ref.current && text2Ref.current) {
        text2Ref.current.style.filter = `blur(${Math.min(8 / fraction - 8, 100)}px)`;
        text2Ref.current.style.opacity = `${Math.pow(fraction, 0.4) * 100}%`;

        fraction = 1 - fraction;
        text1Ref.current.style.filter = `blur(${Math.min(8 / fraction - 8, 100)}px)`;
        text1Ref.current.style.opacity = `${Math.pow(fraction, 0.4) * 100}%`;
      }
    };

    const doCooldown = () => {
      morph = 0;
      if (text1Ref.current && text2Ref.current) {
        text2Ref.current.style.filter = "";
        text2Ref.current.style.opacity = "100%";
        text1Ref.current.style.filter = "";
        text1Ref.current.style.opacity = "0%";
      }
    };

    function animate() {
      if (hasMorphed) return;
      
      animationFrameID = requestAnimationFrame(animate);
      const newTime = new Date();
      const dt = (newTime.getTime() - time.getTime()) / 1000;
      time = newTime;

      cooldown -= dt;

      if (cooldown <= 0) {
        morph += dt;
        let fraction = morph / morphTime;

        if (fraction >= 1) {
          fraction = 1;
          setMorph(fraction);
          setHasMorphed(true);
          cancelAnimationFrame(animationFrameID);
          return;
        }

        setMorph(fraction);
      } else {
        doCooldown();
      }
    }

    if (!hasMorphed) {
      if (text1Ref.current && text2Ref.current) {
        text1Ref.current.textContent = texts[0];
        text2Ref.current.textContent = texts[1] || texts[0];
      }
      animate();
    }

    return () => {
      if (animationFrameID) cancelAnimationFrame(animationFrameID);
    };
  }, [texts, morphTime, cooldownTime, hasMorphed]);

  return (
    <div className={cn("relative h-80 flex items-center justify-center filter", className)}>
      <svg className="absolute h-0 w-0" aria-hidden="true" focusable="false">
        <defs>
          <filter id="threshold">
            <feColorMatrix
              in="SourceGraphic"
              type="matrix"
              values="1 0 0 0 0
                      0 1 0 0 0
                      0 0 1 0 0
                      0 0 0 255 -140"
            />
          </filter>
        </defs>
      </svg>

      <div
        className="flex items-center justify-center"
        style={{ filter: "url(#threshold) blur(0.6px)" }}
      >
        <span
          ref={text1Ref}
          className={cn(
            "absolute inline-block select-none text-center text-6xl md:text-[8vw] font-black uppercase leading-none tracking-tighter transition-all duration-300",
            textClassName
          )}
          style={{
            textShadow: "1px 1px 1px rgba(255,255,255,0.1), -1px -1px 1px rgba(0,0,0,0.5)",
            color: "#0a0a0a",
            background: "linear-gradient(135deg, #1a1a1a 0%, #0a0a0a 50%, #000000 100%)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent"
          }}
        />
        <span
          ref={text2Ref}
          className={cn(
            "absolute inline-block select-none text-center text-6xl md:text-[8vw] font-black uppercase leading-none tracking-tighter transition-all duration-300",
            textClassName
          )}
          style={{
            textShadow: "1px 1px 1px rgba(255,255,255,0.1), -1px -1px 1px rgba(0,0,0,0.5)",
            color: "#0a0a0a",
            background: "linear-gradient(135deg, #1a1a1a 0%, #0a0a0a 50%, #000000 100%)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent"
          }}
        />
      </div>
    </div>
  );
}
