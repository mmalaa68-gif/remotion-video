import React, { useLayoutEffect, useRef } from "react";
import * as THREE from "three";
import { useCurrentFrame, useVideoConfig } from "remotion";

const VERT = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position, 1.0);
  }
`;

const STEAM_FRAG = `
  precision highp float;
  varying vec2 vUv;
  uniform float uTime;
  uniform float uIntensity;
  uniform float uCenterX;
  uniform float uBaseY;
  uniform float uSpread;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }
  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
      f.y
    );
  }
  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p = p * 2.04 + vec2(1.7, -2.1);
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec2 uv = vUv;
    float dy = uv.y - uBaseY;
    if (dy < 0.0) {
      gl_FragColor = vec4(0.0);
      return;
    }

    // Steam widens naturally as it rises
    float widthFactor = uSpread + dy * 1.45;
    float dx = (uv.x - uCenterX) / widthFactor;
    float horiz = exp(-dx * dx * 3.8);

    // Smooth vertical birth above cup rim and soft fade higher up
    float vert = smoothstep(0.0, 0.14, dy) * smoothstep(0.56, 0.18, dy);

    vec2 p = vec2(uv.x * 4.2 + sin(uTime * 0.55 + dy * 5.0) * 0.18, dy * 3.8 - uTime * 0.58);
    float warp = fbm(p * 1.1 + vec2(0.0, -uTime * 0.22));
    float s = fbm(p + vec2(warp * 0.85, warp * 0.35));

    float wisps = smoothstep(0.36, 0.82, s);
    float alpha = wisps * horiz * vert * uIntensity;
    vec3 col = mix(vec3(0.86, 0.68, 0.48), vec3(0.97, 0.92, 0.84), s);

    gl_FragColor = vec4(col, alpha);
  }
`;

interface Props {
  centerX?: number;
  baseY?: number;
  spread?: number;
  intensity?: number;
}

export const CupSteamCanvas: React.FC<Props> = ({
  centerX = 0.5,
  baseY = 0.36,
  spread = 0.16,
  intensity = 0.65,
}) => {
  const ref = useRef<HTMLCanvasElement | null>(null);
  const stateRef = useRef<{
    renderer: THREE.WebGLRenderer;
    scene: THREE.Scene;
    camera: THREE.OrthographicCamera;
    uniforms: {
      uTime: { value: number };
      uIntensity: { value: number };
      uCenterX: { value: number };
      uBaseY: { value: number };
      uSpread: { value: number };
    };
  } | null>(null);

  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();

  useLayoutEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: false,
      alpha: true,
      preserveDrawingBuffer: true,
    });
    renderer.setSize(width, height, false);
    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const uniforms = {
      uTime: { value: 0 },
      uIntensity: { value: intensity },
      uCenterX: { value: centerX },
      uBaseY: { value: baseY },
      uSpread: { value: spread },
    };
    const mat = new THREE.ShaderMaterial({
      vertexShader: VERT,
      fragmentShader: STEAM_FRAG,
      uniforms,
      transparent: true,
      depthWrite: false,
    });
    const geo = new THREE.PlaneGeometry(2, 2);
    scene.add(new THREE.Mesh(geo, mat));
    stateRef.current = { renderer, scene, camera, uniforms };
    return () => {
      geo.dispose();
      mat.dispose();
      renderer.dispose();
      stateRef.current = null;
    };
  }, [width, height]);

  useLayoutEffect(() => {
    const s = stateRef.current;
    if (!s) return;
    s.uniforms.uTime.value = frame / fps;
    s.uniforms.uIntensity.value = intensity;
    s.uniforms.uCenterX.value = centerX;
    s.uniforms.uBaseY.value = baseY;
    s.uniforms.uSpread.value = spread;
    s.renderer.render(s.scene, s.camera);
  }, [frame, fps, intensity, centerX, baseY, spread]);

  return (
    <canvas
      ref={ref}
      width={width}
      height={height}
      style={{
        position: "absolute",
        inset: 0,
        width: "100%",
        height: "100%",
        mixBlendMode: "screen",
        pointerEvents: "none",
      }}
    />
  );
};
