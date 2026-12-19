import React, { useCallback, useRef } from "react";
import * as THREE from "three";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { ThreeSceneAPI, ThreeStage } from "../ThreeStage";
import { FILM } from "../types";

const EASE = Easing.bezier(0.16, 1, 0.3, 1);

export const Scene01Beginning: React.FC = () => {
  const frame = useCurrentFrame();
  const refs = useRef<{
    drop?: THREE.Mesh;
    rings?: THREE.Mesh[];
    lines?: THREE.Group;
    particles?: THREE.Points;
  }>({});

  const setup = useCallback((api: ThreeSceneAPI) => {
    const { scene, camera } = api;
    scene.background = new THREE.Color(FILM.palette.void);
    scene.fog = new THREE.FogExp2(FILM.palette.void, 0.08);
    camera.position.set(0, 1.8, 7.2);
    camera.lookAt(0, 0, 0);

    const amb = new THREE.AmbientLight(0xffffff, 0.35);
    const key = new THREE.SpotLight(0xe5c989, 24, 28, Math.PI / 5, 0.6);
    key.position.set(3.5, 7, 5);
    const rim = new THREE.DirectionalLight(0xb8382a, 2.2);
    rim.position.set(-5, 2, -4);
    scene.add(amb, key, rim);

    // Metallic printing sheet surface
    const plane = new THREE.Mesh(
      new THREE.PlaneGeometry(18, 18),
      new THREE.MeshStandardMaterial({ color: 0x0f131a, metalness: 0.78, roughness: 0.24 })
    );
    plane.rotation.x = -Math.PI / 2;
    plane.position.y = -1.2;
    scene.add(plane);

    // 3D Glossy Ink Drop
    const drop = new THREE.Mesh(
      new THREE.SphereGeometry(0.45, 48, 48),
      new THREE.MeshPhysicalMaterial({
        color: 0x111118,
        metalness: 0.2,
        roughness: 0.05,
        clearcoat: 1.0,
        clearcoatRoughness: 0.04,
      })
    );
    scene.add(drop);

    // Expanding Ink Ripples
    const rings: THREE.Mesh[] = [];
    for (let i = 0; i < 4; i++) {
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(0.4, 0.46, 64),
        new THREE.MeshBasicMaterial({
          color: i % 2 === 0 ? 0xc8a15a : 0xb8382a,
          transparent: true,
          opacity: 0,
          side: THREE.DoubleSide,
        })
      );
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = -1.17 + i * 0.005;
      scene.add(ring);
      rings.push(ring);
    }

    // Fine 3D Printing Grid Lines
    const lines = new THREE.Group();
    const lineMat = new THREE.MeshBasicMaterial({ color: 0xc8a15a, transparent: true, opacity: 0.22 });
    for (let i = -5; i <= 5; i++) {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(10, 0.012, 0.012), lineMat);
      bar.position.set(0, -1.16, i * 0.65);
      lines.add(bar);
    }
    scene.add(lines);

    // Subtle floating studio dust
    const pGeo = new THREE.BufferGeometry();
    const count = 180;
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.sin(i * 12.9898) * 43758.5453 % 1) * 10 - 5;
      pos[i * 3 + 1] = ((Math.sin(i * 78.233) * 12345.67 % 1) + 1) * 3.5 - 1;
      pos[i * 3 + 2] = (Math.sin(i * 45.164) * 9876.54 % 1) * 8 - 4;
    }
    pGeo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    const particles = new THREE.Points(
      pGeo,
      new THREE.PointsMaterial({ color: 0xe5c989, size: 0.045, transparent: true, opacity: 0.55 })
    );
    scene.add(particles);

    refs.current = { drop, rings, lines, particles };
    return () => {
      scene.clear();
    };
  }, []);

  const update = useCallback((api: ThreeSceneAPI, f: number) => {
    const { drop, rings, lines, particles } = refs.current;
    // Slow dramatic camera push & subtle orbit
    const angle = interpolate(f, [0, 360], [-0.28, 0.28], { extrapolateRight: "clamp" });
    const dist = interpolate(f, [0, 360], [7.6, 5.6], { easing: EASE, extrapolateRight: "clamp" });
    api.camera.position.set(Math.sin(angle) * dist, interpolate(f, [0, 360], [2.2, 1.3], { extrapolateRight: "clamp" }), Math.cos(angle) * dist);
    api.camera.lookAt(0, -0.4, 0);

    if (drop) {
      const impactFrame = 98;
      if (f < impactFrame) {
        const t = f / impactFrame;
        drop.position.y = interpolate(t * t, [0, 1], [4.2, -0.95]);
        drop.scale.set(1 - t * 0.14, 1 + t * 0.28, 1 - t * 0.14);
      } else {
        const sp = Math.min(1, (f - impactFrame) / 55);
        drop.position.y = -1.06;
        drop.scale.set(
          interpolate(sp, [0, 1], [1.4, 3.6]),
          interpolate(sp, [0, 1], [0.22, 0.06]),
          interpolate(sp, [0, 1], [1.4, 3.6])
        );
      }
    }

    rings?.forEach((ring, i) => {
      const start = 98 + i * 16;
      const t = Math.max(0, Math.min(1, (f - start) / 110));
      ring.scale.setScalar(interpolate(t, [0, 1], [0.5, 8.5]));
      (ring.material as THREE.MeshBasicMaterial).opacity =
        f >= start ? interpolate(t, [0, 0.15, 1], [0, 0.72, 0]) : 0;
    });

    if (lines) {
      const lp = interpolate(f, [130, 260], [0, 1], { easing: EASE, extrapolateLeft: "clamp", extrapolateRight: "clamp" });
      lines.scale.x = Math.max(0.001, lp);
      lines.position.y = interpolate(lp, [0, 1], [-0.4, 0]);
    }
    if (particles) {
      particles.rotation.y = f * 0.0018;
    }
  }, []);

  const titleOp = interpolate(frame, [195, 240, 330, 360], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const titleY = interpolate(frame, [195, 250], [60, 0], { easing: EASE, extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const subOp = interpolate(frame, [25, 70, 165, 200], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: FILM.palette.void }}>
      <ThreeStage setup={setup} update={update} />
      <AbsoluteFill
        style={{
          padding: "160px 72px 230px",
          justifyContent: "space-between",
          alignItems: "center",
          direction: "rtl",
          textAlign: "center",
          pointerEvents: "none",
        }}
      >
        <div style={{ opacity: subOp, color: FILM.palette.brassLight, fontSize: 38, fontWeight: 700, letterSpacing: 1 }}>
          كل فكرة عظيمة… تبدأ بقطرة حبر
        </div>

        <div style={{ opacity: titleOp, transform: `translateY(${titleY}px)` }}>
          <div style={{ color: FILM.palette.muted, fontSize: 32, fontWeight: 700, letterSpacing: 3, marginBottom: 14 }}>
            البداية • الخرطوم
          </div>
          <div
            style={{
              color: FILM.palette.ivory,
              fontSize: 220,
              fontWeight: 900,
              lineHeight: 0.92,
              direction: "ltr",
              textShadow: "0 20px 80px rgba(200,161,90,0.45)",
            }}
          >
            2001
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
