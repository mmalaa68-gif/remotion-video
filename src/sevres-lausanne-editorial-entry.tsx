import React from 'react';
import { Composition, registerRoot } from 'remotion';
import { SevresLausanneEditorial, SEVRES_EDITORIAL_DURATION } from './SevresLausanneEditorial';

const SevresEditorialRoot: React.FC = () => (
  <Composition
    id="SevresLausanneEditorial"
    component={SevresLausanneEditorial}
    durationInFrames={SEVRES_EDITORIAL_DURATION}
    fps={30}
    width={1080}
    height={1920}
  />
);

registerRoot(SevresEditorialRoot);
