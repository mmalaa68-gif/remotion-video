import React from 'react';
import { Composition, registerRoot } from 'remotion';
import { OttomanTimelineV2, OTTOMAN_V2_DURATION } from './OttomanTimelineV2';

const OttomanV2Root: React.FC = () => (
  <Composition
    id="OttomanTimelineV2"
    component={OttomanTimelineV2}
    durationInFrames={OTTOMAN_V2_DURATION}
    fps={30}
    width={1080}
    height={1920}
  />
);

registerRoot(OttomanV2Root);
