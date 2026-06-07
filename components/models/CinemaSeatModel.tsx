import React, { useRef } from 'react'
import { useGLTF } from '@react-three/drei'

export function CinemaSeatModel(props: any) {
  const { nodes, materials } = useGLTF('/cinema_seat.glb') as any
  return (
    <group {...props} dispose={null}>
      <group rotation={[-Math.PI / 2, 0, 0]} scale={0.015}>
        <mesh
          castShadow
          receiveShadow
          geometry={nodes.CinemaSeat_low__0.geometry}
          material={materials['Scene_-_Root']}
          position={[-23.595, -0.818, 0]}
        />
      </group>
    </group>
  )
}

useGLTF.preload('/cinema_seat.glb')
