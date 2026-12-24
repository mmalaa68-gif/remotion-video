import React, { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { getProject, types } from "@theatre/core";
import {
  AbsoluteFill,
  continueRender,
  delayRender,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

const THEATRE_STATE = {
  sheetsById: {
    HeroIntro: {
      staticOverrides: { byObject: {} },
      sequence: {
        subUnitsPerUnit: 30,
        length: 4.2,
        type: "PositionalSequence",
        tracksByObject: {},
      },
    },
  },
  definitionVersion: "0.4.0",
  revisionHistory: ["habouba-master-v1"],
};

function ease(u: number): number {
  return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
}

export const TheatreHeroIntro: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();

  const sheet = useMemo(() => {
    const project = getProject("HaboubaMasterHeroStage", { state: THEATRE_STATE });
    const sh = project.sheet("HeroIntro");
    sh.object("CameraRig", { x: types.number(0), y: types.number(0), z: types.number(9) });
    sh.object("ProductRig", { rotY: types.number(0), y: types.number(0) });
    sh.object("RimLight", { x: types.number(0), intensity: types.number(3.2) });
    return sh;
  }, []);

  const ref = useRef<{
    renderer: THREE.WebGLRenderer;
    scene: THREE.Scene;
    camera: THREE.PerspectiveCamera;
    group: THREE.Group;
    keyLight: THREE.DirectionalLight;
    rimLight: THREE.DirectionalLight;
  } | null>(null);

  useLayoutEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const handle = delayRender("Loading Master 3D hero texture");

    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      preserveDrawingBuffer: true,
    });
    renderer.setPixelRatio(1);
    renderer.setSize(width, height, false);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.16;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#180C06");
    scene.fog = new THREE.FogExp2("#180C06", 0.052);

    const camera = new THREE.PerspectiveCamera(37, width / height, 0.1, 80);

    scene.add(new THREE.AmbientLight("#6A381D", 0.96));
    const keyLight = new THREE.DirectionalLight("#F5C992", 2.4);
    keyLight.position.set(-4, 5, 7);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight("#D97E3B", 3.8);
    rimLight.position.set(5, 3, -3.5);
    scene.add(rimLight);

    const floorGeo = new THREE.PlaneGeometry(40, 40);
    const floorMat = new THREE.MeshStandardMaterial({
      color: "#221007",
      roughness: 0.34,
      metalness: 0.25,
    });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -2.35;
    scene.add(floor);

    const group = new THREE.Group();
    const aspect = 2304 / 2835;
    const slabH = 4.65;
    const slabW = slabH * aspect;

    const backGeo = new THREE.BoxGeometry(slabW + 0.09, slabH + 0.09, 0.14);
    const backMat = new THREE.MeshStandardMaterial({
      color: "#8E5225",
      metalness: 0.82,
      roughness: 0.28,
    });
    const backMesh = new THREE.Mesh(backGeo, backMat);
    backMesh.position.z = -0.075;
    group.add(backMesh);

    const frontGeo = new THREE.PlaneGeometry(slabW, slabH);
    const loader = new THREE.TextureLoader();
    loader.load(
      staticFile("bin-habouba/hero.jpg"),
      (tex) => {
        tex.colorSpace = THREE.SRGBColorSpace;
        const frontMat = new THREE.MeshStandardMaterial({
          map: tex,
          roughness: 0.42,
          metalness: 0.08,
        });
        const frontMesh = new THREE.Mesh(frontGeo, frontMat);
        frontMesh.position.z = 0.005;
        group.add(frontMesh);
        continueRender(handle);
      },
      undefined,
      () => continueRender(handle)
    );

    scene.add(group);
    ref.current = { renderer, scene, camera, group, keyLight, rimLight };

    return () => {
      floorGeo.dispose();
      floorMat.dispose();
      backGeo.dispose();
      backMat.dispose();
      frontGeo.dispose();
      renderer.dispose();
      ref.current = null;
    };
  }, [width, height]);

  const t = Math.min(4.2, frame / fps);
  const u = ease(t / 4.2);

  useLayoutEffect(() => {
    const s = ref.current;
    if (!s) return;
    sheet.sequence.position = t;

    const camX = interpolate(u, [0, 1], [-2.1, 0.45]);
    const camY = interpolate(u, [0, 1], [0.85, 0.18]);
    const camZ = interpolate(u, [0, 1], [9.8, 7.15]);
    s.camera.position.set(camX, camY, camZ);
    s.camera.lookAt(0, 0.05, 0);

    s.group.rotation.set(interpolate(u, [0, 1], [0.07, -0.01]), interpolate(u, [0, 1], [-0.32, 0.05]), 0);
    s.group.position.set(0, interpolate(u, [0, 1], [-0.24, 0.1]), 0);

    s.keyLight.position.x = interpolate(u, [0, 1], [-5.2, 4.6]);
    s.rimLight.position.x = interpolate(u, [0, 1], [5.8, -5.0]);
    s.rimLight.intensity = 2.6 + Math.sin(u * Math.PI) * 2.0;

    s.renderer.render(s.scene, s.camera);
  }, [t, u, sheet]);

  return (
    <AbsoluteFill style={{ background: "#180C06" }}>
      <canvas
        ref={canvasRef}
        width={width}
        height={height}
        style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}
      />
    </AbsoluteFill>
  );
};
