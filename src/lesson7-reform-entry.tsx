import React from 'react';
import { Composition, registerRoot } from 'remotion';
import { Lesson7Reform, LESSON7_REFORM_DURATION } from './Lesson7Reform';

const Lesson7Root: React.FC = () => (
  <Composition
    id="Lesson7Reform"
    component={Lesson7Reform}
    durationInFrames={LESSON7_REFORM_DURATION}
    fps={30}
    width={1080}
    height={1920}
  />
);

registerRoot(Lesson7Root);
