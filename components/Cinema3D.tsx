import React, { useRef, useMemo, useState, useEffect, useLayoutEffect, Suspense } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { 
  Text,
  useScroll,
  RoundedBox,
  useTexture,
} from '@react-three/drei';
import * as THREE from 'three';
import gsap from 'gsap';

// --- Constants ---
const ROWS = 10;
const COLS = 18;
const SEAT_SPACING_X = 2.4;
const SEAT_SPACING_Z = 2.8;
const BASE_PRICE = 250;
const PRICE_INCREMENT = 50;

// Colors
const COLOR_MAROON = new THREE.Color('#720000');
const COLOR_BOOKED = new THREE.Color('#08285b');
const EMISSIVE_MAROON = new THREE.Color('#4a0000');
const EMISSIVE_BOOKED = new THREE.Color('#08285b');

// --- Optimized Seats Component ---
const Seats = ({ scrollProgress, currentPrice }: { scrollProgress: number, currentPrice: number }) => {
  const baseRef = useRef<THREE.InstancedMesh>(null);
  const backRef = useRef<THREE.InstancedMesh>(null);
  const headRef = useRef<THREE.InstancedMesh>(null);
  const armLeftRef = useRef<THREE.InstancedMesh>(null);
  const armRightRef = useRef<THREE.InstancedMesh>(null);
  const legRef = useRef<THREE.InstancedMesh>(null);
  
  const smoothScroll = useRef(0);
  
  const seats = useMemo(() => {
    const arr = [];
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const x = (c - (COLS - 1) / 2) * SEAT_SPACING_X;
        const y = r * 0.6;
        const z = r * SEAT_SPACING_Z + 3;
        
        const baseMatrix = new THREE.Matrix4().makeTranslation(x, y, z).multiply(new THREE.Matrix4().makeRotationY(Math.PI));
        const backMatrix = new THREE.Matrix4().copy(baseMatrix).multiply(new THREE.Matrix4().makeTranslation(0, 0.8, -0.45)).multiply(new THREE.Matrix4().makeRotationX(-0.1));
        const headMatrix = new THREE.Matrix4().copy(baseMatrix).multiply(new THREE.Matrix4().makeTranslation(0, 1.7, -0.5));
        const armLMatrix = new THREE.Matrix4().copy(baseMatrix).multiply(new THREE.Matrix4().makeTranslation(-0.9, 0.6, 0));
        const armRMatrix = new THREE.Matrix4().copy(baseMatrix).multiply(new THREE.Matrix4().makeTranslation(0.9, 0.6, 0));
        const legMatrix = new THREE.Matrix4().copy(baseMatrix).multiply(new THREE.Matrix4().makeTranslation(0, -0.6, 0));

        arr.push({
          id: `${r}-${c}`,
          baseMatrix,
          backMatrix,
          headMatrix,
          armLMatrix,
          armRMatrix,
          legMatrix,
          bookingThreshold: Math.random()
        });
      }
    }
    return arr;
  }, []);

  useLayoutEffect(() => {
    if (!baseRef.current || !backRef.current || !headRef.current || !armLeftRef.current || !armRightRef.current || !legRef.current) return;

    seats.forEach((seat, i) => {
      baseRef.current!.setMatrixAt(i, seat.baseMatrix);
      backRef.current!.setMatrixAt(i, seat.backMatrix);
      headRef.current!.setMatrixAt(i, seat.headMatrix);
      armLeftRef.current!.setMatrixAt(i, seat.armLMatrix);
      armRightRef.current!.setMatrixAt(i, seat.armRMatrix);
      legRef.current!.setMatrixAt(i, seat.legMatrix);
    });

    [baseRef, backRef, headRef, armLeftRef, armRightRef, legRef].forEach(ref => {
      if (ref.current) {
        ref.current.instanceMatrix.needsUpdate = true;
      }
    });
  }, [seats]);

  useFrame(() => {
    if (!baseRef.current || !backRef.current || !headRef.current) return;

    // Smoothly interpolate the scroll for seat transitions
    smoothScroll.current = THREE.MathUtils.lerp(smoothScroll.current, scrollProgress, 0.1);

    seats.forEach((seat, i) => {
      const isBooked = seat.bookingThreshold < smoothScroll.current;
      const color = isBooked ? COLOR_BOOKED : COLOR_MAROON;
      
      // Update colors only
      baseRef.current!.setColorAt(i, color);
      backRef.current!.setColorAt(i, color);
      headRef.current!.setColorAt(i, color);
    });

    [baseRef, backRef, headRef].forEach(ref => {
      if (ref.current && ref.current.instanceColor) {
        ref.current.instanceColor.needsUpdate = true;
      }
    });
  });

  return (
    <group>
      {/* Main Seat Parts (Color Changing) - Tweaked for Fabric Realism */}
      <instancedMesh ref={baseRef} args={[undefined, undefined, seats.length]}>
        <boxGeometry args={[1.6, 0.6, 1.2]} />
        <meshStandardMaterial roughness={0.9} metalness={0.05} />
      </instancedMesh>
      
      <instancedMesh ref={backRef} args={[undefined, undefined, seats.length]}>
        <boxGeometry args={[1.6, 1.6, 0.35]} />
        <meshStandardMaterial roughness={0.9} metalness={0.05} />
      </instancedMesh>

      <instancedMesh ref={headRef} args={[undefined, undefined, seats.length]}>
        <boxGeometry args={[1.2, 0.4, 0.3]} />
        <meshStandardMaterial roughness={0.9} metalness={0.05} />
      </instancedMesh>

      {/* Static Parts (Black/Grey) */}
      <instancedMesh ref={armLeftRef} args={[undefined, undefined, seats.length]}>
        <boxGeometry args={[0.2, 0.15, 0.9]} />
        <meshStandardMaterial color="#111111" roughness={0.5} />
      </instancedMesh>

      <instancedMesh ref={armRightRef} args={[undefined, undefined, seats.length]}>
        <boxGeometry args={[0.2, 0.15, 0.9]} />
        <meshStandardMaterial color="#111111" roughness={0.5} />
      </instancedMesh>

      <instancedMesh ref={legRef} args={[undefined, undefined, seats.length]}>
        <cylinderGeometry args={[0.2, 0.25, 0.8, 8]} />
        <meshStandardMaterial color="#222222" metalness={0.8} roughness={0.2} />
      </instancedMesh>

      {/* Price Labels for unbooked seats (Highly optimized) */}
      {seats.map((seat, i) => {
        const isBooked = seat.bookingThreshold < scrollProgress;
        if (isBooked) return null;

        const position = new THREE.Vector3();
        position.setFromMatrixPosition(seat.baseMatrix);
        
        return (
          <Text
            key={`price-${seat.id}`}
            position={[position.x, position.y + 2.5, position.z]}
            rotation={[-0.2, 0, 0]} // Static rotation instead of expensive Billboard calculation per-frame
            fontSize={0.25}
            color="white"
            anchorX="center"
            anchorY="middle"
            characters="₹0123456789" // Pre-caches only needed glyphs, saves massive VRAM and generation time
            outlineWidth={0.01}
            outlineColor="black"
          >
            ₹{currentPrice}
          </Text>
        );
      })}
    </group>
  );
};

