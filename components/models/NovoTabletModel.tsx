import React from 'react';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';

export const NovoTabletModel: React.FC = () => {
  return (
    <group>
      {/* Tablet Body - Landscape (Wider than Tall) */}
      <RoundedBox args={[1.6, 1.1, 0.05]} radius={0.04} smoothness={4}>
        <meshStandardMaterial color="#1a1a1a" metalness={0.8} roughness={0.2} />
      </RoundedBox>

      {/* Screen Recess - Landscape */}
      <mesh position={[0, 0, 0.026]}>
        <planeGeometry args={[1.5, 1.0]} />
        <meshBasicMaterial color="#000000" />
      </mesh>

      {/* Side Buttons (Volume/Power) - Now on the shorter side for landscape */}
      <mesh position={[0.81, 0.3, 0]}>
        <boxGeometry args={[0.02, 0.15, 0.02]} />
        <meshStandardMaterial color="#333" />
      </mesh>
      
      {/* Camera Lens - Centered on top long edge */}
      <mesh position={[0, 0.52, 0.026]}>
        <circleGeometry args={[0.015, 32]} />
        <meshStandardMaterial color="#050505" metalness={1} roughness={0} />
      </mesh>
    </group>
  );
};
