import React from 'react';
import { Composition, registerRoot } from 'remotion';
import { ShambatFamilyTree, SHAMBAT_TREE_DURATION } from './ShambatFamilyTree';

const ShambatRoot: React.FC = () => (
  <Composition
    id="ShambatFamilyTree"
    component={ShambatFamilyTree}
    durationInFrames={SHAMBAT_TREE_DURATION}
    fps={30}
    width={1080}
    height={1920}
  />
);

registerRoot(ShambatRoot);