// --- Screen Component ---
const Screen = ({ occupancy }: { occupancy: number }) => {
  const contentRef = useRef<THREE.Mesh>(null);
  const movieTexture = useTexture('https://images.unsplash.com/photo-1485846234645-a62644f84728?auto=format&fit=crop&q=80&w=1200&h=600');

  useFrame((state) => {
    if (contentRef.current) {
      // Subtle flicker effect
      (contentRef.current.material as THREE.MeshBasicMaterial).opacity = 0.8 + Math.sin(state.clock.elapsedTime * 10) * 0.05;
    }
  });

  return (
    <group position={[0, 8, -25]}> {/* Positioned further back on the front wall */}
      {/* Screen Frame (The black border around the screen) */}
      <mesh position={[0, 0, 0.1]}>
        <planeGeometry args={[32, 16]} />
        <meshStandardMaterial color="#000000" roughness={1} />
      </mesh>

      {/* Actual Screen Surface (White/Grey when off) */}
      <mesh position={[0, 0, 0.2]}>
        <planeGeometry args={[30, 14.5]} />
        <meshStandardMaterial 
          color="#111" 
          emissive="#111" 
          emissiveIntensity={0.5 + occupancy}
          roughness={0.5}
        />
      </mesh>

      {/* Movie Content (The projection) */}
      <mesh ref={contentRef} position={[0, 0, 0.25]}>
        <planeGeometry args={[30, 14.5]} />
        <meshBasicMaterial map={movieTexture} transparent opacity={0.95} />
      </mesh>

      {/* Screen Glow / Projection Light */}
      <group position={[0, 0, 0.3]}>
        <pointLight position={[0, 0, 15]} intensity={5 + occupancy * 10} color="#08285b" distance={50} />
      </group>

      {/* Stage / Platform below screen */}
      <mesh position={[0, -8.5, 2]}>
        <boxGeometry args={[40, 1, 6]} />
        <meshStandardMaterial color="#050505" roughness={1} />
      </mesh>
    </group>
  );
};

