import React, { useEffect, useRef } from "react";
import * as THREE from "three";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";

export type ThreeSceneAPI = {
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  renderer: THREE.WebGLRenderer;
};

type Props = {
  setup: (api: ThreeSceneAPI) => () => void;
  update: (api: ThreeSceneAPI, frame: number, durationInFrames: number, fps: number) => void;
  style?: React.CSSProperties;
};

export const ThreeStage: React.FC<Props> = ({ setup, update, style }) => {
  const frame = useCurrentFrame();
  const { width, height, durationInFrames, fps } = useVideoConfig();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const apiRef = useRef<ThreeSceneAPI | null>(null);
  const cleanupRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    try {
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
      renderer.toneMappingExposure = 1.15;

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
      camera.position.set(0, 0, 8);

      const api: ThreeSceneAPI = { scene, camera, renderer };
      apiRef.current = api;
      cleanupRef.current = setup(api);
      update(api, frame, durationInFrames, fps);
      renderer.render(scene, camera);
    } catch {
      apiRef.current = null;
    }
    return () => {
      try {
        cleanupRef.current?.();
        apiRef.current?.renderer.dispose();
      } catch {
        // ignore
      }
      apiRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [width, height]);

  useEffect(() => {
    const api = apiRef.current;
    if (!api) return;
    update(api, frame, durationInFrames, fps);
    api.renderer.render(api.scene, api.camera);
  }, [frame, durationInFrames, fps, update]);

  return (
    <AbsoluteFill style={style}>
      <canvas
        ref={canvasRef}
        width={width}
        height={height}
        style={{ width: "100%", height: "100%", display: "block" }}
      />
    </AbsoluteFill>
  );
};
