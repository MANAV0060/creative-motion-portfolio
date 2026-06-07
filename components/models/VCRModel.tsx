import React from 'react'
import { useGLTF } from '@react-three/drei'
import * as THREE from 'three'

export function VCRModel(props: any) {
  const { nodes, materials } = useGLTF('/video_cassette_recorder.glb') as any
  return (
    <group {...props} dispose={null}>
      <group rotation={[-Math.PI / 2, 0, 0]} scale={10.459}>
        <group rotation={[Math.PI / 2, 0, 0]} scale={0.01}>
          <mesh
            castShadow
            receiveShadow
            geometry={nodes.Cubo_Materiais002_0.geometry}
            material={materials['Materiais.002']}
            position={[1.151, 0.049, -1.151]}
            rotation={[-Math.PI / 2, 0, 0]}
            scale={1.151}
          />
        </group>
      </group>
    </group>
  )
}

useGLTF.preload('/video_cassette_recorder.glb')