// --- Wall Panel Component ---
const WallPanels = ({ position, rotation, length = 80 }: { position: [number, number, number], rotation: [number, number, number], length?: number }) => {
  return (
    <group position={position} rotation={rotation}>
      {/* Main Wall */}
      <mesh>
        <planeGeometry args={[length, 25]} />
        <meshStandardMaterial color="#1a1a1a" roughness={1} />
      </mesh>
      
      {/* Acoustic Panels - Spaced out more and starting further from the front to avoid "fat" look */}
      {Array.from({ length: Math.floor(length / 6) }).map((_, i) => {
        const xPos = i * 6 - (length / 2 - 5);
        if (xPos < -length / 2 + 2) return null; // Skip panels too close to the front edge
        
        return (
          <group key={i} position={[xPos, 0, 0.2]}>
            <mesh>
              <boxGeometry args={[3.5, 18, 0.2]} />
              <meshStandardMaterial color="#222222" roughness={0.9} />
            </mesh>
            {/* Slat detail simplified out for performance */}
          </group>
        );
      })}

      {/* Wall Lights (Sconces) */}
      {Array.from({ length: Math.floor(length / 12) }).map((_, i) => (
        <group key={i} position={[i * 12 - (length / 2 - 10), 3, 0.4]}>
          <mesh>
            <boxGeometry args={[0.2, 2, 0.1]} />
            <meshStandardMaterial color="#222" metalness={0.8} roughness={0.2} />
          </mesh>
          <mesh position={[0, 0, 0.1]}>
            <boxGeometry args={[0.08, 1.8, 0.05]} />
            <meshBasicMaterial color="#08285b" />
          </mesh>
        </group>
      ))}
    </group>
  );
};

