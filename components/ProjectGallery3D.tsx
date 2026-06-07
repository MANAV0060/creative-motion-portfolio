
import React, { useRef, useState, useMemo, Suspense, useEffect, useLayoutEffect } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { InView } from 'react-intersection-observer';
import { Howl, Howler } from 'howler';
import { 
  Text, 
  Image, 
  Html,
  PerspectiveCamera
} from '@react-three/drei';
import * as THREE from 'three';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { audioManager } from '../lib/audioManager';

// Register GSAP plugin
if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}
const projects = [
  {
    title: "ARZEN",
    category: "FULL STACK DEVELOPMENT",
    image: "/images/arzen.png",
    year: "2025",
    description: "A deep dive into generative art and interactive shaders.",
    link: "arzen"
  },
  {
    title: "DYNAMIC PRICING",
    category: "FULL STACK DEVELOPMENT",
    image: "/images/dp.png",
    year: "2025",
    description: "Exploring the intersection of physics and digital motion.",
    link: "dp"
  },
  {
    title: "NOVO",
    category: "FLUTTER APP",
    image: "/images/novo.png",
    year: "2025",
    description: "Modern design systems for complex data visualization.",
    link: "novo"
  },
  {
    title: "Inseat",
    category: "ARCHITECTURAL",
    image: "/images/novo.png",
    year: "2025",
    description: "Minimalist architectural concepts in virtual space.",
    link: "novousher"
  }
];

const WallCanvas = ({ project, index, onHover, isMobile }: { project: any, index: number, onHover: (hovered: boolean) => void, isMobile?: boolean }) => {
  const isLeft = index % 2 === 0;
  const xPos = isLeft ? -4.5 : 4.5;
  const zPos = -index * 12 - 10;
  const rotationY = isLeft ? Math.PI / 2 : -Math.PI / 2;

  const textGroupRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    // Determine opacity based on true 3D distance to the canvas
    const distToCanvas = state.camera.position.distanceTo(new THREE.Vector3(xPos, 0, zPos));
    let targetOpacity = 0;
    
    // Fade in text as camera gets close and squares up with the wall
    if (distToCanvas <= 12) {
       if (distToCanvas > 8) targetOpacity = 1 - (distToCanvas - 8) / 4; 
       else targetOpacity = 1;
    }

    if (textGroupRef.current) {
      textGroupRef.current.traverse((child: any) => {
        if (child.isMesh && child.material) {
          child.material.opacity = THREE.MathUtils.lerp(child.material.opacity || 0, targetOpacity, 0.1);
          child.material.transparent = true;
        }
      });
    }
  });

  const textX = isMobile ? 0 : (isLeft ? 3.5 : -3.5);
  const textYOffset = isMobile ? -3.5 : 0;
  const anchor = isMobile ? "center" : (isLeft ? "left" : "right");
  const textAlignStr = isMobile ? "center" : (isLeft ? "left" : "right");
  const textOffsetX = isMobile ? 0 : (isLeft ? -1 : 1);

  return (
    <group 
      position={[xPos, isMobile ? 1.4 : 0, zPos]} 
      rotation={[0, rotationY, 0]}
      onClick={(e) => {
        e.stopPropagation();
        if (project.link) {
          // Push state for route navigation instead of hash
          window.history.pushState({}, '', `/${project.link}`);
          
          // Reset cursor state
          window.dispatchEvent(new CustomEvent('PROJECT_HOVER_END'));
          
          // Note: By using hash navigation, the ProjectGallery3D component 
          // might unmount depending on your App.tsx logic. 
          // If the audio stops, it's because the 'unload()' in the cleanup 
          // function of ProjectGallery3D is being called.
        }
      }}
      onPointerOver={() => {
        onHover(true);
        window.dispatchEvent(new CustomEvent('PROJECT_HOVER_START'));
      }}
      onPointerOut={() => {
        onHover(false);
        window.dispatchEvent(new CustomEvent('PROJECT_HOVER_END'));
      }}
    >
      {/* Frame */}
      <mesh castShadow>
        <boxGeometry args={[4.2, 5.2, 0.2]} />
        <meshStandardMaterial color="#fff" roughness={0.1} metalness={0.2} />
      </mesh>
      
      {/* Canvas / Image */}
      <Suspense fallback={<meshStandardMaterial color="#eee" />}>
        <Image 
          url={project.image} 
          scale={[4, 5]} 
          position={[0, 0, 0.11]} 
          transparent
        />
      </Suspense>

      {/* Simple point light for the canvas */}
      <pointLight
        position={[0, 2, 2]}
        intensity={1}
        distance={10}
        color="#fff"
      />

      {/* Dynamic Museum Wall Text - positioned for desktop and mobile */}
      <group position={[textX, textYOffset, 0.15]} ref={textGroupRef}>
        {/* Top Boundary Line - Desktop only */}
        {!isMobile && (
          <mesh position={[textOffsetX + (isLeft ? 0.75 : -0.75), 1.8, 0]}>
            <planeGeometry args={[1.5, 0.015]} />
            <meshBasicMaterial color="#111" transparent opacity={0.8} />
          </mesh>
        )}
        
        {/* Title */}
        {/* Title */}
        <Text fontSize={isMobile ? 0.45 : 0.35} color="#111" anchorX={anchor} anchorY="top" position={[textOffsetX,isMobile ? 0.95 : 1.5, 0]} outlineWidth={0.005} outlineColor="#111">
          {project.title}
        </Text>

        {/* Category & Specs */}
        <Text fontSize={isMobile ? 0.16 : 0.12} color="#666" anchorX={anchor} anchorY="top" position={[textOffsetX, isMobile ? 0.38 : 1.05, 0]} letterSpacing={0.1}>
          {project.category} / {project.year}
        </Text>

        {/* Description */}
        <Text fontSize={isMobile ? 0.18 : 0.15} color="#444" anchorX={anchor} anchorY="top" position={[textOffsetX, isMobile ? 0.15 : 0.75, 0]} maxWidth={isMobile ? 4.0 : 2.2} lineHeight={1.5} textAlign={textAlignStr}>
          {project.description}
        </Text>

        {/* Click to Explore Button/Pill */}
        <group position={[textOffsetX + (isMobile ? 0 : isLeft ? 1 : -1), isMobile ? -0.6 : -0.2, 0]}>
          {!isMobile && (
            <mesh position={[0, 0, -0.01]}>
               <planeGeometry args={[2, 0.35]} />
               <meshBasicMaterial color="#111" transparent opacity={0.8} />
            </mesh>
          )}
          <Text fontSize={isMobile ? 0.15 : 0.11} color={isMobile ? "#111" : "#fff"} anchorX="center" anchorY="middle" position={[0, 0, 0]} letterSpacing={0.15} outlineWidth={0.005} outlineColor={isMobile ? "#111" : "#fff"}>
            CLICK TO VIEW STUDY ↗
          </Text>
        </group>
      </group>
    </group>
  );
};

