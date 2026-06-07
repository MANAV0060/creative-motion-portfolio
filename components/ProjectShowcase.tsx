import React, { Suspense, useRef, Component, ErrorInfo, ReactNode, useState, useLayoutEffect } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, Environment, ContactShadows, useTexture, Line } from '@react-three/drei';
import * as THREE from 'three';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { VCRModel } from './models/VCRModel';
import { TVModel } from './models/TVModel';

// Register GSAP plugin
if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

// ─── Error Boundary ────────────────────────────────────────────────────────────
class ModelErrorBoundary extends Component<{ children: ReactNode; fallback?: ReactNode }, { hasError: boolean }> {
  constructor(props: any) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() { return { hasError: true }; }
  componentDidCatch(error: Error, _info: ErrorInfo) { console.warn('3D model failed to load:', error.message); }
  render() {
    if (this.state.hasError) {
      return this.props.fallback ?? (
        <div className="flex items-center justify-center w-full h-full bg-gray-900 text-white/60 text-sm">
          <p>WebGL unavailable — try closing other tabs or restarting your browser.</p>
        </div>
      );
    }
    return this.props.children;
  }
}

// ─── Custom Models ─────────────────────────────────────────────────────────────
function DashboardModel({ scrollRef, images, ...props }: any) {
  const textures = useTexture(images);
  const matRef = useRef<THREE.MeshBasicMaterial>(null);

  useFrame(() => {
    if (!scrollRef || scrollRef.current === undefined) return;
    const o = scrollRef.current;
    
    let idx = 0;
    if (o < 0.08) idx = 0;
    else if (o < 0.16) idx = 1;
    else if (o < 0.24) idx = 2;
    else idx = 3;

    if (matRef.current) {
        matRef.current.map = textures[idx];
    }
  });

  return (
    <group {...props}>
      {/* Screen Frame */}
      <mesh position={[0, 0, -0.05]} castShadow>
        <boxGeometry args={[4.4, 2.9, 0.1]} />
        <meshStandardMaterial color="#111" roughness={0.8} />
      </mesh>
      
      {/* Screen Surface */}
      <mesh receiveShadow position={[0, 0, 0.005]}>
        <planeGeometry args={[4.2, 2.7]} />
        <meshBasicMaterial 
          ref={matRef} 
          map={textures[0]} 
          side={THREE.DoubleSide} 
          transparent={false}
          opacity={1.5}
          toneMapped={false}
        />
      </mesh>

      {/* Monitor Stem */}
      <mesh position={[0, -1.6, -0.05]} castShadow>
        <boxGeometry args={[0.2, 1.2, 0.1]} />
        <meshStandardMaterial color="#222" roughness={0.7} />
      </mesh>
      
      {/* Monitor Base */}
      <mesh position={[0, -2.1, -0.05]} castShadow>
        <boxGeometry args={[1.5, 0.1, 1]} />
        <meshStandardMaterial color="#222" roughness={0.7} />
      </mesh>
    </group>
  )
}

function FlowLine({ start, end, color = "#3b82f6" }: { start: number[], end: number[], color?: string }) {
  const lineRef = useRef<any>(null)
  
  const points = React.useMemo(() => {
    const s = new THREE.Vector3(...start)
    const e = new THREE.Vector3(...end)
    const m = new THREE.Vector3().addVectors(s, e).multiplyScalar(0.5)
    m.y += 1.2 // arc upwards
    m.z += 1   // arc slightly forwards
    const curve = new THREE.QuadraticBezierCurve3(s, m, e)
    return curve.getPoints(40)
  }, [start, end])

  useFrame((state, delta) => {
    if (lineRef.current?.material) {
      lineRef.current.material.dashOffset -= delta * 2;
    }
  })

  return (
    <Line
      ref={lineRef}
      points={points}
      color={color}
      lineWidth={3}
      dashed={true}
      dashSize={0.1}
      gapSize={0.4}
      transparent
      opacity={0.8}
    />
  )
}

