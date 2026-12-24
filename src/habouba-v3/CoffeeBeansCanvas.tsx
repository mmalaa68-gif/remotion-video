import React, { useLayoutEffect, useRef } from "react";
import * as THREE from "three";
import { useCurrentFrame, useVideoConfig } from "remotion";

function mulberry32(seed: number) {
  return function () {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Sculpt a realistic roasted Arabica coffee bean with a curved S-crease
function createCoffeeBeanGeometry(): THREE.BufferGeometry {
  const geo = new THREE.SphereGeometry(1, 36, 26);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const v = new THREE.Vector3();

  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    // Elongate oval bean profile
    const x = v.x * 0.72;
    const y = v.y * 1.12;
    let z = v.z * 0.56;

    // Flatten the underside slightly
    if (z < 0) {
      z *= 0.62;
    } else {
      // Carve curved S-shaped central crease along Y axis on the front face
      const creaseCenter = 0.095 * Math.sin(y * 2.2);
      const dist = Math.abs(x - creaseCenter);
      const creaseWidth = 0.14;
      if (dist < creaseWidth) {
        const factor = Math.cos((dist / creaseWidth) * Math.PI * 0.5);
        z -= factor * factor * 0.28 * (1.0 - Math.min(1, Math.abs(y) * 0.8));
      }
      // Subtle organic roast puffiness
      z += 0.04 * Math.sin(y * 3.1 + x * 2.0);
    }

    pos.setXYZ(i, x, y, z);
  }
  geo.computeVertexNormals();
  return geo;
}

// Deterministic procedural roast bump & albedo texture
function createRoastTexture(): { map: THREE.CanvasTexture; bump: THREE.CanvasTexture } {
  const rng = mulberry32(8842);
  const size = 256;
  const cMap = document.createElement("canvas");
  cMap.width = size;
  cMap.height = size;
  const ctx = cMap.getContext("2d")!;

  const cBump = document.createElement("canvas");
  cBump.width = size;
  cBump.height = size;
  const btx = cBump.getContext("2d")!;

  ctx.fillStyle = "#3A1C0E";
  ctx.fillRect(0, 0, size, size);
  btx.fillStyle = "#808080";
  btx.fillRect(0, 0, size, size);

  for (let i = 0; i < 4200; i++) {
    const x = rng() * size;
    const y = rng() * size;
    const r = 1 + rng() * 3.2;
    const shade = Math.floor(rng() * 45);
    ctx.fillStyle = `rgba(${68 + shade}, ${30 + Math.floor(shade * 0.45)}, ${12 + Math.floor(shade * 0.2)}, 0.22)`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();

    const bv = 95 + Math.floor(rng() * 75);
    btx.fillStyle = `rgba(${bv},${bv},${bv},0.28)`;
    btx.beginPath();
    btx.arc(x, y, r * 0.85, 0, Math.PI * 2);
    btx.fill();
  }

  const map = new THREE.CanvasTexture(cMap);
  const bump = new THREE.CanvasTexture(cBump);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  bump.wrapS = bump.wrapT = THREE.RepeatWrapping;
  return { map, bump };
}

interface BeanMeta {
  mesh: THREE.Mesh;
  baseX: number;
  baseY: number;
  baseZ: number;
  speedY: number;
  swayAmp: number;
  swayFreq: number;
  rotSpeed: [number, number, number];
  phase: number;
}

interface Props {
  layer: "back" | "front" | "hero";
  count?: number;
  seed?: number;
  opacity?: number;
}

export const CoffeeBeansCanvas: React.FC<Props> = ({
  layer,
  count = 26,
  seed = 101,
  opacity = 1,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stateRef = useRef<{
    renderer: THREE.WebGLRenderer;
    scene: THREE.Scene;
    camera: THREE.PerspectiveCamera;
    beans: BeanMeta[];
  } | null>(null);

  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();

  useLayoutEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      preserveDrawingBuffer: true,
      powerPreference: "high-performance",
    });
    renderer.setPixelRatio(1);
    renderer.setSize(width, height, false);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.25;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(0, 0, 12);

    // Rich coffeehouse 3-point studio lighting
    const ambient = new THREE.AmbientLight("#5C3018", 1.1);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight("#F3C38A", 2.8);
    keyLight.position.set(6, 8, 9);
    scene.add(keyLight);

    const rimCopper = new THREE.DirectionalLight("#D47B38", 3.4);
    rimCopper.position.set(-7, 4, -5);
    scene.add(rimCopper);

    const bottomBounce = new THREE.DirectionalLight("#8C4620", 1.3);
    bottomBounce.position.set(0, -8, 4);
    scene.add(bottomBounce);

    const geo = createCoffeeBeanGeometry();
    const { map, bump } = createRoastTexture();
    const rng = mulberry32(seed);
    const beans: BeanMeta[] = [];

    for (let i = 0; i < count; i++) {
      const tint = rng();
      const mat = new THREE.MeshPhysicalMaterial({
        map,
        bumpMap: bump,
        bumpScale: 0.045,
        color: new THREE.Color().setHSL(0.055 + tint * 0.015, 0.62, 0.16 + tint * 0.09),
        roughness: 0.36 + rng() * 0.22,
        metalness: 0.08,
        clearcoat: 0.42,
        clearcoatRoughness: 0.28,
      });

      const mesh = new THREE.Mesh(geo, mat);
      const isFront = layer === "front";
      const isHero = layer === "hero";

      const scaleBase = isFront
        ? 0.62 + rng() * 0.58
        : isHero
        ? 0.42 + rng() * 0.48
        : 0.24 + rng() * 0.34;
      mesh.scale.setScalar(scaleBase);

      const spreadX = isFront ? 5.6 : 4.2;
      const baseX = (rng() * 2 - 1) * spreadX;
      // Keep center clear for product cutout in front layer
      const adjustedX =
        isFront && Math.abs(baseX) < 1.9 ? (baseX < 0 ? baseX - 2.1 : baseX + 2.1) : baseX;
      const baseY = (rng() * 2 - 1) * 9.5;
      const baseZ = isFront
        ? 2.2 + rng() * 3.8
        : isHero
        ? -2.0 + rng() * 5.0
        : -6.5 + rng() * 4.5;

      mesh.position.set(adjustedX, baseY, baseZ);
      scene.add(mesh);

      beans.push({
        mesh,
        baseX: adjustedX,
        baseY,
        baseZ,
        speedY: 0.65 + rng() * 1.15,
        swayAmp: 0.35 + rng() * 0.65,
        swayFreq: 0.5 + rng() * 0.9,
        rotSpeed: [
          (rng() * 2 - 1) * 1.4,
          (rng() * 2 - 1) * 1.7,
          (rng() * 2 - 1) * 1.1,
        ],
        phase: rng() * Math.PI * 2,
      });
    }

    stateRef.current = { renderer, scene, camera, beans };

    return () => {
      geo.dispose();
      map.dispose();
      bump.dispose();
      renderer.dispose();
      stateRef.current = null;
    };
  }, [layer, count, seed, width, height]);

  useLayoutEffect(() => {
    const s = stateRef.current;
    if (!s) return;
    const t = frame / fps;

    // Gentle orbital camera motion driven purely by frame
    s.camera.position.x = Math.sin(t * 0.38) * 0.55;
    s.camera.position.y = Math.cos(t * 0.29) * 0.35;
    s.camera.position.z = 12 - Math.sin(t * 0.25) * 0.6;
    s.camera.lookAt(0, 0, 0);

    for (const b of s.beans) {
      const yWrap = ((b.baseY + t * b.speedY * 1.45 + 9.5) % 19) - 9.5;
      b.mesh.position.set(
        b.baseX + Math.sin(t * b.swayFreq + b.phase) * b.swayAmp,
        yWrap,
        b.baseZ + Math.cos(t * b.swayFreq * 0.7 + b.phase) * 0.35
      );
      b.mesh.rotation.set(
        b.phase + t * b.rotSpeed[0],
        b.phase + t * b.rotSpeed[1],
        b.phase + t * b.rotSpeed[2]
      );
    }

    s.renderer.render(s.scene, s.camera);
  }, [frame, fps]);

  return (
    <canvas
      ref={canvasRef}
      width={width}
      height={height}
      style={{
        position: "absolute",
        inset: 0,
        width: "100%",
        height: "100%",
        opacity,
        pointerEvents: "none",
      }}
    />
  );
};
