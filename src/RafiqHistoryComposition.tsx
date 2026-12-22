import React from "react";
import { Composition } from "remotion";
import { RafiqHistoryFilm } from "./RafiqHistoryFilm";

export const RemotionRoot: React.FC = () => (
  <>
    <Composition
      id="RafiqHistoryFilm"
      component={RafiqHistoryFilm}
      durationInFrames={620}
      fps={30}
      width={1920}
      height={1080}
    />
  </>
);
