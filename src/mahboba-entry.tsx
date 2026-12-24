import React from 'react';
import { Composition, registerRoot } from 'remotion';
import { MahbobaIntro } from './MahbobaIntro';

const MahbobaRoot: React.FC = () => (
  <Composition
    id="MahbobaIntro"
    component={MahbobaIntro}
    durationInFrames={540}
    fps={30}
    width={1080}
    height={1920}
  />
);

registerRoot(MahbobaRoot);
