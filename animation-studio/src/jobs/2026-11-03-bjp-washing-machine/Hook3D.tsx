import React, {useEffect, useMemo, useRef, useState} from 'react';
import {AbsoluteFill, continueRender, delayRender, Easing, interpolate, Sequence, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import * as THREE from 'three';
import {FontLoader} from 'three/examples/jsm/loaders/FontLoader.js';
import {TextGeometry} from 'three/examples/jsm/geometries/TextGeometry.js';
import fontJson from 'three/examples/fonts/helvetiker_bold.typeface.json';
import {C, clamp, Credit, Fonts, Grain, H, s, Sfx, Voice, W} from './HookCommon';

// Hook sample C — 3D (three.js). Dark void, case files rain down (corruption), giant ED / CBI letters
// crash onto the floor under siren lights, floating TV screens play the raid/questioning clips,
// headlines whirl — then the camera pulls back to reveal everything being sucked into a giant
// "BJP" washing machine. Political metaphor only (the video's own title).

const font = new FontLoader().parse(fontJson as any);
const ease = Easing.inOut(Easing.cubic);
const lerpK = (f: number, ks: [number, number][]) => interpolate(f, ks.map((k) => k[0]), ks.map((k) => k[1]), {...clamp, easing: ease});

const canvasTex = (w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) => {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  draw(c.getContext('2d')!);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
};

const texCache = new Map<string, THREE.Texture>();
const useImgTex = (src: string) => {
  const [, force] = useState(0);
  const last = useRef<THREE.Texture | null>(null);
  const cached = texCache.get(src) ?? null;
  if (cached) last.current = cached;
  useEffect(() => {
    if (texCache.has(src)) return;
    const h = delayRender('tex ' + src);
    new THREE.TextureLoader().load(src, (t) => {
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 8;
      texCache.set(src, t);
      force((x) => x + 1);
      // let React commit and three repaint before the frame is captured
      requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(() => continueRender(h))));
    }, undefined, () => continueRender(h));
  }, [src]);
  return cached ?? last.current;
};

const Text3D: React.FC<{text: string; size: number; color: string; emissive?: string; position: [number, number, number]; rotation?: [number, number, number]; scale?: number}> = ({text, size, color, emissive = '#000', position, rotation = [0, 0, 0], scale = 1}) => {
  const geo = useMemo(() => {
    const g = new TextGeometry(text, {font, size, depth: size * 0.35, curveSegments: 6, bevelEnabled: true, bevelThickness: size * 0.04, bevelSize: size * 0.03, bevelSegments: 3});
    g.center();
    return g;
  }, [text, size]);
  return (
    <mesh geometry={geo} position={position} rotation={rotation} scale={scale} castShadow>
      <meshStandardMaterial color={color} emissive={emissive} emissiveIntensity={0.35} metalness={0.3} roughness={0.35} />
    </mesh>
  );
};

// ---------- props ----------
const fileTex = () => canvasTex(512, 360, (g) => {
  g.fillStyle = '#caa56c'; g.fillRect(0, 0, 512, 360);
  g.fillStyle = '#4a3415'; g.font = '900 64px Inter, sans-serif'; g.fillText('CASE FILE', 40, 90);
  g.save(); g.translate(256, 240); g.rotate(-0.18);
  g.strokeStyle = '#d01818'; g.lineWidth = 10; g.strokeRect(-210, -52, 420, 104);
  g.fillStyle = '#d01818'; g.font = '900 64px Inter, sans-serif'; g.textAlign = 'center'; g.fillText('CORRUPTION', 0, 22);
  g.restore();
});

