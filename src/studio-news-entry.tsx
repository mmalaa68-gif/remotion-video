import React from 'react';
import { Composition, registerRoot } from 'remotion';
import { StudioNewsBroadcast, StudioNewsProps } from './StudioNewsBroadcast';

const Root: React.FC = () => {
  return (
    <Composition<React.FC<StudioNewsProps>, StudioNewsProps>
      id="StudioNewsBroadcast"
      component={StudioNewsBroadcast}
      durationInFrames={900}
      fps={30}
      width={1920}
      height={1080}
      defaultProps={{
        postSrc: 'news/post.jpg',
        mapSrc: 'news/map.jpg',
        audioSrc: 'news/voiceover.mp3',
        enableAudio: true,
      }}
    />
  );
};

registerRoot(Root);
