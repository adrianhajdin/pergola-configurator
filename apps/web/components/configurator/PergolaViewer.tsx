"use client";

import { useMemo } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls, ContactShadows } from "@react-three/drei";
import * as THREE from "three";
import type { PergolaConfig } from "@pergola/shared";
import { useConfig } from "@/lib/store";

const POST = 0.12; // post / beam thickness in metres
const BLADE_GAP = 0.18; // spacing between louver blades

/**
 * The parametric pergola. Every dimension and option in the config maps to
 * geometry here, so the model updates live as the configuration changes. Built
 * thin (dimensions + frame + louvers + mounting) and structured so each later
 * option category (Slices 2-3) plugs into a clearly marked block.
 */
function PergolaModel({
  config,
  frameColor,
}: {
  config: PergolaConfig;
  frameColor: string;
}) {
  const w = config.dimensions.widthMm / 1000;
  const d = config.dimensions.depthMm / 1000;
  const h = config.dimensions.heightMm / 1000;
  const hasLed = config.addOns.includes("addon-led");
  const hasScreen = config.addOns.includes("addon-screen");
  const hasGlass = config.addOns.includes("addon-glass");
  const wallMounted = config.mounting === "wall_mounted";

  const frameMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: new THREE.Color(frameColor),
        metalness: 0.35,
        roughness: 0.55,
      }),
    [frameColor],
  );

  // Louver blades: orientation decides which axis they run along.
  const blades = useMemo(() => {
    const horizontal = config.louverOrientation === "horizontal";
    const span = horizontal ? d : w; // spacing axis length
    const count = Math.max(3, Math.floor(span / BLADE_GAP));
    const positions: number[] = [];
    for (let i = 0; i < count; i++) {
      const t = (i + 0.5) / count - 0.5;
      positions.push(t * span);
    }
    return { horizontal, positions };
  }, [w, d, config.louverOrientation]);

  // Post layout: freestanding = 4 corners, wall-mounted = 2 front posts.
  const posts = useMemo(() => {
    const x = w / 2 - POST / 2;
    const z = d / 2 - POST / 2;
    const front: [number, number][] = [
      [-x, z],
      [x, z],
    ];
    const back: [number, number][] = [
      [-x, -z],
      [x, -z],
    ];
    return wallMounted ? front : [...front, ...back];
  }, [w, d, wallMounted]);

  return (
    <group position={[0, 0, 0]}>
      {/* Wall behind, when wall-mounted */}
      {wallMounted && (
        <mesh position={[0, h / 2, -d / 2 - 0.02]} receiveShadow>
          <boxGeometry args={[w + 1.2, h + 0.6, 0.05]} />
          <meshStandardMaterial color="#e8e4db" roughness={1} />
        </mesh>
      )}

      {/* Posts */}
      {posts.map(([px, pz], i) => (
        <mesh key={i} position={[px, h / 2, pz]} castShadow material={frameMat}>
          <boxGeometry args={[POST, h, POST]} />
        </mesh>
      ))}

      {/* Top perimeter beams */}
      {(
        [
          { pos: [0, h, d / 2 - POST / 2], size: [w, POST, POST] },
          { pos: [0, h, -d / 2 + POST / 2], size: [w, POST, POST] },
          { pos: [w / 2 - POST / 2, h, 0], size: [POST, POST, d] },
          { pos: [-w / 2 + POST / 2, h, 0], size: [POST, POST, d] },
        ] as const
      ).map((b, i) => (
        <mesh key={i} position={b.pos as [number, number, number]} material={frameMat} castShadow>
          <boxGeometry args={b.size as [number, number, number]} />
        </mesh>
      ))}

      {/* Louvered roof */}
      {blades.positions.map((p, i) => (
        <mesh
          key={i}
          position={blades.horizontal ? [0, h + 0.02, p] : [p, h + 0.02, 0]}
          rotation={[0.32, 0, 0]}
          material={frameMat}
          castShadow
        >
          <boxGeometry
            args={
              blades.horizontal
                ? [w - POST, 0.03, BLADE_GAP * 0.82]
                : [BLADE_GAP * 0.82, 0.03, d - POST]
            }
          />
        </mesh>
      ))}

      {/* --- Add-ons (Slice 3) --- */}
      {hasLed && (
        <>
          <pointLight
            position={[0, h - 0.15, 0]}
            intensity={6}
            distance={Math.max(w, d) * 1.5}
            color="#ffd9a0"
          />
          {[d / 2 - POST, -d / 2 + POST].map((z, i) => (
            <mesh key={i} position={[0, h - 0.07, z]}>
              <boxGeometry args={[w - POST, 0.02, 0.03]} />
              <meshStandardMaterial
                color="#fff2d6"
                emissive={new THREE.Color("#ffcf87")}
                emissiveIntensity={1.4}
              />
            </mesh>
          ))}
        </>
      )}

      {hasScreen &&
        ([w / 2 - POST / 2, -w / 2 + POST / 2] as const).map((x, i) => (
          <mesh key={i} position={[x, h / 2, 0]}>
            <boxGeometry args={[0.02, h - 0.1, d - POST]} />
            <meshStandardMaterial
              color="#cfc9bd"
              transparent
              opacity={0.55}
              roughness={1}
            />
          </mesh>
        ))}

      {hasGlass && (
        <mesh position={[0, h / 2, d / 2 - POST / 2]}>
          <boxGeometry args={[w - POST, h - 0.1, 0.02]} />
          <meshPhysicalMaterial
            color="#bcd4d8"
            transparent
            opacity={0.28}
            roughness={0.05}
            metalness={0}
            transmission={0.85}
          />
        </mesh>
      )}

      <ContactShadows
        position={[0, 0.001, 0]}
        opacity={0.35}
        scale={Math.max(w, d) * 2.5}
        blur={2.4}
        far={4}
      />
    </group>
  );
}

export function PergolaViewer({ frameColor }: { frameColor: string }) {
  const config = useConfig((s) => s.config);
  const radius = Math.max(config.dimensions.widthMm, config.dimensions.depthMm) / 1000;

  return (
    <Canvas
      shadows
      dpr={[1, 2]}
      camera={{ position: [radius * 1.4, radius * 1.1, radius * 1.7], fov: 42 }}
      style={{ width: "100%", height: "100%" }}
    >
      <color attach="background" args={["#ffffff"]} />
      <hemisphereLight args={["#ffffff", "#d8d2c6", 1.1]} />
      <directionalLight
        position={[5, 8, 4]}
        intensity={2.2}
        castShadow
        shadow-mapSize={[1024, 1024]}
      />
      <group position={[0, -config.dimensions.heightMm / 2000, 0]}>
        <PergolaModel config={config} frameColor={frameColor} />
      </group>
      <OrbitControls
        enablePan={false}
        minDistance={radius}
        maxDistance={radius * 4}
        maxPolarAngle={Math.PI / 2.05}
        target={[0, 0, 0]}
      />
    </Canvas>
  );
}
