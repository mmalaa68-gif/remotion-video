import React from 'react';
import { Composition, registerRoot } from 'remotion';
import {
  OttomanTimelinePro,
  OTTOMAN_PRO_DURATION,
} from './OttomanTimelinePro';

const ProRoot: React.FC = () => (
  <Composition
    id="OttomanTimelinePro"
    component={OttomanTimelinePro}
    durationInFrames={OTTOMAN_PRO_DURATION}
    fps={30}
    width={1080}
    height={1920}
  />
);

registerRoot(ProRoot);
