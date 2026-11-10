import React from 'react';
import {Composition} from 'remotion';
import {Fight} from './2026-10-23-dev-tanwar-short/Fight';
import {ShotsA, ShotsB} from './2026-10-23-dev-tanwar-short/Shots';
import {UrmilaLayers, UrmilaPoses} from './2026-11-04-urmila/Samples';
import {UrmilaPuppetTest} from './2026-11-04-urmila/PuppetTest';
import {StylePaintedBend, StyleFlat, StyleAniDoc, StyleShadow} from './2026-11-04-urmila/StyleTest';
import {UrmilaMix} from './2026-11-04-urmila/Mix';
import {UrmilaFull} from './2026-11-04-urmila/Full';
import {WASH_HOOK, WASH_RECAP, Washer} from './2026-11-03-bjp-washing-machine/Washer';

// One <Composition id="Job-<shot>"> per shot handed over from video-studio (see jobs/<video>/<shot>.md).
// Put each shot's code in src/jobs/<video>/<Shot>.tsx; size and frame count come from the brief.
export const JobCompositions: React.FC = () => (
  <>
    <Composition id="Job-fight" component={Fight} durationInFrames={660} fps={30} width={1080} height={1920} />
    <Composition id="Shots-A" component={ShotsA} durationInFrames={660} fps={30} width={1080} height={1920} />
    <Composition id="Shots-B" component={ShotsB} durationInFrames={660} fps={30} width={1080} height={1920} />
    <Composition id="Job-washhook" component={Washer} defaultProps={WASH_HOOK} durationInFrames={201} fps={30} width={1920} height={1080} />
    <Composition id="Job-washrecap" component={Washer} defaultProps={WASH_RECAP} durationInFrames={309} fps={30} width={1920} height={1080} />
    <Composition id="Urmila-layers" component={UrmilaLayers} durationInFrames={285} fps={30} width={1080} height={1920} />
    <Composition id="Urmila-style-flat" component={StyleFlat} durationInFrames={210} fps={30} width={1080} height={1920} />
    <Composition id="Urmila-style-anidoc" component={StyleAniDoc} durationInFrames={210} fps={30} width={1080} height={1920} />
    <Composition id="Urmila-style-shadow" component={StyleShadow} durationInFrames={210} fps={30} width={1080} height={1920} />
    <Composition id="Urmila-full" component={UrmilaFull} durationInFrames={2271} fps={30} width={1080} height={1920} />
    <Composition id="Urmila-mix" component={UrmilaMix} durationInFrames={612} fps={30} width={1080} height={1920} />
    <Composition id="Urmila-style-bend" component={StylePaintedBend} durationInFrames={210} fps={30} width={1080} height={1920} />
    <Composition id="Urmila-puppet" component={UrmilaPuppetTest} durationInFrames={612} fps={30} width={1080} height={1920} />
    <Composition id="Urmila-poses" component={UrmilaPoses} durationInFrames={285} fps={30} width={1080} height={1920} />
  </>
);