const CaseFiles: React.FC<{frame: number; tex: THREE.Texture; suck: number}> = ({frame, tex, suck}) => {
  const items = useMemo(() => Array.from({length: 18}, (_, i) => {
    const r = (n: number) => (Math.sin(i * 91.7 + n * 13.1) * 0.5 + 0.5);
    return {x: (r(1) - 0.5) * 7, z: (r(2) - 0.5) * 4 - 0.5, delay: r(3) * 2.6 + 0.1, ry: r(4) * 6.28, spin: (r(5) - 0.5) * 4, rest: r(6) * 0.25};
  }), []);
  const t = frame / 30;
  return (
    <group>
      {items.map((it, i) => {
        const tt = Math.max(0, t - it.delay);
        const y = Math.max(0.03 + it.rest * 0.2, 7 - 4.9 * tt * tt * 0.55);
        const landed = y <= 0.03 + it.rest * 0.2 + 0.001;
        const rx = landed ? -Math.PI / 2 : -Math.PI / 2 + Math.sin(tt * 3 + i) * 0.8;
        // suction toward the drum door at the end
        const door = new THREE.Vector3(0, 3.2, -11.2);
        const p = new THREE.Vector3(it.x, t < it.delay ? 50 : y, it.z).lerp(door, suck);
        return (
          <mesh key={i} position={p} rotation={[rx + suck * 6 * it.spin, it.ry + (landed ? 0 : tt * it.spin) + suck * 8, 0]} scale={1 - suck * 0.7} castShadow receiveShadow>
            <boxGeometry args={[1.5, 1.05, 0.05]} />
            <meshStandardMaterial map={tex} roughness={0.8} />
          </mesh>
        );
      })}
    </group>
  );
};

const Screen: React.FC<{tex: THREE.Texture | null; position: [number, number, number]; rotY: number; label: string; labelColor: string; appear: number; frame: number; suck: number}> = ({tex, position, rotY, label, labelColor, appear, frame, suck}) => {
  const k = interpolate(frame - appear, [0, 10], [0, 1], {...clamp, easing: Easing.out(Easing.back(1.5))});
  const door = new THREE.Vector3(0, 3.2, -11.2);
  const p = new THREE.Vector3(...position).lerp(door, suck);
  return (
    <group position={p} rotation={[0, rotY + suck * 4, suck * 3]} scale={k * (1 - suck * 0.8)}>
      <mesh castShadow>
        <boxGeometry args={[3.4, 2.05, 0.15]} />
        <meshStandardMaterial color="#111" metalness={0.6} roughness={0.3} />
      </mesh>
      <mesh position={[0, 0, 0.08]}>
        <planeGeometry args={[3.2, 1.8]} />
        <meshBasicMaterial key={tex ? tex.uuid : "none"} map={tex ?? undefined} color={tex ? "#fff" : "#000"} toneMapped={false} />
      </mesh>
      <Text3D text={label} size={0.32} color={labelColor} emissive={labelColor} position={[0, 1.4, 0.1]} />
    </group>
  );
};

const Paper: React.FC<{tex: THREE.Texture | null; start: [number, number, number]; appear: number; frame: number; seed: number}> = ({tex, start, appear, frame, seed}) => {
  if (!tex || frame < appear) return null;
  const img = tex.image as HTMLImageElement;
  const aspect = img ? img.width / img.height : 1.6;
  const t = (frame - appear) / 30;
  const k = Math.min(1, t / 1.7);
  const kk = k * k;
  // spiral from start toward the drum door
  const door = new THREE.Vector3(0, 3.2, -11.2);
  const ang = seed + t * 4;
  const rad = (1 - kk) * 2.2;
  const p = new THREE.Vector3(...start).lerp(door, kk).add(new THREE.Vector3(Math.cos(ang) * rad, Math.sin(ang) * rad * 0.5, 0));
  const w = 2.6 * (1 - kk * 0.85);
  return (
    <mesh position={p} rotation={[Math.sin(t * 2 + seed) * 0.4, Math.cos(t * 1.5) * 0.6, t * 2.5 * (seed > 2 ? 1 : -1)]}>
      <planeGeometry args={[w, w / aspect]} />
      <meshStandardMaterial map={tex} side={THREE.DoubleSide} roughness={0.7} />
    </mesh>
  );
};

