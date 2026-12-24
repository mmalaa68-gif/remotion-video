import React from 'react';
import { Composition, registerRoot } from 'remotion';
import { RaqamLuxuryAd, RAQAM_LUXURY_DURATION } from './RaqamLuxuryAd';

const RaqamLuxuryRoot: React.FC = () => (
  <Composition
    id="RaqamLuxuryAd"
    component={RaqamLuxuryAd}
    durationInFrames={RAQAM_LUXURY_DURATION}
    fps={30}
    width={1080}
    height={1920}
  />
);

registerRoot(RaqamLuxuryRoot);
