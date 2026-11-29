import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {ShaktiReel, REEL_SECONDS} from './ShaktiReel';

// npx remotion render src/jobs/2026-11-25-shakti-peeth/entry.tsx ShaktiPeeth-Full out/jobs/shaktipeeth_final.mp4
const Root = () => (
  <Composition id="ShaktiPeeth-Full" component={ShaktiReel} durationInFrames={Math.round(REEL_SECONDS * 30)}
    fps={30} width={1080} height={1920} />
);
registerRoot(Root);
