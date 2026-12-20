/**
 * Direção de arte A original (pacote 18.5): fantasia sombria, paleta escura
 * do artboard que o Luiz escolheu. O Luiz disse que o jogo estava escuro
 * demais e com falta de detalhes — e pediu detalhe, não outra paleta. O
 * pacote 18 trocou a paleta por uma mais clara e o resultado não tinha nada
 * a ver com o original; aqui a paleta volta a ser a original e o detalhe
 * vem das formas (olhos, crânio, lanterna, grama, pedras, tijolos, tochas,
 * vaga-lumes, lua), não de clarear o cenário.
 *
 * Paleta original: #0d1418, #1d3338, #4b6b45, #3a2f45, #6b4a8a, #cfc7b0,
 * #f4b942, #e5533d. As cores de jogabilidade (coração, checkpoint, texto)
 * são as mesmas do jogo antes do pacote 18.
 */
export const PALETTE = {
    /** Céu no topo: quase preto, azul-petróleo escuro. */
    skyTop: 0x0d1418,
    /** Céu na base: azul-petróleo escuro. */
    skyBottom: 0x1d3338,
    /** Lua e luzes frias: creme. */
    moon: 0xcfc7b0,
    moonHalo: 0xcfc7b0,
    /** Colinas distantes. */
    hillFar: 0x1d3338,
    /** Colinas próximas e copas. */
    hillNear: 0x2e4a38,
    canopy: 0x4b6b45,
    canopyLight: 0x5a7a52,
    trunk: 0x14100c,
    /** Chão: grama, terra e pedras. */
    grass: 0x4b6b45,
    grassDark: 0x3a5238,
    dirt: 0x2a2118,
    dirtDark: 0x1d1610,
    stone: 0x3a4256,
    root: 0x2a2118,
    /** Protagonista: capa escura, quase preta, com luz âmbar nos olhos. */
    cloak: 0x1a2027,
    cloakDark: 0x0d1418,
    cloakLight: 0x2e3a44,
    face: 0x0d1418,
    eye: 0xf4b942,
    belt: 0x3a2f45,
    boot: 0x0d1418,
    lantern: 0xf4b942,
    lanternGlow: 0xf4b942,
    sword: 0xcfc7b0,
    swordHilt: 0x3a2f45,
    /** Patrulheiro: blob roxo do artboard, com barriga e pés visíveis. */
    walker: 0x6b4a8a,
    walkerBelly: 0x7a5a9e,
    walkerDark: 0x3a2f45,
    /** Perseguidor: roxo escuro, espinhos e olhos de alerta. */
    chaser: 0x3a2f45,
    chaserSpike: 0x241a2e,
    chaserEye: 0xe5533d,
    /** Voador: verde-água escuro, asas e presas. */
    flyer: 0x2a6b5e,
    flyerWing: 0x1d3338,
    flyerEye: 0xf4b942,
    /** Chefe: corpo roxo escuro, crânio creme, chifres e olhos âmbar. */
    boss: 0x3a2f45,
    bossDark: 0x241a2e,
    skull: 0xcfc7b0,
    horn: 0xcfc7b0,
    bossEye: 0xf4b942,
    /** Mundo: checkpoint, item, porta e arena. */
    checkpointPost: 0x5a4632,
    checkpointGem: 0x6bd18a,
    checkpointGemOff: 0x5a6378,
    doorWood: 0x5a4632,
    doorWoodDark: 0x3a2f24,
    doorMetal: 0x5a6378,
    arenaWall: 0x1d1317,
    arenaWallDark: 0x120c0e,
    /** Alvo de treino. */
    dummyBody: 0x8a5a4a,
    dummyRing: 0xe5533d,
    /** HUD e interface. */
    heart: 0xe5533d,
    heartEmpty: 0x3a4256,
    text: 0xe6e9f0,
} as const;
