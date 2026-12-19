import { Composition } from "remotion";
import { MainVideo } from "./MainVideo";

export const RemotionRoot = () => (
  <Composition
    id="MainVideo"
    component={MainVideo}
    durationInFrames={2250}
    fps={30}
    width={1920}
    height={1080}
  />
);
