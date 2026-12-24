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

const CREMA_FRAG = `
  precision highp float;
  varying vec2 vUv;
  uniform float uTime;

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
    mat2 rot = mat2(0.80, 0.60, -0.60, 0.80);
    for (int i = 0; i < 5; i++) {
      v += a * noise(p);
      p = rot * p * 2.02;
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec2 uv = (vUv - 0.5) * vec2(1.1, 1.9);
    float r = length(uv);
    float angle = uTime * 0.22 - r * 1.4;
    vec2 p = mat2(cos(angle), -sin(angle), sin(angle), cos(angle)) * uv;

    // Domain-warped espresso/crema swirl
    vec2 q = vec2(fbm(p * 1.8 + vec2(0.0, uTime * 0.14)), fbm(p * 1.8 + vec2(5.2, 1.3)));
    float f = fbm(p * 2.2 + 2.4 * q + vec2(uTime * 0.08, -uTime * 0.06));

    vec3 espresso = vec3(0.095, 0.045, 0.022);
    vec3 darkRoast = vec3(0.24, 0.10, 0.045);
    vec3 caramel = vec3(0.72, 0.42, 0.17);
    vec3 cream = vec3(0.93, 0.82, 0.67);

    vec3 col = mix(espresso, darkRoast, smoothstep(0.18, 0.52, f));
    col = mix(col, caramel, smoothstep(0.46, 0.76, f) * 0.92);
    col = mix(col, cream, smoothstep(0.72, 0.96, f) * 0.48);

    // Warm copper radial highlight
    col += vec3(0.18, 0.08, 0.03) * smoothstep(1.15, 0.0, r);
    // Soft vignette edge
    col *= smoothstep(1.55, 0.35, r);

    gl_FragColor = vec4(col, 1.0);
  }
`;

const STEAM_FRAG = `
  precision highp float;
  varying vec2 vUv;
  uniform float uTime;
  uniform float uIntensity;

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
      p = p * 2.05 + vec2(1.7, -2.3);
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec2 uv = vUv;
    float centerMask = exp(-pow((uv.x - 0.5) * 3.1, 2.0));
    float heightMask = smoothstep(0.08, 0.34, uv.y) * smoothstep(0.96, 0.42, uv.y);

    vec2 p = vec2(uv.x * 3.4, uv.y * 2.4 - uTime * 0.48);
    float warp = fbm(p * 1.2 + vec2(0.0, -uTime * 0.2));
    float s = fbm(p + vec2(warp * 0.9, warp * 0.4));

    float alpha = smoothstep(0.42, 0.86, s) * centerMask * heightMask * uIntensity;
    vec3 steamCol = mix(vec3(0.84, 0.62, 0.40), vec3(0.96, 0.90, 0.80), s);
    gl_FragColor = vec4(steamCol, alpha);
  }
`;

export const CremaFluidCanvas: React.FC<{ opacity?: number }> = ({ opacity = 1 }) => {
  const ref = useRef<HTMLCanvasElement | null>(null);
  const stateRef = useRef<{
    renderer: THREE.WebGLRenderer;
    scene: THREE.Scene;
    camera: THREE.OrthographicCamera;
    uniforms: { uTime: { value: number } };
  } | null>(null);
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();

  useLayoutEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: false,
      preserveDrawingBuffer: true,
    });
    renderer.setSize(width, height, false);
    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const uniforms = { uTime: { value: 0 } };
    const mat = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: CREMA_FRAG, uniforms });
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
    s.renderer.render(s.scene, s.camera);
  }, [frame, fps]);

  return (
    <canvas
      ref={ref}
      width={width}
      height={height}
      style={{ position: "absolute", inset: 0, width: "100%", height: "100%", opacity }}
    />
  );
};

export const SteamShaderCanvas: React.FC<{ intensity?: number }> = ({ intensity = 0.42 }) => {
  const ref = useRef<HTMLCanvasElement | null>(null);
  const stateRef = useRef<{
    renderer: THREE.WebGLRenderer;
    scene: THREE.Scene;
    camera: THREE.OrthographicCamera;
    uniforms: { uTime: { value: number }; uIntensity: { value: number } };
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
    const uniforms = { uTime: { value: 0 }, uIntensity: { value: intensity } };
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
    s.renderer.render(s.scene, s.camera);
  }, [frame, fps, intensity]);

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
