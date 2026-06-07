import React, { useRef, Suspense } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { PerspectiveCamera, Center, useTexture } from '@react-three/drei';
import * as THREE from 'three';
import { NovoTabletModel } from './models/NovoTabletModel';

const TabletApp = ({ scrollProgress }: { scrollProgress: number }) => {
  const tabletRef = useRef<THREE.Group>(null);
  const { size } = useThree();

  useFrame((state) => {
    if (tabletRef.current) {
      // Subtle rotation on mouse move
      const targetRotationY = state.mouse.x * 0.1;
      const targetRotationX = -state.mouse.y * 0.1;
      
      tabletRef.current.rotation.y = THREE.MathUtils.lerp(tabletRef.current.rotation.y, targetRotationY, 0.05);
      tabletRef.current.rotation.x = THREE.MathUtils.lerp(tabletRef.current.rotation.x, targetRotationX, 0.05);
    }
  });

  // App flow textures - 7 images for a more detailed journey
  const textures = useTexture({
    step1: './images/usher/u-i1.png',
    step2: './images/usher/u-i2.png',
    step3: './images/usher/u-i3.png',
    step4: './images/usher/u-i4.png',
    step5: './images/usher/u-i5.png',
    step6: './images/usher/u-i6.png',
    step7: './images/usher/u-i7.png',
  });
  // Fixed position for the tablet
  const position: [number, number, number] = [0, 0, 0];
  
  // Mobile responsiveness: adjust scale based on screen width
  const isMobile = size.width < 768;
  const scale = isMobile ? (size.width / 768) * 2.2 : 2.5;

  // Determine active state based on scroll (7 steps)
  let activeTexture = textures.step1;

  if (scrollProgress > 0.14) activeTexture = textures.step2;
  if (scrollProgress > 0.28) activeTexture = textures.step3;
  if (scrollProgress > 0.42) activeTexture = textures.step4;
  if (scrollProgress > 0.56) activeTexture = textures.step5;
  if (scrollProgress > 0.70) activeTexture = textures.step6;
  if (scrollProgress > 0.84) activeTexture = textures.step7;

  return (
    <group ref={tabletRef} position={position} scale={[scale, scale, scale]}>
      <Center>
        <NovoTabletModel />
      </Center>

      {/* Screen Content - Landscape proportions */}
      <mesh position={[0, 0, 0.027]}>
        <planeGeometry args={[1.5, 1.0]} />
        <meshStandardMaterial 
          map={activeTexture}
          roughness={0.1}
          metalness={0.1}
        />
      </mesh>
    </group>
  );
};

const Scene = ({ scrollProgress }: { scrollProgress: number }) => {
  const { camera } = useThree();

  useFrame((state) => {
    // Ensure camera is looking at center
    camera.lookAt(0, 0, 0);
  });

  return (
    <>
      <color attach="background" args={['#ffffff']} />
      <PerspectiveCamera makeDefault position={[0, 0, 7]} fov={35} />

      {/* Basic, soft lighting */}
      <ambientLight intensity={0.6} />
      <directionalLight position={[5, 5, 5]} intensity={0.4} />
      <pointLight position={[-5, 5, 2]} intensity={0.2} />

      <TabletApp scrollProgress={scrollProgress} />
    </>
  );
};

export const NovoTablet3D: React.FC<{ scrollProgress: number }> = ({ scrollProgress }) => {
  return (
    <div className="w-full h-full bg-white relative">
      <Canvas shadows dpr={[1, 2]} style={{ touchAction: 'pan-y' }}>
        <Suspense fallback={null}>
          <Scene scrollProgress={scrollProgress} />
        </Suspense>
      </Canvas>
    </div>
  );
};
