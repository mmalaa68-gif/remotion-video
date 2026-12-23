import React from 'react';
import { Composition, registerRoot } from 'remotion';
import {
  OttomanChallenge,
  OTTOMAN_CHALLENGE_DURATION,
} from './OttomanChallenge';

const ChallengeRoot: React.FC = () => (
  <Composition
    id="OttomanChallenge"
    component={OttomanChallenge}
    durationInFrames={OTTOMAN_CHALLENGE_DURATION}
    fps={30}
    width={1080}
    height={1920}
  />
);

registerRoot(ChallengeRoot);
