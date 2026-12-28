import { useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import {
  Color,
  type DirectionalLight,
  Fog,
  type HemisphereLight,
  type Mesh,
  type MeshBasicMaterial,
} from 'three';
import { dayAt, journey, ramp } from '../journey/journey';
import { planeGeometry } from './parts';
import { moonTexture, skylineTexture } from './textures';

// Morning, afternoon, sunset, night.
const toColors = (...hexes: string[]) => hexes.map((hex) => new Color(hex));
const SKY = toColors('#f3d3a4', '#a9d3d6', '#e98a5b', '#161c36');
const SKYLINE = toColors('#e9b98c', '#8fbcc4', '#b3625a', '#2a3358');
const SUN = toColors('#ffe2b0', '#fff6e0', '#ff9a5c', '#8fa4e8');

function blend(colors: Color[], t: number, out: Color) {
  const scaled = t * (colors.length - 1);
  const index = Math.min(Math.floor(scaled), colors.length - 2);
  return out.lerpColors(colors[index], colors[index + 1], scaled - index);
}

export function Atmosphere() {
  const sky = useMemo(() => new Color(), []);
  const fog = useMemo(() => new Fog('#ffffff', 22, 75), []);
  const skyline = useMemo(skylineTexture, []);
  const moon = useMemo(moonTexture, []);
  const hemisphere = useRef<HemisphereLight>(null);
  const sun = useRef<DirectionalLight>(null);
  const skylineMesh = useRef<Mesh>(null);
  const skylineMaterial = useRef<MeshBasicMaterial>(null);
  const moonMesh = useRef<Mesh>(null);

  useFrame(({ camera }) => {
    const day = dayAt(journey.u);
    const night = ramp(day, 0.6, 1);
    blend(SKY, day, sky);
    fog.color.copy(sky);
    if (hemisphere.current) hemisphere.current.intensity = 2.2 - night * 1.1;
    if (sun.current) {
      blend(SUN, day, sun.current.color);
      sun.current.intensity = 1.9 - night * 1.3;
    }
    if (skylineMaterial.current) blend(SKYLINE, day, skylineMaterial.current.color);
    if (skylineMesh.current) skylineMesh.current.position.x = camera.position.x * 0.85 + 14;
    if (moonMesh.current) {
      moonMesh.current.position.set(camera.position.x + 9, 6 + night * 9, -46);
      moonMesh.current.visible = night > 0.05;
    }
  });

  return (
    <>
      <primitive object={sky} attach="background" />
      <primitive object={fog} attach="fog" />
      <hemisphereLight ref={hemisphere} args={['#ffffff', '#8c86a0', 2]} />
      <directionalLight ref={sun} position={[-4, 8, 9]} />
      <mesh ref={moonMesh} geometry={planeGeometry} scale={[5, 5, 1]}>
        <meshBasicMaterial map={moon} alphaTest={0.5} fog={false} />
      </mesh>
      <mesh ref={skylineMesh} geometry={planeGeometry} position={[0, 5.5, -42]} scale={[130, 14, 1]}>
        <meshBasicMaterial ref={skylineMaterial} map={skyline} alphaTest={0.5} fog={false} />
      </mesh>
    </>
  );
}
