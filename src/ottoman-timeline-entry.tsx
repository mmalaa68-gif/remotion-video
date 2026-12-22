import React from 'react';
import { Composition, registerRoot } from 'remotion';
import {
  OttomanTimeline,
  OTTOMAN_TIMELINE_DURATION,
} from './OttomanTimeline';

const TimelineRoot: React.FC = () => (
  <Composition
    id="OttomanTimeline"
    component={OttomanTimeline}
    durationInFrames={OTTOMAN_TIMELINE_DURATION}
    fps={30}
    width={1080}
    height={1920}
  />
);

registerRoot(TimelineRoot);
