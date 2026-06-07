/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useRef, useEffect } from 'react'
import { useGLTF, useAnimations } from '@react-three/drei'

export function AnimatedCirclesModel(props: any) {
  const group = useRef<any>(null)
  const { nodes, materials, animations } = useGLTF('/sphere_and_rotated_rings.glb') as any
  const { actions } = useAnimations(animations, group)

  useEffect(() => {
    // Play all animations
    if (actions) {
      Object.values(actions).forEach(action => action?.play())
    }
  }, [actions])

  // Override material to be black metallic/matte for rings, and white glowing for sphere
  useEffect(() => {
    if (materials) {
      // Rings material (Deep Matte Black)
      if (materials.material) {
        materials.material.color.set('#000000')
        materials.material.emissive.set('#000000')
        materials.material.metalness = 0
        materials.material.roughness = 1
        materials.material.envMapIntensity = 0
      }
      
      // Sphere material (inner ball - subtle glow)
      if (materials['Mat.1']) {
        materials['Mat.1'].color.set('#ffffff')
        materials['Mat.1'].emissive.set('#ffffff')
        materials['Mat.1'].emissiveIntensity = 1.2
      }
    }
  }, [materials])

  return (
    <group ref={group} {...props} dispose={null}>
      <group name="Sketchfab_Scene">
        <group name="Sketchfab_model" rotation={[-Math.PI / 2, 0, 0]}>
          <group name="f85ff437812d471ca26a36bfdfd21a0efbx" rotation={[Math.PI / 2, 0, 0]}>
            <group name="Object_2">
              <group name="RootNode">
                <group
                  name="CINEMA_4D_Editor"
                  position={[658.618, 597.36, 558.515]}
                  rotation={[-Math.PI, 0.668, 2.551]}>
                  <group name="Object_5" />
                </group>
                <group name="Sphere">
                  <mesh
                    name="Sphere_Mat1_0"
                    castShadow
                    receiveShadow
                    geometry={nodes.Sphere_Mat1_0.geometry}
                    material={materials['Mat.1']}
                  />
                </group>
                <group name="Tube">
                  <mesh
                    name="Tube_Mat_0"
                    castShadow
                    receiveShadow
                    geometry={nodes.Tube_Mat_0.geometry}
                    material={materials.material}
                  />
                </group>
                <group name="Tube_1" rotation={[-Math.PI / 2, Math.PI / 2, 0]}>
                  <mesh
                    name="Tube_1_Mat_0"
                    castShadow
                    receiveShadow
                    geometry={nodes.Tube_1_Mat_0.geometry}
                    material={materials.material}
                  />
                </group>
                <group name="Tube_2" rotation={[0, 0, Math.PI / 2]}>
                  <mesh
                    name="Tube_2_Mat_0"
                    castShadow
                    receiveShadow
                    geometry={nodes.Tube_2_Mat_0.geometry}
                    material={materials.material}
                  />
                </group>
                <group name="Tube_3" rotation={[0, Math.PI / 2, 0]}>
                  <mesh
                    name="Tube_3_Mat_0"
                    castShadow
                    receiveShadow
                    geometry={nodes.Tube_3_Mat_0.geometry}
                    material={materials.material}
                  />
                </group>
                <group name="Tube_4" rotation={[0, Math.PI / 4, -Math.PI / 2]}>
                  <mesh
                    name="Tube_4_Mat_0"
                    castShadow
                    receiveShadow
                    geometry={nodes.Tube_4_Mat_0.geometry}
                    material={materials.material}
                  />
                </group>
                <group name="Tube_6" rotation={[0, Math.PI / 4, 0]}>
                  <mesh
                    name="Tube_6_Mat_0"
                    castShadow
                    receiveShadow
                    geometry={nodes.Tube_6_Mat_0.geometry}
                    material={materials.material}
                  />
                </group>
                <group name="Tube_5" rotation={[0, -Math.PI / 4, -Math.PI / 2]}>
                  <mesh
                    name="Tube_5_Mat_0"
                    castShadow
                    receiveShadow
                    geometry={nodes.Tube_5_Mat_0.geometry}
                    material={materials.material}
                  />
                </group>
                <group name="Tube_7" rotation={[0, -Math.PI / 4, 0]}>
                  <mesh
                    name="Tube_7_Mat_0"
                    castShadow
                    receiveShadow
                    geometry={nodes.Tube_7_Mat_0.geometry}
                    material={materials.material}
                  />
                </group>
              </group>
            </group>
          </group>
        </group>
      </group>
    </group>
  )
}

useGLTF.preload('/sphere_and_rotated_rings.glb')
