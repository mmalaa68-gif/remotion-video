import React from "react";
import {
  AbsoluteFill,
  Audio,
  Easing,
  Img,
  OffthreadVideo,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { loadFont as loadCairo } from "@remotion/google-fonts/Cairo";
import { loadFont as loadAmiri } from "@remotion/google-fonts/Amiri";

const { fontFamily: cairo } = loadCairo("normal", {
  weights: ["400", "600", "700", "900"],
  subsets: ["arabic", "latin"],
});
const { fontFamily: amiri } = loadAmiri("normal", {
  weights: ["400", "700"],
  subsets: ["arabic", "latin"],
});

export const V2_DURATION = 645; // 21.5s @ 30fps

// Reusable copper light sweep that glides across metallic foil textures
const SpecularSweep: React.FC<{ start: number; dur: number; opacity?: number }> = ({
  start,
  dur,
  opacity = 0.28,
}) => {
  const frame = useCurrentFrame();
  const x = interpolate(frame, [start, start + dur], [-900, 1400], {
    easing: Easing.inOut(Easing.cubic),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <AbsoluteFill style={{ pointerEvents: "none", mixBlendMode: "screen", opacity }}>
      <div
        style={{
          position: "absolute",
          top: -300,
          left: x,
          width: 440,
          height: 2600,
          transform: "rotate(22deg)",
          background:
            "linear-gradient(90deg, transparent 0%, rgba(255,212,128,0.65) 50%, transparent 100%)",
          filter: "blur(36px)",
        }}
      />
    </AbsoluteFill>
  );
};

// Warm volumetric steam wisps (soft screen-blended curves)
const SteamLayer: React.FC<{ intensity?: number; yBase?: number }> = ({
  intensity = 0.34,
  yBase = 1320,
}) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ pointerEvents: "none", mixBlendMode: "screen" }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        {[0, 1, 2].map((i) => {
          const cx = 360 + i * 180;
          const rise = (frame * (2.6 + i * 0.4) + i * 190) % 720;
          const sway = Math.sin((frame + i * 25) * 0.05) * 44;
          const a = Math.sin((rise / 720) * Math.PI) * intensity;
          return (
            <path
              key={i}
              d={`M ${cx} ${yBase - rise} C ${cx - 60 + sway} ${yBase - 180 - rise}, ${
                cx + 60 - sway
              } ${yBase - 360 - rise}, ${cx + sway * 0.4} ${yBase - 540 - rise}`}
              stroke="#FFE8BE"
              strokeWidth={26 + i * 6}
              strokeLinecap="round"
              fill="none"
              opacity={a * 0.42}
              style={{ filter: "blur(24px)" }}
            />
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};

// Warm bokeh light orbs drifting in foreground depth
const BokehDepth: React.FC<{ count?: number }> = ({ count = 8 }) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ pointerEvents: "none", mixBlendMode: "screen" }}>
      {Array.from({ length: count }).map((_, i) => {
        const size = 90 + (i % 4) * 55;
        const x = ((i * 237 + 80) % 1080) + Math.sin((frame + i * 19) * 0.025) * 28;
        const y = 2050 - ((frame * (1.2 + (i % 3) * 0.5) + i * 290) % 2300);
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x - size / 2,
              top: y - size / 2,
              width: size,
              height: size,
              borderRadius: "50%",
              background:
                "radial-gradient(circle, rgba(255,204,102,0.28) 0%, rgba(217,140,42,0.08) 55%, transparent 72%)",
              filter: "blur(10px)",
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

// Seamless optical flash-dissolve envelope for cuts
const OpticalCut: React.FC<{ dur: number; flashIn?: number; children: React.ReactNode }> = ({
  dur,
  flashIn = 8,
  children,
}) => {
  const frame = useCurrentFrame();
  const inOpacity = interpolate(frame, [0, flashIn], [0.25, 1], {
    easing: Easing.out(Easing.cubic),
    extrapolateRight: "clamp",
  });
  const outOpacity = interpolate(frame, [dur - 6, dur], [1, 0], {
    easing: Easing.in(Easing.cubic),
    extrapolateLeft: "clamp",
  });
  const warmFlash = interpolate(frame, [0, 7], [0.28, 0], {
    easing: Easing.out(Easing.cubic),
    extrapolateRight: "clamp",
  });
  return (
    <AbsoluteFill style={{ opacity: Math.min(inOpacity, outOpacity) }}>
      {children}
      {warmFlash > 0.005 && (
        <AbsoluteFill
          style={{
            background: "radial-gradient(circle, #FFD27D 0%, #8A3018 100%)",
            mixBlendMode: "screen",
            opacity: warmFlash,
            pointerEvents: "none",
          }}
        />
      )}
    </AbsoluteFill>
  );
};

// 1) EXTREME MACRO HOOK — 0.0s to 2.8s (zero text, pure texture seduction)
const Shot1MacroHook: React.FC = () => {
  const frame = useCurrentFrame();
  const scale = interpolate(frame, [0, 84], [1.92, 1.56], {
    easing: Easing.out(Easing.cubic),
  });
  const tx = interpolate(frame, [0, 84], [-65, 35], {
    easing: Easing.inOut(Easing.cubic),
  });
  const ty = interpolate(frame, [0, 84], [80, -40], {
    easing: Easing.inOut(Easing.cubic),
  });
  const blur = interpolate(frame, [0, 22], [10, 0], {
    easing: Easing.out(Easing.cubic),
    extrapolateRight: "clamp",
  });

  return (
    <OpticalCut dur={90} flashIn={6}>
      <AbsoluteFill style={{ background: "#1A0905", overflow: "hidden" }}>
        <Img
          src={staticFile("bin-habouba/hero.jpg")}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            transform: `scale(${scale}) translate(${tx}px, ${ty}px)`,
            filter: `blur(${blur}px) contrast(1.12) saturate(1.18)`,
          }}
        />
        <SpecularSweep start={10} dur={55} opacity={0.34} />
        <BokehDepth count={6} />
        <AbsoluteFill
          style={{
            background:
              "radial-gradient(circle at 50% 48%, transparent 34%, rgba(22,7,4,0.62) 100%)",
          }}
        />
      </AbsoluteFill>
    </OpticalCut>
  );
};

// 2) 2.5D PARALLAX PULL-BACK REVEAL — 2.8s to 5.2s (cutout floating over DoF bg)
const Shot2HeroParallax: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const bgScale = interpolate(frame, [0, 78], [1.38, 1.24], {
    easing: Easing.out(Easing.cubic),
  });
  const fgScale = interpolate(frame, [0, 78], [1.26, 1.04], {
    easing: Easing.out(Easing.cubic),
  });
  const fgY = interpolate(frame, [0, 78], [26, -10], {
    easing: Easing.out(Easing.cubic),
  });
  const whisper = spring({ frame: frame - 18, fps, config: { damping: 18, stiffness: 80 } });

  return (
    <OpticalCut dur={78} flashIn={6}>
      <AbsoluteFill style={{ background: "#200A06", overflow: "hidden" }}>
        {/* Depth background layer */}
        <Img
          src={staticFile("bin-habouba/hero.jpg")}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            transform: `scale(${bgScale})`,
            filter: "blur(14px) brightness(0.65) saturate(1.18)",
          }}
        />
        {/* Warm rim glow directly behind cutout product */}
        <AbsoluteFill
          style={{
            background:
              "radial-gradient(circle at 52% 46%, rgba(242,188,75,0.42) 0%, rgba(145,28,22,0.18) 38%, transparent 66%)",
            mixBlendMode: "screen",
          }}
        />
        {/* Crisp product cutout foreground layer */}
        <Img
          src={staticFile("bin-habouba/hero_cutout.png")}
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            objectFit: "cover",
            transform: `scale(${fgScale}) translateY(${fgY}px)`,
            filter: "contrast(1.08) saturate(1.12) drop-shadow(0 28px 60px rgba(0,0,0,0.62))",
          }}
        />
        <SpecularSweep start={14} dur={48} opacity={0.26} />
        <SteamLayer intensity={0.32} />
        {/* Minimal whisper brand cue */}
        <div
          style={{
            position: "absolute",
            bottom: 245,
            left: 0,
            right: 0,
            textAlign: "center",
            opacity: whisper,
            transform: `translateY(${(1 - whisper) * 20}px)`,
            direction: "rtl",
          }}
        >
          <span
            style={{
              fontFamily: cairo,
              fontSize: 42,
              fontWeight: 900,
              color: "#FFF3D8",
              letterSpacing: 1,
              textShadow: "0 8px 26px rgba(0,0,0,0.75)",
            }}
          >
            بن حبوبة
          </span>
        </div>
      </AbsoluteFill>
    </OpticalCut>
  );
};

