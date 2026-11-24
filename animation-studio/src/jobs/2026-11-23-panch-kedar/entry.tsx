import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {PoseTest, POSETEST_SECONDS} from './PoseTest';
import {FullReel, REEL_SECONDS} from './FullReel';

// Separate entry so the Panch Kedar pose-step work renders on its own:
//   npx remotion render src/jobs/2026-11-23-panch-kedar/entry.tsx PanchKedar-PoseTest out/jobs/panchkedar_posetest.mp4
//   npx remotion render src/jobs/2026-11-23-panch-kedar/entry.tsx PanchKedar-Full out/jobs/panchkedar_final.mp4
const Root = () => (
  <>
    <Composition id="PanchKedar-PoseTest" component={PoseTest} durationInFrames={Math.round(POSETEST_SECONDS * 30)}
      fps={30} width={1080} height={1920} />
    <Composition id="PanchKedar-Full" component={FullReel} durationInFrames={Math.round(REEL_SECONDS * 30)}
      fps={30} width={1080} height={1920} />
  </>
);
registerRoot(Root);
