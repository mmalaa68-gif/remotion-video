import React from "react";
import {
  AbsoluteFill,
  Img,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import {
  BlurRise,
  CameraRig,
  ClipTransition,
  FilmGrain,
  KineticCounter,
  LightSweep,
  MaskReveal,
} from "./motion";
import { Palette, ProjectScene, SAFE_REELS, VideoProject } from "./motion/tokens";

const FontImport: React.FC = () => (
  <style>{`
    @font-face {
      font-family: 'Cairo';
      src: url('${staticFile("Cairo.ttf")}') format('truetype');
      font-weight: 200 900;
      font-style: normal;
      font-display: block;
    }
    * { box-sizing: border-box; }
  `}</style>
);

const SceneRenderer: React.FC<{
  scene: ProjectScene;
  palette: Palette;
  direction: "rtl" | "ltr";
  contacts?: VideoProject["contacts"];
}> = ({ scene, palette, direction, contacts }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  if (scene.layout === "hero-photo") {
    return (
      <ClipTransition mode={scene.transition} flashColor={palette.bg}>
        <AbsoluteFill style={{ backgroundColor: palette.ink }}>
          <CameraRig mode={scene.camera} durationFrames={scene.durationFrames}>
            {scene.media ? (
              <Img
                src={staticFile(scene.media)}
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                  filter: "grayscale(0.55) contrast(1.2) brightness(0.58)",
                }}
              />
            ) : null}
          </CameraRig>
          <AbsoluteFill
            style={{
              background: "linear-gradient(180deg, rgba(10,12,16,0.45) 0%, rgba(10,12,16,0.9) 100%)",
              padding: `${SAFE_REELS.top}px ${SAFE_REELS.side}px ${SAFE_REELS.bottom}px`,
              direction,
              justifyContent: "flex-end",
              gap: 18,
            }}
          >
            {scene.kicker ? (
              <BlurRise delay={4}>
                <div style={{ color: palette.secondary, fontSize: 34, fontWeight: 800 }}>
                  {scene.kicker}
                </div>
              </BlurRise>
            ) : null}
            <MaskReveal delay={10} duration={18} yFrom={100}>
              <div style={{ color: palette.bg, fontSize: 108, fontWeight: 900, lineHeight: 1.08 }}>
                {scene.title}
              </div>
            </MaskReveal>
            {scene.subtitle ? (
              <MaskReveal delay={24} duration={16} yFrom={44}>
                <div style={{ color: palette.surface, fontSize: 40, fontWeight: 600 }}>
                  {scene.subtitle}
                </div>
              </MaskReveal>
            ) : null}
          </AbsoluteFill>
          <LightSweep triggerAt={14} />
        </AbsoluteFill>
      </ClipTransition>
    );
  }

  if (scene.layout === "year-match") {
    const flip = spring({ frame: Math.max(0, frame - 36), fps, config: { damping: 14, stiffness: 125 } });
    return (
      <ClipTransition mode={scene.transition} flashColor={palette.bg}>
        <AbsoluteFill
          style={{
            backgroundColor: palette.bg,
            padding: `${SAFE_REELS.top}px ${SAFE_REELS.side}px ${SAFE_REELS.bottom}px`,
            direction,
            justifyContent: "space-between",
          }}
        >
          <div style={{ color: palette.accent, fontSize: 32, fontWeight: 800 }}>{scene.kicker}</div>
          <div style={{ position: "relative", height: 280, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <div
              style={{
                position: "absolute",
                color: palette.ink,
                fontSize: 210,
                fontWeight: 900,
                direction: "ltr",
                transform: `translateY(${interpolate(flip, [0, 1], [0, -220])}px)`,
                opacity: interpolate(flip, [0, 0.5], [1, 0], { extrapolateRight: "clamp" }),
              }}
            >
              {scene.fromValue || ""}
            </div>
            <div
              style={{
                position: "absolute",
                color: palette.accent,
                fontSize: 210,
                fontWeight: 900,
                direction: "ltr",
                transform: `translateY(${interpolate(flip, [0, 1], [220, 0])}px)`,
                opacity: interpolate(flip, [0.1, 0.7], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
              }}
            >
              {scene.toValue || ""}
            </div>
          </div>
          <div style={{ borderTop: `2.5px solid ${palette.ink}`, paddingTop: 26 }}>
            <div style={{ color: palette.ink, fontSize: 78, fontWeight: 900 }}>{scene.title}</div>
            {scene.subtitle ? (
              <div style={{ color: palette.muted, fontSize: 34, fontWeight: 600, marginTop: 8 }}>
                {scene.subtitle}
              </div>
            ) : null}
          </div>
          <FilmGrain />
        </AbsoluteFill>
      </ClipTransition>
    );
  }

  if (scene.layout === "swiss-split") {
    const items = scene.items || [];
    const active = items.length
      ? Math.min(
          items.length - 1,
          Math.floor(interpolate(frame, [10, scene.durationFrames - 18], [0, items.length], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }))
        )
      : 0;

    return (
      <ClipTransition mode={scene.transition} flashColor={palette.bg}>
        <AbsoluteFill style={{ backgroundColor: palette.bg, flexDirection: "row" }}>
          <div style={{ width: "38%", height: "100%", position: "relative", overflow: "hidden", backgroundColor: palette.ink }}>
            <CameraRig mode={scene.camera} durationFrames={scene.durationFrames}>
              {scene.media ? (
                <Img
                  src={staticFile(scene.media)}
                  style={{ width: "100%", height: "100%", objectFit: "cover", filter: "grayscale(0.3) contrast(1.15)" }}
                />
              ) : null}
            </CameraRig>
          </div>
          <div
            style={{
              width: "62%",
              padding: `${SAFE_REELS.top}px 52px ${SAFE_REELS.bottom}px`,
              direction,
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
            }}
          >
            <div>
              <div style={{ color: palette.accent, fontSize: 30, fontWeight: 800 }}>{scene.kicker}</div>
              <MaskReveal delay={4} duration={16} yFrom={80}>
                <div style={{ color: palette.ink, fontSize: 98, fontWeight: 900, marginTop: 12 }}>{scene.title}</div>
              </MaskReveal>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 30 }}>
              {items.map((item, idx) => (
                <div
                  key={item}
                  style={{
                    borderBottom: `2px solid ${idx === active ? palette.accent : "rgba(10,12,16,0.14)"}`,
                    paddingBottom: 18,
                    opacity: idx === active ? 1 : 0.35,
                    color: idx === active ? palette.ink : palette.muted,
                    fontSize: idx === active ? 44 : 36,
                    fontWeight: idx === active ? 900 : 600,
                  }}
                >
                  {item}
                </div>
              ))}
            </div>
          </div>
          <FilmGrain />
        </AbsoluteFill>
      </ClipTransition>
    );
  }

  if (scene.layout === "layered-stack") {
    const items = scene.items || [];
    const bgList = [palette.bg, palette.accent, palette.surface, palette.ink];
    const fgList = [palette.ink, palette.bg, palette.ink, palette.bg];
    return (
      <ClipTransition mode={scene.transition} flashColor={palette.accent}>
        <AbsoluteFill
          style={{
            backgroundColor: palette.ink,
            padding: `${SAFE_REELS.top}px ${SAFE_REELS.side}px ${SAFE_REELS.bottom}px`,
            direction,
          }}
        >
          <div style={{ color: palette.secondary, fontSize: 30, fontWeight: 800 }}>{scene.kicker}</div>
          <MaskReveal delay={4} duration={16} yFrom={64}>
            <div style={{ color: palette.bg, fontSize: 92, fontWeight: 900 }}>{scene.title}</div>
          </MaskReveal>
          <div style={{ flex: 1, position: "relative", display: "flex", alignItems: "center", justifyContent: "center" }}>
            {items.slice(0, 4).map((it, i) => {
              const sp = spring({ frame: Math.max(0, frame - 8 - i * 16), fps, config: { damping: 14, stiffness: 110 } });
              const targetY = -210 + i * 140;
              const rot = (i % 2 === 0 ? -1 : 1) * (5 - i);
              return (
                <div
                  key={it}
                  style={{
                    position: "absolute",
                    width: 820,
                    padding: "40px 46px",
                    backgroundColor: bgList[i % bgList.length],
                    color: fgList[i % fgList.length],
                    borderRadius: 12,
                    boxShadow: "0 24px 60px rgba(0,0,0,0.42)",
                    transform: `translateY(${interpolate(sp, [0, 1], [560, targetY])}px) rotate(${rot}deg)`,
                    fontSize: 48,
                    fontWeight: 900,
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    overflow: "hidden",
                  }}
                >
                  <span>{it}</span>
                  <span style={{ opacity: 0.65, direction: "ltr" }}>0{i + 1}</span>
                  <LightSweep triggerAt={18 + i * 16} />
                </div>
              );
            })}
          </div>
        </AbsoluteFill>
      </ClipTransition>
    );
  }

  if (scene.layout === "proof-stat") {
    return (
      <ClipTransition mode={scene.transition} flashColor={palette.bg}>
        <AbsoluteFill
          style={{
            backgroundColor: palette.bg,
            padding: `${SAFE_REELS.top}px ${SAFE_REELS.side}px ${SAFE_REELS.bottom}px`,
            direction,
            justifyContent: "space-between",
            alignItems: "center",
            textAlign: "center",
          }}
        >
          <div style={{ color: palette.accent, fontSize: 32, fontWeight: 800 }}>{scene.kicker}</div>
          <div>
            <KineticCounter
              target={scene.statTarget ?? 25}
              prefix={scene.statPrefix ?? "+"}
              style={{ color: palette.ink, fontSize: 250, fontWeight: 900, lineHeight: 0.9 }}
            />
            <div style={{ color: palette.accent, fontSize: 54, fontWeight: 900, marginTop: 18 }}>
              {scene.title}
            </div>
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 16, justifyContent: "center" }}>
            {(scene.items || []).map((s, i) => (
              <BlurRise key={s} delay={16 + i * 6}>
                <div
                  style={{
                    border: `2px solid ${palette.ink}`,
                    padding: "12px 28px",
                    borderRadius: 999,
                    fontSize: 32,
                    fontWeight: 700,
                    color: palette.ink,
                  }}
                >
                  {s}
                </div>
              </BlurRise>
            ))}
          </div>
          <FilmGrain />
        </AbsoluteFill>
      </ClipTransition>
    );
  }

  // cta-qr
  return (
    <ClipTransition mode={scene.transition} flashColor={palette.bg}>
      <AbsoluteFill
        style={{
          backgroundColor: palette.bg,
          padding: `${SAFE_REELS.top}px ${SAFE_REELS.side}px ${SAFE_REELS.bottom}px`,
          direction,
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <div style={{ textAlign: "center" }}>
          <div style={{ color: palette.accent, fontSize: 32, fontWeight: 800 }}>{scene.kicker}</div>
          <div style={{ color: palette.ink, fontSize: 104, fontWeight: 900, marginTop: 8 }}>{scene.title}</div>
          {scene.subtitle ? (
            <div style={{ color: palette.muted, fontSize: 34, fontWeight: 600, marginTop: 8 }}>{scene.subtitle}</div>
          ) : null}
        </div>
        <div style={{ display: "flex", gap: 36, justifyContent: "center" }}>
          {contacts?.whatsappQr ? (
            <div style={{ textAlign: "center" }}>
              <div style={{ backgroundColor: "#FFFFFF", padding: 14, borderRadius: 16, border: `2px solid ${palette.ink}` }}>
                <Img src={staticFile(contacts.whatsappQr)} style={{ width: 240, height: 240 }} />
              </div>
              <div style={{ color: palette.ink, fontSize: 28, fontWeight: 800, marginTop: 10 }}>واتساب مباشر</div>
            </div>
          ) : null}
          {contacts?.mapsQr ? (
            <div style={{ textAlign: "center" }}>
              <div style={{ backgroundColor: "#FFFFFF", padding: 14, borderRadius: 16, border: `2px solid ${palette.ink}` }}>
                <Img src={staticFile(contacts.mapsQr)} style={{ width: 240, height: 240 }} />
              </div>
              <div style={{ color: palette.ink, fontSize: 28, fontWeight: 800, marginTop: 10 }}>الموقع</div>
            </div>
          ) : null}
        </div>
        <div style={{ width: "100%", display: "flex", flexDirection: "column", gap: 14 }}>
          {contacts?.whatsapp ? (
            <div style={{ backgroundColor: palette.ink, color: palette.bg, padding: "20px 34px", borderRadius: 14, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ color: "#25D366", fontSize: 30, fontWeight: 800 }}>واتساب واتصال</span>
              <span style={{ fontSize: 44, fontWeight: 900, direction: "ltr" }}>{contacts.whatsapp}</span>
            </div>
          ) : null}
          {contacts?.call ? (
            <div style={{ border: `2px solid ${palette.ink}`, color: palette.ink, padding: "18px 34px", borderRadius: 14, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ color: palette.muted, fontSize: 30, fontWeight: 700 }}>اتصال فقط</span>
              <span style={{ fontSize: 44, fontWeight: 900, direction: "ltr" }}>{contacts.call}</span>
            </div>
          ) : null}
        </div>
        <FilmGrain />
      </AbsoluteFill>
    </ClipTransition>
  );
};

export const DynamicProject: React.FC<{ project: VideoProject }> = ({ project }) => {
  const frame = useCurrentFrame();
  const total = project.scenes.reduce((acc, s) => acc + s.durationFrames, 0);
  const progress = interpolate(frame, [0, total], [0, 100], { extrapolateRight: "clamp" });

  let cursor = 0;
  return (
    <AbsoluteFill
      style={{
        backgroundColor: project.palette.bg,
        fontFamily: "'Cairo', 'Noto Naskh Arabic UI', sans-serif",
      }}
    >
      <FontImport />
      {project.scenes.map((scene) => {
        const from = cursor;
        cursor += scene.durationFrames;
        return (
          <Sequence key={scene.id} from={from} durationInFrames={scene.durationFrames}>
            <SceneRenderer
              scene={scene}
              palette={project.palette}
              direction={project.direction}
              contacts={project.contacts}
            />
          </Sequence>
        );
      })}
      <div
        style={{
          position: "absolute",
          top: 96,
          left: SAFE_REELS.side,
          right: SAFE_REELS.side,
          height: 4,
          backgroundColor: "rgba(184,147,74,0.3)",
          overflow: "hidden",
        }}
      >
        <div style={{ height: "100%", width: `${progress}%`, backgroundColor: project.palette.accent }} />
      </div>
    </AbsoluteFill>
  );
};
