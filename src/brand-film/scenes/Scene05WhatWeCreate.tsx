import React, { useCallback, useRef } from "react";
import * as THREE from "three";
import { AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { ThreeSceneAPI, ThreeStage } from "../ThreeStage";
import { FILM } from "../types";

const EASE = Easing.bezier(0.16, 1, 0.3, 1);

const SERVICES = [
  { label: "الطباعة التجارية والمؤسسية", sub: "حلول موثوقة للشركات والبنوك والمستشفيات" },
  { label: "التصميم الجرافيكي", sub: "إخراج بصري وهوية مطبوعة متناسقة" },
  { label: "الطباعة والتجهيز والتشطيب", sub: "عناية دقيقة بكل تفصيلة حتى التسليم" },
  { label: "صناعة الأختام والأدوات المرتبطة بها", sub: "تجهيزات مكتبية ومؤسسية متكاملة" },
];

export const Scene05WhatWeCreate: React.FC = () => {
  const frame = useCurrentFrame();
  const groupRef = useRef<THREE.Group | null>(null);
  const stampRef = useRef<THREE.Group | null>(null);

  const setup = useCallback((api: ThreeSceneAPI) => {
    const { scene, camera } = api;
    scene.background = null;
    camera.position.set(0, 1.8, 8.2);
    camera.lookAt(0, 0, 0);

    scene.add(new THREE.AmbientLight(0xffffff, 0.6));
    const key = new THREE.DirectionalLight(0xe5c989, 2.8);
    key.position.set(5, 8, 5);
    const fill = new THREE.DirectionalLight(0xb8382a, 1.4);
    fill.position.set(-5, 2, 2);
    scene.add(key, fill);

    const group = new THREE.Group();
    // 3D Paper/Book Block
    const book = new THREE.Mesh(
      new THREE.BoxGeometry(2.8, 0.55, 3.8),
      new THREE.MeshStandardMaterial({ color: 0xf4efe6, metalness: 0.08, roughness: 0.45 })
    );
    book.position.set(-1.3, -0.35, -0.6);
    book.rotation.y = 0.35;
    group.add(book);

    // Metallic Corporate Cover
    const cover = new THREE.Mesh(
      new THREE.BoxGeometry(2.5, 0.14, 3.4),
      new THREE.MeshStandardMaterial({ color: 0x0f1624, metalness: 0.5, roughness: 0.32 })
    );
    cover.position.set(1.25, 0.25, 0.3);
    cover.rotation.y = -0.32;
    group.add(cover);

    // 3D Brass Stamp
    const stamp = new THREE.Group();
    const base = new THREE.Mesh(
      new THREE.CylinderGeometry(0.95, 1.05, 0.32, 48),
      new THREE.MeshStandardMaterial({ color: 0xc8a15a, metalness: 0.88, roughness: 0.2 })
    );
    const handle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.28, 0.45, 1.4, 32),
      new THREE.MeshStandardMaterial({ color: 0x1e2530, metalness: 0.72, roughness: 0.25 })
    );
    handle.position.y = 0.85;
    stamp.add(base, handle);
    stamp.position.set(0.1, 1.2, 1.2);
    group.add(stamp);

    scene.add(group);
    groupRef.current = group;
    stampRef.current = stamp;
    return () => scene.clear();
  }, []);

  const update = useCallback((api: ThreeSceneAPI, f: number) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = interpolate(f, [0, 420], [-0.45, 0.55], { extrapolateRight: "clamp" });
    }
    if (stampRef.current) {
      const drop = interpolate(f, [255, 285, 315], [2.4, -0.15, 0.15], { easing: EASE, extrapolateLeft: "clamp", extrapolateRight: "clamp" });
      stampRef.current.position.y = f < 255 ? 0.9 + Math.sin(f * 0.04) * 0.18 : drop;
    }
  }, []);

  const idx = Math.min(SERVICES.length - 1, Math.floor(frame / 105));
  const localF = frame - idx * 105;
  const textOp = interpolate(localF, [0, 14, 88, 105], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const textY = interpolate(localF, [0, 18], [40, 0], { easing: EASE, extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: FILM.palette.obsidian }}>
      <Img
        src={staticFile("bg_press3.jpg")}
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          objectFit: "cover",
          opacity: 0.24,
          filter: "grayscale(0.6) contrast(1.18)",
        }}
      />
      <ThreeStage setup={setup} update={update} />
      <AbsoluteFill
        style={{
          background: "linear-gradient(180deg, rgba(5,6,8,0.78) 0%, transparent 48%, rgba(5,6,8,0.92) 100%)",
          padding: "160px 72px 240px",
          justifyContent: "space-between",
          direction: "rtl",
          textAlign: "center",
        }}
      >
        <div style={{ color: FILM.palette.brass, fontSize: 34, fontWeight: 800 }}>
          ماذا نصنع؟
        </div>
        <div style={{ opacity: textOp, transform: `translateY(${textY}px)` }}>
          <div style={{ color: FILM.palette.brassLight, fontSize: 30, fontWeight: 800, direction: "ltr", marginBottom: 10 }}>
            0{idx + 1} / 04
          </div>
          <div style={{ color: FILM.palette.ivory, fontSize: 64, fontWeight: 900, lineHeight: 1.2 }}>
            {SERVICES[idx].label}
          </div>
          <div style={{ color: FILM.palette.muted, fontSize: 34, fontWeight: 600, marginTop: 12 }}>
            {SERVICES[idx].sub}
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