const Hallway = () => {
  const hallwayLength = projects.length * 12 + 60;
  
  return (
    <group>
      {/* Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -5, -hallwayLength / 2 + 20]}>
        <planeGeometry args={[12, hallwayLength]} />
        <meshStandardMaterial color="#ffffff" roughness={1} metalness={0} />
      </mesh>
      
      {/* Baseboards */}
      <mesh position={[-5.95, -4.8, -hallwayLength / 2 + 20]}>
        <boxGeometry args={[0.1, 0.4, hallwayLength]} />
        <meshStandardMaterial color="#f0f0f0" />
      </mesh>
      <mesh position={[5.95, -4.8, -hallwayLength / 2 + 20]}>
        <boxGeometry args={[0.1, 0.4, hallwayLength]} />
        <meshStandardMaterial color="#f0f0f0" />
      </mesh>
      
      {/* Ceiling */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 5, -hallwayLength / 2 + 20]}>
        <planeGeometry args={[12, hallwayLength]} />
        <meshStandardMaterial color="#ffffff" roughness={1} metalness={0} />
      </mesh>

      {/* Ceiling Lights */}
      {projects.map((_, i) => (
        <group key={`light-${i}`} position={[0, 4.9, -i * 12 - 10]}>
          <mesh>
            <boxGeometry args={[3, 0.05, 0.3]} />
            <meshStandardMaterial color="#fff" emissive="#fff" emissiveIntensity={0.5} />
          </mesh>
        </group>
      ))}

      {/* Left Wall */}
      <mesh position={[-6, 0, -hallwayLength / 2 + 20]} rotation={[0, Math.PI / 2, 0]} receiveShadow>
        <planeGeometry args={[hallwayLength, 10]} />
        <meshStandardMaterial color="#ffffff" roughness={1} metalness={0} />
      </mesh>

      {/* Right Wall */}
      <mesh position={[6, 0, -hallwayLength / 2 + 20]} rotation={[0, -Math.PI / 2, 0]} receiveShadow>
        <planeGeometry args={[hallwayLength, 10]} />
        <meshStandardMaterial color="#ffffff" roughness={1} metalness={0} />
      </mesh>

      {/* Subtle Ceiling Trim for "Wall Feel" - More minimalistic */}
      <mesh position={[-5.98, 4.98, -hallwayLength / 2 + 20]}>
        <boxGeometry args={[0.04, 0.04, hallwayLength]} />
        <meshStandardMaterial color="#f0f0f0" />
      </mesh>
      <mesh position={[5.98, 4.98, -hallwayLength / 2 + 20]}>
        <boxGeometry args={[0.04, 0.04, hallwayLength]} />
        <meshStandardMaterial color="#f0f0f0" />
      </mesh>

      {/* End Wall */}
      <mesh position={[0, 0, -hallwayLength + 20]}>
        <planeGeometry args={[12, 10]} />
        <meshStandardMaterial color="#ffffff" roughness={1} metalness={0} />
      </mesh>

      {/* End Wall Trim - Minimalistic */}
      <mesh position={[0, 4.98, -hallwayLength + 20.05]}>
        <boxGeometry args={[12, 0.04, 0.04]} />
        <meshStandardMaterial color="#f0f0f0" />
      </mesh>

      {/* Work In Progress Barrier - Positioned further back */}
      <group position={[0, 0, -hallwayLength + 35]}>
        <Suspense fallback={null}>
          <Image 
            url="/work_in_progress.png" 
            scale={[8, 6]} 
            position={[0, 0, 0.1]} 
            transparent
          />
        </Suspense>
      </group>

      {/* Gallery Benches */}
      {projects.map((_, i) => (
        i % 2 === 1 && (
          <mesh key={i} position={[0, -4.6, -i * 12 - 16]}>
            <boxGeometry args={[2, 0.4, 1]} />
            <meshStandardMaterial color="#fff" roughness={0.2} metalness={0.1} />
          </mesh>
        )
      ))}
    </group>
  );
};