// 3) LIVE ACTION CRAFT — 5.2s to 7.8s (full-bleed clip_01, zero clutter)
const Shot3LiveMotion: React.FC = () => {
  const frame = useCurrentFrame();
  const zoom = interpolate(frame, [0, 84], [1.02, 1.11], {
    easing: Easing.inOut(Easing.cubic),
  });
  return (
    <OpticalCut dur={84} flashIn={6}>
      <AbsoluteFill style={{ background: "#140704", overflow: "hidden" }}>
        <OffthreadVideo
          src={staticFile("bin-habouba/clip_01_norm.mp4")}
          playbackRate={0.94}
          muted
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            transform: `scale(${zoom})`,
            filter: "contrast(1.1) saturate(1.16)",
          }}
        />
        <SpecularSweep start={20} dur={44} opacity={0.18} />
        <AbsoluteFill
          style={{
            background:
              "radial-gradient(circle at 50% 50%, transparent 45%, rgba(20,7,4,0.48) 100%)",
          }}
        />
      </AbsoluteFill>
    </OpticalCut>
  );
};

// 4) FULL-BLEED SENSORY CLOSE-UP — 7.8s to 10.1s (wa_02.jpg)
const Shot4SensoryClose: React.FC = () => {
  const frame = useCurrentFrame();
  const scale = interpolate(frame, [0, 75], [1.04, 1.16], {
    easing: Easing.out(Easing.cubic),
  });
  const ty = interpolate(frame, [0, 75], [22, -26], {
    easing: Easing.out(Easing.cubic),
  });
  return (
    <OpticalCut dur={75} flashIn={5}>
      <AbsoluteFill style={{ background: "#1A0805", overflow: "hidden" }}>
        <Img
          src={staticFile("bin-habouba/wa_02.jpg")}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            transform: `scale(${scale}) translateY(${ty}px)`,
            filter: "contrast(1.09) saturate(1.18)",
          }}
        />
        <SpecularSweep start={6} dur={48} opacity={0.28} />
        <BokehDepth count={7} />
      </AbsoluteFill>
    </OpticalCut>
  );
};

