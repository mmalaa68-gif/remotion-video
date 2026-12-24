import React, { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { getProject, types } from "@theatre/core";
import {
  AbsoluteFill,
  Audio,
  Easing,
  continueRender,
  delayRender,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { loadFont as loadCairo } from "@remotion/google-fonts/Cairo";
import { sampleRig } from "./rigTimeline";

const { fontFamily: cairo } = loadCairo("normal", {
  weights: ["600", "700", "800", "900"],
  subsets: ["arabic", "latin"],
});

const C = {
  espresso: "#180C06",
  roast: "#2A140A",
  caramel: "#BC7131",
  copper: "#D4884E",
  cream: "#EED9BC",
  latte: "#F7EBDA",
};

const goldText: React.CSSProperties = {
  background: "linear-gradient(180deg, #F7EBDA 0%, #E0AB72 58%, #B86B2B 100%)",
  WebkitBackgroundClip: "text",
  WebkitTextFillColor: "transparent",
  color: C.cream,
};

const strongShadow = "0 6px 26px rgba(10,4,1,0.95), 0 2px 10px rgba(0,0,0,0.9)";

export const TheatreProductStage: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();

  // Bind deterministic @theatre/core project & sheet (Apache-2.0 only, no AGPL Studio)
  const theatreSheet = useMemo(() => {
    const THEATRE_STATE = {
      sheetsById: {
        ProductRig: {
          staticOverrides: { byObject: {} },
          sequence: {
            subUnitsPerUnit: 30,
            length: 8,
            type: "PositionalSequence",
            tracksByObject: {},
          },
        },
      },
      definitionVersion: "0.4.0",
      revisionHistory: ["habouba-premium-v1"],
    };
    const project = getProject("BinHaboubaPremiumStage", { state: THEATRE_STATE });
    const sheet = project.sheet("ProductRig");
    sheet.object("CameraRig", {
      x: types.number(0),
      y: types.number(0),
      z: types.number(9),
      fov: types.number(38),
    });
    sheet.object("ProductRig", {
      rotY: types.number(0),
      rotX: types.number(0),
      y: types.number(0),
      scale: types.number(1),
    });
    sheet.object("LightingRig", {
      keyX: types.number(0),
      rimX: types.number(0),
      rimIntensity: types.number(3),
    });
    return sheet;
  }, []);

  const sceneRef = useRef<{
    renderer: THREE.WebGLRenderer;
    scene: THREE.Scene;
    camera: THREE.PerspectiveCamera;
    productGroup: THREE.Group;
    keyLight: THREE.DirectionalLight;
    rimLight: THREE.DirectionalLight;
  } | null>(null);

  useLayoutEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const handle = delayRender("Loading Habouba 3D hero texture");

    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      preserveDrawingBuffer: true,
    });
    renderer.setPixelRatio(1);
    renderer.setSize(width, height, false);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(C.espresso);
    scene.fog = new THREE.FogExp2(C.espresso, 0.055);

    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 80);

    // 3-Point animated coffeehouse lighting
    const ambient = new THREE.AmbientLight("#6A381D", 0.95);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight("#F5C992", 2.3);
    keyLight.position.set(-4, 5, 7);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight("#D97E3B", 3.6);
    rimLight.position.set(5, 3, -3.5);
    scene.add(rimLight);

    // Studio floor with warm subtle specular depth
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

    // Real product display slab preserving exact 2304x2835 aspect ratio (zero distortion!)
    const productGroup = new THREE.Group();
    const aspect = 2304 / 2835;
    const slabH = 4.55;
    const slabW = slabH * aspect;

    // Subtle brass bevel backing plate
    const backGeo = new THREE.BoxGeometry(slabW + 0.09, slabH + 0.09, 0.14);
    const backMat = new THREE.MeshStandardMaterial({
      color: "#8E5225",
      metalness: 0.82,
      roughness: 0.28,
    });
    const backMesh = new THREE.Mesh(backGeo, backMat);
    backMesh.position.z = -0.075;
    productGroup.add(backMesh);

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
        productGroup.add(frontMesh);
        continueRender(handle);
      },
      undefined,
      () => continueRender(handle)
    );

    scene.add(productGroup);
    sceneRef.current = { renderer, scene, camera, productGroup, keyLight, rimLight };

    return () => {
      floorGeo.dispose();
      floorMat.dispose();
      backGeo.dispose();
      backMat.dispose();
      frontGeo.dispose();
      renderer.dispose();
      sceneRef.current = null;
    };
  }, [width, height]);

  // Frame-deterministic seek driven by Remotion clock
  const t = frame / fps;
  const rig = sampleRig(t);

  useLayoutEffect(() => {
    const s = sceneRef.current;
    if (!s) return;

    // Seek Theatre.js sequence deterministically to exact Remotion frame time
    theatreSheet.sequence.position = t;

    s.camera.position.set(rig.camX, rig.camY, rig.camZ);
    s.camera.fov = rig.fov;
    s.camera.updateProjectionMatrix();
    s.camera.lookAt(0, 0.05, 0);

    s.productGroup.rotation.set(rig.prodRotX, rig.prodRotY, 0);
    s.productGroup.position.set(0, rig.prodY, 0);
    s.productGroup.scale.setScalar(rig.prodScale);

    s.keyLight.position.x = rig.keyLightX;
    s.rimLight.position.x = rig.rimLightX;
    s.rimLight.intensity = rig.rimIntensity;

    s.renderer.render(s.scene, s.camera);
  }, [t, rig, theatreSheet]);

  const ruleW = interpolate(t, [5.1, 6.1], [0, 320], {
    easing: Easing.out(Easing.cubic),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const fadeOut = interpolate(t, [7.4, 8.0], [1, 0], {
    easing: Easing.in(Easing.cubic),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ background: C.espresso, opacity: fadeOut }}>
      <canvas
        ref={canvasRef}
        width={width}
        height={height}
        style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}
      />

      {/* Soft bottom vignette strictly for finale typography clarity */}
      <AbsoluteFill
        style={{
          opacity: rig.logoOpacity,
          background:
            "linear-gradient(180deg, transparent 42%, rgba(24,12,6,0.78) 68%, rgba(20,9,4,0.96) 100%)",
          pointerEvents: "none",
        }}
      />

      {/* Premium Logo & Contact Reveal synced to Theatre timeline */}
      <div
        style={{
          position: "absolute",
          left: 36,
          right: 36,
          bottom: 220,
          textAlign: "center",
          direction: "rtl",
          opacity: rig.logoOpacity,
          transform: `translateY(${(1 - rig.logoOpacity) * 32}px)`,
        }}
      >
        <div
          style={{
            ...goldText,
            fontFamily: cairo,
            fontSize: 98,
            fontWeight: 900,
            lineHeight: 1.12,
            filter: "drop-shadow(0 12px 32px rgba(0,0,0,0.85))",
          }}
        >
          محمصة بن حبوبة
        </div>
        <div
          style={{
            fontFamily: cairo,
            fontSize: 30,
            fontWeight: 700,
            color: C.copper,
            letterSpacing: 7,
            marginTop: 8,
            direction: "ltr",
            unicodeBidi: "isolate",
          }}
        >
          HABOUBA ROASTERY
        </div>
        <div
          style={{
            width: ruleW,
            height: 2,
            margin: "22px auto",
            background: `linear-gradient(90deg, transparent, ${C.caramel}, ${C.latte}, ${C.caramel}, transparent)`,
          }}
        />
        <div
          style={{
            fontFamily: cairo,
            fontSize: 48,
            fontWeight: 800,
            color: C.latte,
            lineHeight: 1.28,
            marginBottom: 16,
            textShadow: strongShadow,
          }}
        >
          شرق محطة وقود ماثيو – شمبات
        </div>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 8,
            direction: "ltr",
            unicodeBidi: "isolate",
            fontFamily: cairo,
            fontSize: 44,
            fontWeight: 800,
            color: C.cream,
            letterSpacing: 2,
            textShadow: strongShadow,
          }}
        >
          <span>0908 655 102</span>
          <span>0111 281 293</span>
        </div>
      </div>

      <Audio src={staticFile("bin-habouba/soundtrack_premium.mp3")} volume={0.85} />
    </AbsoluteFill>
  );
};
