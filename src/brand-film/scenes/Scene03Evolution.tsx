import React, { useCallback, useRef } from "react";
import * as THREE from "three";
import { AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { ThreeSceneAPI, ThreeStage } from "../ThreeStage";
import { FILM } from "../types";

const EASE = Easing.bezier(0.16, 1, 0.3, 1);

export const Scene03Evolution: React.FC = () => {
  const frame = useCurrentFrame();
  const sheetsRef = useRef<THREE.Mesh[]>([]);

  const setup = useCallback((api: ThreeSceneAPI) => {
    const { scene, camera } = api;
    scene.background = null;
    camera.position.set(0, 1.4, 8.6);
    camera.lookAt(0, 0, 0);

    scene.add(new THREE.AmbientLight(0xffffff, 0.55));
    const key = new THREE.DirectionalLight(0xf4efe6, 2.5);
    key.position.set(6, 7, 6);
    const rim = new THREE.DirectionalLight(0xc8a15a, 2.0);
    rim.position.set(-5, 2, -4);
    scene.add(key, rim);

    const sheets: THREE.Mesh[] = [];
    for (let i = 0; i < 9; i++) {
      const mat = new THREE.MeshStandardMaterial({
        color: i % 3 === 0 ? 0xc8a15a : i % 3 === 1 ? 0xf4efe6 : 0xb8382a,
        metalness: i % 3 === 0 ? 0.65 : 0.12,
        roughness: i % 3 === 0 ? 0.28 : 0.52,
        side: THREE.DoubleSide,
      });
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.06, 5.1), mat);
      scene.add(mesh);
      sheets.push(mesh);
    }
    sheetsRef.current = sheets;
    return () => scene.clear();
  }, []);

  const update = useCallback((api: ThreeSceneAPI, f: number) => {
    const t = f / 420;
    api.camera.position.set(
      Math.sin(t * Math.PI * 0.9 - 0.45) * 3.4,
      interpolate(t, [0, 1], [1.8, -0.4]),
      interpolate(t, [0, 1], [9.2, 7.1])
    );
    api.camera.lookAt(0, 0, 0);

    sheetsRef.current.forEach((s, i) => {
      const spread = interpolate(f, [20 + i * 10, 190 + i * 12], [0, 1], { easing: EASE, extrapolateLeft: "clamp", extrapolateRight: "clamp" });
      s.position.y = (i - 4) * interpolate(spread, [0, 1], [0.14, 0.62]);
      s.position.x = Math.sin(t * 3 + i * 0.65) * 1.15 * spread;
      s.rotation.y = (i - 4) * 0.22 * spread + t * 1.3;
      s.rotation.x = Math.cos(t * 2 + i) * 0.18 * spread;
    });
  }, []);

  const labels = ["التصميم", "التجهيز", "الطباعة", "التشطيب"];
  const active = Math.min(3, Math.floor(interpolate(frame, [20, 390], [0, 4], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })));

  return (
    <AbsoluteFill style={{ backgroundColor: FILM.palette.obsidian }}>
      <Img
        src={staticFile("bg_press2.jpg")}
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          objectFit: "cover",
          opacity: 0.22,
          filter: "grayscale(0.75) contrast(1.15)",
        }}
      />
      <ThreeStage setup={setup} update={update} />
      <AbsoluteFill
        style={{
          background: "linear-gradient(180deg, rgba(5,6,8,0.75) 0%, transparent 45%, rgba(5,6,8,0.88) 100%)",
          padding: "160px 72px 230px",
          justifyContent: "space-between",
          direction: "rtl",
        }}
      >
        <div>
          <div style={{ color: FILM.palette.brass, fontSize: 32, fontWeight: 800 }}>التطوّر والانتقال إلى الخرطوم بحري</div>
          <div style={{ color: FILM.palette.ivory, fontSize: 64, fontWeight: 900, marginTop: 10 }}>
            من الفكرة… إلى المنتج النهائي
          </div>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", borderTop: "1.5px solid rgba(200,161,90,0.4)", paddingTop: 26 }}>
          {labels.map((lbl, i) => (
            <div
              key={lbl}
              style={{
                color: i === active ? FILM.palette.brassLight : FILM.palette.muted,
                fontSize: i === active ? 46 : 34,
                fontWeight: i === active ? 900 : 600,
                opacity: i === active ? 1 : 0.4,
              }}
            >
              {lbl}
            </div>
          ))}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