// 5) FULL-BLEED MACRO PAN — 10.1s to 12.4s (wa_03.jpg)
const Shot5MacroPan: React.FC = () => {
  const frame = useCurrentFrame();
  const tx = interpolate(frame, [0, 75], [32, -32], {
    easing: Easing.inOut(Easing.cubic),
  });
  const textO = interpolate(frame, [10, 26], [0, 1], {
    easing: Easing.out(Easing.cubic),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <OpticalCut dur={75} flashIn={5}>
      <AbsoluteFill style={{ background: "#1A0805", overflow: "hidden" }}>
        <Img
          src={staticFile("bin-habouba/wa_03.jpg")}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            transform: `scale(1.12) translateX(${tx}px)`,
            filter: "contrast(1.1) saturate(1.18)",
          }}
        />
        <AbsoluteFill
          style={{
            background:
              "linear-gradient(180deg, transparent 58%, rgba(26,7,5,0.72) 100%)",
          }}
        />
        <SpecularSweep start={12} dur={44} opacity={0.22} />
        <div
          style={{
            position: "absolute",
            bottom: 265,
            left: 0,
            right: 0,
            textAlign: "center",
            opacity: textO,
            direction: "rtl",
          }}
        >
          <span
            style={{
              fontFamily: amiri,
              fontSize: 64,
              fontWeight: 700,
              color: "#FFE5A8",
              textShadow: "0 10px 30px rgba(0,0,0,0.8)",
            }}
          >
            عبق لا يُقاوَم
          </span>
        </div>
      </AbsoluteFill>
    </OpticalCut>
  );
};

// 6) RACK-FOCUS CUP REVEAL — 12.4s to 14.8s (wa_04.jpg)
const Shot6CremaCup: React.FC = () => {
  const frame = useCurrentFrame();
  const blur = interpolate(frame, [0, 18], [12, 0], {
    easing: Easing.out(Easing.cubic),
    extrapolateRight: "clamp",
  });
  const scale = interpolate(frame, [0, 78], [1.14, 1.03], {
    easing: Easing.out(Easing.cubic),
  });
  return (
    <OpticalCut dur={78} flashIn={5}>
      <AbsoluteFill style={{ background: "#1A0805", overflow: "hidden" }}>
        <Img
          src={staticFile("bin-habouba/wa_04.jpg")}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            transform: `scale(${scale})`,
            filter: `blur(${blur}px) contrast(1.09) saturate(1.18)`,
          }}
        />
        <SteamLayer intensity={0.46} yBase={1240} />
        <BokehDepth count={5} />
      </AbsoluteFill>
    </OpticalCut>
  );
};

