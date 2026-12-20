/** Tamanho lógico do jogo: física, mapa, HUD e câmeras usam estas unidades. */
export const GAME_WIDTH = 480;
export const GAME_HEIGHT = 270;

/**
 * Escala de renderização: 1. O pacote 18 tentou 2× (canvas 960×540 com
 * câmera em zoom 2) para deixar o vetorial mais nítido, mas o zoom da
 * câmera principal quebrou o HUD — que usa `setScrollFactor(0)` e, no
 * Phaser 4, continua sendo ampliado e girado junto com a câmera; a
 * documentação oficial recomenda uma segunda câmera só para o HUD quando a
 * câmera principal tem zoom. Em vez de refazer todo o HUD numa segunda
 * câmera, o experimento foi revertido no pacote 18.5: o jogo volta a ser
 * desenhado em 480×270, com o HUD exatamente como era antes do pacote 18
 * (testado e aprovado no pacote 17.1). A arte vetorial continua — as
 * texturas são geradas em 4×, então o detalhe se mantém — e o navegador
 * amplia o canvas no modo FIT, como sempre fez.
 */
export const RENDER_SCALE = 1;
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
