import React, { useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Float, Text, ContactShadows, useGLTF } from '@react-three/drei';
import * as THREE from 'three';

const QRCode = ({ position }: { position: [number, number, number] }) => {
  return (
    <mesh position={position} rotation={[Math.PI / 2, 0, 0]}>
      <planeGeometry args={[0.2, 0.2]} />
      <meshStandardMaterial color="white" roughness={0.1} />
      <mesh position={[0, 0, 0.001]}>
        <planeGeometry args={[0.18, 0.18]} />
        <meshStandardMaterial color="black" />
      </mesh>
    </mesh>
  );
};

const Seat = ({ position }: { position: [number, number, number] }) => {
  return (
    <group position={position}>
      {/* Luxury Seat */}
      <mesh castShadow receiveShadow>
        <boxGeometry args={[1.5, 1, 1.2]} />
        <meshStandardMaterial color="#003D6D" roughness={0.3} metalness={0.1} />
      </mesh>
      {/* Armrests */}
      <mesh position={[-0.8, 0.6, 0]} castShadow>
        <boxGeometry args={[0.3, 0.2, 1]} />
        <meshStandardMaterial color="#002b4d" />
      </mesh>
      <mesh position={[0.8, 0.6, 0]} castShadow>
        <boxGeometry args={[0.3, 0.2, 1]} />
        <meshStandardMaterial color="#002b4d" />
      </mesh>
      {/* Backrest */}
      <mesh position={[0, 1.2, -0.4]} castShadow>
        <boxGeometry args={[1.4, 1.5, 0.4]} />
        <meshStandardMaterial color="#003D6D" />
      </mesh>
      {/* QR Code on right armrest */}
      <QRCode position={[0.8, 0.71, 0.1]} />
    </group>
  );
};

const Burger = ({ position, visible, scale }: any) => {
  return (
    <group position={position} scale={visible ? scale : 0}>
      <mesh castShadow position={[0, 0, 0]}>
        <cylinderGeometry args={[0.4, 0.4, 0.1, 16]} />
        <meshStandardMaterial color="#D2691E" />
      </mesh>
      <mesh castShadow position={[0, 0.1, 0]}>
        <cylinderGeometry args={[0.35, 0.35, 0.05, 16]} />
        <meshStandardMaterial color="#8B4513" />
      </mesh>
    </group>
  );
};

const IPhoneComp = ({ position, screenText, visible }: any) => {
  return (
    <group position={position} rotation={[0.4, 0, 0]} scale={visible ? 0.8 : 0}>
      <mesh castShadow>
        <boxGeometry args={[0.4, 0.8, 0.05]} />
        <meshStandardMaterial color="#111" />
      </mesh>
      <mesh position={[0, 0, 0.03]}>
        <planeGeometry args={[0.36, 0.76]} />
        <meshStandardMaterial color="#0060AA" />
      </mesh>
      <Text
        position={[0, 0, 0.04]}
        fontSize={0.04}
        color="white"
        maxWidth={0.3}
        textAlign="center"
      >
        {screenText}
      </Text>
    </group>
  );
};

export const NovoCinemasModel = () => {
  const [step, setStep] = React.useState(0);
  const flowRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    const time = state.clock.getElapsedTime();
    const cycle = (time % 8);
    
    if (cycle < 2) setStep(0); // Show seat
    else if (cycle < 4) setStep(1); // Phone scans QR
    else if (cycle < 6) setStep(2); // Phone orders F&B
    else setStep(3); // Food arrives
  });

  return (
    <group ref={flowRef}>
      <Seat position={[0, -1, 0]} />
      
      {/* Scan Step */}
      <IPhoneComp 
        position={[1.2, 0.5, 0.8]} 
        visible={step === 1 || step === 2}
        screenText={step === 1 ? "SCANNING QR..." : "ORDER PLACED!"}
      />

      <Burger 
        position={[0, 0.6, 0.3]} 
        visible={step === 3}
        scale={0.8}
      />

      {step === 3 && (
        <Text position={[0, 1.2, 0.3]} fontSize={0.2} color="#0060AA">
          {"DELIVERED!"}
        </Text>
      )}

      {/* Floating labels for steps */}
      <group position={[0, 2.8, 0]}>
        <Text fontSize={0.3} color="black">
          {step === 0 ? "Luxury 7-Star Seat" : 
           step === 1 ? "Deep Link Scan" : 
           step === 2 ? "Integrated Ordering" : 
           "In-Seat Service"}
        </Text>
      </group>

      <ContactShadows position={[0, -1, 0]} opacity={0.2} scale={10} blur={2.5} far={4} />
    </group>
  );
};
