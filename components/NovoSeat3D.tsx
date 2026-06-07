import React, { useRef, useMemo, Suspense } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Float, PerspectiveCamera, Text, RoundedBox, Environment, ContactShadows, Center, useTexture } from '@react-three/drei';
import * as THREE from 'three';
import { IPhoneModel } from './models/IPhoneModel';
import { CinemaSeatModel } from './models/CinemaSeatModel';

const ACCENT_COLOR = '#d4af37'; // Gold for luxury

const QR_CODE_URL = 'https://api.qrserver.com/v1/create-qr-code/?size=256x256&data=https://novo.com/order/seat7';

const LuxurySeat = () => {
  const qrTexture = useTexture(QR_CODE_URL);

  return (
    <group position={[0, 0, 0]}>
      <Center top>
        <CinemaSeatModel scale={6} />
      </Center>
      
      {/* Side Console / Armrest - Left side (from sitter's perspective) */}
      <group position={[3.2, 1.8, 0.6]}>
        {/* Main body of the console */}
        <RoundedBox args={[1.4, 3.6, 2.2]} radius={0.1} castShadow receiveShadow>
          <meshStandardMaterial color="#0a0a0a" roughness={0.4} metalness={0.6} />
        </RoundedBox>
        
        {/* Top accent plate */}
        <mesh position={[0, 1.81, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[1.2, 2.0]} />
          <meshStandardMaterial color="#111" metalness={0.9} roughness={0.1} />
        </mesh>

        {/* Gold trim accent */}
        <mesh position={[0, 1.81, 1.0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[1.4, 0.05]} />
          <meshStandardMaterial color={ACCENT_COLOR} emissive={ACCENT_COLOR} emissiveIntensity={2} />
        </mesh>
      </group>

      {/* Symmetrical Right side console */}
      <group position={[-3.2, 1.8, 0.6]}>
        <RoundedBox args={[1.4, 3.6, 2.2]} radius={0.1} castShadow receiveShadow>
          <meshStandardMaterial color="#0a0a0a" roughness={0.4} metalness={0.6} />
        </RoundedBox>
        <mesh position={[0, 1.81, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[1.2, 2.0]} />
          <meshStandardMaterial color="#111" metalness={0.9} roughness={0.1} />
        </mesh>
      </group>
      
      {/* Armrest QR - Mounted on the left console */}
      <group position={[3.2, 3.62, 0.6]} rotation={[-Math.PI / 2, 0, 0]}>
         <mesh castShadow receiveShadow>
            <planeGeometry args={[0.8, 0.8]} />
            <meshStandardMaterial map={qrTexture} />
         </mesh>
         {/* Plate under QR */}
         <mesh position={[0, 0, -0.01]}>
            <planeGeometry args={[0.9, 0.9]} />
            <meshStandardMaterial color="#111" metalness={0.8} roughness={0.2} />
         </mesh>
         {/* Glow around QR */}
         <mesh position={[0, 0, -0.02]}>
            <planeGeometry args={[1.1, 1.1]} />
            <meshBasicMaterial color={ACCENT_COLOR} transparent opacity={0.2} />
         </mesh>
      </group>
    </group>
  );
};

const CinemaHall = ({ scrollProgress }: { scrollProgress: number }) => {
  // Screen color changes slightly with scroll to simulate movie
  const screenColor = scrollProgress < 0.5 ? '#111' : '#222';

  return (
    <group position={[0, 0, -15]}>
      {/* Back Wall */}
      <mesh position={[0, 20, -50]}>
        <planeGeometry args={[200, 100]} />
        <meshStandardMaterial color="#020202" roughness={1} />
      </mesh>

      {/* Side Walls with LED Strips */}
      <group position={[-35, 20, 10]} rotation={[0, Math.PI / 2, 0]}>
        <mesh>
          <planeGeometry args={[120, 100]} />
          <meshStandardMaterial color="#050505" roughness={0.9} />
        </mesh>
        {/* LED Strips - Vertical and Horizontal */}
        {[...Array(8)].map((_, i) => (
          <mesh key={`led-l-${i}`} position={[0, -30 + i * 12, 0.1]}>
            <planeGeometry args={[120, 0.15]} />
            <meshStandardMaterial color={ACCENT_COLOR} emissive={ACCENT_COLOR} emissiveIntensity={3} />
          </mesh>
        ))}
      </group>

      <group position={[35, 20, 10]} rotation={[0, -Math.PI / 2, 0]}>
        <mesh>
          <planeGeometry args={[120, 100]} />
          <meshStandardMaterial color="#050505" roughness={0.9} />
        </mesh>
        {/* LED Strips */}
        {[...Array(8)].map((_, i) => (
          <mesh key={`led-r-${i}`} position={[0, -30 + i * 12, 0.1]}>
            <planeGeometry args={[120, 0.15]} />
            <meshStandardMaterial color={ACCENT_COLOR} emissive={ACCENT_COLOR} emissiveIntensity={3} />
          </mesh>
        ))}
      </group>
      
      {/* Cinema Screen in the distance */}
      <mesh position={[0, 20, -48]}>
        <planeGeometry args={[140, 70]} />
        <meshStandardMaterial 
          color="#000" 
          emissive={screenColor} 
          emissiveIntensity={0.5}
        />
      </mesh>
      
      {/* Screen Glow */}
      <rectAreaLight
        width={140}
        height={70}
        intensity={4}
        color="#fff"
        position={[0, 20, -47.9]}
        rotation={[Math.PI, 0, 0]}
      />
    </group>
  );
};

const PhoneApp = ({ scrollProgress }: { scrollProgress: number }) => {
  const phoneRef = useRef<THREE.Group>(null);
  const qrTexture = useTexture(QR_CODE_URL);
  
  // Expanded booking flow textures
  const textures = useTexture({
    scan: '/images/novo/whitebg.png',
    auth: '/images/novo/n-i1.png',
    booking: '/images/novo/n-i2.png',
    category: '/images/novo/n-i3.png',
    menu: '/images/novo/n-i4.png',
    cart: '/images/novo/n-i5.png',
    success: '/images/novo/n-i6.png',
  });

  // Animation states
  const scanPos: [number, number, number] = [3.2, 3.8, 0.6]; // Closer to QR code
  const verticalPos: [number, number, number] = [4.5, 4.5, 3]; // Lowered vertical position
  
  // Scan rotation: Screen facing UP (towards user)
  const scanRot: [number, number, number] = [-Math.PI / 2, 0, 0];
  const verticalRot: [number, number, number] = [0, -0.3, 0];

  let currentPos: [number, number, number] = [...scanPos];
  let currentRot: [number, number, number] = [...scanRot];
  const scale = 25;

  if (scrollProgress < 0.15) {
    // Scanning state - subtle hover above QR
    currentPos[1] += Math.sin(Date.now() * 0.005) * 0.03;
  } else if (scrollProgress < 0.35) {
    // Transitioning from scanning to vertical
    const t = (scrollProgress - 0.15) / 0.2;
    currentPos = [
      THREE.MathUtils.lerp(scanPos[0], verticalPos[0], t),
      THREE.MathUtils.lerp(scanPos[1], verticalPos[1], t),
      THREE.MathUtils.lerp(scanPos[2], verticalPos[2], t)
    ];
    currentRot = [
      THREE.MathUtils.lerp(scanRot[0], verticalRot[0], t),
      THREE.MathUtils.lerp(scanRot[1], verticalRot[1], t),
      THREE.MathUtils.lerp(scanRot[2], verticalRot[2], t)
    ];
  } else {
    // Vertical state - floating in front of camera
    currentPos = [...verticalPos];
    currentRot = [...verticalRot];
    currentPos[1] += Math.sin(Date.now() * 0.002) * 0.08;
  }

  let activeTexture = textures.scan;
  let emissiveIntensity = 1.5;
  let screenTitle = "SCANNING";
  
  if (scrollProgress > 0.2) { activeTexture = textures.auth; screenTitle = ""; }
  if (scrollProgress > 0.35) { activeTexture = textures.booking; screenTitle = ""; }
  if (scrollProgress > 0.5) { activeTexture = textures.category; screenTitle = ""; }
  if (scrollProgress > 0.65) { activeTexture = textures.menu; screenTitle = ""; }
  if (scrollProgress > 0.8) { activeTexture = textures.cart; screenTitle = ""; }
  if (scrollProgress > 0.9) { activeTexture = textures.success; screenTitle = ""; }
  // Scanning effect: a red line moving across the screen
  const scanLineY = Math.sin(Date.now() * 0.01) * 0.06;

  return (
    <group ref={phoneRef} position={currentPos} rotation={currentRot} scale={scale}>
      <Center>
        <IPhoneModel />
      </Center>
      
      {/* Screen Overlay with Textures - Reduced Z gap from 0.008 to 0.001 to sit flush with the phone surface */}
      <mesh position={[0, 0, 0.007]} scale={[0.065, 0.14, 1]}>
        <planeGeometry args={[1, 1]} />
        <meshStandardMaterial 
          map={activeTexture}
          emissiveMap={activeTexture}
          emissive="#ffffff"
          emissiveIntensity={emissiveIntensity}
          transparent
          opacity={1}
        />
      </mesh>

      {/* Screen Text Overlay - also moved closer */}
      <Text
        position={[0, 0.065, 0.002]}
        fontSize={0.004}
        color="white"
        fontWeight="bold"
        textAlign="center"
      >
        {screenTitle}
      </Text>

      {/* Dynamic QR overlay when scanning */}
      {scrollProgress > 0.08 && scrollProgress < 0.2 && (
        <group position={[0, 0, 0.009]}>
          <mesh scale={[0.04, 0.04, 1]}>
            <planeGeometry args={[1, 1]} />
            <meshStandardMaterial 
              map={qrTexture}
              transparent
              opacity={0.8}
            />
          </mesh>
          {/* Scan Line */}
          <mesh position={[0, scanLineY, 0.001]} scale={[0.06, 0.002, 1]}>
            <planeGeometry args={[1, 1]} />
            <meshBasicMaterial color="#ff0000" />
          </mesh>
        </group>
      )}
    </group>
  );
};

const FoodTray = ({ scrollProgress }: { scrollProgress: number }) => {
  const trayOpacity = Math.max(0, Math.min(1, (scrollProgress - 0.85) * 10));
  
  // Animate from the left (-15) into center position (0) instead of from the ground
  const trayX = -15 + (trayOpacity * 15);
  // Keep height high (3.5) throughout the slide-in
  const trayY = 3.5;

  return (
    // Sliding in from the side (X) and maintaining Z gap
    <group position={[trayX, trayY, 4.2]} scale={trayOpacity}>
      {/* Tray - More detailed */}
      <RoundedBox args={[3, 0.1, 2.2]} radius={0.05} position={[0, 0, 0]} castShadow receiveShadow>
        <meshPhysicalMaterial color="#0a0a0a" metalness={0.5} roughness={0.5} clearcoat={0.5} />
      </RoundedBox>
      
      {/* Popcorn Bucket - Better shape and detail */}
      <group position={[-0.7, 0.7, 0]}>
        <mesh castShadow>
          <cylinderGeometry args={[0.5, 0.4, 1.4, 32]} />
          <meshPhysicalMaterial color="#facc15" roughness={0.4} />
        </mesh>
        {/* Popcorn top - More "bumpy" look */}
        <mesh position={[0, 0.7, 0]}>
          <sphereGeometry args={[0.52, 16, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial color="#fffbeb" roughness={1} />
        </mesh>
        {/* Bucket Rim */}
        <mesh position={[0, 0.7, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.5, 0.55, 32]} />
          <meshStandardMaterial color="white" />
        </mesh>
      </group>

      {/* Soda Cup - Better shape */}
      <group position={[0.7, 0.6, 0]}>
        <mesh castShadow>
          <cylinderGeometry args={[0.38, 0.28, 1.2, 32]} />
          <meshPhysicalMaterial color="#ef4444" roughness={0.3} metalness={0.1} />
        </mesh>
        {/* Lid */}
        <mesh position={[0, 0.6, 0]}>
          <cylinderGeometry args={[0.4, 0.4, 0.1, 32]} />
          <meshStandardMaterial color="white" />
        </mesh>
        {/* Straw */}
        <mesh position={[0.1, 0.8, 0]} rotation={[0, 0, 0.2]}>
          <cylinderGeometry args={[0.02, 0.02, 0.7, 8]} />
          <meshStandardMaterial color="white" />
        </mesh>
      </group>
    </group>
  );
};

const Scene = ({ scrollProgress }: { scrollProgress: number }) => {
  const { camera } = useThree();
  const scrollRef = useRef(0);

  useFrame((state) => {
    scrollRef.current = THREE.MathUtils.lerp(scrollRef.current, scrollProgress, 0.05);
    
    // Camera Path
    const t = scrollRef.current;
    
    let targetPos = new THREE.Vector3(12, 8, 15);
    let targetLookAt = new THREE.Vector3(0, 2, 0);

    if (t < 0.25) {
      // Zoom to QR area
      const zoomT = t / 0.25;
      targetPos.lerpVectors(new THREE.Vector3(15, 10, 20), new THREE.Vector3(8, 6, 10), zoomT);
      targetLookAt.lerpVectors(new THREE.Vector3(0, 2, 0), new THREE.Vector3(4, 3, 2), zoomT);
    } else if (t < 0.85) {
      // Show Phone
      const phoneT = (t - 0.25) / 0.6;
      targetPos.lerpVectors(new THREE.Vector3(8, 6, 10), new THREE.Vector3(10, 8, 14), phoneT);
      targetLookAt.lerpVectors(new THREE.Vector3(4, 3, 2), new THREE.Vector3(4.5, 4.5, 2), phoneT);
    } else {
      // Delivery / Pull back
      const deliveryT = (t - 0.85) / 0.15;
      targetPos.lerpVectors(new THREE.Vector3(10, 8, 14), new THREE.Vector3(18, 14, 25), deliveryT);
      targetLookAt.lerpVectors(new THREE.Vector3(4.5, 4.5, 2), new THREE.Vector3(0, 4, 0), deliveryT);
    }

    // Mouse parallax
    const mouseX = state.mouse.x * 1.5;
    const mouseY = state.mouse.y * 1.5;
    
    camera.position.lerp(targetPos.add(new THREE.Vector3(mouseX, mouseY, 0)), 0.05);
    camera.lookAt(targetLookAt);
  });

  return (
    <>
      <color attach="background" args={['#050505']} />
      <PerspectiveCamera makeDefault position={[15, 10, 20]} fov={40} />
      
      <Environment preset="studio" />
      
      <ambientLight intensity={0.1} />
      
      {/* Key Light */}
      <spotLight 
        position={[15, 25, 15]} 
        angle={0.3} 
        penumbra={1} 
        intensity={2} 
        castShadow 
        shadow-mapSize={[1024, 1024]}
      />

      {/* Cinema Hall Background */}
      <CinemaHall scrollProgress={scrollProgress} />
      
      <LuxurySeat />
      <PhoneApp scrollProgress={scrollProgress} />
      <FoodTray scrollProgress={scrollProgress} />

      {/* Floor - Theater Carpet */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]} receiveShadow>
        <planeGeometry args={[200, 200]} />
        <meshStandardMaterial 
          color="#150505" 
          roughness={1} 
          metalness={0}
        />
      </mesh>
    </>
  );
};

export const NovoSeat3D: React.FC<{ scrollProgress: number }> = ({ scrollProgress }) => {
  return (
    <div className="w-full h-full bg-[#050505] flex items-center justify-center">
      <Canvas shadows dpr={1} style={{ touchAction: 'pan-y' }}>
        <Suspense fallback={null}>
          <Scene scrollProgress={scrollProgress} />
        </Suspense>
      </Canvas>
      
      {/* Overlay UI for Phone Simulation */}
      <div className="absolute bottom-10 left-1/2 -translate-x-1/2 text-white/20 text-[10px] uppercase tracking-[0.3em] pointer-events-none">
        Interactive 3D Experience &bull; Scroll to Order
      </div>
    </div>
  );
};
