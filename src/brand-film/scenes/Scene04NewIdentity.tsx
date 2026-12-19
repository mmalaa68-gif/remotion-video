import React, { useCallback, useRef } from "react";
import * as THREE from "three";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { ThreeSceneAPI, ThreeStage } from "../ThreeStage";
import { FILM } from "../types";

const EASE = Easing.bezier(0.16, 1, 0.3, 1);

export const Scene04NewIdentity: React.FC = () => {
  const frame = useCurrentFrame();
  const blocksRef = useRef<{ mesh: THREE.Mesh; start: THREE.Vector3; target: THREE.Vector3 }[]>([]);

  const setup = useCallback((api: ThreeSceneAPI) => {
    const { scene, camera } = api;
    scene.background = new THREE.Color(FILM.palette.void);
    camera.position.set(0, 0, 10.5);
    camera.lookAt(0, 0, 0);

    scene.add(new THREE.AmbientLight(0xffffff, 0.45));
    const key = new THREE.PointLight(0xe5c989, 32, 30);
    key.position.set(4, 5, 6);
    const rim = new THREE.PointLight(0xb8382a, 18, 25);
    rim.position.set(-4, -3, 3);
    scene.add(key, rim);

    const blocks: { mesh: THREE.Mesh; start: THREE.Vector3; target: THREE.Vector3 }[] = [];
    const total = 16;
    for (let i = 0; i < total; i++) {
      const a = (i / total) * Math.PI * 2;
      const mat = new THREE.MeshStandardMaterial({
        color: i % 4 === 0 ? 0xc8a15a : i % 4 === 1 ? 0xf4efe6 : 0x1e2530,
        metalness: i % 4 === 0 ? 0.85 : 0.4,
        roughness: 0.25,
      });
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.95, 0.28), mat);
      const start = new THREE.Vector3(Math.cos(a) * 6.5, Math.sin(a) * 8.5, -5 + (i % 5) * 2.2);
      const target = new THREE.Vector3(Math.cos(a) * 2.65, Math.sin(a) * 2.65, -0.5);
      mesh.position.copy(start);
      scene.add(mesh);
      blocks.push({ mesh, start, target });
    }
    blocksRef.current = blocks;
    return () => scene.clear();
  }, []);

  const update = useCallback((api: ThreeSceneAPI, f: number) => {
    blocksRef.current.forEach((b, i) => {
      const p = interpolate(f, [15 + i * 5, 165 + i * 5], [0, 1], { easing: EASE, extrapolateLeft: "clamp", extrapolateRight: "clamp" });
      b.mesh.position.lerpVectors(b.start, b.target, p);
      b.mesh.rotation.z = interpolate(p, [0, 1], [Math.PI * 1.4, (i / 16) * Math.PI * 2]);
      b.mesh.rotation.y = f * 0.006 + (1 - p) * 2.0;
    });
    api.camera.position.z = interpolate(f, [0, 420], [11.5, 8.8], { easing: EASE, extrapolateRight: "clamp" });
  }, []);

  const y26Op = interpolate(frame, [110, 155, 215, 250], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const brandOp = interpolate(frame, [225, 275], [0, 1], { easing: EASE, extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const brandScale = interpolate(frame, [225, 290], [0.86, 1], { easing: EASE, extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: FILM.palette.void }}>
      <ThreeStage setup={setup} update={update} />
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", direction: "rtl", textAlign: "center", padding: "0 72px" }}>
        <div style={{ position: "absolute", opacity: y26Op }}>
          <div style={{ color: FILM.palette.brassLight, fontSize: 34, fontWeight: 700, marginBottom: 12 }}>
            هوية جديدة
          </div>
          <div style={{ color: FILM.palette.ivory, fontSize: 220, fontWeight: 900, lineHeight: 0.9, direction: "ltr" }}>
            2026
          </div>
        </div>

        <div style={{ position: "absolute", opacity: brandOp, transform: `scale(${brandScale})` }}>
          <div style={{ color: FILM.palette.ivory, fontSize: 132, fontWeight: 900, lineHeight: 1.08, textShadow: "0 20px 80px rgba(200,161,90,0.45)" }}>
            مطبعة رقم
          </div>
          <div style={{ width: 180, height: 6, backgroundColor: FILM.palette.brass, margin: "24px auto" }} />
          <div style={{ color: FILM.palette.brassLight, fontSize: 36, fontWeight: 700, letterSpacing: 3 }}>
            MATBAAT RAQAM
          </div>
          <div style={{ color: FILM.palette.muted, fontSize: 32, fontWeight: 600, marginTop: 12 }}>
            الخرطوم بحري • خبرة تمتد منذ 2001
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