const Scene = ({ progressRef, onHover, isMobile }: { progressRef: React.RefObject<number>, onHover: (hovered: boolean) => void, isMobile: boolean }) => {
  const { camera } = useThree();

  useFrame((state) => {
    const progress = progressRef.current;

    // We use numProjects + 0.5 to give space for a smooth exit walk after the last project
    const numProjects = projects.length;
    const totalSegments = numProjects + 0.5;
    const segmentWidth = 1 / totalSegments;

    // Adjust initial position based on mobile
    const initialZ = isMobile ? 12 : 8;
    let targetZ = initialZ;
    let targetX = 0;
    let targetY = 0;
    let targetRotationY = 0;

    // Exactly 90 degree sightline to face the canvas squarely
    const maxRotation = Math.PI / 2;

    // Find which segment we are in
    const index = Math.floor(progress / segmentWidth);

    if (index < numProjects) {
      // We are at one of the projects
      const segmentProgress = (progress % segmentWidth) / segmentWidth;
      
      const isLeft = index % 2 === 0;
      const projectZ = -index * 12 - 10;
      
      // Center the camera between the canvas and the text layout along the Z axis 
      // On mobile, since the text is directly beneath the canvas, we look straight at projectZ
      const lookAtZ = isMobile ? projectZ : projectZ - 1.25; 
      const prevLookAtZ = index === 0 ? initialZ : -(index - 1) * 12 - 10 - (isMobile ? 0 : 1.25);
      
      // Pan camera slightly to the opposite wall to get a wider viewing angle of the canvas and text
      // Move even further back on mobile to avoid cutting off the sides
      // Center the camera on mobile and pull back via panX distance to fit the vertical stack (poster + text)
      const panX = isLeft ? (isMobile ? 3.8 : 2) : (isMobile ? -3.8 : -2);
      const lookAtY = isMobile ? 0.5 : 0;

      if (segmentProgress < 0.45) {
        // Walking down the hall to align with the next project
        const t = segmentProgress / 0.45;
        // Smooth easing for organic movement
        const easeT = t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t;
        targetZ = THREE.MathUtils.lerp(prevLookAtZ, lookAtZ, easeT);
        targetX = 0; 
        targetY = 0;
        targetRotationY = 0;
      } else if (segmentProgress < 0.6) {
        // Rotating 90 degrees to face the project directly and sliding back
        targetZ = lookAtZ; 
        const t = (segmentProgress - 0.45) / 0.15;
        const easeT = t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t;
        targetX = THREE.MathUtils.lerp(0, panX, easeT);
        targetY = THREE.MathUtils.lerp(0, lookAtY, easeT);
        targetRotationY = THREE.MathUtils.lerp(0, isLeft ? maxRotation : -maxRotation, easeT);
      } else if (segmentProgress < 0.85) {
        // Paused, looking perfectly straight at the wall/project
        targetZ = lookAtZ;
        targetX = panX;
        targetY = lookAtY;
        targetRotationY = isLeft ? maxRotation : -maxRotation;
      } else {
        // Rotating back to face down the hallway and centering
        targetZ = lookAtZ;
        const t = (segmentProgress - 0.85) / 0.15;
        const easeT = t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t;
        targetX = THREE.MathUtils.lerp(panX, 0, easeT);
        targetY = THREE.MathUtils.lerp(lookAtY, 0, easeT);
        targetRotationY = THREE.MathUtils.lerp(isLeft ? maxRotation : -maxRotation, 0, easeT);
      }
    } else {
      // Exit walk (the last 0.5 segment)
      const prevLookAtZ = -(numProjects - 1) * 12 - 10 - (isMobile ? 0 : 1.25);
      const exitProgress = (progress - (numProjects * segmentWidth)) / (0.5 * segmentWidth);
      const endZ = prevLookAtZ - 12;
      targetZ = THREE.MathUtils.lerp(prevLookAtZ, endZ, exitProgress);
      targetX = 0;
      targetY = 0;
      targetRotationY = 0;
    }

    // Smoothly lerp camera positions
    camera.position.z = THREE.MathUtils.lerp(camera.position.z, targetZ, 0.08);
    camera.position.x = THREE.MathUtils.lerp(camera.position.x, targetX, 0.08);

    const mouseX = state.mouse.x * 0.05;
    camera.rotation.y = THREE.MathUtils.lerp(camera.rotation.y, targetRotationY - mouseX, 0.06);

    // Head bob - only trigger when walking down the Z axis, not when turning/panning 
    const isMovingZ = Math.abs(camera.position.z - targetZ) > 0.1;
    if (isMovingZ && Math.abs(targetX) < 0.1) {
      camera.position.y = Math.sin(state.clock.getElapsedTime() * 6) * 0.02;
    } else {
      camera.position.y = THREE.MathUtils.lerp(camera.position.y, targetY, 0.1);
    }
  });

  return (
    <>
      <ambientLight intensity={1.5} />
      <fog attach="fog" args={['#dbdbdb', 15, 60]} />
      
      {projects.map((_, i) => (
        <pointLight 
          key={i} 
          position={[0, 4, -i * 12 - 10]} 
          intensity={1} 
          distance={20} 
          color="#fff" 
        />
      ))}

      <Hallway />
      {projects.map((project, i) => (
        <WallCanvas key={i} project={project} index={i} onHover={onHover} isMobile={isMobile} />
      ))}
      <group position={[0, 0, 0]}>
        <Text
          position={[0, isMobile ? 0.8 : 1.2, isMobile ? 4.5 : 2.5]}
          fontSize={isMobile ? 0.35 : 0.6}
          color="#111"
          maxWidth={isMobile ? 4 : 10}
          textAlign="center"
        >
          RECENT WORKS
        </Text>
      </group>
    </>
  );
};

