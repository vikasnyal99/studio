import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {PashuReel, REEL_SECONDS} from './PashuReel';

// npx remotion render src/jobs/2026-11-25-pashupatinath/entry.tsx Pashupatinath-Full out/jobs/pashupatinath_raw.mp4
const Root = () => (
  <Composition id="Pashupatinath-Full" component={PashuReel} durationInFrames={Math.round(REEL_SECONDS * 30)}
    fps={30} width={1080} height={1920} />
);
registerRoot(Root);
