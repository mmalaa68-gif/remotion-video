import React from 'react';
import { Composition, registerRoot } from 'remotion';
import { OttomanMasterPack, OTTOMAN_MASTER_DURATION } from './OttomanMasterPack';
import { THEME } from './theme';

const OttomanMasterRoot: React.FC = () => (
  <Composition
    id="OttomanMasterPack"
    component={OttomanMasterPack}
    durationInFrames={OTTOMAN_MASTER_DURATION}
    fps={THEME.fps}
    width={THEME.width}
    height={THEME.height}
  />
);

registerRoot(OttomanMasterRoot);
