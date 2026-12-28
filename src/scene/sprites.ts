import { spriteTexture } from './textures';

const PALETTE: Record<string, string> = {
  h: '#241f2e',
  s: '#eebc93',
  e: '#241f2e',
  j: '#c23a28',
  d: '#8f2a22',
  c: '#f4e9d0',
  b: '#2f5d62',
  p: '#2b3350',
  w: '#f4e9d0',
};

const FRONT = [
  '....hhhh....',
  '...hhhhhh...',
  '..hhhhhhhh..',
  '..hhsssshh..',
  '..hsessesh..',
  '..hssssssh..',
  '...ssssss...',
  '....ssss....',
  '...jjccjj...',
  '..jjjccjjj..',
  '.jjjjccjjjj.',
  '.jdjjccjjdj.',
  '.jdjjccjjdj.',
  '.sdjjjjjjds.',
];

const BACK = [
  '....hhhh....',
  '...hhhhhh...',
  '..hhhhhhhh..',
  '..hhhhhhhh..',
  '..hhhhhhhh..',
  '..hhhhhhhh..',
  '...hhhhhh...',
  '....ssss....',
  '...bbbbbb...',
  '..jbbbbbbj..',
  '.jjbbbbbbjj.',
  '.jdbbbbbbdj.',
  '.jdbbbbbbdj.',
  '.sdjjjjjjds.',
];

const SIDE = [
  '....hhhh....',
  '...hhhhhh...',
  '...hhhhhhh..',
  '...hhhssss..',
  '...hhssess..',
  '...hhsssss..',
  '....sssss...',
  '.....sss....',
  '..bbjjjj....',
  '.bbbjjjjj...',
  '.bbbjddjj...',
  '.bbbjddjj...',
  '..bbjddjj...',
  '....jssjj...',
];

const LEGS_STAND = ['...pppppp...', '...pp..pp...', '...pp..pp...', '...ww..ww...'];
const LEGS_LEFT = ['...pppppp...', '...pp..pp...', '...pp..ww...', '...ww.......'];
const LEGS_RIGHT = ['...pppppp...', '...pp..pp...', '...ww..pp...', '.......ww...'];

const SIDE_STAND = ['....pppp....', '....pppp....', '....pppp....', '....wwww....'];
const SIDE_STRIDE = ['....pppp....', '...pp..pp...', '..pp....pp..', '..ww....ww..'];
const SIDE_PASS = ['....pppp....', '....pppp....', '.....pp.....', '.....www....'];


export type Facing = 'front' | 'back' | 'side';

export function createPersonFrames(colors: Record<string, string> = {}) {
  const palette = { ...PALETTE, ...colors };
  const cycle = (body: string[], legs: string[][]) =>
    legs.map((rows) => spriteTexture([...body, ...rows], palette));
  return {
    front: cycle(FRONT, [LEGS_STAND, LEGS_LEFT, LEGS_STAND, LEGS_RIGHT]),
    back: cycle(BACK, [LEGS_STAND, LEGS_LEFT, LEGS_STAND, LEGS_RIGHT]),
    side: cycle(SIDE, [SIDE_STAND, SIDE_STRIDE, SIDE_PASS, SIDE_STRIDE]),
  };
}

const CAT_HEAD = [
  '..k...k.....',
  '..kk.kk.....',
  '..kkkkk.....',
  '..kekek.....',
  '..kkckk.....',
];
const CAT_TAIL_UP = [
  '...kkkk...k.',
  '...kckkk..k.',
  '...kckkkk.k.',
  '...kkkkkkkk.',
  '...kk.kkkk..',
];
const CAT_TAIL_DOWN = [
  '...kkkk.....',
  '...kckkk....',
  '...kckkkk...',
  '...kkkkkkkkk',
  '...kk.kkkk..',
];

export const createCatFrames = () =>
  [CAT_TAIL_UP, CAT_TAIL_DOWN].map((body) =>
    spriteTexture([...CAT_HEAD, ...body], { ...PALETTE, k: '#d98a3d' }),
  );

export const createCloudTexture = () =>
  spriteTexture(
    [
      '.......wwwww............',
      '.....wwwwwwwww..www.....',
      '...wwwwwwwwwwwwwwwwww...',
      '.wwwwwwwwwwwwwwwwwwwwww.',
      'wwwwwwwwwwwwwwwwwwwwwwww',
      '..wwwwwwwwwwwwwwwwwww...',
    ],
    { w: '#ffffff' },
  );
