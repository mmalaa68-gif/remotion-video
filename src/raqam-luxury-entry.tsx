import React from 'react';
import { Composition, registerRoot } from 'remotion';
import { RaqamLuxuryAd } from './RaqamLuxuryAd';

const RaqamLuxuryRoot: React.FC = () => {
  return (
    <Composition
      id="RaqamLuxuryAd"
      component={RaqamLuxuryAd}
      durationInFrames={450}
      fps={30}
      width={1080}
      height={1920}
    />
  );
};

registerRoot(RaqamLuxuryRoot);
