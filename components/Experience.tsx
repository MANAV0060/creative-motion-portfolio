
import React, { useEffect, useRef, useState } from "react"
import * as THREE from "three"

type ShapeType = "v0" | "code" | "flutter" | "3d"

export const Experience: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [currentShape, setCurrentShape] = useState<ShapeType>("code")
  
  const sectionRefs = {
    code: useRef<HTMLDivElement>(null),
    flutter: useRef<HTMLDivElement>(null),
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

    return () => observer.disconnect()
  }, [])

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

  const distFlutter = (px: number, py: number) => {
    const shiftY = 0.1;
    const y = py - shiftY;
    return Math.min(
      sdPolygon(px, y, [[-0.8, 0.0], [-0.4, 0.0], [0.4, 0.8], [0.0, 0.8]]),
      Math.min(
        sdPolygon(px, y, [[-0.2, -0.6], [0.2, -0.6], [0.6, -0.2], [0.2, -0.2]]),
        sdPolygon(px, y, [[-0.2, -0.6], [0.2, -0.6], [0.6, -1.0], [0.2, -1.0]])
      )
    );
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
      case "flutter": return distFlutter(px, py);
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
    
    renderer.setClearColor(0xffffff, 0)
    
    // Generate particles
    const numParticles = 15000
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
      size: 0.006,
      sizeAttenuation: true,
      vertexColors: true,
      transparent: true,
      opacity: 0.8,
    })

    const points = new THREE.Points(geometry, material)
    scene.add(points)
    camera.position.set(0, 0, 2.2)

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
      
      const lerpFactor = 0.1
      const damping = 0.9

      // Update rotations
      points.rotation.y += (rotationY - points.rotation.y) * 0.05
      points.rotation.x += (rotationX - points.rotation.x) * 0.05

      // Update particles
      for (let j = 0; j < particleCount; j++) {
        const idx = j * 3
        const ox = originalPositions[idx]
        const oy = originalPositions[idx + 1]
        const oz = originalPositions[idx + 2]
        
        let px = positionAttribute.getX(j)
        let py = positionAttribute.getY(j)
        let pz = positionAttribute.getZ(j)
        
        let vx = velocities[idx]
        let vy = velocities[idx + 1]
        let vz = velocities[idx + 2]

        vx *= damping
        vy *= damping
        vz *= damping

        px += (ox - px) * lerpFactor + vx
        py += (oy - py) * lerpFactor + vy
        pz += (oz - pz) * lerpFactor + vz
        
        positionAttribute.setXYZ(j, px, py, pz)
        velocities[idx] = vx
        velocities[idx + 1] = vy
        velocities[idx + 2] = vz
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
    sceneRef.current.rotationY += deltaX * 0.005
    sceneRef.current.rotationX += deltaY * 0.005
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
    sceneRef.current.rotationY += deltaX * 0.005
    sceneRef.current.rotationX += deltaY * 0.005
    sceneRef.current.previousMouseX = event.touches[0].clientX
    sceneRef.current.previousMouseY = event.touches[0].clientY
  }

  const handleTouchEnd = () => {
    if (sceneRef.current) {
      sceneRef.current.isDragging = false
    }
  }

  return (
    <div className="flex flex-col md:flex-row bg-white min-h-screen text-black font-sans selection:bg-black selection:text-white overflow-x-hidden items-start">
      {/* Left Section: Scrollable Content (45vw) */}
      <div className="w-full md:w-[45vw] px-8 md:px-16 lg:px-24 z-10 bg-white">
        <section 
          id="code" 
          ref={sectionRefs.code}
          className="min-h-screen flex flex-col justify-center py-24"
        >
          <div className="space-y-8">
            <span className="inline-block text-[10px] uppercase tracking-[0.4em] font-bold text-black/40 border-b border-black/10 pb-2">
              01 / Core Expertise
            </span>
            <h1 className="text-7xl md:text-8xl lg:text-9xl font-display font-black tracking-tighter uppercase">
              Clean
              Code<br />
              Logic
            </h1>
            <p className="text-xl md:text-2xl max-w-md leading-tight text-black/50 font-medium tracking-tight">
              Architecting robust systems with scalable patterns and elegant, self-documenting logic.
            </p>
          </div>
        </section>

        <section 
          id="flutter" 
          ref={sectionRefs.flutter}
          className="min-h-screen flex flex-col justify-center py-24"
        >
          <div className="space-y-8">
            <span className="inline-block text-[10px] uppercase tracking-[0.4em] font-bold text-black/40 border-b border-black/10 pb-2">
              02 / Frameworks
            </span>
            <h1 className="text-7xl md:text-8xl lg:text-9xl font-display font-black tracking-tighter leading-[0.8] uppercase">
              Flutter<br />
              Native<br />
              Apps
            </h1>
            <p className="text-xl md:text-2xl max-w-md leading-tight text-black/50 font-medium tracking-tight">
              Crafting high-performance, beautiful applications for mobile, web, and desktop from a single source.
            </p>
          </div>
        </section>

        <section 
          id="3d" 
          ref={sectionRefs["3d"]}
          className="min-h-screen flex flex-col justify-center py-24"
        >
          <div className="space-y-8">
            <span className="inline-block text-[10px] uppercase tracking-[0.4em] font-bold text-black/40 border-b border-black/10 pb-2">
              03 / Creative
            </span>
            <h1 className="text-7xl md:text-8xl lg:text-9xl font-display font-black tracking-tighter leading-[0.8] uppercase">
              3D<br />
              Visual<br />
              Web
            </h1>
            <p className="text-xl md:text-2xl max-w-md leading-tight text-black/50 font-medium tracking-tight">
              Pushing digital boundaries with immersive 3D graphics and interactive real-time experiences.
            </p>
          </div>
        </section>

        <footer className="py-24 border-t border-black/5">
          <div className="flex justify-between items-center opacity-30 text-[10px] uppercase tracking-widest font-bold">
            <span>&copy; 2026 / Manav S.</span>
            <span>Particle Expertise</span>
          </div>
        </footer>
      </div>

      {/* Right Section: Pinned Canvas (55vw) */}
      <div className="w-full md:w-[55vw] h-[60vh] md:h-screen sticky top-0 bg-white overflow-hidden flex items-center justify-center">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-black/[0.02] to-transparent pointer-events-none" />
        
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
        
        {/* Interaction hint */}
        <div className="absolute bottom-12 left-1/2 -translate-x-1/2 md:left-auto md:right-12 md:translate-x-0 z-10">
          <div className="flex items-center gap-4 opacity-20 hover:opacity-100 transition-opacity duration-500">
            <span className="text-[10px] uppercase tracking-[0.3em] font-bold">Drag to rotate</span>
            <div className="w-12 h-[1px] bg-black" />
          </div>
        </div>
      </div>
    </div>
  )
}
