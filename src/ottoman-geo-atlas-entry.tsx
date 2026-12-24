import React from 'react';
import { Composition, registerRoot } from 'remotion';
import { OttomanGeoAtlas, OTTOMAN_GEO_DURATION } from './OttomanGeoAtlas';

const OttomanGeoAtlasRoot: React.FC = () => (
  <Composition
    id="OttomanGeoAtlas"
    component={OttomanGeoAtlas}
    durationInFrames={OTTOMAN_GEO_DURATION}
    fps={30}
    width={1080}
    height={1920}
  />
);

registerRoot(OttomanGeoAtlasRoot);