// ─── Camera + scene driven by scroll ──────────────────────────────────────────
const Scene = ({ scrollRef, isMobile }: { scrollRef: React.MutableRefObject<number>, isMobile: boolean }) => {

  // Positions of nodes
  const dashPos = new THREE.Vector3(-7, 1.5, -4);
  const vcrPos = new THREE.Vector3(0, -1, 1);
  const tvPos = new THREE.Vector3(7, 0, -2);

  // Camera waypoints
  const zDist = isMobile ? 8 : 4;
  const camPoints = [
    new THREE.Vector3(0, 1.5, isMobile ? 18 : 14), // 0.0 – overview
    new THREE.Vector3(-7, 1.5, zDist),             // 1.0 – Dash close
    new THREE.Vector3(-7, 1.5, zDist),             // 2.0 – Dash hold
    new THREE.Vector3(0, -0.5, zDist + 2),         // 3.0 – VCR close
    new THREE.Vector3(0, -0.5, zDist + 2),         // 4.0 – VCR hold
    new THREE.Vector3(7, 0.5, zDist),              // 5.0 – TV close
    new THREE.Vector3(7, 0.5, zDist),              // 6.0 – TV hold
  ];
  
  const lookPoints = [
    new THREE.Vector3(0, 0, 0),
    dashPos,
    dashPos,
    vcrPos,
    vcrPos,
    tvPos,
    tvPos,
  ];

  const tmpPos = new THREE.Vector3();
  const tmpLook = new THREE.Vector3();

  useFrame((state) => {
    const t = scrollRef.current * (camPoints.length - 1); // 0 → 6
    const i = Math.min(Math.floor(t), camPoints.length - 2);
    const f = t - i; // fractional part 0–1

    tmpPos.lerpVectors(camPoints[i], camPoints[i + 1], f);
    tmpLook.lerpVectors(lookPoints[i], lookPoints[i + 1], f);

    state.camera.position.lerp(tmpPos, 0.08);
    state.camera.lookAt(tmpLook);
  });

  return (
    <>
      <color attach="background" args={['#ffffff']} />
      <ambientLight intensity={1.2} />
      <spotLight position={[10, 10, 8]} angle={0.2} penumbra={1} intensity={2} castShadow />
      <pointLight position={[-8, -5, -5]} intensity={0.6} color="#000000" />

      <ModelErrorBoundary>
        <Float speed={1.5} rotationIntensity={0.3} floatIntensity={0.4}>
          <DashboardModel 
            scrollRef={scrollRef} 
            images={['/arzen.png', '/images/a-i2.png', '/images/a-i3.png', '/images/a-i4.png']} 
            position={dashPos} 
            rotation={[0, Math.PI / 6, 0]} 
          />
        </Float>
      </ModelErrorBoundary>

      <ModelErrorBoundary>
        <Float speed={1.5} rotationIntensity={0.3} floatIntensity={0.4}>
          <VCRModel position={vcrPos} rotation={[0, -Math.PI / 8, 0]} scale={2} />
        </Float>
      </ModelErrorBoundary>

      <ModelErrorBoundary>
        <Float speed={1.5} rotationIntensity={0.3} floatIntensity={0.4}>
          <TVModel 
             scrollRef={scrollRef} 
             image="/images/some-image.png" 
             position={tvPos} 
             rotation={[0, -Math.PI / 6, 0]} 
             scale={1.5} 
          />
        </Float>
      </ModelErrorBoundary>

      <FlowLine start={[-4.5, 1.5, -3]} end={[0.2, -0.8, 1]} color="#3b82f6" />
      <FlowLine start={[1.5, -0.5, 1]} end={[5.3, 0, -1]} color="#10b981" />

      <ContactShadows position={[0, -2, 0]} opacity={0.15} scale={30} blur={2.5} far={5} />
      <Environment preset="city" />
    </>
  );
};

// ─── Fixed HUD overlay (lives outside Canvas, driven by a shared ref) ─────────
interface HudProps {
  scrollRef: React.RefObject<number>;
}

