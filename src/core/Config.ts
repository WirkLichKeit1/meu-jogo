export const GAME_WIDTH = 480;
export const GAME_HEIGHT = 270;

export const SCENES = {
  boot: 'BootScene',
  menu: 'MenuScene',
  game: 'GameScene',
  pause: 'PauseScene',
  victory: 'VictoryScene',
} as const;

export const COLORS = {
  background: 0x0b0d12,
  ground: 0x3a4256,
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
  arena: 0x1d1317,
  checkpoint: 0x6bd18a,
  checkpointOff: 0x5a6378,
  pickup: 0xf2e46b,
  hitbox: 0xffffff,
  button: 0xffffff,
  text: '#e6e9f0',
} as const;