// --- Cinema Scene ---
const CinemaScene = ({ scrollProgress }: { scrollProgress: number }) => {
  const { camera } = useThree();
  const scrollRef = useRef(0);
  
  // Smoothly interpolate scroll progress for the 3D scene
  useFrame((state) => {
    scrollRef.current = THREE.MathUtils.lerp(scrollRef.current, scrollProgress, 0.1);
    
    // Mouse parallax effect (subtle)
    const mouseX = state.mouse.x * 2.5;
    const mouseY = state.mouse.y * 1.5;
    
    // Top-down sweep from left to right + mouse offset
    const targetX = -20 + scrollRef.current * 40 + mouseX;
    const targetY = 16 + mouseY;
    const targetZ = 40;
    
    camera.position.lerp(new THREE.Vector3(targetX, targetY, targetZ), 0.1);
    camera.lookAt(mouseX * 0.5, -2 + mouseY * 0.2, -10);
  });

  const occupancy = scrollProgress;
  let currentPrice = BASE_PRICE;
  
  if (occupancy > 0.9) currentPrice += PRICE_INCREMENT * 2.5;
  else if (occupancy > 0.75) currentPrice += PRICE_INCREMENT * 2;
  else if (occupancy > 0.5) currentPrice += PRICE_INCREMENT * 1.5;
  else if (occupancy > 0.35) currentPrice += PRICE_INCREMENT;
  else if(occupancy > 0.2) currentPrice += PRICE_INCREMENT / 2;

  return (
    <>
      <color attach="background" args={['#050505']} />
      
      {/* Ceiling Lights Configuration */}
      <ambientLight intensity={1.5} />
      
      {/* Main Overhead Lighting */}
      <spotLight 
        position={[0, 14, -5]} 
        angle={1.2} 
        penumbra={1} 
        intensity={5} 
        color="#ffffff"
      />
      <pointLight position={[0, 19, 0]} intensity={3} color="#ffffff" distance={50} decay={1.5} />
      
      {/* Ceiling Light Fixtures (No actual point lights for performance) */}
      {Array.from({ length: 3 }).map((_, i) => (
        Array.from({ length: 4 }).map((_, j) => (
          <group key={`${i}-${j}`} position={[(i - 1) * 15, 19, (j - 1.5) * 12 + 5]}>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <circleGeometry args={[0.5, 8]} />
              <meshBasicMaterial color="#ffffff" />
            </mesh>
          </group>
        ))
      ))}

      <pointLight
        intensity={5 + occupancy * 10}
        color="#08285b"
        position={[0, 8, -15]}
        distance={40}
      />
      
      <Screen occupancy={occupancy} />

      <mesh position={[0, 7.5, -25.5]}>
        <planeGeometry args={[50, 25]} />
        <meshStandardMaterial color="#111111" roughness={1} />
      </mesh>
      
      <pointLight position={[0, 10, 25]} intensity={4} color="#ffffff" distance={40} />
      
      <group position={[0, 0, 0]}>
        <Seats scrollProgress={scrollProgress} currentPrice={currentPrice} />
        
        {/* Stadium Risers */}
        {Array.from({ length: ROWS }).map((_, r) => {
          const height = (r + 1) * 0.6;
          return (
            <mesh 
              key={`riser-${r}`} 
              position={[0, height / 2 - 0.55, r * SEAT_SPACING_Z + 3]}
            >
              <boxGeometry args={[50, height, SEAT_SPACING_Z]} />
              <meshStandardMaterial color="#111111" roughness={0.9} />
            </mesh>
          );
        })}

        <mesh position={[0, (ROWS * 0.6) / 2 - 0.55, (ROWS - 1) * SEAT_SPACING_Z + 3 + SEAT_SPACING_Z / 2]}>
          <boxGeometry args={[50, ROWS * 0.6, 0.2]} />
          <meshStandardMaterial color="#0a0a0a" roughness={1} />
        </mesh>

        {/* Step Lights (Subtle Aisle & Wall Lighting) */}
        {Array.from({ length: ROWS }).map((_, r) => (
          <group key={`step-lights-${r}`} position={[0, r * 0.6 + 0.06, r * SEAT_SPACING_Z + 3]}>
            {/* Left Aisle Light */}
            <group position={[-22, 0, 0]}>
              <mesh rotation={[-Math.PI / 2, 0, 0]}>
                <circleGeometry args={[0.12, 16]} />
                <meshBasicMaterial color="#ffaa00" />
              </mesh>
              <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]}>
                <ringGeometry args={[0.12, 0.22, 16]} />
                <meshBasicMaterial color="#ffaa00" transparent opacity={0.4} />
              </mesh>
            </group>
            {/* Right Aisle Light */}
            <group position={[22, 0, 0]}>
              <mesh rotation={[-Math.PI / 2, 0, 0]}>
                <circleGeometry args={[0.12, 16]} />
                <meshBasicMaterial color="#ffaa00" />
              </mesh>
              <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]}>
                <ringGeometry args={[0.12, 0.22, 16]} />
                <meshBasicMaterial color="#ffaa00" transparent opacity={0.4} />
              </mesh>
            </group>
            {/* Left Wall Side Light */}
            <group position={[-24.5, 0, 0]}>
              <mesh rotation={[-Math.PI / 2, 0, 0]}>
                <circleGeometry args={[0.1, 16]} />
                <meshBasicMaterial color="#ffaa00" />
              </mesh>
            </group>
            {/* Right Wall Side Light */}
            <group position={[24.5, 0, 0]}>
              <mesh rotation={[-Math.PI / 2, 0, 0]}>
                <circleGeometry args={[0.1, 16]} />
                <meshBasicMaterial color="#ffaa00" />
              </mesh>
            </group>
          </group>
        ))}
      </group>

      {/* Floor - Dark Maroon Carpet */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.5, 5]}>
        <planeGeometry args={[100, 100]} />
        <meshStandardMaterial
          color="#1a0a0c"
          roughness={0.9}
          metalness={0.1}
        />
      </mesh>
      {/* Floor Grid/Texture Detail */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.49, 5]}>
        <planeGeometry args={[100, 100, 100, 100]} />
        <meshBasicMaterial color="#000" wireframe opacity={0.05} transparent />
      </mesh>

      {/* Ceiling */}
      <group position={[0, 20, 5]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <planeGeometry args={[100, 100]} />
          <meshStandardMaterial color="#1a1a1a" roughness={0.8} />
        </mesh>
        {/* Ceiling Grid Detail */}
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, -0.05, 0]}>
          <planeGeometry args={[100, 100, 50, 50]} />
          <meshBasicMaterial color="#333" wireframe opacity={0.05} transparent />
        </mesh>
      </group>

      {/* Walls */}
      <WallPanels position={[-25, 7.5, 10]} rotation={[0, Math.PI / 2, 0]} length={70} />
      <WallPanels position={[25, 7.5, 10]} rotation={[0, -Math.PI / 2, 0]} length={70} />

      {/* Back Wall - Moved back to give more depth */}
      <mesh position={[0, 7.5, 38]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[100, 25]} />
        <meshStandardMaterial color="#0a0a0a" roughness={1} />
      </mesh>
    </>
  );
};

