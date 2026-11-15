import React from 'react';
import {Composition} from 'remotion';
import {Fight} from './2026-10-23-dev-tanwar-short/Fight';
import {ShotsA, ShotsB} from './2026-10-23-dev-tanwar-short/Shots';
import {UrmilaLayers, UrmilaPoses} from './2026-11-04-urmila/Samples';
import {UrmilaPuppetTest} from './2026-11-04-urmila/PuppetTest';
import {StylePaintedBend, StyleFlat, StyleAniDoc, StyleShadow} from './2026-11-04-urmila/StyleTest';
import {UrmilaMix} from './2026-11-04-urmila/Mix';
import {UrmilaFull, END2 as URMILA_END} from './2026-11-04-urmila/Full';
import {WASH_HOOK, WASH_RECAP, Washer} from './2026-11-03-bjp-washing-machine/Washer';
import {HookSiren} from './2026-11-03-bjp-washing-machine/HookSiren';
import {HookFile} from './2026-11-03-bjp-washing-machine/HookFile';
import {Hook3D} from './2026-11-03-bjp-washing-machine/Hook3D';
import {FlatRide} from './2026-11-14-rishikesh-ride/FlatRide';
import {PaintedRide} from './2026-11-14-rishikesh-ride/PaintedRide';
import {TOUR_RIDE_FRAMES, TOUR_WALK_FRAMES, TourRide, TourWalk} from './2026-11-14-rishikesh-ride/Tour';
import {War3D, war3dMetadata} from '../war3d/War3D';
import {RIDE_MAP} from './2026-11-14-rishikesh-ride/map';
import {RIDE_FRAMES} from './2026-11-14-rishikesh-ride/ride';

// One <Composition id="Job-<shot>"> per shot handed over from video-studio (see jobs/<video>/<shot>.md).
// Put each shot's code in src/jobs/<video>/<Shot>.tsx; size and frame count come from the brief.
export const JobCompositions: React.FC = () => (
  <>
    <Composition id="Job-fight" component={Fight} durationInFrames={660} fps={30} width={1080} height={1920} />
    <Composition id="Shots-A" component={ShotsA} durationInFrames={660} fps={30} width={1080} height={1920} />
    <Composition id="Shots-B" component={ShotsB} durationInFrames={660} fps={30} width={1080} height={1920} />
    <Composition id="Job-washhook" component={Washer} defaultProps={WASH_HOOK} durationInFrames={201} fps={30} width={1920} height={1080} />
    <Composition id="Job-washhook-v" component={Washer} defaultProps={{...WASH_HOOK, vertical: true}} durationInFrames={201} fps={30} width={1080} height={1920} />
    <Composition id="Wash-hookA-siren" component={HookSiren} durationInFrames={318} fps={30} width={1920} height={1080} />
    <Composition id="Wash-hookB-file" component={HookFile} durationInFrames={318} fps={30} width={1920} height={1080} />
    <Composition id="Wash-hookC-3d" component={Hook3D} durationInFrames={318} fps={30} width={1920} height={1080} />
    <Composition id="Job-washrecap" component={Washer} defaultProps={WASH_RECAP} durationInFrames={309} fps={30} width={1920} height={1080} />
    <Composition id="Urmila-layers" component={UrmilaLayers} durationInFrames={285} fps={30} width={1080} height={1920} />
    <Composition id="Urmila-style-flat" component={StyleFlat} durationInFrames={210} fps={30} width={1080} height={1920} />
    <Composition id="Urmila-style-anidoc" component={StyleAniDoc} durationInFrames={210} fps={30} width={1080} height={1920} />
    <Composition id="Urmila-style-shadow" component={StyleShadow} durationInFrames={210} fps={30} width={1080} height={1920} />
    <Composition id="Urmila-full" component={UrmilaFull} durationInFrames={Math.round(URMILA_END * 30)} fps={30} width={1080} height={1920} />
    <Composition id="Urmila-mix" component={UrmilaMix} durationInFrames={612} fps={30} width={1080} height={1920} />
    <Composition id="Urmila-style-bend" component={StylePaintedBend} durationInFrames={210} fps={30} width={1080} height={1920} />
    <Composition id="Urmila-puppet" component={UrmilaPuppetTest} durationInFrames={612} fps={30} width={1080} height={1920} />
    <Composition id="Urmila-poses" component={UrmilaPoses} durationInFrames={285} fps={30} width={1080} height={1920} />
    <Composition id="Tour-ride" component={TourRide} durationInFrames={TOUR_RIDE_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="Tour-walk" component={TourWalk} durationInFrames={TOUR_WALK_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="Ride-painted" component={PaintedRide} durationInFrames={RIDE_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="Ride-flat" component={FlatRide} durationInFrames={RIDE_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="Ride-map" component={War3D} defaultProps={{spec: RIDE_MAP as any}} calculateMetadata={war3dMetadata} durationInFrames={150} fps={30} width={1080} height={1920} />
  </>
);
