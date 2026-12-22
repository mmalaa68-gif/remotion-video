import { Composition } from "remotion";
import { MainVideo } from "./MainVideo";
import {
  SevresVsLausanne,
  SEVRES_VS_LAUSANNE_DURATION,
} from "./SevresVsLausanne";

export const RemotionRoot = () => (
  <>
    <Composition
      id="MainVideo"
      component={MainVideo}
      durationInFrames={2250}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="SevresVsLausanne"
      component={SevresVsLausanne}
      durationInFrames={SEVRES_VS_LAUSANNE_DURATION}
      fps={30}
      width={1080}
      height={1920}
    />
  </>
);
