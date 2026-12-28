import { useEffect, useMemo } from 'react';
import { BoxGeometry, MeshBasicMaterial, MeshLambertMaterial, PlaneGeometry, type Texture } from 'three';
import { type SignOptions, signTexture } from './textures';

export type Vec3 = [number, number, number];

const boxGeometry = new BoxGeometry(1, 1, 1);
export const planeGeometry = new PlaneGeometry(1, 1);

const solid = new Map<string, MeshLambertMaterial>();
const glowing = new Map<string, MeshBasicMaterial>();

function solidMaterial(color: string) {
  let material = solid.get(color);
  if (!material) {
    material = new MeshLambertMaterial({ color });
    solid.set(color, material);
  }
  return material;
}

function glowMaterial(color: string) {
  let material = glowing.get(color);
  if (!material) {
    material = new MeshBasicMaterial({ color });
    glowing.set(color, material);
  }
  return material;
}

type BoxProps = {
  at: Vec3;
  size: Vec3;
  color: string;
  glow?: boolean;
  rotation?: Vec3;
};

export function Box({ at, size, color, glow, rotation }: BoxProps) {
  return (
    <mesh
      geometry={boxGeometry}
      material={glow ? glowMaterial(color) : solidMaterial(color)}
      position={at}
      scale={size}
      rotation={rotation}
    />
  );
}

type PictureProps = {
  texture: Texture;
  at: Vec3;
  size: [number, number];
  glow?: boolean;
};

export function Picture({ texture, at, size, glow }: PictureProps) {
  return (
    <mesh geometry={planeGeometry} position={at} scale={[size[0], size[1], 1]}>
      {glow ? <meshBasicMaterial map={texture} /> : <meshLambertMaterial map={texture} />}
    </mesh>
  );
}

type SignProps = SignOptions & { at: Vec3; scale: [number, number]; glow?: boolean };

export function Sign({ at, scale, glow, ...options }: SignProps) {
  const key = JSON.stringify(options);
  const texture = useMemo(() => signTexture(JSON.parse(key) as SignOptions), [key]);
  useEffect(() => () => texture.dispose(), [texture]);
  return <Picture texture={texture} at={at} size={scale} glow={glow} />;
}
