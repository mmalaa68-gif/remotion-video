import React from "react";
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, interpolate} from "remotion";
import {loadFont} from "@remotion/google-fonts/Cairo";
import slides from "./slides.json";
import timing from "./timing.json";

const {fontFamily} = loadFont();
const START = 30, GAP = 20, THINK = 120;
const sum = (a: number[]) => a.reduce((x, y) => x + y, 0);
export const lengths = (timing as number[][]).map((r) => START + sum(r) + r.length * GAP + THINK);
export const total = sum(lengths);
const clamp = {extrapolateLeft: "clamp", extrapolateRight: "clamp"} as const;

const PATHS: Record<string, string> = {
  box: "M60 110H300V250H60Z M60 110L130 50H370L300 110 M370 50V190L300 250",
  cube: "M100 110H260V270H100Z M100 110L170 50H330L260 110 M330 50V210L260 270",
  cylinder: "M110 70a90 30 0 1 0 180 0a90 30 0 1 0 -180 0 M110 70V240a90 30 0 0 0 180 0V70",
  cone: "M200 30L100 240a100 32 0 0 0 200 0L200 30 M100 240a100 32 0 0 1 200 0 M200 30V240H300",
  pyramid: "M200 30L70 230L250 275L200 30L350 215L250 275 M70 230L170 185L350 215 M170 185L200 30",
  sphere: "M80 160a120 120 0 1 0 240 0a120 120 0 1 0 -240 0 M80 160a120 38 0 0 0 240 0a120 38 0 0 0 -240 0 M200 160H320",
};

const Line: React.FC<{text: string; eq: boolean; from: number; dur: number}> = ({text, eq, from, dur}) => {
  const f = useCurrentFrame();
  const p = interpolate(f, [from, from + dur], [0, 100], clamp);
  return (
    <div style={{position: "relative", width: "fit-content", margin: "0 auto 46px",
      fontSize: Math.min(64, 1700 / text.length), whiteSpace: "nowrap"}}>
      <div style={{clipPath: `inset(-20% 0 -20% ${100 - p}%)`, direction: eq ? "ltr" : "rtl",
        unicodeBidi: "isolate"}}>{text}</div>
      {p > 0 && p < 100 ? (
        <svg width="90" height="90" viewBox="0 0 90 90" style={{position: "absolute",
          left: `${eq ? p : 100 - p}%`, top: "55%", marginLeft: -8}}>
          <path d="M8 8L40 34" stroke="#fff" strokeWidth="12" strokeLinecap="round" />
          <ellipse cx="55" cy="52" rx="26" ry="20" fill="#d9a066" transform="rotate(35 55 52)" />
        </svg>
      ) : null}
    </div>
  );
};

const Slide: React.FC<{i: number}> = ({i}) => {
  const f = useCurrentFrame();
  const s = slides[i];
  let at = START;
  return (
    <AbsoluteFill style={{padding: "110px 50px", textAlign: "center", color: "#f4f1e6", direction: "rtl", fontFamily}}>
      <div style={{fontSize: 62, color: "#f2d675", fontWeight: 700}}>{s.title}</div>
      <svg viewBox="0 0 400 310" style={{width: 700, height: 540, margin: "50px auto"}}>
        <path d={PATHS[s.fig]} fill="none" stroke="#f4f1e6" strokeWidth="4" strokeLinejoin="round"
          pathLength={1} strokeDasharray="1" strokeDashoffset={interpolate(f, [0, 60], [1, 0], clamp)} />
      </svg>
      {s.lines.map((l, j) => {
        const from = at, dur = (timing as number[][])[i][j];
        at += dur + GAP;
        return (
          <React.Fragment key={j}>
            <Line text={String(l[0])} eq={Boolean(l[2])} from={from} dur={dur} />
            <Sequence from={from} layout="none">
              <Audio src={staticFile(`math-unit7-v2/${i}-${j}.mp3`)} />
            </Sequence>
          </React.Fragment>
        );
      })}
    </AbsoluteFill>
  );
};

export const Video: React.FC = () => {
  let at = 0;
  return (
    <AbsoluteFill style={{background: "#162b22", borderBottom: "44px solid #7a5230"}}>
      {lengths.map((len, i) => {
        const from = at;
        at += len;
        return (<Sequence key={i} from={from} durationInFrames={len}><Slide i={i} /></Sequence>);
      })}
    </AbsoluteFill>
  );
};
