import React, { useCallback, useRef } from "react";
import * as THREE from "three";
import { AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { ThreeSceneAPI, ThreeStage } from "../ThreeStage";
import { FILM } from "../types";

const EASE = Easing.bezier(0.16, 1, 0.3, 1);

export const Scene02FirstIdentity: React.FC = () => {
  const frame = useCurrentFrame();
  const cylRef = useRef<THREE.Mesh[]>([]);

  const setup = useCallback((api: ThreeSceneAPI) => {
    const { scene, camera } = api;
    scene.background = null;
    camera.position.set(0, 0.8, 7.6);
    camera.lookAt(0, 0, 0);

    scene.add(new THREE.AmbientLight(0xffffff, 0.55));
    const key = new THREE.DirectionalLight(0xe5c989, 2.8);
    key.position.set(5, 6, 4);
    const back = new THREE.DirectionalLight(0xb8382a, 1.8);
    back.position.set(-5, -2, -4);
    scene.add(key, back);

    const cyls: THREE.Mesh[] = [];
    const configs = [
      { y: 1.45, z: -0.6, r: 0.72, color: 0x3a4352 },
      { y: 0.0, z: 0.25, r: 0.82, color: 0xc8a15a },
      { y: -1.5, z: -0.35, r: 0.7, color: 0x2a313d },
    ];
    configs.forEach((cfg) => {
      const m = new THREE.Mesh(
        new THREE.CylinderGeometry(cfg.r, cfg.r, 8.2, 40),
        new THREE.MeshStandardMaterial({ color: cfg.color, metalness: 0.86, roughness: 0.22 })
      );
      m.rotation.z = Math.PI / 2;
      m.rotation.x = 0.25;
      m.position.set(0, cfg.y, cfg.z);
      scene.add(m);
      cyls.push(m);
    });
    cylRef.current = cyls;
    return () => scene.clear();
  }, []);

  const update = useCallback((api: ThreeSceneAPI, f: number) => {
    cylRef.current.forEach((c, i) => {
      c.rotation.y = (i % 2 === 0 ? 1 : -1) * f * 0.045;
    });
    api.camera.position.x = interpolate(f, [0, 390], [-1.2, 1.2], { extrapolateRight: "clamp" });
    api.camera.lookAt(0, 0, 0);
  }, []);

  const photoZoom = interpolate(frame, [0, 390], [1.06, 1.18], { extrapolateRight: "clamp" });
  const nameOp = interpolate(frame, [28, 70], [0, 1], { easing: EASE, extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const yr2023Op = interpolate(frame, [250, 295], [0, 1], { easing: EASE, extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: FILM.palette.obsidian }}>
      <Img
        src={staticFile("bg_press1.jpg")}
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          objectFit: "cover",
          opacity: 0.34,
          transform: `scale(${photoZoom})`,
          filter: "grayscale(0.6) contrast(1.2)",
        }}
      />
      <ThreeStage setup={setup} update={update} style={{ opacity: 0.72 }} />
      <AbsoluteFill
        style={{
          background: "linear-gradient(180deg, rgba(5,6,8,0.82) 0%, rgba(5,6,8,0.32) 48%, rgba(5,6,8,0.92) 100%)",
          padding: "160px 72px 230px",
          justifyContent: "space-between",
          direction: "rtl",
          textAlign: "center",
        }}
      >
        <div style={{ opacity: nameOp }}>
          <div style={{ color: FILM.palette.brass, fontSize: 34, fontWeight: 800, letterSpacing: 2 }}>
            الهوية الأولى
          </div>
          <div style={{ color: FILM.palette.ivory, fontSize: 78, fontWeight: 900, lineHeight: 1.2, marginTop: 14 }}>
            طارق لخدمات الطباعة
          </div>
          <div style={{ color: FILM.palette.muted, fontSize: 34, fontWeight: 600, marginTop: 12 }}>
            سنوات من العمل والتطوير وصناعة التفاصيل
          </div>
        </div>

        <div style={{ opacity: yr2023Op }}>
          <div style={{ width: 120, height: 4, backgroundColor: FILM.palette.crimson, margin: "0 auto 20px" }} />
          <div style={{ color: FILM.palette.brassLight, fontSize: 32, fontWeight: 700 }}>حتى عام</div>
          <div style={{ color: FILM.palette.ivory, fontSize: 168, fontWeight: 900, direction: "ltr", lineHeight: 0.95 }}>
            2023
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
