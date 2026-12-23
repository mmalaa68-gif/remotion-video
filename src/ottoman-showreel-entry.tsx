import React from 'react';
import { Composition, registerRoot } from 'remotion';
import { OttomanShowreel, OTTOMAN_SHOWREEL_DURATION } from './OttomanShowreel';

const ShowreelRoot: React.FC = () => (
  <Composition
    id="OttomanShowreel"
    component={OttomanShowreel}
    durationInFrames={OTTOMAN_SHOWREEL_DURATION}
    fps={30}
    width={1080}
    height={1920}
  />
);

registerRoot(ShowreelRoot);
