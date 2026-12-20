/**
 * Direção de arte A revisada (pacote 18): fantasia sombria, mas mais clara e
 * com mais informação que o artboard original. O original usava #0d1418 como
 * base e deixava jogador, inimigos e cenário como silhuetas quase pretas, sem
 * detalhe legível em tela pequena. Aqui o céu, o chão e os corpos ganham cor
 * e luz próprias, e o âmbar (#f4b942) continua sendo o destaque.
 *
 * Paleta original (para referência): #0d1418, #1d3338, #4b6b45, #3a2f45,
 * #6b4a8a, #cfc7b0, #f4b942, #e5533d.
 */
export const PALETTE = {
  /** Céu no topo: azul-petróleo claro, não preto. */
  skyTop: 0x2e5a63,
  /** Céu na base / névoa: verde-azulado claro. */
  skyBottom: 0x4a7a72,
  /** Lua e luzes frias. */
  moon: 0xf2e8c9,
  moonHalo: 0xf2e8c9,
  /** Colinas distantes. */
  hillFar: 0x3d6b52,
  /** Colinas próximas e copas. */
  hillNear: 0x2f5a44,
  canopy: 0x4b7a4a,
  canopyLight: 0x6b9a5a,
  trunk: 0x2a2118,
  /** Chão: grama, terra e pedras. */
  grass: 0x7ab35e,
  grassDark: 0x5a8a44,
  dirt: 0x5a4632,
  dirtDark: 0x3f2f24,
  stone: 0x8a7a68,
  root: 0x6b4f33,
  /** Protagonista: capa azul-acinzentada, não preta. */
  cloak: 0x2b3a55,
  cloakDark: 0x22304a,
  cloakLight: 0x3d5178,
  face: 0x101826,
  eye: 0xffd76b,
  belt: 0x8a6a3f,
  boot: 0x1d2636,
  lantern: 0xf4b942,
  lanternGlow: 0xf4b942,
  sword: 0xcfd6e4,
  swordHilt: 0x8a6a3f,
  /** Patrulheiro: roxo mais claro, com barriga e pés visíveis. */
  walker: 0x7a4fa3,
  walkerBelly: 0x9a6fc3,
  walkerDark: 0x4a2f63,
  /** Perseguidor: roxo escuro, espinhos e olhos de alerta. */
  chaser: 0x5a3a7a,
  chaserSpike: 0x3a2f45,
  chaserEye: 0xff6b4a,
  /** Voador: verde-água, asas e presas. */
  flyer: 0x3fae9a,
  flyerWing: 0x2a7a6e,
  flyerEye: 0xfff2b0,
  /** Chefe: corpo roxo escuro, crânio creme, chifres e olhos âmbar. */
  boss: 0x4a2f5a,
  bossDark: 0x2f1f3a,
  skull: 0xe8ddc0,
  horn: 0xcfc7b0,
  bossEye: 0xff9a3d,
  /** Mundo: checkpoint, item, porta e arena. */
  checkpointPost: 0x8a6a3f,
  checkpointGem: 0x6bd18a,
  checkpointGemOff: 0x5a6378,
  doorWood: 0xa67a44,
  doorWoodDark: 0x7a5630,
  doorMetal: 0x5a6378,
  arenaWall: 0x4a2f33,
  arenaWallDark: 0x33201f,
  /** Alvo de treino. */
  dummyBody: 0x8a5a4a,
  dummyRing: 0xe5533d,
  /** HUD e interface. */
  heart: 0xe5533d,
  heartEmpty: 0x3a4256,
  text: 0xe6e9f0,
} as const;