// --- Main Component ---
export const Cinema3D = ({ scrollProgress }: { scrollProgress: number }) => {
  return (
    <div className="w-full h-full relative">
      <Canvas 
        style={{ touchAction: 'pan-y' }}
        dpr={[1, 1.5]} 
        camera={{ position: [0, 5, 12], fov: 45 }}
        gl={{ 
          powerPreference: "high-performance",
          antialias: false,
          stencil: false,
          depth: true
        }}
      >
        <Suspense fallback={null}>
          <CinemaScene scrollProgress={scrollProgress} />
        </Suspense>
      </Canvas>
      
      {/* HUD Overlay */}
      <div className="absolute top-10 right-10 flex flex-col items-end pointer-events-none">
        <div className="bg-black/60 backdrop-blur-xl border border-white/20 p-6 rounded-2xl w-72 shadow-2xl">
          <div className="flex justify-between items-end mb-3">
            <span className="text-white/70 text-[11px] uppercase tracking-[0.2em] font-bold">Occupancy</span>
            <span className="text-4xl font-black tabular-nums text-cyan-400 drop-shadow-[0_0_12px_rgba(34,211,238,0.6)]">
              {Math.round(scrollProgress * 100)}%
            </span>
          </div>
          <div className="h-3 w-full bg-white/10 rounded-full overflow-hidden">
            <div 
              className="h-full bg-gradient-to-r from-cyan-600 to-cyan-300 shadow-[0_0_10px_rgba(34,211,238,0.8)] transition-all duration-300 ease-out"
              style={{ width: `${scrollProgress * 100}%` }}
            />
          </div>
          
          <div className="mt-8 space-y-5">
            <div className="flex justify-between items-center">
              <span className="text-white/70 text-[11px] uppercase tracking-[0.2em] font-bold">Current Price</span>
              <span className="text-3xl font-black text-emerald-400 drop-shadow-[0_0_10px_rgba(52,211,153,0.6)]">
                ₹{scrollProgress > 0.6 ? BASE_PRICE + PRICE_INCREMENT * 2 : scrollProgress > 0.3 ? BASE_PRICE + PRICE_INCREMENT : BASE_PRICE}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-white/70 text-[11px] uppercase tracking-[0.2em] font-bold">Status</span>
              <span className={`text-[10px] uppercase tracking-widest font-black px-3 py-1.5 rounded-md border ${
                scrollProgress >= 0.99 
                  ? 'bg-neutral-800 text-neutral-400 border-neutral-600 shadow-none'
                  : scrollProgress > 0.8 
                    ? 'bg-rose-500/20 text-rose-400 border-rose-500/50 shadow-[0_0_10px_rgba(244,63,94,0.3)]' 
                    : 'bg-emerald-500/20 text-emerald-400 border-emerald-500/50 shadow-[0_0_10px_rgba(52,211,153,0.3)]'
                }`}
              >
                {scrollProgress >= 0.99 ? 'Sold Out' : scrollProgress > 0.8 ? 'Filling Fast' : 'Available'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Instructions */}
      <div className="absolute bottom-10 left-10 pointer-events-none">
        <p className="text-white/20 text-[10px] uppercase tracking-[0.3em] font-black">
          Scroll to simulate demand
        </p>
      </div>
    </div>
  );
};
