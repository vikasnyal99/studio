import React from 'react';
import {Kannauj} from './mihir-shorts/Kannauj';
import {Cavalry} from './mihir-shorts/Cavalry';
import {Nagabhata} from './mihir-shorts/Nagabhata';
import {Composition} from 'remotion';
import {BEATS, MotionComic} from './compositions/MotionComic';
import {PuppetPunch} from './compositions/PuppetPunch';
import {JobCompositions} from './jobs';
import {DOC_DEMO, Doc, docMetadata} from './doc/Doc';
import {DEMO, Proof, proofMetadata} from './proof/Proof';
import {WAR_DEMO, War, warMetadata} from './war/War';
import {HIST_DEMO, HistMap, histMetadata} from './histmap/HistMap';
import {HOOK_DEMO, Hook, hookMetadata} from './hook/Hook';
import {SHORT_DEMO, ShortCut, shortMetadata} from './shorts/ShortCut';
import {VTHUMB_DEMO, VThumb} from './vshorts/VThumb';
import {VSHORT_DEMO, VShort, vshortMetadata} from './vshorts/VShort';
import {War3D, war3dMetadata} from './war3d/War3D';
import {TOUR_DEMO, TourScene, tourMetadata} from './tour/Tour';
import W3_DEMO from '../jobs/_samples/war3d_haldighati.json';
import {DLF_TEST_FRAMES, DlfHookTest} from './flat/DlfHookTest';
import {TEASER_FRAMES, TeaserAnimated, TeaserComic, TeaserPhotos} from './teaser/Teaser';

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="MotionComic"
        component={MotionComic}
        durationInFrames={BEATS.end}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="PuppetPunch"
        component={PuppetPunch}
        durationInFrames={180}
        fps={30}
        width={1920}
        height={1080}
      />
      {[
        {id: 'Teaser-Animated', component: TeaserAnimated},
        {id: 'Teaser-Photos', component: TeaserPhotos},
        {id: 'Teaser-Comic', component: TeaserComic},
      ].map(({id, component}) => (
        <Composition
          key={id}
          id={id}
          component={component}
          durationInFrames={TEASER_FRAMES}
          fps={30}
          width={1080}
          height={1920}
        />
      ))}
      <Composition id="MihirKannauj" component={Kannauj} durationInFrames={1233} fps={30} width={1080} height={1920} />
      <Composition id="MihirCavalry" component={Cavalry} durationInFrames={918} fps={30} width={1080} height={1920} />
      <Composition id="MihirNagabhata" component={Nagabhata} durationInFrames={1767} fps={30} width={1080} height={1920} />
      <Composition id="Proof" component={Proof} defaultProps={{spec: DEMO}} calculateMetadata={proofMetadata} durationInFrames={90} fps={30} width={1920} height={1080} />
      <Composition id="ShortCut" component={ShortCut} defaultProps={{spec: SHORT_DEMO}} calculateMetadata={shortMetadata} durationInFrames={60} fps={30} width={1080} height={1920} />
      <Composition id="Hook" component={Hook} defaultProps={{spec: HOOK_DEMO}} calculateMetadata={hookMetadata} durationInFrames={90} fps={30} width={1920} height={1080} />
      <Composition id="HistMap" component={HistMap} defaultProps={{spec: HIST_DEMO}} calculateMetadata={histMetadata} durationInFrames={90} fps={30} width={1920} height={1080} />
      <Composition id="War" component={War} defaultProps={{spec: WAR_DEMO}} calculateMetadata={warMetadata} durationInFrames={90} fps={30} width={1920} height={1080} />
      <Composition id="Doc" component={Doc} defaultProps={{spec: DOC_DEMO}} calculateMetadata={docMetadata} durationInFrames={90} fps={30} width={1920} height={1080} />
      <Composition id="VShort" component={VShort} defaultProps={{spec: VSHORT_DEMO}} calculateMetadata={vshortMetadata} durationInFrames={60} fps={30} width={1080} height={1920} />
      <Composition id="VThumb" component={VThumb} defaultProps={{spec: VTHUMB_DEMO}} durationInFrames={1} fps={30} width={1080} height={1920} />
      <Composition id="TourScene" component={TourScene} defaultProps={TOUR_DEMO} calculateMetadata={tourMetadata} durationInFrames={150} fps={30} width={1080} height={1920} />
      <Composition id="War3D" component={War3D} defaultProps={{spec: W3_DEMO as any}} calculateMetadata={war3dMetadata} durationInFrames={90} fps={30} width={1920} height={1080} />
      <Composition id="FlatTest-DLF" component={DlfHookTest} durationInFrames={DLF_TEST_FRAMES} fps={30} width={1920} height={1080} />
      <JobCompositions />
    </>
  );
};