// 7) FULL-BLEED ROASTERY INTERIOR PAN — 14.8s to 17.2s (wa_01_sq.jpg, NO BOX!)
const Shot7RoasteryPan: React.FC = () => {
  const frame = useCurrentFrame();
  const panX = interpolate(frame, [0, 78], [-110, 110], {
    easing: Easing.inOut(Easing.cubic),
  });
  const textO = interpolate(frame, [10, 28], [0, 1], {
    easing: Easing.out(Easing.cubic),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <OpticalCut dur={78} flashIn={6}>
      <AbsoluteFill style={{ background: "#1E0B06", overflow: "hidden" }}>
        <Img
          src={staticFile("bin-habouba/wa_01_sq.jpg")}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            transform: `scale(1.24) translateX(${panX}px)`,
            filter: "contrast(1.08) saturate(1.14)",
          }}
        />
        <AbsoluteFill
          style={{
            background:
              "linear-gradient(180deg, rgba(24,8,5,0.22) 0%, transparent 45%, rgba(30,8,6,0.78) 100%)",
          }}
        />
        <div
          style={{
            position: "absolute",
            bottom: 265,
            left: 0,
            right: 0,
            textAlign: "center",
            opacity: textO,
            direction: "rtl",
          }}
        >
          <span
            style={{
              fontFamily: amiri,
              fontSize: 60,
              fontWeight: 700,
              color: "#FFF1CE",
              textShadow: "0 10px 28px rgba(0,0,0,0.85)",
            }}
          >
            أصالة المكان ودفء الضيافة
          </span>
        </div>
      </AbsoluteFill>
    </OpticalCut>
  );
};

// 8) LOCATION VIDEO & BORDERLESS SIGNATURE — 17.2s to 21.5s (clip_02.mp4)
const Shot8LocationFinale: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const zoom = interpolate(frame, [0, 129], [1.0, 1.1], {
    easing: Easing.out(Easing.cubic),
  });
  const reveal = spring({ frame: frame - 10, fps, config: { damping: 16, stiffness: 88 } });
  const ruleW = interpolate(frame, [8, 42], [0, 320], {
    easing: Easing.out(Easing.cubic),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <OpticalCut dur={129} flashIn={7}>
      <AbsoluteFill style={{ background: "#160704", overflow: "hidden" }}>
        <OffthreadVideo
          src={staticFile("bin-habouba/clip_02_norm.mp4")}
          playbackRate={0.4}
          muted
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            transform: `scale(${zoom})`,
            filter: "contrast(1.08) saturate(1.12)",
          }}
        />
        <AbsoluteFill
          style={{
            background:
              "linear-gradient(180deg, rgba(20,7,4,0.2) 0%, transparent 38%, rgba(36,8,10,0.88) 80%, rgba(20,6,5,0.96) 100%)",
          }}
        />
        <BokehDepth count={5} />
        <div
          style={{
            position: "absolute",
            left: 56,
            right: 56,
            bottom: 245,
            textAlign: "center",
            direction: "rtl",
            transform: `translateY(${(1 - reveal) * 34}px)`,
            opacity: reveal,
          }}
        >
          <div
            style={{
              fontFamily: cairo,
              fontSize: 78,
              fontWeight: 900,
              color: "#FFF1CE",
              lineHeight: 1.1,
              textShadow: "0 12px 34px rgba(0,0,0,0.82)",
            }}
          >
            محمصة بن حبوبة
          </div>
          <div
            style={{
              fontFamily: cairo,
              fontSize: 26,
              fontWeight: 700,
              color: "#E8BA54",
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
              background: "linear-gradient(90deg, transparent, #E8BA54, transparent)",
              margin: "22px auto",
            }}
          />
          <div
            style={{
              fontFamily: cairo,
              fontSize: 38,
              fontWeight: 700,
              color: "#FFFFFF",
              textShadow: "0 6px 20px rgba(0,0,0,0.85)",
            }}
          >
            شرق محطة وقود ماثيو – شمبات
          </div>
        </div>
      </AbsoluteFill>
    </OpticalCut>
  );
};

export const HaboubaAdV2: React.FC = () => {
  return (
    <AbsoluteFill style={{ background: "#160704" }}>
      <Audio src={staticFile("bin-habouba/soundtrack_v2.mp3")} volume={0.96} />

      <Sequence from={0} durationInFrames={90}>
        <Shot1MacroHook />
      </Sequence>
      <Sequence from={84} durationInFrames={78}>
        <Shot2HeroParallax />
      </Sequence>
      <Sequence from={156} durationInFrames={84}>
        <Shot3LiveMotion />
      </Sequence>
      <Sequence from={234} durationInFrames={75}>
        <Shot4SensoryClose />
      </Sequence>
      <Sequence from={303} durationInFrames={75}>
        <Shot5MacroPan />
      </Sequence>
      <Sequence from={372} durationInFrames={78}>
        <Shot6CremaCup />
      </Sequence>
      <Sequence from={444} durationInFrames={78}>
        <Shot7RoasteryPan />
      </Sequence>
      <Sequence from={516} durationInFrames={129}>
        <Shot8LocationFinale />
      </Sequence>

      <AbsoluteFill
        style={{
          backgroundImage: `url(${staticFile("bin-habouba/grain_v2.png")})`,
          backgroundRepeat: "repeat",
          mixBlendMode: "overlay",
          opacity: 0.36,
          pointerEvents: "none",
        }}
      />
    </AbsoluteFill>
  );
};