export const ProjectGallery3D = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef(0);
  const [hasStartedLoading, setHasStartedLoading] = useState(true); // Always start loading immediately
  const [isInView, setIsInView] = useState(false);
  const [isHoveringProject, setIsHoveringProject] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const soundPath = '/audios/site-song.mp3';

  // Detect mobile on mount and resize
  useEffect(() => {
    // Initialize sound through manager
    const sound = audioManager.getSound(soundPath, {
      loop: true,
      volume: 1.0,
      html5: false, // CoreExpertise uses Web Audio (html5: false), let's match it
      preload: true,
      onload: () => console.log('🎵 GALLERY AUDIO: SUCCESS - Web Audio Buffer Loaded'),
      onloaderror: (id: number, err: any) => console.error('❌ GALLERY AUDIO: LOAD ERROR:', err),
      onplay: () => console.log('▶️ GALLERY AUDIO: STARTED PLAYING'),
      onpause: () => console.log('⏸️ GALLERY AUDIO: PAUSED')
    });

    // Resume AudioContext on first user interaction
    const resumeAudio = () => {
      console.log('👆 User interaction: unlocking gallery audio context (Global)');
      const wasPlaying = sound.playing();
      
      // Force the AudioContext state to resume
      if (Howler.ctx && Howler.ctx.state === 'suspended') {
        Howler.ctx.resume().then(() => {
          console.log('🔊 AudioContext resumed successfully');
          if (!wasPlaying) {
            const id = sound.play();
            sound.stop(id);
          }
        });
      } else if (!wasPlaying) {
        const id = sound.play();
        sound.stop(id);
      }
      document.removeEventListener('pointerdown', resumeAudio);
      document.removeEventListener('keydown', resumeAudio);
    };

    document.addEventListener('pointerdown', resumeAudio);
    document.addEventListener('keydown', resumeAudio);

    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };

    checkMobile();
    window.addEventListener('resize', checkMobile);

    return () => {
      window.removeEventListener('resize', checkMobile);
      document.removeEventListener('pointerdown', resumeAudio);
      document.removeEventListener('keydown', resumeAudio);
    };
  }, []);

  useLayoutEffect(() => {
    if (!containerRef.current) return;
      let unmounting = false;

      const ctx = gsap.context(() => {
        ScrollTrigger.create({
          trigger: containerRef.current,
          start: "top 50%", // More lenient trigger to ensure it starts as you approach the Sticky container
          onEnter: () => {
            console.log('🏗️ SCROLL ENTER (50%): Attempting play');
            if (audioManager.getSound(soundPath).state() === 'loaded') {
              audioManager.play(soundPath);
            }
          },
          onEnterBack: () => {
            console.log('🏗️ SCROLL RE-ENTER (Back): Attempting play');
            if (audioManager.getSound(soundPath).state() === 'loaded') {
              audioManager.play(soundPath);
            }
          },
          onLeave: () => {
            console.log('🚶 SCROLL OUT (Bottom): Continuing play (as requested)');
          },
          onLeaveBack: () => {
            console.log('🏃 SCROLL OUT (Top): Pausing');
            const isNavigatingAway = window.location.pathname !== '/' && window.location.pathname !== '/project';
            if (!unmounting && !isNavigatingAway) {
              audioManager.pause(soundPath);
            }
          }
        });

      ScrollTrigger.create({
        trigger: containerRef.current,
        // Keep track of exactly when it is visibly painting
        start: "top bottom",
        end: "bottom top",
        onToggle: (self) => {
          setIsInView(self.isActive);
        }
      });

      ScrollTrigger.create({
        trigger: containerRef.current,
        start: "top top",
        end: "bottom bottom",
        scrub: 0.5,
        onUpdate: (self) => {
          progressRef.current = self.progress;
        }
      });
    });

      return () => {
        unmounting = true;
        ctx.revert();
      };
    }, []);

    return (
      <section 
      ref={containerRef}
      id="work" 
      className="relative w-full h-[800vh] bg-[#dbdbdb]"
    >
      <div className="sticky top-0 w-full h-screen overflow-hidden">
        <div className="w-full h-full">
            {hasStartedLoading && (
              <Canvas
                key="gallery-canvas"
                dpr={1}
                frameloop={isInView ? "always" : "demand"}
                gl={{
                  antialias: false,
                  powerPreference: "high-performance",
                  alpha: false,
                  stencil: false,
                  depth: true,
                  preserveDrawingBuffer: false
                }}
                className={`w-full h-full ${isHoveringProject ? 'cursor-pointer' : ''}`}
                style={{ touchAction: 'pan-y' }}
                camera={{ position: [0, 0, isMobile ? 12 : 8], fov: isMobile ? 70 : 45 }}
              >
              <color attach="background" args={['#dbdbdb']} />
              <ambientLight intensity={1} />
              <Suspense fallback={null}>
                <Scene progressRef={progressRef} onHover={setIsHoveringProject} isMobile={isMobile} />
              </Suspense>
            </Canvas>
          )}
        </div>
        {/* <div className="absolute inset-0 pointer-events-none opacity-[0.03] bg-[url('https://grainy-gradients.vercel.app/noise.svg')] z-30"></div> */}
      </div>
    </section>
  );
};
