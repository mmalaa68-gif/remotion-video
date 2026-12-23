import React from 'react';
import { Composition, registerRoot } from 'remotion';
import { StickHistoryOttoman, STICK_HISTORY_DURATION } from './StickHistoryOttoman';

const StickRoot: React.FC = () => (
  <Composition
    id="StickHistoryOttoman"
    component={StickHistoryOttoman}
    durationInFrames={STICK_HISTORY_DURATION}
    fps={30}
    width={1080}
    height={1920}
  />
);

registerRoot(StickRoot);
