import React from 'react';
import { Composition, registerRoot } from 'remotion';
import { OttomanTrueFalse, OTTOMAN_TF_DURATION } from './OttomanTrueFalse';

const OttomanTfRoot: React.FC = () => (
  <Composition
    id="OttomanTrueFalse"
    component={OttomanTrueFalse}
    durationInFrames={OTTOMAN_TF_DURATION}
    fps={30}
    width={1080}
    height={1920}
  />
);

registerRoot(OttomanTfRoot);
