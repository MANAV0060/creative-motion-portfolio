import React, { useEffect, useRef, useState } from "react"
import * as THREE from "three"
import { motion, AnimatePresence } from "motion/react"
import { Howl, Howler } from "howler"
import { audioManager } from "../lib/audioManager"

type ShapeType = "v0" | "code" | "engineering" | "3d"

interface TechBadgeProps {
  icon: string;
  name: string;
  x: string;
  y: string;
  delay: number;
  key?: string;
}

const TechBadge = ({ icon, name, x, y, delay }: TechBadgeProps) => (
  <motion.div
    initial={{ opacity: 0, scale: 0, y: 10 }}
    animate={{ opacity: 1, scale: 1, y: 0 }}
    exit={{ opacity: 0, scale: 0, y: -10 }}
    transition={{
      type: "spring",
      stiffness: 260,
      damping: 20,
      delay: delay
    }}
    className="absolute z-30 pointer-events-none flex items-center gap-2 md:gap-3"
    style={{ left: x, top: y }}
  >
    <div className="w-5 h-5 md:w-6 md:h-6 flex items-center justify-center">
      <img
        src={`https://cdn.simpleicons.org/${icon}`}
        alt={name}
        className="w-full h-full object-contain"
        referrerPolicy="no-referrer"
      />
    </div>
    <span className="text-[9px] md:text-[11px] font-black uppercase tracking-[0.15em] text-black/70 whitespace-nowrap drop-shadow-sm">{name}</span>
  </motion.div>
)

const sectionBadges = {
  code: [
    { icon: 'react', name: 'React', x: '8%', y: '22%', delay: 0.1 },
    { icon: 'nodedotjs', name: 'Node.js', x: '45%', y: '24%', delay: 0.2 },
    { icon: 'docker', name: 'Docker', x: '75%', y: '35%', delay: 0.3 },
    { icon: 'redis', name: 'Redis', x: '65%', y: '68%', delay: 0.4 },
    { icon: 'kubernetes', name: 'K8s', x: '40%', y: '72%', delay: 0.5 },
  ],
  engineering: [
    { icon: 'openjdk', name: 'Java', x: '8%', y: '22%', delay: 0.1 },
    { icon: 'springboot', name: 'Spring Boot', x: '43%', y: '26%', delay: 0.2 },
    { icon: 'python', name: 'Python', x: '76%', y: '46%', delay: 0.3 },
    { icon: 'postgresql', name: 'PostgreSQL', x: '26%', y: '72%', delay: 0.4 },
    { icon: 'swagger', name: 'Swagger', x: '66%', y: '66%', delay: 0.5 },
  ],
  "3d": [
    { icon: 'threedotjs', name: 'Three.js', x: '8%', y: '22%', delay: 0.1 },
    { icon: 'webgl', name: 'WebGL', x: '43%', y: '27%', delay: 0.2 },
    { icon: 'blender', name: 'Blender', x: '78%', y: '45%', delay: 0.3 },
    { icon: 'opengl', name: 'GLSL', x: '15%', y: '72%', delay: 0.4 },
    { icon: 'html5', name: 'Canvas', x: '65%', y: '66%', delay: 0.5 },
  ],
}

