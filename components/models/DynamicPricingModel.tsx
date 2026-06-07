import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { Text, Float, ContactShadows, SpotLight } from '@react-three/drei';
import * as THREE from 'three';

const CinemaSeat = ({ position, price, isFilled }: any) => {
  return (
    <group position={position} rotation={[0, Math.PI, 0]}>
      {/* Seat Bottom */}
      <mesh castShadow receiveShadow>
        <boxGeometry args={[0.7, 0.15, 0.6]} />
        <meshStandardMaterial color={isFilled ? "#0a0a0a" : "#3a0505"} roughness={0.6} metalness={0.1} />
      </mesh>
      {/* Seat Back */}
      <mesh position={[0, 0.4, -0.25]} castShadow>
        <boxGeometry args={[0.7, 0.8, 0.15]} />
        <meshStandardMaterial color={isFilled ? "#0a0a0a" : "#3a0505"} roughness={0.6} metalness={0.1} />
      </mesh>
      {/* Armrests */}
      <mesh position={[-0.38, 0.2, 0]} castShadow>
        <boxGeometry args={[0.12, 0.45, 0.55]} />
        <meshStandardMaterial color="#0a0a0a" roughness={0.2} />
      </mesh>
      <mesh position={[0.38, 0.2, 0]} castShadow>
        <boxGeometry args={[0.12, 0.45, 0.55]} />
        <meshStandardMaterial color="#0a0a0a" roughness={0.2} />
      </mesh>
      
      {/* Price Tag - facing movie screen */}
      {!isFilled && (
        <Text
          position={[0, 0.75, 0]}
          fontSize={0.12}
          color="#ffcc00"
          anchorY="bottom"
          fontWeight="bold"
        >
          {`₹${price}`}
        </Text>
      )}

      {/* Person Silhouette if filled */}
      {isFilled && (
        <group position={[0, 0.4, 0]}>
          <mesh castShadow>
            <sphereGeometry args={[0.2, 16, 16]} />
            <meshStandardMaterial color="#050505" />
          </mesh>
          <mesh position={[0, -0.3, 0]} castShadow>
            <capsuleGeometry args={[0.2, 0.4, 4, 8]} />
            <meshStandardMaterial color="#050505" />
          </mesh>
        </group>
      )}
    </group>
  );
};

const DustParticles = () => {
  const count = 100;
  const positions = useMemo(() => {
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 20;
      pos[i * 3 + 1] = Math.random() * 10;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 20;
    }
    return pos;
  }, []);

  const pointsRef = useRef<THREE.Points>(null);
  useFrame((state) => {
    if (pointsRef.current) {
      pointsRef.current.rotation.y += 0.001;
      pointsRef.current.position.y = Math.sin(state.clock.elapsedTime * 0.5) * 0.2;
    }
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={count}
          array={positions}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.05}
        color="#ffffff"
        transparent
        opacity={0.2}
        sizeAttenuation
      />
    </points>
  );
};

