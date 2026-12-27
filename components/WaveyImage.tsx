import React, { useRef, Suspense, useCallback } from 'react';
import { Canvas, extend, useFrame, useLoader } from '@react-three/fiber';
import { shaderMaterial } from '@react-three/drei';
import * as THREE from 'three';
import { motion, useSpring, useMotionValue } from 'motion/react';
import { useInView } from 'react-intersection-observer';

// Vertex Shader
const vertexShader = `
  varying vec2 vUv;
  varying float vWave;
  uniform float uTime;

  // Simplex 3D Noise function (same as yours)
  vec4 permute(vec4 x){return mod(((x*34.0)+1.0)*x, 289.0);}
  vec4 taylorInvSqrt(vec4 r){return 1.79284291400159 - 0.85373472095314 * r;}
  float snoise(vec3 v){ 
    const vec2  C = vec2(1.0/6.0, 1.0/3.0);
    const vec4  D = vec4(0.0, 0.5, 1.0, 2.0);

    vec3 i  = floor(v + dot(v, C.yyy));
    vec3 x0 = v - i + dot(i, C.xxx);
    vec3 g = step(x0.yzx, x0.xyz);
    vec3 l = 1.0 - g;
    vec3 i1 = min(g.xyz, l.zxy);
    vec3 i2 = max(g.xyz, l.zxy);
    vec3 x1 = x0 - i1 + C.xxx;
    vec3 x2 = x0 - i2 + C.yyy;
    vec3 x3 = x0 - D.yyy;
    i = mod(i, 289.0);
    vec4 p = permute(permute(permute(i.z + vec4(0.0, i1.z, i2.z, 1.0)) + i.y + vec4(0.0, i1.y, i2.y, 1.0)) + i.x + vec4(0.0, i1.x, i2.x, 1.0));
    float n_ = 1.0/7.0;
    vec3 ns = n_ * D.wyz - D.xzx;
    vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
    vec4 x_ = floor(j * ns.z);
    vec4 y_ = floor(j - 7.0 * x_);
    vec4 x = x_ * ns.x + ns.yyyy;
    vec4 y = y_ * ns.x + ns.yyyy;
    vec4 h = 1.0 - abs(x) - abs(y);
    vec4 b0 = vec4(x.xy, y.xy);
    vec4 b1 = vec4(x.zw, y.zw);
    vec4 s0 = floor(b0) * 2.0 + 1.0;
    vec4 s1 = floor(b1) * 2.0 + 1.0;
    vec4 sh = -step(h, vec4(0.0));
    vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;
    vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;
    vec3 p0 = vec3(a0.xy, h.x);
    vec3 p1 = vec3(a0.zw, h.y);
    vec3 p2 = vec3(a1.xy, h.z);
    vec3 p3 = vec3(a1.zw, h.w);
    vec4 norm = taylorInvSqrt(vec4(dot(p0, p0), dot(p1, p1), dot(p2, p2), dot(p3, p3)));
    p0 *= norm.x;
    p1 *= norm.y;
    p2 *= norm.z;
    p3 *= norm.w;
    vec4 m = max(0.6 - vec4(dot(x0, x0), dot(x1, x1), dot(x2, x2), dot(x3, x3)), 0.0);
    m = m * m;
    return 42.0 * dot(m * m, vec4(dot(p0, x0), dot(p1, x1), dot(p2, x2), dot(p3, x3)));
  }

  void main() {
    vUv = uv;
    
    vec3 pos = position;
    float noiseFreq = 1.5;
    float noiseAmp = 0.15; // Reduced amplitude for smoother edges
    vec3 noisePos = vec3(pos.x * noiseFreq + uTime * 0.5, pos.y * 0.8, pos.z);
    pos.z += snoise(noisePos) * noiseAmp;
    vWave = pos.z;

    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

// Fragment Shader - FIXED VERSION
const fragmentShader = `
  varying vec2 vUv;
  varying float vWave;
  uniform sampler2D uTexture;

  void main() {
    // Reduce the wave influence on UVs
    float waveStrength = 0.12;
    float waveOffset = vWave * waveStrength;
    
    // Apply wave distortion to UVs
    vec2 distortedUv = vUv + vec2(waveOffset, waveOffset);
    
    // CLAMP the UV coordinates to prevent edge artifacts
    // This is the key fix for the cracky edges
    distortedUv = clamp(distortedUv, 0.001, 0.999);
    
    // Alternative: Use mirror or repeat wrapping
    // distortedUv = fract(distortedUv); // Uncomment for seamless tiling
    
    vec3 texture = texture2D(uTexture, distortedUv).rgb;
    gl_FragColor = vec4(texture, 1.0);
  }
`;

// Create Wave Material
const WaveMaterial = shaderMaterial(
  { uTime: 0, uTexture: new THREE.Texture() },
  vertexShader,
  fragmentShader
);

extend({ WaveMaterial });

// Wave Component - with enhanced geometry
const Wave = ({ imageUrl }: { imageUrl: string }) => {
  const ref = useRef<any>(null);
  useFrame(({ clock }) => {
    if (ref.current) {
      ref.current.uTime = clock.getElapsedTime();
    }
  });
  const texture = useLoader(THREE.TextureLoader, imageUrl);
  
  // Ensure texture wrapping is set to clamp
  texture.wrapS = THREE.ClampToEdgeWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;

  return (
    <mesh>
      {/* Optimized segments (48x48 vs 128x128 = ~7x fewer Simplex noise evals per frame) */}
      <planeGeometry args={[1.5, 2, 48, 48]} />
      {/* @ts-ignore */}
      <waveMaterial ref={ref} uTexture={texture} />
    </mesh>
  );
};

// Scene Component
const WaveyImage: React.FC<{ imageUrl: string }> = ({ imageUrl }) => {
  const { ref: inViewRef, inView } = useInView({ rootMargin: '200px' });
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const springConfig = { damping: 20, stiffness: 150 };
  const springX = useSpring(mouseX, springConfig);
  const springY = useSpring(mouseY, springConfig);

  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    
    // Calculate distance from center (scaled for subtle movement)
    const moveX = (e.clientX - centerX) * 0.25;
    const moveY = (e.clientY - centerY) * 0.25;
    
    mouseX.set(moveX);
    mouseY.set(moveY);
  }, [mouseX, mouseY]);

  const handleMouseLeave = useCallback(() => {
    mouseX.set(0);
    mouseY.set(0);
  }, [mouseX, mouseY]);

  return (
    <motion.div
      ref={inViewRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        x: springX,
        y: springY,
        width: '100%',
        height: '100%',
        cursor: 'pointer'
      }}
    >
      <Canvas
        className='waveyImageCanvas'
        dpr={[1, 1.5]}
        frameloop={inView ? 'always' : 'demand'}
        camera={{ fov: 15, position: [0, 0, 8] }}
        gl={{ alpha: true, antialias: false, powerPreference: 'high-performance' }}
        style={{ backgroundColor: 'transparent' }}
      >
        <Suspense fallback={null}>
          <Wave imageUrl={imageUrl} />
        </Suspense>
      </Canvas>
    </motion.div>
  );
};

export default WaveyImage;