import React from 'react';
import { Composition, registerRoot } from 'remotion';
import { WeddingInvite, WEDDING_INVITE_DURATION } from './WeddingInvite';

const WeddingRoot: React.FC = () => (
  <Composition
    id="WeddingInvite"
    component={WeddingInvite}
    durationInFrames={WEDDING_INVITE_DURATION}
    fps={30}
    width={1080}
    height={1920}
  />
);

registerRoot(WeddingRoot);