export const DynamicPricingModel = ({ scrollProgress = 0 }: { scrollProgress?: number }) => {
  const seatsRef = useRef<THREE.Group>(null);
  
  const rows = 6;
  const cols = 10;
  const spacingX = 1.0;
  const spacingZ = 1.4;

  const seats = useMemo(() => {
    const items = [];
    const total = rows * cols;
    const indices = Array.from({ length: total }, (_, i) => i);
    
    // Shuffle indices for random booking order
    for (let i = indices.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [indices[i], indices[j]] = [indices[j], indices[i]];
    }

    let idx = 0;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        // Tiered seating (each row slightly higher)
        const yPos = r * 0.4 - 1.5;
        items.push({
          id: `${r}-${c}`,
          pos: [(c - (cols - 1) / 2) * spacingX, yPos, (r - (rows - 1) / 2) * spacingZ + 2] as [number, number, number],
          orderIndex: indices[idx++] 
        });
      }
    }
    return items;
  }, []);

  const totalSeatsCount = seats.length;
  const occupancyPct = scrollProgress * 100;
  const filledCount = Math.floor(scrollProgress * totalSeatsCount);

  // Screen Flicker Effect
  const lightRef = useRef<THREE.SpotLight>(null);
  const screenRef = useRef<THREE.MeshStandardMaterial>(null);
  useFrame((state) => {
    const flicker = 2 + Math.sin(state.clock.elapsedTime * 10) * 0.2 + Math.random() * 0.1;
    if (lightRef.current) {
      lightRef.current.intensity = flicker;
    }
    if (screenRef.current) {
      const colorShift = Math.sin(state.clock.elapsedTime * 0.5) * 0.05;
      screenRef.current.emissive.setRGB(1 - colorShift, 1, 1);
      screenRef.current.emissiveIntensity = flicker;
    }
  });

  // Price tier logic
  let currentPrice = 120;
  let statusColor = "#4ade80"; // green
  if (occupancyPct >= 90) {
    currentPrice = 280;
    statusColor = "#ef4444"; // red
  } else if (occupancyPct >= 60) {
    currentPrice = 210;
    statusColor = "#f97316"; // orange
  } else if (occupancyPct >= 30) {
    currentPrice = 160;
    statusColor = "#eab308"; // yellow
  }

  return (
    <group>
      {/* Dark Cinema Environment */}
      <mesh position={[0, -2, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[50, 50]} />
        <meshStandardMaterial color="#050505" roughness={1} />
      </mesh>

      {/* Walls */}
      <mesh position={[-10, 5, 0]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[50, 20]} />
        <meshStandardMaterial color="#0a0a0a" />
      </mesh>
      <mesh position={[10, 5, 0]} rotation={[0, -Math.PI / 2, 0]}>
        <planeGeometry args={[50, 20]} />
        <meshStandardMaterial color="#0a0a0a" />
      </mesh>
      <mesh position={[0, 5, 15]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[30, 20]} />
        <meshStandardMaterial color="#0a0a0a" />
      </mesh>
      
      {/* Movie Screen with Glow */}
      <group position={[0, 4, -10]}>
        <mesh>
          <planeGeometry args={[18, 8]} />
          <meshStandardMaterial 
            ref={screenRef}
            color="#ffffff" 
            emissive="#ffffff" 
            emissiveIntensity={2} 
            toneMapped={false}
          />
        </mesh>
        
        {/* Screen Content */}
        <Text 
          position={[0, 0, 0.1]} 
          fontSize={0.8} 
          color="black" 
          fontWeight="black"
        >
          DYNAMIC PRICING
        </Text>
        <Text 
          position={[0, -1.2, 0.1]} 
          fontSize={0.3} 
          color="#333" 
          fontWeight="bold"
        >
          LIVE OCCUPANCY TRACKER
        </Text>

        {/* Spotlight from screen onto seats */}
        <SpotLight
          ref={lightRef}
          position={[0, 0, 0.5]}
          angle={0.6}
          penumbra={0.5}
          intensity={2}
          distance={30}
          color="#ffffff"
          castShadow
          target-position={[0, -2, 5]}
        />
        <pointLight position={[0, -2, 2]} intensity={0.5} color="#ffffff" distance={10} />
      </group>

      {/* Exit Sign */}
      <group position={[9.8, 4, 10]} rotation={[0, -Math.PI / 2, 0]}>
        <mesh>
          <planeGeometry args={[1, 0.5]} />
          <meshBasicMaterial color="#000" />
        </mesh>
        <Text fontSize={0.2} color="#00ff00" position={[0, 0, 0.01]} fontWeight="bold">
          EXIT
        </Text>
        <pointLight color="#00ff00" intensity={0.5} distance={2} />
      </group>

      {/* Seats */}
      <group ref={seatsRef}>
        {seats.map((s) => (
          <CinemaSeat 
            key={s.id} 
            position={s.pos} 
            isFilled={s.orderIndex < filledCount} 
            price={currentPrice} 
          />
        ))}
      </group>

      {/* Floating UI Panel for Pricing Info */}
      <Float speed={2} rotationIntensity={0.2} floatIntensity={0.5}>
        <group position={[6, 2, -2]} rotation={[0, -Math.PI / 6, 0]}>
          {/* Glassy Background */}
          <mesh>
            <planeGeometry args={[4, 5]} />
            <meshPhysicalMaterial 
              color="#111" 
              transparent 
              opacity={0.8} 
              roughness={0.1} 
              metalness={0.5}
              transmission={0.5}
              thickness={1}
            />
          </mesh>
          
          <Text position={[0, 2, 0.1]} fontSize={0.25} color="white" fontWeight="bold">
            DEMAND METRICS
          </Text>
          
          {/* Progress Bar */}
          <group position={[0, 1, 0.1]}>
            <mesh position={[0, 0, -0.01]}>
              <planeGeometry args={[3, 0.2]} />
              <meshBasicMaterial color="#333" />
            </mesh>
            <mesh position={[-1.5 + (scrollProgress * 1.5), 0, 0]}>
              <planeGeometry args={[scrollProgress * 3, 0.2]} />
              <meshBasicMaterial color={statusColor} />
            </mesh>
            <Text position={[0, -0.3, 0]} fontSize={0.15} color="#aaa">
              OCCUPANCY: {Math.round(occupancyPct)}%
            </Text>
          </group>

          {/* Price Display */}
          <group position={[0, -0.5, 0.1]}>
            <Text position={[0, 0.4, 0]} fontSize={0.2} color="#aaa">
              CURRENT RATE
            </Text>
            <Text position={[0, -0.1, 0]} fontSize={0.6} color={statusColor} fontWeight="black">
              ₹{currentPrice}
            </Text>
          </group>

          {/* Tier Info */}
          <group position={[-1.5, -1.8, 0.1]}>
            <Text position={[0, 0.4, 0]} fontSize={0.12} color={occupancyPct < 30 ? "white" : "#555"} anchorX="left">
              • BASE: ₹120 (0-30%)
            </Text>
            <Text position={[0, 0.1, 0]} fontSize={0.12} color={occupancyPct >= 30 && occupancyPct < 60 ? "white" : "#555"} anchorX="left">
              • SURGE: ₹160 (30-60%)
            </Text>
            <Text position={[0, -0.2, 0]} fontSize={0.12} color={occupancyPct >= 60 && occupancyPct < 90 ? "white" : "#555"} anchorX="left">
              • PEAK: ₹210 (60-90%)
            </Text>
            <Text position={[0, -0.5, 0]} fontSize={0.12} color={occupancyPct >= 90 ? "white" : "#555"} anchorX="left">
              • SOLD OUT: ₹210 (90%+)
            </Text>
          </group>
        </group>
      </Float>

      <ambientLight intensity={0.1} />
      <DustParticles />
      <ContactShadows position={[0, -2, 0]} opacity={0.4} scale={30} blur={2} far={10} color="#000000" />
    </group>
  );
};