const HUD: React.FC<HudProps> = ({ scrollRef }) => {
  const dashRef = useRef<HTMLDivElement>(null);
  const vcrRef = useRef<HTMLDivElement>(null);
  const tvRef = useRef<HTMLDivElement>(null);
  const introRef = useRef<HTMLDivElement>(null);

  // rAF loop to sync styles with scroll without re-rendering
  React.useEffect(() => {
    let raf: number;
    const tick = () => {
      const o = scrollRef.current ?? 0;

      // intro: visible 0–0.10
      if (introRef.current) {
        const p = Math.max(0, Math.min(1, 1 - o / 0.10));
        introRef.current.style.opacity = String(p);
        introRef.current.style.transform = `translateY(${(1 - p) * -30}px)`;
      }

      // Dash panel: IN: 0.10–0.16, HOLD: 0.16–0.33, OUT: 0.33–0.38
      if (dashRef.current) {
        let p = 0;
        if (o > 0.10 && o < 0.38) {
          p = o < 0.16 ? (o - 0.10) / 0.06
            : o > 0.33 ? 1 - (o - 0.33) / 0.05 : 1;
        }
        dashRef.current.style.opacity = String(Math.max(0, p));
        dashRef.current.style.pointerEvents = p > 0.5 ? 'auto' : 'none';
        dashRef.current.style.transform = `translateY(${(1 - Math.max(0, p)) * 24}px)`;
      }

      // VCR panel: IN: 0.42–0.48, HOLD: 0.48–0.66, OUT: 0.66–0.72
      if (vcrRef.current) {
        let p = 0;
        if (o > 0.42 && o < 0.72) {
          p = o < 0.48 ? (o - 0.42) / 0.06
            : o > 0.66 ? 1 - (o - 0.66) / 0.06 : 1;
        }
        vcrRef.current.style.opacity = String(Math.max(0, p));
         vcrRef.current.style.pointerEvents = p > 0.5 ? 'auto' : 'none';
        vcrRef.current.style.transform = `translateY(${(1 - Math.max(0, p)) * 24}px)`;
      }

      // TV panel: IN: 0.78–0.83, HOLD: 0.83–1.00
      if (tvRef.current) {
        let p = 0;
        if (o > 0.78) {
          p = Math.min(1, (o - 0.78) / 0.05);
        }
        tvRef.current.style.opacity = String(p);
         tvRef.current.style.pointerEvents = p > 0.5 ? 'auto' : 'none';
        tvRef.current.style.transform = `translateY(${(1 - p) * 24}px)`;
      }

      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [scrollRef]);

  return (
    <div className="absolute inset-0 pointer-events-none z-10">
      {/* Intro headline */}
      {/* <div ref={introRef} className="absolute inset-0 flex flex-col items-center justify-center text-center px-6">
        <p className="text-xs uppercase tracking-[0.3em] text-black/40 mb-4">The Complete Journey</p>
        <h1 className="text-5xl md:text-8xl font-black tracking-tighter text-black uppercase leading-none">
          Dashboard &rarr; Screen
        </h1>
        <p className="mt-6 text-sm text-black/40 uppercase tracking-widest">Scroll to see the signal chain</p>
      </div> */}

      {/* Dashboard panel */}
      <div
        ref={dashRef}
        style={{ opacity: 0 }}
        className="absolute left-6 right-6 md:right-auto md:left-20 bottom-[10%] md:bottom-auto md:top-1/2 md:-translate-y-1/2 md:max-w-sm pointer-events-none"
      >
        <div className="bg-transparent md:bg-transparent p-6 md:p-0 md:backdrop-blur-none md:border-none border-black/10">
          <p className="text-xs uppercase tracking-[0.25em] text-black/40 mb-3">1. Upload & Assign</p>
          <h2 className="text-3xl md:text-5xl font-black tracking-tight text-black uppercase mb-5 leading-tight">
            The<br />Dashboard
          </h2>
          <p className="text-sm md:text-base text-black/80 md:text-black/60 leading-relaxed mb-6">
            Content — videos, images, or HTML templates — is uploaded here. Operates deploy these assets by assigning them to a specific cinema and location. The command is sent out instantly.
          </p>
          <div className="flex gap-3 flex-wrap">
            {['Upload', 'Assign', 'Redis Queue'].map(tag => (
              <span key={tag} className="px-3 py-1 border border-black/20 text-black/60 text-xs uppercase tracking-widest bg-white/50 md:bg-transparent">
                {tag}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Arzen Linux Box panel */}
      <div
        ref={vcrRef}
        style={{ opacity: 0 }}
        className="absolute left-6 right-6 md:left-auto md:right-20 bottom-[10%] md:bottom-auto md:top-1/2 md:-translate-y-1/2 md:max-w-sm md:text-right pointer-events-none"
      >
        <div className="bg-transparent md:bg-transparent p-6 md:p-0 md:border-none">
          <p className="text-xs uppercase tracking-[0.25em] text-black/40 mb-3">2. Processing</p>
          <h2 className="text-3xl md:text-5xl font-black tracking-tight text-black uppercase mb-5 leading-tight">
            Arzen<br />Linux Box
          </h2>
          <p className="text-sm md:text-base text-black/80 md:text-black/60 leading-relaxed mb-6">
            The device receives the assignment via Redis. It securely downloads the required catalogue media in the background, validating checksums to ensure nothing is corrupted before playback.
          </p>
          <div className="flex gap-3 flex-wrap md:justify-end">
            {['Python', 'Linux', 'Download', 'Validate'].map(tag => (
              <span key={tag} className="px-3 py-1 border border-black/20 text-black/60 text-xs uppercase tracking-widest bg-white/50 md:bg-transparent">
                {tag}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Cinema Screen panel */}
      <div
        ref={tvRef}
        style={{ opacity: 0 }}
        className="absolute left-6 right-6 md:right-auto md:left-20 bottom-[10%] md:bottom-auto md:top-1/2 md:-translate-y-1/2 md:max-w-sm pointer-events-none"
      >
        <div className="bg-transparent md:bg-transparent p-6 md:p-0 md:border-none">
          <p className="text-xs uppercase tracking-[0.25em] text-black/40 mb-3">3. Live Output</p>
          <h2 className="text-3xl md:text-5xl font-black tracking-tight text-black uppercase mb-5 leading-tight">
            The Cinema<br />Screen
          </h2>
          <p className="text-sm md:text-base text-black/80 md:text-black/60 leading-relaxed mb-6">
            The screen flawlessly displays the loaded catalogue exactly on schedule. The dashboard tracks the proof-of-play logs and device health metrics synchronously.
          </p>
          <div className="flex gap-3 flex-wrap">
            {['Display', 'Logs', '100% Uptime'].map(tag => (
              <span key={tag} className="px-3 py-1 border border-black/20 text-black/60 text-xs uppercase tracking-widest bg-white/50 md:bg-transparent">
                {tag}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};



// ─── Root export ───────────────────────────────────────────────────────────────
export const ProjectShowcase: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  // Shared mutable ref — no re-renders, just a live number
  const scrollOffset = useRef<number>(0);
  const glRef = useRef<THREE.WebGLRenderer | null>(null);
  const [hasStartedLoading, setHasStartedLoading] = useState(false);
  const [isInView, setIsInView] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useLayoutEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    handleResize(); // initial check
    window.addEventListener('resize', handleResize);
    
    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: containerRef.current,
        start: "top 200%",
        onEnter: () => setHasStartedLoading(true),
      });

      ScrollTrigger.create({
        trigger: containerRef.current,
        start: "top bottom",
        end: "bottom top",
        onToggle: (self) => setIsInView(self.isActive),
      });

      ScrollTrigger.create({
        trigger: containerRef.current,
        start: "top top",
        end: "bottom bottom",
        scrub: 1,
        pin: false,
        onUpdate: (self) => {
          scrollOffset.current = self.progress;
        }
      });
    });
    
    return () => {
      window.removeEventListener('resize', handleResize);
      ctx.revert();
    };
  }, []);

  // Safely dispose WebGL context on unmount
  React.useEffect(() => {
    return () => {
      if (glRef.current) {
        glRef.current.dispose();
        glRef.current.forceContextLoss();
        glRef.current = null;
      }
    };
  }, []);

  return (
    <div ref={containerRef} className="w-full h-[600vh] relative bg-white">
      <div className="sticky top-0 w-full h-screen overflow-hidden hide-scrollbar">
        {hasStartedLoading && (
          <ModelErrorBoundary>
            <Canvas
              shadows
              style={{ touchAction: 'pan-y' }}
              frameloop={isInView ? "always" : "demand"}
              camera={{ position: [0, 1.5, 11], fov: 42 }}
              className="absolute inset-0"
              onCreated={({ gl }) => {
                glRef.current = gl;
              }}
            >
              <Suspense fallback={null}>
                <Scene scrollRef={scrollOffset} isMobile={isMobile} />
              </Suspense>
            </Canvas>
          </ModelErrorBoundary>
        )}

        {/* Fixed HTML overlay driven by scroll */}
        <HUD scrollRef={scrollOffset} />
      </div>
    </div>
  );
};