export const CoreExpertise: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [currentShape, setCurrentShape] = useState<ShapeType>("code")
  const previousShapeRef = useRef<ShapeType>("code")
  const isFirstRender = useRef(true)
  const canPlaySound = useRef(false)
  const soundRef = useRef<Howl | null>(null)
  const sectionRefs = {
    code: useRef<HTMLDivElement>(null),
    engineering: useRef<HTMLDivElement>(null),
    "3d": useRef<HTMLDivElement>(null),
  }

  useEffect(() => {
    const options = {
      root: null,
      rootMargin: "0px",
      threshold: 0.6,
    }

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const id = entry.target.id as ShapeType
          setCurrentShape(id)
        }
      })
    }, options)

    Object.values(sectionRefs).forEach((ref) => {
      if (ref.current) observer.observe(ref.current)
    })

    const timer = setTimeout(() => {
      canPlaySound.current = true;
    }, 1500)

    return () => {
      observer.disconnect()
      clearTimeout(timer)
    }
  }, [])

  // Initialize Howler.js sound
  useEffect(() => {
    const soundPath = '/audios/particle-morph-4.mp3';
    const sound = audioManager.getSound(soundPath, {
      volume: 0.6,
      preload: true,
      onloaderror: () => console.error('Failed to load audio'),
      onload: () => console.log('Audio loaded successfully'),
    });
    soundRef.current = sound;

    // Resume AudioContext on first user interaction
    const resumeAudio = () => {
      if (Howler.ctx && Howler.ctx.state === 'suspended') {
        Howler.ctx.resume().then(() => {
          if (soundRef.current) {
            const oldVol = soundRef.current.volume();
            soundRef.current.volume(0);
            soundRef.current.play();
            soundRef.current.stop();
            soundRef.current.volume(oldVol);
          }
        });
      } else if (soundRef.current) {
        const oldVol = soundRef.current.volume();
        soundRef.current.volume(0);
        soundRef.current.play();
        soundRef.current.stop();
        soundRef.current.volume(oldVol);
      }
      document.removeEventListener('click', resumeAudio)
      document.removeEventListener('touchstart', resumeAudio)
    }

    document.addEventListener('click', resumeAudio)
    document.addEventListener('touchstart', resumeAudio)

    return () => {
      document.removeEventListener('click', resumeAudio)
      document.removeEventListener('touchstart', resumeAudio)
      // audioManager handles the sound lifetime
    }
  }, [])

  // Play sound on shape change
  useEffect(() => {
    // Skip audio on first mount/initial load or if shape hasn't changed
    if (!canPlaySound.current || isFirstRender.current || currentShape === previousShapeRef.current) {
      isFirstRender.current = false;
      previousShapeRef.current = currentShape;
      return;
    }

    previousShapeRef.current = currentShape;

    const soundPath = '/audios/particle-morph-4.mp3';
    if (!audioManager.isMuted()) {
      audioManager.stop(soundPath);
      audioManager.play(soundPath);
    }
  }, [currentShape])

  const sceneRef = useRef<{
    scene: THREE.Scene
    camera: THREE.PerspectiveCamera
    renderer: THREE.WebGLRenderer
    points: THREE.Points
    geometry: THREE.BufferGeometry
    originalPositions: Float32Array
    velocities: Float32Array
    phases: Float32Array
    intersectionPoint: THREE.Vector3 | null
    rotationX: number
    rotationY: number
    isDragging: boolean
    previousMouseX: number
    previousMouseY: number
    particleCount: number
  } | null>(null)

  // Clamp utility
  const clamp = (value: number, min: number, max: number) => {
    return Math.max(min, Math.min(max, value))
  }

  // Distance to rounded box
  const e = (px: number, py: number, sx: number, sy: number) => {
    const dx = Math.abs(px) - sx
    const dy = Math.abs(py) - sy
    return Math.sqrt(Math.max(dx, 0) ** 2 + Math.max(dy, 0) ** 2) + Math.min(Math.max(dx, dy), 0)
  }

  // Distance to capsule
  const g = (px: number, py: number, ax: number, ay: number, cx: number, cy: number, w: number) => {
    const pax = px - ax
    const pay = py - ay
    const bax = cx - ax
    const bay = cy - ay
    const dotBaBa = bax * bax + bay * bay
    const dotPaBa = pax * bax + pay * bay
    const h = clamp(dotPaBa / dotBaBa, 0, 1)
    const dx = pax - bax * h
    const dy = pay - bay * h
    return Math.sqrt(dx * dx + dy * dy) - w
  }

  const sdLine = (px: number, py: number, ax: number, ay: number, bx: number, by: number, w: number) => {
    const pax = px - ax, pay = py - ay;
    const bax = bx - ax, bay = by - ay;
    const h = Math.max(0, Math.min(1, (pax * bax + pay * bay) / (bax * bax + bay * bay)));
    const dx = pax - bax * h, dy = pay - bay * h;
    return Math.sqrt(dx * dx + dy * dy) - w;
  };

  // Distance to v0 logo shape
  const distV0 = (px: number, py: number) => {
    const w = 0.06
    return Math.min(
      g(px, py, -0.8, 0.2, -0.26, -0.36, w),
      Math.min(
        g(px, py, -0.25, -0.36, -0.25, 0.24, w),
        Math.min(
          e(px - 0, py - -0.04, w, 0.33),
          Math.min(
            e(px - 0.38, py - 0.35, 0.32, w),
            Math.min(
              g(px, py, 0, -0.36, 0.69, 0.35, w),
              Math.min(e(px - 0.31, py - -0.36, 0.32, w), Math.min(e(px - 0.69, py - 0.02, w, 0.32), 1e5)),
            ),
          ),
        ),
      ),
    )
  }

  const distCode = (px: number, py: number) => {
    const w = 0.05;
    return Math.min(
      sdLine(px, py, -0.7, 0, -0.4, 0.4, w),
      Math.min(
        sdLine(px, py, -0.7, 0, -0.4, -0.4, w),
        Math.min(
          sdLine(px, py, -0.15, -0.5, 0.15, 0.5, w),
          Math.min(
            sdLine(px, py, 0.7, 0, 0.4, 0.4, w),
            sdLine(px, py, 0.7, 0, 0.4, -0.4, w)
          )
        )
      )
    );
  };

  const sdPolygon = (px: number, py: number, vertices: [number, number][]) => {
    let d = Infinity;
    let s = 1.0;
    for (let i = 0, j = vertices.length - 1; i < vertices.length; j = i++) {
      const vi = vertices[j];
      const vj = vertices[i];
      const e = [vj[0] - vi[0], vj[1] - vi[1]];
      const w = [px - vi[0], py - vi[1]];
      const b = [
        w[0] - e[0] * Math.max(0, Math.min(1, (w[0] * e[0] + w[1] * e[1]) / (e[0] * e[0] + e[1] * e[1]))),
        w[1] - e[1] * Math.max(0, Math.min(1, (w[0] * e[0] + w[1] * e[1]) / (e[0] * e[0] + e[1] * e[1])))
      ];
      d = Math.min(d, b[0] * b[0] + b[1] * b[1]);
      const c = py >= vi[1] ? (py < vj[1] ? (e[0] * w[1] - e[1] * w[0] > 0) : false) : (py >= vj[1] ? (e[0] * w[1] - e[1] * w[0] < 0) : false);
      if (c) s *= -1.0;
    }
    return s * Math.sqrt(d);
  };

  // Precision 8-tooth 3D gear SDF (outer machined teeth + solid rim + center shaft bore)
  const distGear = (px: number, py: number) => {
    const r = Math.hypot(px, py);
    const angle = Math.atan2(py, px);
    const teeth = 8;
    const wave = Math.cos(angle * teeth);
    // Tapered machined tooth profile
    const toothExt = Math.max(-1, Math.min(1, wave * 2.2)) * 0.5 + 0.5;
    const outerRadius = 0.56 + toothExt * 0.16;
    const innerHole = 0.24;
    const dOuter = r - outerRadius;
    const dInner = innerHole - r;
    const gearRing = Math.max(dOuter, dInner);
    // Thin decorative inner flange ring around the shaft
    const dFlange = Math.max(r - 0.38, 0.32 - r);
    return Math.min(gearRing, dFlange);
  };

  const dist3D = (px: number, py: number) => {
    const w = 0.05;
    return Math.min(
      // 3
      Math.min(
        sdLine(px, py, -0.6, 0.4, -0.2, 0.4, w),
        Math.min(
          sdLine(px, py, -0.2, 0.4, -0.2, 0, w),
          Math.min(
            sdLine(px, py, -0.2, 0, -0.6, 0, w),
            Math.min(
              sdLine(px, py, -0.2, 0, -0.2, -0.4, w),
              sdLine(px, py, -0.2, -0.4, -0.6, -0.4, w)
            )
          )
        )
      ),
      // D
      Math.min(
        sdLine(px, py, 0.1, -0.4, 0.1, 0.4, w),
        Math.min(
          sdLine(px, py, 0.1, 0.4, 0.4, 0.4, w),
          Math.min(
            sdLine(px, py, 0.4, 0.4, 0.6, 0, w),
            Math.min(
              sdLine(px, py, 0.6, 0, 0.4, -0.4, w),
              sdLine(px, py, 0.4, -0.4, 0.1, -0.4, w)
            )
          )
        )
      )
    );
  };

  const getDist = (shape: ShapeType, px: number, py: number) => {
    switch (shape) {
      case "code": return distCode(px, py);
      case "engineering": return distGear(px, py);
      case "3d": return dist3D(px, py);
      default: return distV0(px, py);
    }
  };

  const generatePositions = (shape: ShapeType, count: number) => {
    const thickness = 0.2
    const positions = new Float32Array(count * 3)
    let i = 0
    const maxAttempts = 2000000
    let attempts = 0

    while (i < count && attempts < maxAttempts) {
      attempts++
      const x = Math.random() * 4 - 2
      const y = Math.random() * 2 - 1
      const z = Math.random() * thickness - thickness / 2
      if (getDist(shape, x, y) <= 0) {
        positions[i * 3] = x
        positions[i * 3 + 1] = y
        positions[i * 3 + 2] = z
        i++
      }
    }

    // Fill remaining if any
    while (i < count) {
      positions[i * 3] = (Math.random() - 0.5) * 0.1
      positions[i * 3 + 1] = (Math.random() - 0.5) * 0.1
      positions[i * 3 + 2] = (Math.random() - 0.5) * 0.1
      i++
    }
    return positions
  }

  useEffect(() => {
    if (sceneRef.current) {
      const newPositions = generatePositions(currentShape, sceneRef.current.particleCount)
      sceneRef.current.originalPositions.set(newPositions)
    }
  }, [currentShape])

  useEffect(() => {
    if (!canvasRef.current) return
    const canvas = canvasRef.current
    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(75, canvas.clientWidth / canvas.clientHeight, 0.1, 1000)
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true })

    const updateSize = () => {
      const width = canvas.clientWidth
      const height = canvas.clientHeight
      renderer.setSize(width, height, false)
      camera.aspect = width / height
      camera.updateProjectionMatrix()
    }

    updateSize()
    window.addEventListener('resize', updateSize)
    renderer.setClearColor(0x000000, 0) // Transparent background

    // Generate particles
    const numParticles = 12000
    const positions = generatePositions(currentShape, numParticles)
    const colors = new Float32Array(numParticles * 3)
    for (let i = 0; i < numParticles; i++) {
      colors[i * 3] = 0
      colors[i * 3 + 1] = 0
      colors[i * 3 + 2] = 0
    }

    const originalPositions = positions.slice()
    const phases = new Float32Array(numParticles)
    const velocities = new Float32Array(numParticles * 3)
    for (let j = 0; j < numParticles; j++) {
      phases[j] = Math.random() * Math.PI * 2
    }

    const geometry = new THREE.BufferGeometry()
    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3))
    geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3))

    const material = new THREE.PointsMaterial({
      size: 0.005,
      sizeAttenuation: true,
      vertexColors: true,
    })

    const points = new THREE.Points(geometry, material)
    scene.add(points)
    camera.position.set(0, 0, 2.1)

    // Store scene data
    sceneRef.current = {
      scene,
      camera,
      renderer,
      points,
      geometry,
      originalPositions,
      velocities,
      phases,
      intersectionPoint: null,
      rotationX: 0,
      rotationY: 0,
      isDragging: false,
      previousMouseX: 0,
      previousMouseY: 0,
      particleCount: numParticles,
    }

    // Animation loop
    let animationId: number
    const animate = (timestamp: number) => {
      if (!sceneRef.current) return
      
      const {
        geometry,
        points,
        originalPositions,
        velocities,
        rotationX,
        rotationY,
        particleCount,
      } = sceneRef.current

      const positionAttribute = geometry.getAttribute("position") as THREE.BufferAttribute
      const colorAttribute = geometry.getAttribute("color") as THREE.BufferAttribute
      
      const lerpFactor = 0.15
      const damping = 0.85

      // Update rotations
      points.rotation.y += (rotationY - points.rotation.y) * 0.05
      points.rotation.x += (rotationX - points.rotation.x) * 0.05

      // Update particles
      for (let j = 0; j < particleCount; j++) {
        const idx = j * 3
        const ox = originalPositions[idx]
        const oy = originalPositions[idx + 1]
        const oz = originalPositions[idx + 2]

        const targetX = ox
        const targetY = oy
        const targetZ = oz

        let px = positionAttribute.getX(j)
        let py = positionAttribute.getY(j)
        let pz = positionAttribute.getZ(j)

        let vx = velocities[idx]
        let vy = velocities[idx + 1]
        let vz = velocities[idx + 2]

        // Damping for mouse effects
        vx *= damping
        vy *= damping
        vz *= damping

        // Smooth Lerp to target
        px += (targetX - px) * lerpFactor + vx
        py += (targetY - py) * lerpFactor + vy
        pz += (targetZ - pz) * lerpFactor + vz

        positionAttribute.setXYZ(j, px, py, pz)
        velocities[idx] = vx
        velocities[idx + 1] = vy
        velocities[idx + 2] = vz

        colorAttribute.setXYZ(j, 0, 0, 0)
      }

      positionAttribute.needsUpdate = true
      colorAttribute.needsUpdate = true
      renderer.render(scene, camera)
      animationId = requestAnimationFrame(animate)
    }

    animationId = requestAnimationFrame(animate)

    // Cleanup
    return () => {
      window.removeEventListener('resize', updateSize)
      cancelAnimationFrame(animationId)
      geometry.dispose()
      material.dispose()
      renderer.dispose()
    }
  }, [])

  // Mouse drag handlers
  const handleMouseDown = (event: React.MouseEvent) => {
    if (!sceneRef.current) return
    sceneRef.current.isDragging = true
    sceneRef.current.previousMouseX = event.clientX
    sceneRef.current.previousMouseY = event.clientY
  }

  const handleMouseMoveDrag = (event: React.MouseEvent) => {
    if (!sceneRef.current || !sceneRef.current.isDragging) return
    const deltaX = event.clientX - sceneRef.current.previousMouseX
    const deltaY = event.clientY - sceneRef.current.previousMouseY
    sceneRef.current.rotationY -= deltaX * 0.005
    sceneRef.current.rotationX -= deltaY * 0.005
    sceneRef.current.previousMouseX = event.clientX
    sceneRef.current.previousMouseY = event.clientY
  }

  const handleMouseUp = () => {
    if (sceneRef.current) {
      sceneRef.current.isDragging = false
    }
  }

  // Touch handlers
  const handleTouchStart = (event: React.TouchEvent) => {
    if (!sceneRef.current) return
    sceneRef.current.isDragging = true
    sceneRef.current.previousMouseX = event.touches[0].clientX
    sceneRef.current.previousMouseY = event.touches[0].clientY
  }

  const handleTouchMove = (event: React.TouchEvent) => {
    if (!sceneRef.current || !sceneRef.current.isDragging) return
    const deltaX = event.touches[0].clientX - sceneRef.current.previousMouseX
    const deltaY = event.touches[0].clientY - sceneRef.current.previousMouseY
    sceneRef.current.rotationY -= deltaX * 0.005
    sceneRef.current.rotationX -= deltaY * 0.005
    sceneRef.current.previousMouseX = event.touches[0].clientX
    sceneRef.current.previousMouseY = event.touches[0].clientY
  }

  const handleTouchEnd = () => {
    if (sceneRef.current) {
      sceneRef.current.isDragging = false
    }
  }

  return (
    <div id="services" className="bg-white text-black font-sans selection:bg-black selection:text-white overflow-x-clip">
      <div className="max-w-[1500px] mx-auto px-4 md:px-6">
        <div className="flex flex-col-reverse md:flex-row relative">
          {/* Left Section: Scrollable Content */}
          <div className="w-full md:w-[55%] z-10 pr-0 md:pr-12">
            <section
              id="code"
              ref={sectionRefs.code}
              className="min-h-[75vh] md:min-h-screen flex flex-col justify-center py-16 md:py-20 relative tech-section-container overflow-x-clip"
            >
              <AnimatePresence>
                {currentShape === "code" && sectionBadges.code.map((badge, i) => (
                  <TechBadge
                    key={`code-${i}`}
                    icon={badge.icon}
                    name={badge.name}
                    x={badge.x}
                    y={badge.y}
                    delay={badge.delay}
                  />
                ))}
              </AnimatePresence>
              <div className="flex items-center gap-4 mb-8 opacity-40">
                <span className="w-10 h-[1px] bg-black"></span>
                <span className="text-[11px] uppercase tracking-[0.4em] font-bold">01 / Development</span>
              </div>
              <h1 className="text-5xl sm:text-6xl md:text-[7rem] lg:text-[9rem] font-anton tracking-tighter leading-[0.95] mb-6 md:mb-8">
                FULL STACK<br />
                DEVELOPMENT
              </h1>
              <p className="text-lg md:text-xl max-w-md leading-relaxed opacity-60 font-medium">
                Building robust foundations with scalable patterns and elegant logic.
                The art of writing code that speaks for itself.
              </p>
            </section>

            <section
              id="engineering"
              ref={sectionRefs.engineering}
              className="min-h-[75vh] md:min-h-screen flex flex-col justify-center py-16 md:py-20 relative tech-section-container overflow-x-clip"
            >
              <AnimatePresence>
                {currentShape === "engineering" && sectionBadges.engineering.map((badge, i) => (
                  <TechBadge
                    key={`engineering-${i}`}
                    icon={badge.icon}
                    name={badge.name}
                    x={badge.x}
                    y={badge.y}
                    delay={badge.delay}
                  />
                ))}
              </AnimatePresence>
              <div className="flex items-center gap-4 mb-8 opacity-40">
                <span className="w-10 h-[1px] bg-black"></span>
                <span className="text-[11px] uppercase tracking-[0.4em] font-bold">02 / Engineering</span>
              </div>
              <h1 className="text-5xl sm:text-6xl md:text-[7rem] lg:text-[9rem] font-anton tracking-tighter leading-[0.95] mb-6 md:mb-8">
                SOFTWARE<br />
                ENGINEERING
              </h1>
              <p className="text-lg md:text-xl max-w-md leading-relaxed opacity-60 font-medium">
                Designing clean, scalable software systems, REST APIs, and robust backend architectures built for real-world reliability.
              </p>
            </section>

            <section
              id="3d"
              ref={sectionRefs["3d"]}
              className="min-h-[75vh] md:min-h-screen flex flex-col justify-center py-16 md:py-20 relative tech-section-container overflow-x-clip"
            >
              <AnimatePresence>
                {currentShape === "3d" && sectionBadges["3d"].map((badge, i) => (
                  <TechBadge
                    key={`3d-${i}`}
                    icon={badge.icon}
                    name={badge.name}
                    x={badge.x}
                    y={badge.y}
                    delay={badge.delay}
                  />
                ))}
              </AnimatePresence>
              <div className="flex items-center gap-4 mb-8 opacity-40">
                <span className="w-10 h-[1px] bg-black"></span>
                <span className="text-[11px] uppercase tracking-[0.4em] font-bold">03 / Immersive</span>
              </div>
              <h1 className="text-5xl sm:text-6xl md:text-[7rem] lg:text-[9rem] font-anton tracking-tighter leading-[0.95] mb-6 md:mb-8">
                3D VISUAL<br />
                EXPERIENCE
              </h1>
              <p className="text-lg md:text-xl max-w-md leading-relaxed opacity-60 font-medium">
                Pushing the boundaries of the web with immersive 3D graphics and interactive particle systems.
              </p>
            </section>
          </div>

          {/* Right Section: Pinned Canvas */}
          <div className="w-full md:w-[45%] h-[40vh] md:h-screen sticky top-0 z-20 overflow-hidden flex items-center justify-center bg-white">
            <canvas
              ref={canvasRef}
              style={{ touchAction: 'pan-y' }}
              className="w-full h-full cursor-grab active:cursor-grabbing"
              onMouseDown={handleMouseDown}
              onMouseMove={handleMouseMoveDrag}
              onMouseUp={handleMouseUp}
              onMouseLeave={handleMouseUp}
              onTouchStart={handleTouchStart}
              onTouchMove={handleTouchMove}
              onTouchEnd={handleTouchEnd}
            />
          </div>
        </div>
      </div>
     <div className="h-[15vh] md:h-[30vh] w-full bg-gradient-to-b from-white to-[#dbdbdb]"></div>
    </div>
  )
}
