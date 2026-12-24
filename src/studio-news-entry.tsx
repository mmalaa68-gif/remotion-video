import React from 'react';
import { Composition, registerRoot } from 'remotion';
import { z } from 'zod';
import { StudioNewsBroadcast } from './StudioNewsBroadcast';

const studioNewsSchema = z.object({
  postSrc: z.string().optional(),
  mapSrc: z.string().optional(),
  audioSrc: z.string().optional(),
  enableAudio: z.boolean().optional(),
});

const Root: React.FC = () => {
  return (
    <Composition
      id="StudioNewsBroadcast"
      component={StudioNewsBroadcast as React.ComponentType<z.infer<typeof studioNewsSchema>>}
      schema={studioNewsSchema}
      durationInFrames={900}
      fps={30}
      width={1920}
      height={1080}
      defaultProps={{
        postSrc: 'news/post.jpg',
        mapSrc: 'news/map.jpg',
        audioSrc: 'news/studio-bed.mp3',
        enableAudio: true,
      }}
    />
  );
};

registerRoot(Root);
