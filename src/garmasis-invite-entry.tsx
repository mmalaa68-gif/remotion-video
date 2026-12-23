import React from 'react';
import { Composition, registerRoot } from 'remotion';
import {
  SudaneseGarmasisInvite,
  GARMASIS_INVITE_DURATION,
} from './SudaneseGarmasisInvite';

const GarmasisRoot: React.FC = () => (
  <Composition
    id="SudaneseGarmasisInvite"
    component={SudaneseGarmasisInvite}
    durationInFrames={GARMASIS_INVITE_DURATION}
    fps={30}
    width={1080}
    height={1920}
  />
);

registerRoot(GarmasisRoot);