const Machine: React.FC<{frame: number; labelTex: THREE.Texture; drumTex: THREE.Texture}> = ({frame, labelTex, drumTex}) => {
  const spin = frame * 0.18;
  const shake = interpolate(frame, [s(8.5), s(10.6)], [0, 1], clamp);
  const sx = Math.sin(frame * 2.3) * 0.04 * shake;
  const white = <meshStandardMaterial color="#e9edf2" metalness={0.15} roughness={0.28} />;
  return (
    <group position={[sx, 0, -14]}>
      {/* body */}
      <mesh position={[0, 3.6, 0]} castShadow receiveShadow><boxGeometry args={[6.4, 7.2, 5.2]} />{white}</mesh>
      {/* control strip */}
      <mesh position={[0, 6.55, 2.62]}><boxGeometry args={[6.2, 1.1, 0.06]} /><meshStandardMaterial color="#d7dce4" roughness={0.3} /></mesh>
      <mesh position={[-1.7, 6.55, 2.67]}><planeGeometry args={[2.2, 0.8]} /><meshBasicMaterial map={labelTex} toneMapped={false} /></mesh>
      {[0.9, 2.1].map((x, i) => (
        <mesh key={i} position={[x, 6.55, 2.75]} rotation={[Math.PI / 2, spin * (i ? -0.2 : 0.3), 0]}>
          <cylinderGeometry args={[0.35, 0.38, 0.25, 32]} /><meshStandardMaterial color="#b9c0cc" metalness={0.8} roughness={0.25} />
        </mesh>
      ))}
      {/* door ring (chrome) */}
      <mesh position={[0, 3.2, 2.66]}><torusGeometry args={[2.05, 0.28, 24, 96]} /><meshStandardMaterial color="#cfd5de" metalness={1} roughness={0.15} /></mesh>
      {/* drum: dark recess with spinning water */}
      <mesh position={[0, 3.2, 2.58]} rotation={[0, 0, -spin]}><circleGeometry args={[1.95, 64]} /><meshBasicMaterial map={drumTex} toneMapped={false} /></mesh>
      {/* glass */}
      <mesh position={[0, 3.2, 2.72]}><circleGeometry args={[1.95, 64]} /><meshPhysicalMaterial color="#9fd8ff" transparent opacity={0.18} roughness={0.05} metalness={0} clearcoat={1} /></mesh>
      {/* feet */}
      {[[-2.8, -2.2], [2.8, -2.2], [-2.8, 2.2], [2.8, 2.2]].map(([x, z], i) => (
        <mesh key={i} position={[x, 0.05, z]}><cylinderGeometry args={[0.25, 0.25, 0.1, 16]} /><meshStandardMaterial color="#333" /></mesh>
      ))}
    </group>
  );
};

