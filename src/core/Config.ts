/** Tamanho lógico do jogo: física, mapa, HUD e câmeras usam estas unidades. */
export const GAME_WIDTH = 480;
export const GAME_HEIGHT = 270;

/**
 * Escala de renderização: o canvas é desenhado com este múltiplo do tamanho
 * lógico e reduzido pelo navegador (modo FIT). Sem ela, o Phaser 4 desenha em
 * 480×270 e o navegador amplia, o que deixa a arte vetorial borrada.
 * 2× foi escolhido no pacote 18: nítido no celular e com folga de FPS.
 */
export const RENDER_SCALE = 2;
export const RENDER_WIDTH = GAME_WIDTH * RENDER_SCALE;
export const RENDER_HEIGHT = GAME_HEIGHT * RENDER_SCALE;

export const SCENES = {
  boot: 'BootScene',
  menu: 'MenuScene',
  game: 'GameScene',
  pause: 'PauseScene',
  victory: 'VictoryScene',
} as const;

export const COLORS = {
  background: 0x16282e,
  ground: 0x5a4632,
  player: 0xe8c872,
  dash: 0xffffff,
  dummy: 0xc4574f,
  enemy: 0xd98a3d,
  chaser: 0x9b6bd1,
  flyer: 0x4fb3a5,
  alert: 0xf2e46b,
  heart: 0xd9546a,
  heartEmpty: 0x3a4256,
  uiButton: 0x3a4256,
  uiButtonActive: 0x58627a,
  boss: 0xb5362b,
  bossTired: 0x7d4a45,
  door: 0xb07a3a,
  arena: 0x4a2f33,
  checkpoint: 0x6bd18a,
  checkpointOff: 0x5a6378,
  pickup: 0xf2e46b,
  hitbox: 0xffffff,
  button: 0xffffff,
  text: '#e6e9f0',
} as const;
