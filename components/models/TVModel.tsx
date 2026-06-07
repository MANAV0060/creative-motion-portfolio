import React, { useRef } from 'react'
import { useGLTF, useTexture } from '@react-three/drei'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'

export function TVModel({ scrollRef, image, ...props }: any) {
  const { nodes, materials } = useGLTF('/uhdr_tv.glb') as any
  const texture = useTexture(image || '/arzen.png')
  const matRef = useRef<THREE.MeshBasicMaterial>(null)

  useFrame(() => {
    if (!scrollRef || scrollRef.current === undefined) return;
    if (matRef.current) {
      // Fade in the TV image around 0.8 to 1.0
      const o = scrollRef.current;
      let opacity = 0;
      if (o > 0.8) {
         opacity = Math.min(1, (o - 0.8) / 0.1);
      }
      matRef.current.transparent = true;
      matRef.current.opacity = opacity;
    }
  });

  return (
    <group {...props} dispose={null}>
      <group rotation={[-Math.PI / 2, 0, 0]} scale={0.01}>
        <group rotation={[Math.PI / 2, 0, 0]}>
          <mesh
            castShadow
            receiveShadow
            geometry={nodes.TV_Low__0.geometry}
            material={materials['Scene_-_Root']}
            rotation={[-Math.PI / 2, 0, 0]}
          />
        </group>
      </group>
      {/* Target screen bounds - carefully sized and positioned to overlay perfectly on this specific TV model */}
      <mesh position={[0.02, 0.465, 0.040]}>
        <planeGeometry args={[1.47, 0.77]} />
         {/*@ts-ignore*/}
        <meshBasicMaterial ref={matRef} map={texture} side={THREE.FrontSide} />
      </mesh>
    </group>
  )
}

useGLTF.preload('/uhdr_tv.glb')