const Scene: React.FC = () => {
  const frame = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const fileT = useMemo(fileTex, []);
  const labelTex = useMemo(() => canvasTex(512, 180, (g) => {
    g.fillStyle = C.saffron; g.beginPath(); (g as any).roundRect(4, 4, 504, 172, 86); g.fill();
    g.fillStyle = '#fff'; g.font = '900 120px Inter, sans-serif'; g.textAlign = 'center'; g.fillText('BJP', 256, 132);
  }), []);
  const drumTex = useMemo(() => canvasTex(512, 512, (g) => {
    const gr = (g as any).createConicGradient(0, 256, 256);
    ['#0f4c7a', '#5fc3f0', '#1b6fa8', '#0d2c45', '#5fc3f0', '#0f4c7a'].forEach((c, i, a) => gr.addColorStop(i / (a.length - 1), c));
    g.fillStyle = gr; g.fillRect(0, 0, 512, 512);
    g.fillStyle = 'rgba(255,255,255,.75)';
    for (let i = 0; i < 70; i++) { const a = i * 2.39, r = 40 + (i * 37) % 200; g.beginPath(); g.arc(256 + Math.cos(a) * r, 256 + Math.sin(a) * r, 4 + (i % 5) * 3, 0, 7); g.fill(); }
  }), []);
  const papers = [useImgTex(H('shot_hit_sarnaik_raid.png')), useImgTex(H('shot_mp_sarma.png')), useImgTex(H('shot_fpj_mscb.png')), useImgTex(H('shot_tnm_23.png'))];

  const fr = (dir: string, at: number) => H(`${dir}/${String(Math.min(120, Math.max(1, frame - s(at) + 1))).padStart(3, '0')}.jpg`);
  const raidTex = useImgTex(fr('raid3d', W.raid));
  const questTex = useImgTex(fr('quest3d', W.questioning));
  const suck = interpolate(frame, [s(9.0), s(10.6)], [0, 1], {...clamp, easing: Easing.in(Easing.cubic)});
  // camera path
  const cx = lerpK(frame, [[0, 0], [s(3.9), 0.6], [s(6.6), 0], [s(7.4), -1.2], [s(8.2), 1.2], [s(8.6), 0], [s(10.6), 0]]);
  const cy = lerpK(frame, [[0, 3.4], [s(3.9), 2.4], [s(5.5), 1.6], [s(6.6), 2.0], [s(8.5), 2.4], [s(10.6), 4.2]]);
  const cz = lerpK(frame, [[0, 7.2], [s(3.9), 6.4], [s(6.6), 7.0], [s(8.5), 6.0], [s(10.6), 8.0]]);
  const ty = lerpK(frame, [[0, 0.6], [s(6.6), 0.8], [s(7.0), 1.9], [s(8.5), 1.9], [s(10.6), 3.6]]);
  const tz = lerpK(frame, [[0, 0], [s(6.6), 0], [s(7.0), -1.5], [s(8.5), -1.5], [s(10.6), -12]]);
  const hit = Math.max(...[W.ed, W.cbi].map((t) => interpolate(frame - s(t) - 6, [0, 10], [1, 0], clamp)));
  const camera = useMemo(() => new THREE.PerspectiveCamera(42, width / height, 0.1, 200), [width, height]);
  camera.position.set(cx + Math.sin(frame * 3.1) * hit * 0.12, cy + Math.cos(frame * 2.7) * hit * 0.1, cz);
  camera.lookAt(0, ty, tz);

  // ED / CBI letters crash down
  const drop = (t: number) => {
    const f = frame - s(t);
    return interpolate(f, [0, 6, 9, 12], [9, 0.9, 1.15, 0.9], {...clamp, easing: Easing.in(Easing.quad)});
  };
  const sirenOn = frame >= s(W.ed) && frame < s(W.media) ? 1 : 0;
  const sirenA = frame * 0.35;
  const machineLight = interpolate(frame, [s(8.6), s(10.0)], [0, 1], clamp);
  const lettersFade = interpolate(frame, [s(6.3), s(6.8)], [1, 0], {...clamp, easing: Easing.in(Easing.back(2))});

  return (
    <ThreeCanvas width={width} height={height} camera={camera} shadows gl={{antialias: true}}
      onCreated={({scene, gl}) => { scene.background = new THREE.Color('#05070c'); scene.fog = new THREE.Fog('#05070c', 14, 45); gl.toneMapping = THREE.ACESFilmicToneMapping; }}>
      <ambientLight intensity={0.7} /><hemisphereLight args={['#8fa6c8', '#1a1208', 0.6]} />
      {/* overhead interrogation lamp */}
      <spotLight position={[0, 9, 2]} angle={0.55} penumbra={0.6} intensity={600} distance={30} decay={1.6} castShadow color="#ffe7c2" shadow-mapSize={[1024, 1024]} />
      {/* siren */}
      <pointLight position={[Math.cos(sirenA) * 5, 3, Math.sin(sirenA) * 5]} intensity={sirenOn * 160} distance={14} color={C.red} />
      <pointLight position={[-Math.cos(sirenA) * 5, 3, -Math.sin(sirenA) * 5]} intensity={sirenOn * 160} distance={14} color={C.blue} />
      {/* machine key light */}
      <spotLight position={[6, 14, -2]} angle={0.6} penumbra={0.8} intensity={machineLight * 2500} distance={60} decay={1.5} color="#fff2dd" castShadow />
      <pointLight position={[0, 3.2, -10]} intensity={machineLight * 80} distance={12} color="#5fc3f0" />

      {/* floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[120, 120]} />
        <meshStandardMaterial color="#14171d" roughness={0.45} metalness={0.4} />
      </mesh>

      <CaseFiles frame={frame} tex={fileT} suck={suck} />

      {frame >= s(W.ed) && (
        <group scale={lettersFade}>
          <Text3D text="ED" size={1.1} color={C.gold} emissive="#7a4d00" position={[-1.9, drop(W.ed) * 0.8, 0.8]} rotation={[0, 0.25, 0]} />
          {frame >= s(W.cbi) && <Text3D text="CBI" size={1.1} color="#f2f4f8" emissive="#333" position={[2.0, drop(W.cbi) * 0.8, 0.8]} rotation={[0, -0.25, 0]} />}
        </group>
      )}

      <Sequence from={s(W.raid)} layout="none">
        <Screen tex={raidTex} position={[-1.95, 1.9, -1.5]} rotY={0.3} label="RAID" labelColor={C.red} appear={s(W.raid)} frame={frame} suck={suck} />
      </Sequence>
      <Sequence from={s(W.questioning)} layout="none">
        <Screen tex={questTex} position={[1.95, 1.9, -1.5]} rotY={-0.3} label="QUESTIONING" labelColor={C.gold} appear={s(W.questioning)} frame={frame} suck={suck} />
      </Sequence>

      <Paper tex={papers[0]} start={[-3, 3, 3]} appear={s(8.6)} frame={frame} seed={0.5} />
      <Paper tex={papers[1]} start={[3, 2.5, 3]} appear={s(8.9)} frame={frame} seed={2.6} />
      <Paper tex={papers[2]} start={[-2, 1.5, 4]} appear={s(9.2)} frame={frame} seed={4.1} />
      <Paper tex={papers[3]} start={[2.5, 4, 2]} appear={s(9.5)} frame={frame} seed={1.4} />

      {frame >= s(8.2) && <Machine frame={frame} labelTex={labelTex} drumTex={drumTex} />}
    </ThreeCanvas>
  );
};

export const Hook3D: React.FC = () => {
  const frame = useCurrentFrame();
  const big = {fontFamily: 'Inter', fontWeight: 900 as const, color: '#fff', textShadow: '0 6px 30px rgba(0,0,0,.9)'};
  const cap = (a: number, b: number) => interpolate(frame, [s(a), s(a) + 6, s(b) - 6, s(b)], [0, 1, 1, 0], clamp);
  return (
    <AbsoluteFill style={{background: '#05070c'}}>
      <Fonts />
      <Voice />
      <Sfx at={0} f="drone.wav" v={0.4} />
      <Sfx at={0.4} f="whoosh.wav" v={0.4} />
      <Sfx at={W.ed + 0.2} f="hit.wav" v={0.9} />
      <Sfx at={W.cbi + 0.2} f="hit.wav" v={0.9} />
      <Sfx at={W.raid} f="static.wav" v={0.35} />
      <Sfx at={W.questioning} f="static.wav" v={0.35} />
      <Sfx at={8.6} f="whoosh.wav" v={0.6} />
      <Sfx at={9.2} f="whoosh.wav" v={0.6} />
      <Sfx at={9.0} f="riser.wav" v={0.6} />
      <Scene />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at center, transparent 45%, rgba(0,0,0,.75) 100%)', pointerEvents: 'none'}} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 70, textAlign: 'center', opacity: cap(0.1, W.ed)}}>
        <div style={{...big, fontSize: 44, fontWeight: 600, letterSpacing: 14, color: C.cream}}>SOCHIYE…</div>
        <div style={{...big, fontSize: 84, opacity: interpolate(frame, [s(W.corruption), s(W.corruption) + 5], [0, 1], clamp)}}>
          <span style={{color: C.red}}>Corruption</span> ke aarop
        </div>
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 70, textAlign: 'center', opacity: cap(W.ghar, W.raid)}}>
        <div style={{...big, fontSize: 70}}>Ghar tak <span style={{color: C.gold}}>pahunchi</span></div>
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 60, textAlign: 'center', opacity: cap(W.media, 10.6)}}>
        <div style={{display: 'inline-block', padding: '8px 28px', background: C.red, ...big, fontSize: 54, letterSpacing: 3}}>● HEADLINES</div>
      </div>
      {frame >= s(W.raid) && frame < s(W.media) && <Credit text="Video: India TV · The Arup Edit / YouTube (excerpts)" />}
      {frame >= s(W.media) && <Credit text="The Hitavada · Millennium Post · Free Press Journal · The News Minute" />}
      <Grain frame={frame} o={0.05} />
    </AbsoluteFill>
  );
};
