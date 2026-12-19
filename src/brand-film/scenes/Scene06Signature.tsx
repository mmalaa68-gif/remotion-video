import React, { useCallback, useRef } from "react";
import * as THREE from "three";
import { AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { ThreeSceneAPI, ThreeStage } from "../ThreeStage";
import { FILM } from "../types";

const EASE = Easing.bezier(0.16, 1, 0.3, 1);

export const Scene06Signature: React.FC = () => {
  const frame = useCurrentFrame();
  const ringRef = useRef<THREE.Mesh | null>(null);

  const setup = useCallback((api: ThreeSceneAPI) => {
    const { scene, camera } = api;
    scene.background = new THREE.Color(FILM.palette.void);
    camera.position.set(0, 0.4, 8.6);
    camera.lookAt(0, 0, 0);

    scene.add(new THREE.AmbientLight(0xffffff, 0.42));
    const spot = new THREE.SpotLight(0xe5c989, 28, 30, Math.PI / 4, 0.65);
    spot.position.set(0, 6, 5);
    scene.add(spot);

    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(2.6, 0.035, 24, 96),
      new THREE.MeshStandardMaterial({ color: 0xc8a15a, metalness: 0.92, roughness: 0.16 })
    );
    scene.add(ring);
    ringRef.current = ring;
    return () => scene.clear();
  }, []);

  const update = useCallback((api: ThreeSceneAPI, f: number) => {
    if (ringRef.current) {
      ringRef.current.rotation.y = f * 0.01;
      ringRef.current.rotation.x = Math.sin(f * 0.015) * 0.18;
    }
  }, []);

  const op = interpolate(frame, [0, 32], [0, 1], { easing: EASE, extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: FILM.palette.void }}>
      <ThreeStage setup={setup} update={update} />
      <AbsoluteFill
        style={{
          padding: "160px 68px 230px",
          justifyContent: "space-between",
          alignItems: "center",
          direction: "rtl",
          textAlign: "center",
          opacity: op,
        }}
      >
        <div style={{ color: FILM.palette.brassLight, fontSize: 32, fontWeight: 700, letterSpacing: 2 }}>
          نحوّل الأفكار إلى واقع… ونترك لكل عمل بصمته
        </div>

        <div>
          <div style={{ color: FILM.palette.ivory, fontSize: 126, fontWeight: 900, lineHeight: 1.08 }}>
            مطبعة رقم
          </div>
          <div style={{ color: FILM.palette.brass, fontSize: 34, fontWeight: 800, marginTop: 14, direction: "ltr" }}>
            MATBAAT RAQAM • 2001 — 2026
          </div>
          <div style={{ color: FILM.palette.muted, fontSize: 32, fontWeight: 600, marginTop: 10 }}>
            الخرطوم بحري
          </div>
        </div>

        <div style={{ display: "flex", gap: 36, alignItems: "center" }}>
          <div style={{ backgroundColor: "#FFFFFF", padding: 12, borderRadius: 16 }}>
            <Img src={staticFile("qr_whatsapp.png")} style={{ width: 190, height: 190 }} />
          </div>
          <div style={{ textAlign: "right" }}>
            <div style={{ color: "#25D366", fontSize: 28, fontWeight: 800 }}>واتساب واتصال</div>
            <div style={{ color: FILM.palette.ivory, fontSize: 44, fontWeight: 900, direction: "ltr" }}>0912431693</div>
            <div style={{ color: FILM.palette.muted, fontSize: 26, fontWeight: 700, marginTop: 12 }}>اتصال فقط</div>
            <div style={{ color: FILM.palette.ivory, fontSize: 44, fontWeight: 900, direction: "ltr" }}>0121212414</div>
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
